"use client";

import { useMemo, useState } from "react";
import {
  playSoundChime,
  playSoundPop,
  speakIfEnabled,
} from "@/lib/artsAudio";
import {
  COLOR_ALCHEMIST_TARGETS,
  COLOR_MIXES,
  COLOR_MIX_MATRIX,
  PAINT_BASES,
  type ColorMixOutcome,
  type ColorTemp,
  type MixedColorId,
  type PaintBaseId,
} from "@/lib/artsData";
import { mixPigments } from "@/lib/artsEngine";
import { L, isRtl, scriptClass, tHub, type HubLang } from "@/lib/hubI18n";

export type ArtsColorLabProps = {
  lang: HubLang;
  mixesDiscovered: string[];
  completedQuestIds: string[];
  onRecordColorMix: (resultId: string) => void;
  onRecordQuestSolved: (questId: string) => void;
  onCompleteActivity: (activityId: string, stars?: number) => void;
};

const RECIPE_TO_BASES: Record<string, [PaintBaseId, PaintBaseId]> = {
  "mix-orange": ["red", "yellow"],
  "mix-green": ["blue", "yellow"],
  "mix-purple": ["red", "blue"],
  "mix-pink": ["red", "white"],
};

export default function ArtsColorLab({
  lang,
  mixesDiscovered,
  completedQuestIds,
  onRecordColorMix,
  onRecordQuestSolved,
  onCompleteActivity,
}: ArtsColorLabProps) {
  const [paintA, setPaintA] = useState<PaintBaseId>("red");
  const [paintB, setPaintB] = useState<PaintBaseId>("yellow");
  const [recipeIdx, setRecipeIdx] = useState<number>(0);

  // Color Alchemist Quest state (start on index 1 = Green so Red+Yellow initial cauldron is a fresh puzzle)
  const [questIdx, setQuestIdx] = useState<number>(1);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [questStatus, setQuestStatus] = useState<"idle" | "solved" | "retry">("idle");

  const outcome = mixPigments(paintA, paintB);
  const baseA = PAINT_BASES.find((p) => p.id === paintA) ?? PAINT_BASES[0];
  const baseB = PAINT_BASES.find((p) => p.id === paintB) ?? PAINT_BASES[1];

  const targetByResultId = useMemo(() => {
    const map = new Map<MixedColorId, ColorMixOutcome>();
    for (const entry of Object.values(COLOR_MIX_MATRIX)) {
      map.set(entry.resultId, entry);
    }
    return map;
  }, []);

  const currentQuest = COLOR_ALCHEMIST_TARGETS[questIdx % COLOR_ALCHEMIST_TARGETS.length];
  const targetOutcome = targetByResultId.get(currentQuest.targetId);

  const tempLabel = (temp: ColorTemp): string => {
    if (temp === "warm") return tHub("tempWarm", lang);
    if (temp === "cool") return tHub("tempCool", lang);
    return tHub("tempNeutral", lang);
  };

  const tempBadgeStyle = (temp: ColorTemp): string => {
    if (temp === "warm") return "bg-[#FFF3E6] text-[#9E4B16] ring-[#F77F00]/40";
    if (temp === "cool") return "bg-[#E8F4FA] text-[#1D5B79] ring-[#2A6F97]/35";
    return "bg-bg text-muted ring-text/15";
  };

  const handleMixChange = (nextA: PaintBaseId, nextB: PaintBaseId) => {
    playSoundPop();
    setPaintA(nextA);
    setPaintB(nextB);
    const res = mixPigments(nextA, nextB);
    onRecordColorMix(res.resultId);
    if (questStatus !== "solved" && res.resultId === currentQuest.targetId) {
      setQuestStatus("solved");
      playSoundChime(true);
      onRecordQuestSolved(`alchemist-${currentQuest.targetId}`);
    } else if (questStatus === "retry") {
      setQuestStatus("idle");
    }
  };

  const handleCheckQuest = () => {
    if (questStatus === "solved") return;
    if (outcome.resultId === currentQuest.targetId) {
      setQuestStatus("solved");
      playSoundChime(true);
      onRecordQuestSolved(`alchemist-${currentQuest.targetId}`);
    } else {
      setQuestStatus("retry");
      playSoundChime(false);
    }
  };

  const handleNextQuest = () => {
    playSoundPop();
    setQuestIdx((i) => (i + 1) % COLOR_ALCHEMIST_TARGETS.length);
    setShowHint(false);
    setQuestStatus("idle");
  };

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive 2-Paint Mixing Cauldron */}
        <div className="lg:col-span-7 card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("cauldronTitle", lang))}`}>
                🧪 {tHub("cauldronTitle", lang)}
              </h2>
              <p className={`text-sm text-muted ${scriptClass(tHub("mixColors", lang))}`}>
                {tHub("mixColors", lang)}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E8F3EE] text-primary-dark text-xs font-bold ring-1 ring-primary/25 ${scriptClass(tHub("mixesDiscoveredLabel", lang))}`}
            >
              <span>{tHub("mixesDiscoveredLabel", lang)}:</span>
              <span dir="ltr" className="inline-block">
                {mixesDiscovered.length}/15
              </span>
            </span>
          </div>

          {/* Paint A & Paint B Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-bg p-3.5 space-y-2.5 ring-1 ring-text/10">
              <p className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tHub("paintALabel", lang))}`}>
                {tHub("paintALabel", lang)}: <span className="text-text">{L(baseA.name, lang)}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {PAINT_BASES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`${tHub("paintALabel", lang)} ${L(p.name, lang)}`}
                    aria-pressed={paintA === p.id}
                    onClick={() => handleMixChange(p.id, paintB)}
                    className={`w-11 h-11 rounded-full transition duration-gentle ${
                      paintA === p.id
                        ? "ring-4 ring-text/50 scale-110"
                        : "ring-2 ring-text/15 hover:scale-105"
                    }`}
                    style={{ backgroundColor: p.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-bg p-3.5 space-y-2.5 ring-1 ring-text/10">
              <p className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tHub("paintBLabel", lang))}`}>
                {tHub("paintBLabel", lang)}: <span className="text-text">{L(baseB.name, lang)}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {PAINT_BASES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`${tHub("paintBLabel", lang)} ${L(p.name, lang)}`}
                    aria-pressed={paintB === p.id}
                    onClick={() => handleMixChange(paintA, p.id)}
                    className={`w-11 h-11 rounded-full transition duration-gentle ${
                      paintB === p.id
                        ? "ring-4 ring-text/50 scale-110"
                        : "ring-2 ring-text/15 hover:scale-105"
                    }`}
                    style={{ backgroundColor: p.hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Cauldron Visual Equation */}
          <div className="flex flex-wrap items-center justify-center gap-4 bg-bg rounded-3xl p-5">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className="w-14 h-14 rounded-full shadow-sm ring-2 ring-text/15"
                style={{ backgroundColor: baseA.hex }}
              />
              <span className={`text-xs font-bold text-text ${scriptClass(L(baseA.name, lang))}`}>
                {L(baseA.name, lang)}
              </span>
            </div>

            <span className="text-2xl font-bold text-muted">+</span>

            <div className="flex flex-col items-center gap-1.5">
              <span
                className="w-14 h-14 rounded-full shadow-sm ring-2 ring-text/15"
                style={{ backgroundColor: baseB.hex }}
              />
              <span className={`text-xs font-bold text-text ${scriptClass(L(baseB.name, lang))}`}>
                {L(baseB.name, lang)}
              </span>
            </div>

            <span className="text-2xl font-bold text-muted">=</span>

            <div className="flex flex-col items-center gap-1.5">
              <span
                className="w-20 h-20 rounded-full shadow-md ring-2 ring-text/20 transition-colors duration-gentle"
                style={{ backgroundColor: outcome.hex }}
              />
              <span className={`text-base font-bold text-primary-dark ${scriptClass(L(outcome.name, lang))}`}>
                {L(outcome.name, lang)}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ring-1 ${tempBadgeStyle(outcome.temp)}`}
              >
                {tempLabel(outcome.temp)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#E8F3EE] rounded-2xl p-4">
            <p className={`text-sm font-semibold text-text ${scriptClass(L(outcome.fact, lang))}`}>
              {L(outcome.fact, lang)}
            </p>
            <button
              type="button"
              onClick={() => speakIfEnabled(L(outcome.name, lang), lang)}
              className="px-4 min-h-[44px] rounded-xl bg-primary text-white text-sm font-semibold shrink-0"
            >
              🔊 {tHub("hear", lang)}
            </button>
          </div>
        </div>

        {/* Right: Color Alchemist Quest + Classic Color Recipes */}
        <div className="lg:col-span-5 space-y-5">
          {/* Color Alchemist Quest */}
          <div className="card space-y-4 ring-2 ring-[#F4C430]/40 bg-[#FFFEFA]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("colorAlchemistTitle", lang))}`}>
                ✨ {tHub("colorAlchemistTitle", lang)}
              </h2>
              <span dir="ltr" className="inline-block text-xs font-bold text-muted">
                {completedQuestIds.filter((id) => id.startsWith("alchemist-")).length}/
                {COLOR_ALCHEMIST_TARGETS.length}
              </span>
            </div>

            {targetOutcome && (
              <div className="rounded-2xl bg-bg p-4 flex items-center gap-4">
                <span
                  className="w-14 h-14 rounded-full shrink-0 shadow-sm ring-2 ring-text/20"
                  style={{ backgroundColor: targetOutcome.hex }}
                />
                <div className="min-w-0">
                  <p className={`text-xs font-semibold text-muted ${scriptClass(tHub("alchemistPromptPrefix", lang))}`}>
                    {tHub("alchemistPromptPrefix", lang)}
                  </p>
                  <p className={`text-lg font-bold text-text ${scriptClass(L(targetOutcome.name, lang))}`}>
                    {L(targetOutcome.name, lang)}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCheckQuest}
                className="btn-primary min-h-[44px] px-4 py-2 text-sm"
              >
                {tHub("check", lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  playSoundPop();
                  setShowHint((v) => !v);
                }}
                aria-pressed={showHint}
                className="px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-xs font-semibold"
              >
                💡 {tHub("alchemistHintBtn", lang)}
              </button>
              <button
                type="button"
                onClick={handleNextQuest}
                className={`px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-xs font-semibold ${scriptClass(tHub("alchemistNewQuest", lang))}`}
              >
                {tHub("alchemistNewQuest", lang)} {isRtl(lang) ? "←" : "→"}
              </button>
            </div>

            {showHint && (
              <p className={`text-xs text-muted bg-[#FFF9EB] rounded-2xl p-3 ring-1 ring-[#F4C430]/40 ${scriptClass(L(currentQuest.hint, lang))}`}>
                💡 {L(currentQuest.hint, lang)}
              </p>
            )}

            {questStatus === "solved" && (
              <div role="status" className="rounded-2xl bg-[#E8F3EE] p-3 text-sm font-bold text-primary-dark flex flex-wrap items-center justify-between gap-2">
                <span>🎉 {tHub("greatJob", lang)}</span>
                <button
                  type="button"
                  onClick={handleNextQuest}
                  className={`px-3 min-h-[36px] rounded-xl bg-primary text-white text-xs font-semibold ${scriptClass(tHub("next", lang))}`}
                >
                  {tHub("next", lang)} {isRtl(lang) ? "←" : "→"}
                </button>
              </div>
            )}

            {questStatus === "retry" && (
              <p role="status" className="rounded-2xl bg-[#FFF5E8] p-3 text-xs font-semibold text-[#9E4B16]">
                {tHub("tryAgain", lang)}
              </p>
            )}
          </div>

          {/* Classic Color Recipes */}
          <div className="card space-y-3">
            <h2 className={`text-base font-bold text-text ${scriptClass(tHub("classicRecipesTitle", lang))}`}>
              🎨 {tHub("classicRecipesTitle", lang)}
            </h2>
            <div className="flex flex-wrap gap-2">
              {COLOR_MIXES.map((mix, idx) => (
                <button
                  key={mix.id}
                  type="button"
                  aria-pressed={recipeIdx === idx}
                  onClick={() => {
                    setRecipeIdx(idx);
                    const pair = RECIPE_TO_BASES[mix.id];
                    if (pair) {
                      handleMixChange(pair[0], pair[1]);
                    }
                    speakIfEnabled(L(mix.result.name, lang), lang);
                    onCompleteActivity(mix.id, 1);
                  }}
                  className={`px-3.5 min-h-[44px] rounded-2xl text-sm font-semibold flex items-center gap-2 transition duration-gentle ${
                    recipeIdx === idx
                      ? "bg-primary text-white"
                      : "bg-bg text-text ring-1 ring-text/10 hover:bg-surface"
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
          </div>
        </div>
      </div>
    </section>
  );
}
