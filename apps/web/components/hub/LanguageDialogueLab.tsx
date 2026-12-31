"use client";

import { useEffect, useMemo, useState } from "react";
import { isRtl, L, scriptClass, tHub, type HubLang } from "@/lib/hubI18n";
import {
  CULTURAL_MISSIONS,
  SENTENCE_EXERCISES,
  type ActflStandardId,
  type LanguageThemeId,
  type LanguageTier,
} from "@/lib/languageData";
import {
  buildTileBank,
  checkSentenceOrder,
  type SentenceCheckResult,
} from "@/lib/languageEngine";
import { tLang } from "@/lib/languageI18n";

type DialogueSubMode = "sentence" | "culture";

export type LanguageDialogueLabProps = {
  lang: HubLang;
  activeTarget: HubLang;
  tier: LanguageTier;
  theme: LanguageThemeId | "all";
  quietMode: boolean;
  soundEnabled: boolean;
  completedSentenceIds: string[];
  completedMissionIds: string[];
  onSpeak: (text: string, targetLang?: HubLang, rate?: number) => boolean;
  onChime: (success: boolean) => void;
  onPop: () => void;
  onSentenceSolved: (targetLang: HubLang, sentenceId: string) => void;
  onMissionSolved: (missionId: string) => void;
};

function actflLabel(id: ActflStandardId, lang: HubLang): string {
  switch (id) {
    case "communication":
      return tLang("actflCommunication", lang);
    case "cultures":
      return tLang("actflCultures", lang);
    case "connections":
      return tLang("actflConnections", lang);
    case "comparisons":
      return tLang("actflComparisons", lang);
    case "communities":
      return tLang("actflCommunities", lang);
  }
}

