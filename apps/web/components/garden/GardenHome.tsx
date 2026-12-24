"use client";

import { STAGE_EMOJI, type GardenSummary, type Plant, type Subject } from "@shishu/core";
import GardenScene from "./GardenScene";
import { t } from "@/lib/gardenI18n";
import type { UiLang } from "@/lib/gardenStore";
import type { LangMeta } from "@/lib/lexicon";

const BN = /[\u0980-\u09FF]/;
const ICON: Record<Subject, string> = { language: "🗣️", science: "🔭", arts: "🎨" };

export default function GardenHome({ uiLang, setUiLang, seeds, summary, plants, roundsLeft, roundsMax, unlimitedPlay = true, onPlay, metas, native, target, setTarget, voiceNote }: {
  uiLang: UiLang;
  setUiLang: (l: UiLang) => void;
  seeds: number;
  summary: GardenSummary;
  plants: Plant[];
  roundsLeft: number;
  roundsMax: number;
  unlimitedPlay?: boolean;
  onPlay: (s: Subject) => void;
  metas: LangMeta[];
  native: string;
  target: string;
  setTarget: (c: string) => void;
  voiceNote: boolean;
}) {
  const goalReached = roundsLeft <= 0;
  const resting = goalReached && !unlimitedPlay;
  return (
    <main className="fixed inset-0 sky flex flex-col px-4 pt-3 pb-4 gap-3 overflow-hidden">
      <header className="flex items-center justify-between gap-2">
        <a href="./" aria-label="home" className="glass glass-btn w-11 h-11 rounded-full flex items-center justify-center text-lg">←</a>
        <a href="../explore/" aria-label="3D Wonder Lab" className="glass glass-btn h-11 px-3 rounded-full flex items-center gap-1 text-sm font-semibold">🪐 <span className="hidden sm:inline">3D</span></a>
        <div className="glass rounded-full p-1 flex" role="group" aria-label="language of the app">
          {(["bn", "en"] as UiLang[]).map((l) => (
            <button key={l} onClick={() => setUiLang(l)} aria-pressed={uiLang === l}
              className={`px-4 min-h-[40px] rounded-full text-base font-semibold ${l === "bn" ? "font-bengali" : ""} ${uiLang === l ? "bg-white/25" : "opacity-70"}`}>
              {l === "bn" ? "বাংলা" : "English"}
            </button>
          ))}
        </div>
        <span className="glass rounded-full px-3 h-11 flex items-center gap-1 text-lg font-semibold" aria-label={`${seeds} ${t("seeds", uiLang)}`}>⭐ {seeds}</span>
      </header>

      <div className="text-center">
        <h1 className="text-2xl font-bold font-bengali">🌱 {t("title", uiLang)}</h1>
        <p className="text-xs opacity-80 font-bengali">{t("tagline", uiLang)}</p>
      </div>

      <GardenScene plants={plants} label={t("title", uiLang)} />

      <div className="glass rounded-2xl px-3 py-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-bengali">{t("roundsLeft", uiLang)}</span>
        <span aria-label={`${roundsLeft} / ${roundsMax}`} className="flex gap-1.5 text-xl">
          {Array.from({ length: roundsMax }, (_, n) => <span key={n} aria-hidden>{n < roundsLeft ? "💧" : "🌙"}</span>)}
        </span>
        <label className="flex items-center gap-2">
          <span className="font-bengali">{t("iLearn", uiLang)}</span>
          <select value={target} onChange={(e) => setTarget(e.target.value)} aria-label={t("iLearn", uiLang)}
            className="min-h-[40px] rounded-xl bg-white/15 px-2 text-white border border-white/20 [&>option]:text-black">
            {metas.filter((m) => m.code !== native).map((m) => <option key={m.code} value={m.code}>{m.nativeName}</option>)}
          </select>
        </label>
      </div>

      <section className="flex-1 min-h-0 grid grid-rows-3 gap-3">
        {(["language", "science", "arts"] as Subject[]).map((s) => {
          const sum = summary[s];
          return (
            <div key={s} className="glass rounded-3xl px-4 py-1.5 flex items-center gap-3 min-h-0">
              <span aria-hidden className="text-3xl">{ICON[s]}</span>
              <div className="flex-1 min-w-0">
                <h2 className={`text-lg font-bold ${BN.test(t(s, uiLang)) ? "font-bengali" : ""}`}>{t(s, uiLang)}</h2>
                <p className="text-base flex flex-wrap gap-x-2 gap-y-0 opacity-95" aria-label="garden">
                  {sum.stages.map((n, k) => n > 0 && <span key={k} title={t("stages", uiLang) as string}>{STAGE_EMOJI[k]}{n}</span>)}
                  {sum.stages.every((n) => n === 0) && <span className="opacity-60">🫘 {sum.total}</span>}
                  {sum.thirsty > 0 && <span className="font-bengali">💧{sum.thirsty} {t("thirsty", uiLang)}</span>}
                </p>
              </div>
              <button onClick={() => onPlay(s)} disabled={resting}
                className="glass-btn rounded-2xl px-5 min-h-[48px] text-lg font-bold font-bengali bg-[#7fe3a8] text-[#0b1230] disabled:opacity-40">
                {t("start", uiLang)}
              </button>
            </div>
          );
        })}
      </section>

      <p className="text-center text-sm font-bengali opacity-90" role="status">
        {resting ? t("rest", uiLang) : goalReached ? t("goalReached", uiLang) : t("growTip", uiLang)}
        {voiceNote && !resting && <><br /><span className="opacity-70">{t("noVoice", uiLang)}</span></>}
      </p>
    </main>
  );
}
