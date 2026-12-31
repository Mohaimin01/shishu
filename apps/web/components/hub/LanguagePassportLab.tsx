"use client";

import { useEffect, useMemo, useState } from "react";
import { EXPLORE_LANGS, isRtl, L, scriptClass, tHub, type HubLang } from "@/lib/hubI18n";
import {
  CONCEPT_DETAILS,
  LANGUAGE_BADGES,
  LANGUAGE_CARDS,
  LANGUAGE_STAMPS,
  type LanguageBadgeId,
  type LanguageStampId,
} from "@/lib/languageData";
import {
  computeMasteryStage,
  getDueReviewConceptIds,
  type MasteryStage,
  type WordMasteryEntry,
} from "@/lib/languageEngine";
import { tLang } from "@/lib/languageI18n";

function stageLabel(stage: MasteryStage, lang: HubLang): string {
  switch (stage) {
    case "sprouting":
      return tLang("stageSprouting", lang);
    case "blooming":
      return tLang("stageBlooming", lang);
    case "mastered":
      return tLang("stageMastered", lang);
    default:
      return tLang("stageNew", lang);
  }
}

export type LanguagePassportLabProps = {
  lang: HubLang;
  activeTarget: HubLang;
  nowMs: number;
  practicedCardIds: string[];
  wordMastery: Record<string, WordMasteryEntry>;
  unlockedStamps: LanguageStampId[];
  unlockedBadges: LanguageBadgeId[];
  onSpeak: (text: string, targetLang?: HubLang, rate?: number) => boolean;
  onChime: (success: boolean) => void;
  onPop: () => void;
  onGentleReview: (
    targetLang: HubLang,
    cardId: string,
    remembered: boolean,
    now: number,
  ) => void;
};

