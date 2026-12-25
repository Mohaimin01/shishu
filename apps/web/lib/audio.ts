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
  en: "en-US", bn: "bn-BD", hi: "hi-IN", ur: "ur-PK", ar: "ar-SA", es: "es-ES", fr: "fr-FR",
  de: "de-DE", pt: "pt-BR", ru: "ru-RU", tr: "tr-TR", id: "id-ID", zh: "zh-CN", ja: "ja-JP",
  ko: "ko-KR", it: "it-IT", ta: "ta-IN", te: "te-IN", mr: "mr-IN", gu: "gu-IN", pa: "pa-IN",
  ne: "ne-NP", si: "si-LK", th: "th-TH", vi: "vi-VN", fa: "fa-IR", sw: "sw-KE", nl: "nl-NL",
  pl: "pl-PL", uk: "uk-UA", el: "el-GR", he: "he-IL", ms: "ms-MY", fil: "fil-PH",
};

/** Ordered regional preferences so we always pick the most natural local accent first (e.g. Bangladeshi Bangla before Kolkata Bangla). */
const PREFERRED_LOCALES: Record<string, string[]> = {
  bn: ["bn-bd", "bn-in"],
  en: ["en-us", "en-gb", "en-au"],
  es: ["es-419", "es-es", "es-mx", "es-us"],
  pt: ["pt-br", "pt-pt"],
  ar: ["ar-sa", "ar-eg", "ar-ae"],
  fr: ["fr-fr", "fr-ca"],
  zh: ["zh-cn", "zh-tw"],
};

/** Score a speech voice so Neural/Natural/Enhanced/local-accent voices win over robotic defaults. */
function scoreVoice(v: SpeechSynthesisVoice, langCode: string, target: string): number {
  const vLang = v.lang.toLowerCase().replace("_", "-");
  const base = langCode.toLowerCase().split("-")[0];
  const prefs = PREFERRED_LOCALES[base] ?? [target.toLowerCase()];

  let score = 0;
  const exactIdx = prefs.indexOf(vLang);
  if (exactIdx !== -1) {
    // Strongly prefer the primary regional locale (e.g. bn-BD over bn-IN)
    score += 100 - exactIdx * 25;
  } else if (vLang.startsWith(base + "-") || vLang === base) {
    score += 40;
  } else {
    return -1;
  }

  const name = v.name.toLowerCase();
  // Prefer modern neural / natural / enhanced voices over legacy robotic synthesizers
  if (/natural|neural|wavenet|chirp|enhanced|premium|online/.test(name)) score += 35;
  if (/google|microsoft|samantha|nabanita|pradeep|tanisha|bashkar/.test(name)) score += 18;
  // Slightly prefer higher-quality remote neural voices when available
  if (v.localService === false) score += 8;
  // Deprioritize robotic legacy engines
  if (/espeak|flite|festival|compact/.test(name)) score -= 40;

  return score;
}

/** Pick the most natural available SpeechSynthesisVoice for a language code. */
export function pickBestVoice(langCode: string, allVoices?: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const all = allVoices ?? (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis.getVoices() : []);
  if (all.length === 0) return null;
  const target = SPEECH_LANG[langCode] ?? langCode;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of all) {
    const s = scoreVoice(v, langCode, target);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }
  return best;
}

/** Strip decorative emojis & excess symbols so speech synthesis sounds smooth and human. */
function cleanForSpeech(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, " ")
    .replace(/[·•|—–]/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Stop any currently playing voice narration cleanly. */
export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

/** Speaks using the most natural device voice available; returns false when no voice exists for the language. */
export function speak(text: string, langCode: string, rate = 0.9): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const cleaned = cleanForSpeech(text);
  if (!cleaned) return false;

  const target = SPEECH_LANG[langCode] ?? langCode;
  const synth = window.speechSynthesis;

  const doSpeak = (voices: SpeechSynthesisVoice[]): boolean => {
    const best = pickBestVoice(langCode, voices);
    // Only give up when voices are loaded and none match the requested language.
    if (voices.length > 0 && !best && langCode !== "en") return false;
    const u = new SpeechSynthesisUtterance(cleaned);
    if (best) {
      u.voice = best;
      u.lang = best.lang;
    } else {
      u.lang = target;
    }
    // Bangla & Indic scripts sound much more natural slightly slower than English
    u.rate = langCode === "bn" || langCode === "hi" || langCode === "ur" ? Math.min(rate, 0.88) : rate;
    u.pitch = 1.0;
    u.volume = 0.92;
    synth.cancel();
    synth.speak(u);
    return true;
  };

  const all = synth.getVoices();
  if (all.length > 0) return doSpeak(all);

  // Lazy-loaded voices (Chrome/Edge): speak immediately with target lang AND if
  // voices arrive quickly without an utterance already playing, let the browser handle it.
  return doSpeak(all);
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
