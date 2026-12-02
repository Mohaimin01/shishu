"use client";

// Gentle audio helpers. Volume-conscious: soft chimes, low speak rate.
// Native recorded audio replaces speech synthesis as packs gain audioUrl entries.

import { BASE_PATH } from "./paths";

let ctx: AudioContext | null = null;

function audioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Soft two-note rise for success. Never loud (0.12 gain). */
export function chime(success: boolean) {
  const c = audioCtx();
  if (!c) return;
  const notes = success ? [523.25, 783.99] : [392, 311];
  notes.forEach((f, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.value = 0.0001;
    o.connect(g);
    g.connect(c.destination);
    const t = c.currentTime + i * 0.14;
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.start(t);
    o.stop(t + 0.55);
  });
}

/** Tiny tap/pop feedback for correct touches during coloring etc. */
export function pop() {
  const c = audioCtx();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "triangle";
  o.frequency.value = 660;
  g.gain.value = 0.0001;
  o.connect(g);
  g.connect(c.destination);
  const t = c.currentTime;
  g.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.start(t);
  o.stop(t + 0.2);
}

const SPEECH_LANG: Record<string, string> = {
  en: "en-US", bn: "bn-IN", hi: "hi-IN", ur: "ur-PK", ar: "ar-SA", es: "es-ES", fr: "fr-FR",
  de: "de-DE", pt: "pt-BR", ru: "ru-RU", tr: "tr-TR", id: "id-ID", zh: "zh-CN", ja: "ja-JP",
  ko: "ko-KR", it: "it-IT", ta: "ta-IN", te: "te-IN", mr: "mr-IN", gu: "gu-IN", pa: "pa-IN",
  ne: "ne-NP", si: "si-LK", th: "th-TH", vi: "vi-VN", fa: "fa-IR", sw: "sw-KE", nl: "nl-NL",
  pl: "pl-PL", uk: "uk-UA", el: "el-GR", he: "he-IL", ms: "ms-MY", fil: "fil-PH",
};

/** Speaks using device speech synthesis; returns false when no voice exists for the language. */
export function speak(text: string, langCode: string, rate = 0.8): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const target = SPEECH_LANG[langCode] ?? langCode;
  const all = window.speechSynthesis.getVoices();
  const voices = all.filter((v) => v.lang.toLowerCase().startsWith(target.split("-")[0].toLowerCase()));
  // Browsers load their voice list lazily: an EMPTY list means "not loaded yet", so let the
  // browser pick by lang instead of staying silent. Only give up when voices are loaded and none fit.
  if (all.length > 0 && voices.length === 0 && langCode !== "en") return false;
  const u = new SpeechSynthesisUtterance(text);
  if (voices.length > 0) u.voice = voices[0];
  u.lang = target;
  u.rate = rate;
  u.volume = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
  return true;
}

/** Resolves a CSS font family stack for canvas rendering (canvas can't read CSS vars). */
const CANVAS_FONT_STACK: Record<string, string> = {
  latin: "var(--font-nunito), sans-serif",
  bengali: "var(--font-noto-bengali), var(--font-nunito), sans-serif",
  devanagari: "var(--font-noto-devanagari), var(--font-nunito), sans-serif",
  arabic: "var(--font-noto-arabic), var(--font-nunito), sans-serif",
  cyrillic: "var(--font-noto-cyrillic), var(--font-nunito), sans-serif",
  han: "var(--font-noto-han), var(--font-nunito), sans-serif",
  kana: "var(--font-noto-kana), var(--font-nunito), sans-serif",
};

export function canvasFontFamily(script: string = "latin"): string {
  if (typeof document === "undefined") return "sans-serif";
  const stack = CANVAS_FONT_STACK[script] ?? CANVAS_FONT_STACK.latin;
  const probe = document.createElement("span");
  probe.style.fontFamily = stack;
  probe.style.display = "none";
  document.body.appendChild(probe);
  const fam = getComputedStyle(probe).fontFamily || "sans-serif";
  probe.remove();
  return fam;
}

/**
 * Ensures webfonts needed by canvas glyphs are ready. Canvas fillText never triggers a
 * font download by itself, so when a spec + sample text are given we force-load the exact
 * family for those characters first (document.fonts.load), then wait for everything.
 */
export async function fontsReady(fontSpec?: string, text?: string): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  try {
    if (fontSpec && text) await document.fonts.load(fontSpec, text);
    await document.fonts.ready;
  } catch { /* ignore */ }
}

/** Plays pack audio when present (native/family recordings), else device TTS. */
export function speakOrPlay(text: string, langCode: string, audioUrl?: string): boolean {
  if (audioUrl) {
    try {
      const src = audioUrl.startsWith("/") && BASE_PATH ? `${BASE_PATH}${audioUrl}` : audioUrl;
      const a = new Audio(src);
      a.volume = 0.9;
      void a.play().catch(() => {});
      return true;
    } catch {
      // fall through to TTS
    }
  }
  return speak(text, langCode);
}

/** Browsers load speech voices lazily; wait (briefly) so we know what this phone can say. */
export function voicesReady(timeoutMs = 900): Promise<void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return Promise.resolve();
  const synth = window.speechSynthesis;
  if (synth.getVoices().length > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => { synth.removeEventListener?.("voiceschanged", done); resolve(); };
    synth.addEventListener?.("voiceschanged", done);
    setTimeout(done, timeoutMs);
  });
}

/** True only if this phone can really speak the language (English is assumed when voices are unknown). */
export function hasVoice(langCode: string): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const all = window.speechSynthesis.getVoices();
  if (all.length === 0) return langCode === "en";
  const base = (SPEECH_LANG[langCode] ?? langCode).split("-")[0].toLowerCase();
  return all.some((v) => v.lang.toLowerCase().startsWith(base));
}