export default function LanguagePassportLab({
  lang,
  activeTarget,
  nowMs,
  practicedCardIds,
  wordMastery,
  unlockedStamps,
  unlockedBadges,
  onSpeak,
  onChime,
  onPop,
  onGentleReview,
}: LanguagePassportLabProps) {
  const dueIds = useMemo(
    () => getDueReviewConceptIds(wordMastery, LANGUAGE_CARDS, nowMs, activeTarget),
    [wordMastery, nowMs, activeTarget],
  );

  const [sessionQueue, setSessionQueue] = useState<string[]>(dueIds);
  const [revealed, setRevealed] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<"idle" | "remembered" | "rotated">(
    "idle",
  );

  // Reset local review session cleanly when target language changes
  useEffect(() => {
    setSessionQueue(dueIds);
    setRevealed(false);
    setReviewFeedback("idle");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTarget]);

  // Reconcile queue when dueIds grows (e.g. mount hydration) or shrinks (card mastered/reviewed)
  useEffect(() => {
    setSessionQueue((prev) => {
      const dueSet = new Set(dueIds);
      const kept = prev.filter((id) => dueSet.has(id));
      const keptSet = new Set(kept);
      const added = dueIds.filter((id) => !keptSet.has(id));
      if (kept.length === prev.length && added.length === 0) return prev;
      return [...kept, ...added];
    });
  }, [dueIds]);

  const frontCardId = sessionQueue[0] ?? null;
  const frontCard = useMemo(
    () =>
      frontCardId
        ? LANGUAGE_CARDS.find((c) => c.id === frontCardId) ?? null
        : null,
    [frontCardId],
  );

  const targetDir = isRtl(activeTarget) ? "rtl" : "ltr";
  const uiDir = isRtl(lang) ? "rtl" : "ltr";

  const handleRevealMeaning = () => {
    onPop();
    setRevealed(true);
    setReviewFeedback("idle");
  };

  const handleRemembered = () => {
    if (!frontCard) return;
    onChime(true);
    onGentleReview(activeTarget, frontCard.id, true, Date.now());
    setSessionQueue((prev) => prev.filter((id) => id !== frontCard.id));
    setRevealed(false);
    setReviewFeedback("remembered");
  };

  const handlePracticeAgain = () => {
    if (!frontCard) return;
    onPop();
    onGentleReview(activeTarget, frontCard.id, false, Date.now());
    setSessionQueue((prev) => {
      if (prev.length <= 1) return prev;
      return [...prev.slice(1), prev[0]];
    });
    setRevealed(false);
    setReviewFeedback("rotated");
  };

  const frontDetail = frontCard ? CONCEPT_DETAILS[frontCard.id] : undefined;
  const frontTargetWord = frontCard ? L(frontCard.words, activeTarget) : "";
  const frontNativeWord = frontCard ? L(frontCard.words, lang) : "";
  const frontPhonetic = frontDetail ? L(frontDetail.phonetic, activeTarget) : "";
  const formattedPhonetic = frontPhonetic
    ? frontPhonetic.startsWith("/")
      ? frontPhonetic
      : `/${frontPhonetic}/`
    : "";
  const frontEntry = frontCard ? wordMastery[`${activeTarget}:${frontCard.id}`] : undefined;
  const frontStage = computeMasteryStage(frontEntry?.reps ?? 0);
  const frontStageText = stageLabel(frontStage, lang);

  return (
    <section className="space-y-6">
      {/* 1. Gentle Spaced Review Card */}
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={`text-lg font-bold text-text ${scriptClass(tLang("gentleReviewTitle", lang))}`}>
            🌱 {tLang("gentleReviewTitle", lang)}
          </h2>
          <span className="px-3 py-1 rounded-full bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/30 text-xs font-bold">
            <span className={scriptClass(tLang("dueCountLabel", lang))}>
              {tLang("dueCountLabel", lang)}:
            </span>{" "}
            <span dir="ltr" className="inline-block">
              {sessionQueue.length}
            </span>
          </span>
        </div>

        {frontCard ? (
          <div className="rounded-3xl bg-bg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span aria-hidden className="text-4xl shrink-0">
                  {frontCard.emoji}
                </span>
                <div className="min-w-0 space-y-1">
                  <p
                    dir={targetDir}
                    className={`text-2xl sm:text-3xl font-extrabold text-text ${scriptClass(frontTargetWord)}`}
                  >
                    {frontTargetWord}
                  </p>
                  {formattedPhonetic && (
                    <p dir="ltr" className="text-sm font-semibold text-[#1E6F63]">
                      {formattedPhonetic}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full bg-surface ring-1 ring-text/10 text-xs font-bold text-muted ${scriptClass(frontStageText)}`}>
                  {frontStageText}
                </span>
                <button
                  type="button"
                  onClick={() => onSpeak(frontTargetWord, activeTarget, 0.85)}
                  aria-label={`${tHub("hear", lang)} ${frontTargetWord}`}
                  className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-2xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/35 flex items-center justify-center text-lg hover:bg-[#2A9D8F] hover:text-white"
                >
                  🔊
                </button>
              </div>
            </div>

            {revealed ? (
              <div className="rounded-2xl bg-surface p-4 ring-1 ring-text/10 space-y-3">
                <p dir={uiDir} className={`text-lg font-bold text-text ${scriptClass(frontNativeWord)}`}>
                  {frontNativeWord}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleRemembered}
                    className={`btn-primary min-h-[44px] px-5 text-sm ${scriptClass(tLang("rememberedBtn", lang))}`}
                  >
                    🌟 {tLang("rememberedBtn", lang)}
                  </button>
                  <button
                    type="button"
                    onClick={handlePracticeAgain}
                    className={`px-4 min-h-[44px] rounded-2xl bg-bg ring-1 ring-text/15 text-sm font-semibold text-text hover:bg-[#FFF5E8] ${scriptClass(tLang("practiceAgainBtn", lang))}`}
                  >
                    🌱 {tLang("practiceAgainBtn", lang)}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleRevealMeaning}
                className={`btn-primary min-h-[44px] px-5 text-sm ${scriptClass(tLang("showMeaningBtn", lang))}`}
              >
                👁️ {tLang("showMeaningBtn", lang)}
              </button>
            )}
          </div>
        ) : (
          <div className="rounded-3xl bg-[#F7FCFA] ring-1 ring-[#2A9D8F]/25 p-5 space-y-1.5">
            <p className={`text-base font-bold text-primary-dark ${scriptClass(tLang("reviewEmptyTitle", lang))}`}>
              🌸 {tLang("reviewEmptyTitle", lang)}
            </p>
            <p className={`text-xs sm:text-sm text-muted ${scriptClass(tLang("reviewEmptyDesc", lang))}`}>
              {tLang("reviewEmptyDesc", lang)}
            </p>
          </div>
        )}

        {reviewFeedback === "remembered" && (
          <p role="status" className={`rounded-2xl bg-[#E8F3EE] px-4 py-2.5 text-sm font-bold text-primary-dark ${scriptClass(tHub("greatJob", lang))}`}>
            ⭐ {tHub("greatJob", lang)}
          </p>
        )}
        {reviewFeedback === "rotated" && (
          <p role="status" className={`rounded-2xl bg-[#FFF5E8] px-4 py-2.5 text-sm font-semibold text-[#9E4B16] ${scriptClass(tLang("practiceAgainMsg", lang))}`}>
            🌿 {tLang("practiceAgainMsg", lang)}
          </p>
        )}
      </div>

      {/* 2. 7-Language Progress Bars */}
      <div className="card space-y-4">
        <h2 className={`text-lg font-bold text-text ${scriptClass(tLang("langProgressTitle", lang))}`}>
          🌐 {tLang("langProgressTitle", lang)}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {EXPLORE_LANGS.map((info) => {
            const prefix = `${info.code}:`;
            const practicedCount = practicedCardIds.filter((id) =>
              id.startsWith(prefix),
            ).length;
            const masteredCount = Object.entries(wordMastery).filter(
              ([k, v]) => k.startsWith(prefix) && (v?.reps ?? 0) >= 3,
            ).length;
            const pct = Math.min(
              100,
              Math.round((practicedCount / LANGUAGE_CARDS.length) * 100),
            );

            return (
              <div
                key={info.code}
                className="rounded-2xl bg-bg p-3.5 ring-1 ring-text/10 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold">
                  <span className="flex items-center gap-1.5 text-text">
                    <span aria-hidden>{info.flag}</span>
                    <span className={scriptClass(info.native)}>{info.native}</span>
                  </span>
                  <span dir="ltr" className="text-xs font-semibold text-muted">
                    {practicedCount}/{LANGUAGE_CARDS.length}{" "}
                    <span className={scriptClass(tLang("exploredWordsCount", lang))}>
                      {tLang("exploredWordsCount", lang)}
                    </span>{" "}
                    · {masteredCount}{" "}
                    <span className={scriptClass(tLang("masteredWordsCount", lang))}>
                      {tLang("masteredWordsCount", lang)}
                    </span>
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={info.native}
                  aria-valuemin={0}
                  aria-valuemax={LANGUAGE_CARDS.length}
                  aria-valuenow={practicedCount}
                  className="h-2.5 rounded-full bg-surface ring-1 ring-text/10 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-[#2A9D8F] transition-all duration-gentle"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Passport Stamps (8) & Achievement Badges (8) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold text-text ${scriptClass(tLang("stampsTitle", lang))}`}>
              🛂 {tLang("stampsTitle", lang)}
            </h2>
            <span dir="ltr" className="text-xs font-bold text-muted">
              {unlockedStamps.length}/{LANGUAGE_STAMPS.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {LANGUAGE_STAMPS.map((stamp) => {
              const unlocked = unlockedStamps.includes(stamp.id);
              const labelText = L(stamp.label, lang);
              return (
                <div
                  key={stamp.id}
                  className={`rounded-2xl p-3 ring-1 flex items-center gap-2.5 ${
                    unlocked
                      ? "bg-[#EFFAF7] ring-[#2A9D8F]/40"
                      : "bg-bg ring-text/10 opacity-75"
                  }`}
                >
                  <span aria-hidden className="text-2xl shrink-0">
                    {unlocked ? stamp.emoji : "🔒"}
                  </span>
                  <div className="min-w-0">
                    <p className={`text-xs font-bold text-text truncate ${scriptClass(labelText)}`}>
                      {labelText}
                    </p>
                    <p className={`text-[10px] font-semibold text-muted ${scriptClass(unlocked ? tLang("earnedLabel", lang) : tLang("lockedLabel", lang))}`}>
                      {unlocked ? tLang("earnedLabel", lang) : tLang("lockedLabel", lang)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold text-text ${scriptClass(tLang("badgesTitle", lang))}`}>
              🏅 {tLang("badgesTitle", lang)}
            </h2>
            <span dir="ltr" className="text-xs font-bold text-muted">
              {unlockedBadges.length}/{LANGUAGE_BADGES.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LANGUAGE_BADGES.map((badge) => {
              const earned = unlockedBadges.includes(badge.id);
              const titleText = L(badge.title, lang);
              const descText = L(badge.desc, lang);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl p-3.5 space-y-1.5 ring-1 ${
                    earned
                      ? "bg-[#FFF9EB] ring-[#F4C430]/70"
                      : "bg-bg ring-text/10 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span aria-hidden className="text-2xl">
                      {earned ? badge.emoji : "🔒"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        earned
                          ? "bg-primary text-white"
                          : "bg-surface text-muted ring-1 ring-text/10"
                      } ${scriptClass(earned ? tLang("earnedLabel", lang) : tLang("lockedLabel", lang))}`}
                    >
                      {earned ? tLang("earnedLabel", lang) : tLang("lockedLabel", lang)}
                    </span>
                  </div>
                  <p className={`text-sm font-bold text-text ${scriptClass(titleText)}`}>
                    {titleText}
                  </p>
                  <p className={`text-xs text-muted ${scriptClass(descText)}`}>
                    {descText}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
