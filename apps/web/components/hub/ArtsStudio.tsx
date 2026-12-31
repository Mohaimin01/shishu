"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import HubHeader from "@/components/hub/HubHeader";
import { ColoringIllustration } from "@/components/art/OriginalIllustrations";
import { pop, speak } from "@/lib/audio";
import {
  ARTS_PALETTE,
  COLORING_TEMPLATES,
  COLOR_MIXES,
  MELODIES,
  XYLOPHONE_NOTES,
  type ColoringTemplateId,
} from "@/lib/hubData";
import { isRtl, L, scriptClass, tHub, useHubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";

type ArtsTab = "coloring" | "mixing" | "music";

let musicCtx: AudioContext | null = null;

function getMusicContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!musicCtx) musicCtx = new AC();
  if (musicCtx.state === "suspended") void musicCtx.resume();
  return musicCtx;
}

function playTone(freq: number, wave: OscillatorType = "sine", duration = 0.45) {
  const c = getMusicContext();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = wave;
  osc.frequency.value = freq;
  gain.gain.value = 0.0001;
  osc.connect(gain);
  gain.connect(c.destination);
  const t = c.currentTime;
  gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.start(t);
  osc.stop(t + duration + 0.04);
}

export default function ArtsStudio() {
  const [lang, setLang] = useHubLang();
  const [tab, setTab] = useState<ArtsTab>("coloring");

  // Coloring state
  const [templateId, setTemplateId] = useState<ColoringTemplateId>("rocket");
  const [activeColor, setActiveColor] = useState<string>(ARTS_PALETTE[0]);
  const [fillsByTemplate, setFillsByTemplate] = useState<Record<string, Record<string, string>>>({});
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Color mixing state
  const [mixIdx, setMixIdx] = useState<number>(0);

  // Xylophone state
  const [activeNoteIdx, setActiveNoteIdx] = useState<number | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const completeActivity = useHubStore((s) => s.completeActivity);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) clearTimeout(id);
    };
  }, []);

  const currentFills = fillsByTemplate[templateId] ?? {};
  const activeTemplate =
    COLORING_TEMPLATES.find((t) => t.id === templateId) ?? COLORING_TEMPLATES[0];

  const handleRegionClick = (regionId: string) => {
    pop();
    const updated = { ...currentFills, [regionId]: activeColor };
    setFillsByTemplate((prev) => ({ ...prev, [templateId]: updated }));
    if (Object.keys(updated).length >= 2) {
      completeActivity("arts", `color-${templateId}`, 2);
    }
  };

  const resetTemplate = () => {
    setFillsByTemplate((prev) => ({ ...prev, [templateId]: {} }));
  };

  const downloadSvg = () => {
    if (!svgRef.current || typeof XMLSerializer === "undefined") return;
    const raw = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([raw], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shishu-${templateId}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    completeActivity("arts", `svg-${templateId}`, 1);
  };

  const activeMix = COLOR_MIXES[mixIdx % COLOR_MIXES.length];

  const triggerNote = (idx: number) => {
    const n = XYLOPHONE_NOTES[idx];
    if (!n) return;
    setActiveNoteIdx(idx);
    playTone(n.freq, "triangle", 0.5);
    completeActivity("arts", `note-${n.id}`, 1);
    const id = setTimeout(() => setActiveNoteIdx((cur) => (cur === idx ? null : cur)), 240);
    timersRef.current.push(id);
  };

  const playMelody = (notes: number[], melodyId: string) => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current = [];
    notes.forEach((nIdx, step) => {
      const id = setTimeout(() => triggerNote(nIdx), step * 360);
      timersRef.current.push(id);
    });
    completeActivity("arts", `melody-${melodyId}`, 2);
  };

  return (
    <main dir={isRtl(lang) ? "rtl" : "ltr"} className="min-h-screen px-4 sm:px-6 pb-16">
      <HubHeader
        title={tHub("artsTitle", lang)}
        subtitle={tHub("artsDesc", lang)}
        subject="arts"
        lang={lang}
        setLang={setLang}
      />

      <div className="max-w-5xl mx-auto space-y-5">
        {/* Tabs */}
        <nav aria-label="Arts sections" className="flex flex-wrap gap-2 print:hidden">
          {(
            [
              { id: "coloring", key: "tabColoring", emoji: "🖌️" },
              { id: "mixing", key: "tabMixing", emoji: "🎨" },
              { id: "music", key: "tabMusic", emoji: "🎵" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={tab === item.id}
              className={`px-4 min-h-[44px] rounded-2xl text-sm font-semibold flex items-center gap-2 transition duration-gentle ${
                tab === item.id
                  ? "bg-primary text-white shadow-sm"
                  : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
              }`}
            >
              <span aria-hidden>{item.emoji}</span>
              <span className={scriptClass(tHub(item.key, lang))}>{tHub(item.key, lang)}</span>
            </button>
          ))}
        </nav>

        {/* Tab 1: Interactive Vector Coloring */}
        {tab === "coloring" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-4 print:hidden">
              <div className="card space-y-3">
                <h2 className="text-sm font-bold text-muted uppercase tracking-wide">
                  {L(activeTemplate.title, lang)}
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {COLORING_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplateId(tpl.id)}
                      className={`rounded-2xl p-3 text-left flex items-center gap-2 text-sm font-semibold transition duration-gentle ${
                        templateId === tpl.id
                          ? "bg-primary text-white"
                          : "bg-bg text-text ring-1 ring-text/10 hover:bg-surface"
                      }`}
                    >
                      <span aria-hidden className="text-xl">{tpl.emoji}</span>
                      <span className={`truncate ${scriptClass(L(tpl.title, lang))}`}>
                        {L(tpl.title, lang)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="card space-y-3">
                <p className={`text-sm text-muted ${scriptClass(tHub("tapRegion", lang))}`}>
                  {tHub("tapRegion", lang)}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {ARTS_PALETTE.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`paint color ${hex}`}
                      aria-pressed={activeColor === hex}
                      onClick={() => setActiveColor(hex)}
                      className={`w-10 h-10 rounded-2xl transition duration-gentle ${
                        activeColor === hex
                          ? "ring-4 ring-text/40 scale-110"
                          : "ring-1 ring-text/15"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={resetTemplate}
                    className="px-4 min-h-[42px] rounded-xl bg-bg ring-1 ring-text/15 text-sm font-semibold"
                  >
                    {tHub("clearCanvas", lang)}
                  </button>
                  <button
                    type="button"
                    onClick={downloadSvg}
                    className="px-4 min-h-[42px] rounded-xl bg-primary text-white text-sm font-semibold"
                  >
                    ⬇ {tHub("downloadSvg", lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== "undefined") window.print();
                    }}
                    className="px-4 min-h-[42px] rounded-xl bg-surface ring-1 ring-text/15 text-sm font-semibold"
                  >
                    🖨️ {tHub("printPdf", lang)}
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 card flex flex-col items-center justify-center p-4 sm:p-6">
              <div className="w-full max-w-[380px] rounded-3xl overflow-hidden border border-text/15 bg-white">
                <ColoringIllustration
                  id={templateId}
                  regionColors={currentFills}
                  onRegionClick={handleRegionClick}
                  svgRef={svgRef}
                />
              </div>
            </div>
          </section>
        )}

        {/* Tab 2: Color Mixing Lab */}
        {tab === "mixing" && (
          <section className="card max-w-3xl space-y-5">
            <p className={`text-sm text-muted ${scriptClass(tHub("mixColors", lang))}`}>
              {tHub("mixColors", lang)}
            </p>

            <div className="flex flex-wrap gap-2">
              {COLOR_MIXES.map((mix, idx) => (
                <button
                  key={mix.id}
                  type="button"
                  onClick={() => {
                    setMixIdx(idx);
                    speak(L(mix.result.name, lang), lang);
                    completeActivity("arts", mix.id, 1);
                  }}
                  className={`px-4 min-h-[44px] rounded-2xl text-sm font-semibold flex items-center gap-2 ${
                    mixIdx === idx
                      ? "bg-primary text-white"
                      : "bg-bg text-text ring-1 ring-text/10"
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full ring-1 ring-black/20"
                    style={{ backgroundColor: mix.a.hex }}
                  />
                  <span>+</span>
                  <span
                    className="w-4 h-4 rounded-full ring-1 ring-black/20"
                    style={{ backgroundColor: mix.b.hex }}
                  />
                  <span>= {L(mix.result.name, lang)}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 bg-bg rounded-3xl p-6">
              <div className="flex flex-col items-center gap-2">
                <span
                  className="w-16 h-16 rounded-full shadow-sm ring-2 ring-text/15"
                  style={{ backgroundColor: activeMix.a.hex }}
                />
                <span className="text-sm font-bold">{L(activeMix.a.name, lang)}</span>
              </div>
              <span className="text-2xl font-bold text-muted">+</span>
              <div className="flex flex-col items-center gap-2">
                <span
                  className="w-16 h-16 rounded-full shadow-sm ring-2 ring-text/15"
                  style={{ backgroundColor: activeMix.b.hex }}
                />
                <span className="text-sm font-bold">{L(activeMix.b.name, lang)}</span>
              </div>
              <span className="text-2xl font-bold text-muted">=</span>
              <div className="flex flex-col items-center gap-2">
                <span
                  className="w-20 h-20 rounded-full shadow-md ring-2 ring-text/20"
                  style={{ backgroundColor: activeMix.result.hex }}
                />
                <span className="text-base font-bold text-primary-dark">
                  {L(activeMix.result.name, lang)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#E8F3EE] rounded-2xl p-4">
              <p className={`text-sm font-semibold text-text ${scriptClass(L(activeMix.fact, lang))}`}>
                {L(activeMix.fact, lang)}
              </p>
              <button
                type="button"
                onClick={() => speak(L(activeMix.result.name, lang), lang)}
                className="px-4 min-h-[40px] rounded-xl bg-primary text-white text-sm font-semibold"
              >
                🔊 {tHub("hear", lang)}
              </button>
            </div>
          </section>
        )}

        {/* Tab 3: Music Xylophone & Rhythm Pad */}
        {tab === "music" && (
          <section className="card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className={`text-sm text-muted ${scriptClass(tHub("playNotes", lang))}`}>
                {tHub("playNotes", lang)}
              </p>
              <div className="flex flex-wrap gap-2">
                {MELODIES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => playMelody(m.notes, m.id)}
                    className="px-3.5 min-h-[40px] rounded-xl bg-[#FFF3F4] text-[#9E3945] ring-1 ring-[#EC7D88]/40 text-sm font-semibold"
                  >
                    🎶 {L(m.title, lang)}
                  </button>
                ))}
              </div>
            </div>

            {/* 8-bar rainbow xylophone */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 items-end pt-2">
              {XYLOPHONE_NOTES.map((n, idx) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => triggerNote(idx)}
                  style={{
                    backgroundColor: n.color,
                    height: `${188 - idx * 10}px`,
                  }}
                  className={`rounded-2xl text-white font-bold flex flex-col items-center justify-between py-3 px-2 shadow-sm transition duration-gentle active:scale-95 ${
                    activeNoteIdx === idx ? "ring-4 ring-text/40 scale-105" : ""
                  }`}
                >
                  <span className="text-lg">{n.note}</span>
                  <span className="text-[11px] opacity-90">{n.solfege}</span>
                </button>
              ))}
            </div>

            {/* Gentle rhythm pads */}
            <div className="grid grid-cols-2 gap-3 max-w-md pt-2">
              <button
                type="button"
                onClick={() => {
                  playTone(130, "sine", 0.25);
                  completeActivity("arts", "drum-soft", 1);
                }}
                className="min-h-[56px] rounded-2xl bg-bg ring-1 ring-text/15 font-bold text-text hover:bg-surface active:scale-95 transition duration-gentle"
              >
                🥁 Soft Drum
              </button>
              <button
                type="button"
                onClick={() => {
                  playTone(880, "square", 0.08);
                  completeActivity("arts", "drum-claves", 1);
                }}
                className="min-h-[56px] rounded-2xl bg-bg ring-1 ring-text/15 font-bold text-text hover:bg-surface active:scale-95 transition duration-gentle"
              >
                🪵 Wood Claves
              </button>
            </div>
          </section>
        )}

        <section className="rounded-2xl bg-[#FFF3F4] border border-[#EC7D88]/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-text">🎨 Printable Art, Coloring &amp; Craft Packs (300 sheets)</p>
            <p className="text-xs text-muted">Drawing &amp; Coloring (100), Cut &amp; Glue (100), Pre-Writing Lines &amp; Mazes (100).</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/printables?cat=drawing-coloring" className="rounded-full px-3 h-9 bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg">Coloring 100</Link>
            <Link href="/printables?cat=cut-and-glue" className="rounded-full px-3 h-9 bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg">Cut &amp; Glue 100</Link>
            <Link href="/printables?cat=fine-motor" className="rounded-full px-3 h-9 bg-primary text-white text-xs font-bold inline-flex items-center hover:bg-primary-dark">Lines &amp; Mazes 100 →</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