export default function LanguageDialogueLab({
  lang,
  activeTarget,
  tier,
  theme,
  quietMode,
  soundEnabled,
  completedSentenceIds,
  completedMissionIds,
  onSpeak,
  onChime,
  onPop,
  onSentenceSolved,
  onMissionSolved,
}: LanguageDialogueLabProps) {
  const [subMode, setSubMode] = useState<DialogueSubMode>("sentence");

  // Sentence Builder state
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [placedTileIds, setPlacedTileIds] = useState<string[]>([]);
  const [sentenceCheck, setSentenceCheck] = useState<SentenceCheckResult | null>(null);

  // Cultural Missions state
  const [missionIdx, setMissionIdx] = useState(0);
  const [missionChoiceIdx, setMissionChoiceIdx] = useState<number | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [speakFailed, setSpeakFailed] = useState(false);

  // Reset round state cleanly whenever target language, tier, or theme changes
  useEffect(() => {
    setSentenceIdx(0);
    setPlacedTileIds([]);
    setSentenceCheck(null);
    setMissionIdx(0);
    setMissionChoiceIdx(null);
    setShowTranslation(false);
    setSpeakFailed(false);
  }, [activeTarget, tier, theme]);

  const orderedExercises = useMemo(() => {
    const matching = SENTENCE_EXERCISES.filter((ex) => ex.tier === tier);
    const others = SENTENCE_EXERCISES.filter((ex) => ex.tier !== tier);
    return [...matching, ...others];
  }, [tier]);

  const activeExercise =
    orderedExercises[sentenceIdx % orderedExercises.length] ?? SENTENCE_EXERCISES[0];

  const targetTokens = activeExercise.tokens[activeTarget] ?? activeExercise.tokens.en;
  const targetDistractors =
    activeExercise.distractors[activeTarget] ?? activeExercise.distractors.en;

  const tileBank = useMemo(
    () => buildTileBank(targetTokens, targetDistractors, sentenceIdx + 1),
    [targetTokens, targetDistractors, sentenceIdx],
  );

  const placedTiles = useMemo(
    () =>
      placedTileIds
        .map((id) => tileBank.find((tile) => tile.tileId === id))
        .filter((tile): tile is NonNullable<typeof tile> => Boolean(tile)),
    [placedTileIds, tileBank],
  );

  const remainingTiles = useMemo(
    () => tileBank.filter((tile) => !placedTileIds.includes(tile.tileId)),
    [tileBank, placedTileIds],
  );

  const orderedMissions = useMemo(() => {
    const matching = CULTURAL_MISSIONS.filter((m) => m.tier === tier);
    const others = CULTURAL_MISSIONS.filter((m) => m.tier !== tier);
    return [...matching, ...others];
  }, [tier]);

  const activeMission =
    orderedMissions[missionIdx % orderedMissions.length] ?? CULTURAL_MISSIONS[0];

  const targetDir = isRtl(activeTarget) ? "rtl" : "ltr";
  const uiDir = isRtl(lang) ? "rtl" : "ltr";
  const showVisualFallback = quietMode || !soundEnabled || speakFailed;

  const isSentenceAlreadySolved = completedSentenceIds.includes(
    `${activeTarget}:${activeExercise.id}`,
  );

  const isMissionAlreadySolved = completedMissionIds.includes(activeMission.id);
  const isMissionSolved =
    missionChoiceIdx === activeMission.answerIndex || isMissionAlreadySolved;

  const handlePlaceTile = (tileId: string, text: string) => {
    if (placedTileIds.includes(tileId)) return;
    onPop();
    onSpeak(text, activeTarget, 0.9);
    setPlacedTileIds((prev) => [...prev, tileId]);
    setSentenceCheck(null);
  };

  const handleRemoveTile = (tileId: string) => {
    onPop();
    setPlacedTileIds((prev) => prev.filter((id) => id !== tileId));
    setSentenceCheck(null);
  };

  const handleUndoTile = () => {
    if (placedTileIds.length === 0) return;
    onPop();
    setPlacedTileIds((prev) => prev.slice(0, -1));
    setSentenceCheck(null);
  };

  const handleResetSentence = () => {
    onPop();
    setPlacedTileIds([]);
    setSentenceCheck(null);
  };

  const handleCheckSentence = () => {
    const placedTexts = placedTiles.map((t) => t.text);
    const result = checkSentenceOrder(targetTokens, placedTexts);
    setSentenceCheck(result);
    if (result.correct) {
      onChime(true);
      onSentenceSolved(activeTarget, activeExercise.id);
      onSpeak(targetTokens.join(" "), activeTarget, 0.85);
    } else {
      onChime(false);
    }
  };

  const handleNextSentence = () => {
    onPop();
    setSentenceIdx((prev) => (prev + 1) % orderedExercises.length);
    setPlacedTileIds([]);
    setSentenceCheck(null);
  };

  const handleMissionSpeak = (text: string) => {
    const ok = onSpeak(text, activeTarget, 0.88);
    setSpeakFailed(!ok);
  };

  const handleMissionPick = (cIdx: number) => {
    if (isMissionSolved) return;
    setMissionChoiceIdx(cIdx);
    if (cIdx === activeMission.answerIndex) {
      onChime(true);
      onMissionSolved(activeMission.id);
    } else {
      onChime(false);
    }
  };

  const handleNextMission = () => {
    onPop();
    setMissionIdx((prev) => (prev + 1) % orderedMissions.length);
    setMissionChoiceIdx(null);
    setShowTranslation(false);
    setSpeakFailed(false);
  };

  return (
    <section className="space-y-5">
      {/* Sub-mode switcher */}
      <div
        role="group"
        aria-label={tLang("tabBuild", lang)}
        className="inline-flex flex-wrap rounded-2xl bg-surface p-1 ring-1 ring-text/10 gap-1"
      >
        <button
          type="button"
          onClick={() => {
            onPop();
            setSubMode("sentence");
          }}
          aria-pressed={subMode === "sentence"}
          className={`px-4 min-h-[44px] rounded-xl text-sm font-bold inline-flex items-center gap-2 transition duration-gentle ${
            subMode === "sentence"
              ? "bg-primary text-white shadow-sm"
              : "text-text hover:bg-bg"
          }`}
        >
          <span aria-hidden>🧩</span>
          <span className={scriptClass(tLang("subSentenceBuilder", lang))}>
            {tLang("subSentenceBuilder", lang)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onPop();
            setSubMode("culture");
          }}
          aria-pressed={subMode === "culture"}
          className={`px-4 min-h-[44px] rounded-xl text-sm font-bold inline-flex items-center gap-2 transition duration-gentle ${
            subMode === "culture"
              ? "bg-primary text-white shadow-sm"
              : "text-text hover:bg-bg"
          }`}
        >
          <span aria-hidden>🌍</span>
          <span className={scriptClass(tLang("subCulturalMissions", lang))}>
            {tLang("subCulturalMissions", lang)}
          </span>
        </button>
      </div>

      {/* Sub-Mode 1: Sentence & Phrase Builder */}
      {subMode === "sentence" && (
        <div className="card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/30 text-xs font-bold">
                {activeExercise.cefr}
              </span>
              <span dir="ltr" className="text-xs font-bold text-muted">
                {(sentenceIdx % orderedExercises.length) + 1}/{orderedExercises.length}
              </span>
              {isSentenceAlreadySolved && (
                <span
                  aria-label={tHub("completed", lang)}
                  className="px-2.5 py-0.5 rounded-full bg-[#E8F3EE] text-primary-dark ring-1 ring-primary/30 text-xs font-bold"
                >
                  ✓
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSpeak(targetTokens.join(" "), activeTarget, 0.85)}
                className="px-3.5 min-h-[44px] rounded-xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/35 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
              >
                <span aria-hidden>🔊</span>
                <span className={scriptClass(tLang("hearSentenceBtn", lang))}>
                  {tLang("hearSentenceBtn", lang)}
                </span>
              </button>
              <button
                type="button"
                onClick={handleNextSentence}
                className={`px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-xs sm:text-sm font-bold text-primary ${scriptClass(tHub("next", lang))}`}
              >
                {tHub("next", lang)} {isRtl(lang) ? "←" : "→"}
              </button>
            </div>
          </div>

          {/* Prompt */}
          <div className="rounded-2xl bg-bg p-4 flex items-center gap-3">
            <span aria-hidden className="text-3xl shrink-0">
              {activeExercise.emoji}
            </span>
            <div className="space-y-0.5 min-w-0">
              <p className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tLang("sentencePromptLabel", lang))}`}>
                {tLang("sentencePromptLabel", lang)}
              </p>
              <p dir={uiDir} className={`text-base sm:text-lg font-bold text-text ${scriptClass(L(activeExercise.prompt, lang))}`}>
                {L(activeExercise.prompt, lang)}
              </p>
            </div>
          </div>

          {/* Sentence Strip (Target Direction!) */}
          <div className="space-y-2">
            <p className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tLang("yourSentenceLabel", lang))}`}>
              {tLang("yourSentenceLabel", lang)}
            </p>
            <div
              dir={targetDir}
              data-testid="sentence-strip"
              className="min-h-[76px] rounded-3xl bg-[#F7FCFA] border-2 border-dashed border-[#2A9D8F]/40 p-3 flex flex-wrap items-center gap-2"
            >
              {placedTiles.length === 0 ? (
                <span dir={uiDir} className={`text-xs sm:text-sm text-muted px-2 ${scriptClass(tLang("sentenceTapHint", lang))}`}>
                  {tLang("sentenceTapHint", lang)}
                </span>
              ) : (
                placedTiles.map((tile) => (
                  <button
                    key={tile.tileId}
                    type="button"
                    onClick={() => handleRemoveTile(tile.tileId)}
                    className={`min-h-[44px] px-4 rounded-2xl bg-[#2A9D8F] text-white text-base font-bold shadow-sm hover:brightness-95 active:scale-95 transition duration-gentle ${scriptClass(tile.text)}`}
                  >
                    {tile.text}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Word Tiles Bank (Target Direction!) */}
          <div className="space-y-2">
            <p className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tLang("wordBankLabel", lang))}`}>
              {tLang("wordBankLabel", lang)}
            </p>
            <div
              dir={targetDir}
              data-testid="word-tile-bank"
              className="min-h-[60px] rounded-2xl bg-bg p-3 flex flex-wrap items-center gap-2.5"
            >
              {remainingTiles.map((tile) => (
                <button
                  key={tile.tileId}
                  type="button"
                  onClick={() => handlePlaceTile(tile.tileId, tile.text)}
                  className={`min-h-[44px] px-4 rounded-2xl bg-surface text-text ring-1 ring-text/15 text-base font-bold hover:bg-[#EFFAF7] hover:ring-[#2A9D8F] active:scale-95 transition duration-gentle ${scriptClass(tile.text)}`}
                >
                  {tile.text}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCheckSentence}
              className={`btn-primary min-h-[44px] px-5 text-sm ${scriptClass(tLang("checkSentenceBtn", lang))}`}
            >
              {tLang("checkSentenceBtn", lang)}
            </button>
            <button
              type="button"
              onClick={handleUndoTile}
              disabled={placedTileIds.length === 0}
              className={`px-4 min-h-[44px] rounded-2xl bg-bg ring-1 ring-text/15 text-sm font-semibold disabled:opacity-50 ${scriptClass(tLang("undoBtn", lang))}`}
            >
              ↩ {tLang("undoBtn", lang)}
            </button>
            <button
              type="button"
              onClick={handleResetSentence}
              className={`px-4 min-h-[44px] rounded-2xl bg-bg ring-1 ring-text/15 text-sm font-semibold ${scriptClass(tLang("resetBtn", lang))}`}
            >
              {tLang("resetBtn", lang)}
            </button>
          </div>

          {/* Gentle Feedback & Comparison Gloss */}
          {sentenceCheck && !sentenceCheck.correct && (
            <div
              role="status"
              className={`rounded-2xl bg-[#FFF5E8] ring-1 ring-[#D4A373]/45 px-4 py-3 text-sm font-semibold text-[#9E4B16] ${scriptClass(
                sentenceCheck.feedback === "length"
                  ? tLang("sentenceNeedMore", lang)
                  : tLang("sentenceOrderHint", lang),
              )}`}
            >
              {sentenceCheck.feedback === "length"
                ? tLang("sentenceNeedMore", lang)
                : tLang("sentenceOrderHint", lang)}
            </div>
          )}

          {sentenceCheck?.correct && (
            <div
              role="status"
              className="rounded-2xl bg-[#E8F3EE] p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className={`text-sm font-bold text-primary-dark ${scriptClass(tLang("sentenceSolvedMsg", lang))}`}>
                  🌟 {tLang("sentenceSolvedMsg", lang)}
                </p>
                <button
                  type="button"
                  onClick={handleNextSentence}
                  className={`btn-primary min-h-[44px] px-4 text-xs sm:text-sm ${scriptClass(tHub("next", lang))}`}
                >
                  {tHub("next", lang)} {isRtl(lang) ? "←" : "→"}
                </button>
              </div>
              <p dir={targetDir} className={`text-lg font-extrabold text-text ${scriptClass(targetTokens.join(" "))}`}>
                {targetTokens.join(" ")}
              </p>
              <p dir={uiDir} className={`text-xs text-muted leading-relaxed ${scriptClass(L(activeExercise.gloss, lang))}`}>
                <strong>{tLang("comparisonGlossLabel", lang)}:</strong>{" "}
                {L(activeExercise.gloss, lang)}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Sub-Mode 2: Global Culture Quests */}
      {subMode === "culture" && (
        <div className="card space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-full bg-bg ring-1 ring-text/10 text-xs font-bold text-text ${scriptClass(L(activeMission.region, lang))}`}>
                📍 {L(activeMission.region, lang)}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/30 text-xs font-bold">
                {activeMission.cefr}
              </span>
              {activeMission.actfl.map((std) => {
                const lbl = actflLabel(std, lang);
                return (
                  <span
                    key={std}
                    className={`px-2.5 py-1 rounded-full bg-[#FFF9EB] text-[#7B5B00] ring-1 ring-[#F4C430]/40 text-[11px] font-semibold ${scriptClass(lbl)}`}
                  >
                    {lbl}
                  </span>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={showTranslation}
                onClick={() => {
                  onPop();
                  setShowTranslation((prev) => !prev);
                }}
                className={`px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-xs font-bold text-text ${scriptClass(
                  showTranslation
                    ? tLang("hideTranslation", lang)
                    : tLang("showTranslation", lang),
                )}`}
              >
                {showTranslation
                  ? tLang("hideTranslation", lang)
                  : tLang("showTranslation", lang)}
              </button>
              <button
                type="button"
                onClick={handleNextMission}
                className={`px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-xs font-bold text-primary ${scriptClass(tHub("next", lang))}`}
              >
                {tHub("next", lang)} {isRtl(lang) ? "←" : "→"}
              </button>
            </div>
          </div>

          <h2 className={`text-xl font-bold text-text flex items-center gap-2 ${scriptClass(L(activeMission.title, lang))}`}>
            <span aria-hidden className="text-3xl">
              {activeMission.emoji}
            </span>
            <span>{L(activeMission.title, lang)}</span>
          </h2>

          {showVisualFallback && (
            <div
              role="status"
              className="rounded-2xl bg-[#FFF9EB] ring-1 ring-[#F4C430]/55 px-4 py-2.5 text-xs font-semibold text-[#7B5B00] flex items-center gap-2"
            >
              <span aria-hidden>👁️</span>
              <span className={scriptClass(tLang("visualFallbackNotice", lang))}>
                {tLang("visualFallbackNotice", lang)}
              </span>
            </div>
          )}

          {/* Dialogue Turns (Target Direction!) */}
          <div className="space-y-3">
            {activeMission.dialogue.map((turn, idx) => {
              const turnText = turn.text[activeTarget] ?? turn.text.en;
              const turnPhonetic = turn.phonetic[activeTarget] ?? turn.phonetic.en;
              const l1Text = L(turn.text, lang);

              return (
                <div
                  key={`${activeMission.id}-turn-${idx}`}
                  dir={targetDir}
                  className="rounded-2xl bg-bg p-4 ring-1 ring-text/10 flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-surface text-xs font-bold text-[#1E6F63] ring-1 ring-[#2A9D8F]/25">
                      {turn.speaker}
                    </span>
                    <p className={`text-base sm:text-lg font-bold text-text ${scriptClass(turnText)}`}>
                      {turnText}
                    </p>
                    <p dir="ltr" className="text-xs font-semibold text-[#1E6F63]">
                      /{turnPhonetic}/
                    </p>
                    {showTranslation && (
                      <p dir={uiDir} className={`text-xs text-muted pt-1 ${scriptClass(l1Text)}`}>
                        {l1Text}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleMissionSpeak(turnText)}
                    aria-label={`${tHub("hear", lang)} ${turn.speaker}`}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-2xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/35 flex items-center justify-center text-lg shrink-0 hover:bg-[#2A9D8F] hover:text-white"
                  >
                    🔊
                  </button>
                </div>
              );
            })}
          </div>

          {/* Cultural Spotlight */}
          <div className="rounded-2xl bg-[#FFFDF6] ring-1 ring-[#D4A373]/35 p-4 space-y-1">
            <p className={`text-xs font-bold uppercase tracking-wide text-[#7B5B00] ${scriptClass(tLang("culturalNoteHeading", lang))}`}>
              ✨ {tLang("culturalNoteHeading", lang)}
            </p>
            <p dir={uiDir} className={`text-sm text-text leading-relaxed ${scriptClass(L(activeMission.culturalNote, lang))}`}>
              {L(activeMission.culturalNote, lang)}
            </p>
          </div>

          {/* 3-Choice Comprehension Check */}
          <div className="rounded-3xl bg-bg p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tLang("missionCheckHeading", lang))}`}>
                🎯 {tLang("missionCheckHeading", lang)}
              </p>
              {isMissionSolved && (
                <span className={`px-3 py-1 rounded-full bg-primary text-white text-xs font-bold ${scriptClass(tLang("missionSolvedBadge", lang))}`}>
                  ✓ {tLang("missionSolvedBadge", lang)}
                </span>
              )}
            </div>

            <p dir={uiDir} className={`text-base font-bold text-text ${scriptClass(L(activeMission.question, lang))}`}>
              {L(activeMission.question, lang)}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {activeMission.choices.map((choice, cIdx) => {
                const choiceText = L(choice, lang);
                const isPicked = missionChoiceIdx === cIdx;
                const isRight = cIdx === activeMission.answerIndex;
                return (
                  <button
                    key={`${activeMission.id}-choice-${cIdx}`}
                    type="button"
                    disabled={isMissionSolved}
                    onClick={() => handleMissionPick(cIdx)}
                    className={`min-h-[48px] rounded-2xl p-3 text-start text-sm font-semibold ring-1 transition duration-gentle ${
                      (isPicked && isRight) || (isMissionSolved && isRight)
                        ? "bg-[#E8F3EE] ring-primary text-primary-dark"
                        : isPicked
                          ? "bg-[#FFF5E8] ring-[#D4A373] text-[#9E4B16]"
                          : "bg-surface ring-text/15 hover:bg-white text-text"
                    } ${isMissionSolved && !isRight ? "opacity-60" : ""} ${scriptClass(choiceText)}`}
                  >
                    {choiceText}
                  </button>
                );
              })}
            </div>

            {missionChoiceIdx !== null &&
              missionChoiceIdx !== activeMission.answerIndex &&
              !isMissionAlreadySolved && (
                <p
                  role="status"
                  className={`rounded-2xl bg-[#FFF5E8] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#9E4B16] ${scriptClass(tLang("missionTryAgain", lang))}`}
                >
                  {tLang("missionTryAgain", lang)}
                </p>
              )}

            {isMissionSolved && (
              <div role="status" className="rounded-2xl bg-[#E8F3EE] p-3.5 space-y-1">
                <p className={`text-sm font-bold text-primary-dark ${scriptClass(tHub("greatJob", lang))}`}>
                  🌟 {tHub("greatJob", lang)}
                </p>
                <p dir={uiDir} className={`text-xs text-muted ${scriptClass(L(activeMission.why, lang))}`}>
                  {L(activeMission.why, lang)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
