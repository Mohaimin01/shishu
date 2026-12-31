"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isRtl, L, scriptClass, tHub, type HubLang } from "@/lib/hubI18n";
import {
  CONCEPT_DETAILS,
  LANGUAGE_CARDS,
  type LanguageCard,
  type LanguageThemeId,
  type LanguageTier,
} from "@/lib/languageData";
import {
  createMemoryDeck,
  evaluateMemoryPick,
  getQuizOptions,
} from "@/lib/languageEngine";
import { tLang } from "@/lib/languageI18n";

type GamesSubMode = "match" | "memory";

export type LanguageGamesLabProps = {
  lang: HubLang;
  activeTarget: HubLang;
  tier: LanguageTier;
  theme: LanguageThemeId | "all";
  cards: LanguageCard[];
  quietMode: boolean;
  soundEnabled: boolean;
  onSpeak: (text: string, targetLang?: HubLang, rate?: number) => boolean;
  onChime: (success: boolean) => void;
  onPop: () => void;
  onQuizOutcome: (
    targetLang: HubLang,
    cardId: string,
    correct: boolean,
    now: number,
  ) => void;
  onMemoryWin: (targetLang: HubLang, moves: number, pairCount: number) => void;
};

export default function LanguageGamesLab({
  lang,
  activeTarget,
  tier,
  theme,
  cards,
  quietMode,
  soundEnabled,
  onSpeak,
  onChime,
  onPop,
  onQuizOutcome,
  onMemoryWin,
}: LanguageGamesLabProps) {
  const [subMode, setSubMode] = useState<GamesSubMode>("match");

  // Listen & Match state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizStatus, setQuizStatus] = useState<"idle" | "correct" | "retry">("idle");
  const [speakFailed, setSpeakFailed] = useState(false);

  // Memory Sparkle state
  const [memorySeed, setMemorySeed] = useState(1);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [memoryWon, setMemoryWon] = useState(false);
  const mismatchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearMismatchTimer = useCallback(() => {
    if (mismatchTimerRef.current !== null) {
      clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearMismatchTimer();
  }, [clearMismatchTimer]);

  // Reset round state cleanly when target language, tier, or theme changes
  useEffect(() => {
    clearMismatchTimer();
    setQuizIdx(0);
    setQuizStatus("idle");
    setSpeakFailed(false);
    setFlippedIndices([]);
    setMatchedPairIds([]);
    setMoves(0);
    setMemoryWon(false);
  }, [activeTarget, tier, theme, clearMismatchTimer]);

  const pool = cards.length > 0 ? cards : LANGUAGE_CARDS;
  const currentCard = pool[quizIdx % pool.length] ?? LANGUAGE_CARDS[0];
  const currentDetail = CONCEPT_DETAILS[currentCard.id];
  const targetWord = L(currentCard.words, activeTarget);
  const phoneticCue = currentDetail ? L(currentDetail.phonetic, activeTarget) : "";
  const syllables = currentDetail?.syllables[activeTarget] ?? [targetWord];

  const quizOptions = useMemo(
    () => getQuizOptions(pool, currentCard, quizIdx),
    [pool, currentCard, quizIdx],
  );

  const targetDir = isRtl(activeTarget) ? "rtl" : "ltr";
  const uiDir = isRtl(lang) ? "rtl" : "ltr";
  const showVisualFallback = quietMode || !soundEnabled || speakFailed;
  const formattedPhonetic = phoneticCue
    ? phoneticCue.startsWith("/")
      ? phoneticCue
      : `/${phoneticCue}/`
    : "";

  const triggerSpeak = (text: string, rate = 0.9) => {
    const ok = onSpeak(text, activeTarget, rate);
    setSpeakFailed(!ok);
  };

  const handleQuizPick = (pickedId: string) => {
    if (quizStatus === "correct") return;
    const timestamp = Date.now();
    if (pickedId === currentCard.id) {
      setQuizStatus("correct");
      onChime(true);
      onQuizOutcome(activeTarget, currentCard.id, true, timestamp);
    } else {
      setQuizStatus("retry");
      onChime(false);
      onQuizOutcome(activeTarget, currentCard.id, false, timestamp);
    }
  };

  const handleNextQuiz = () => {
    onPop();
    setQuizIdx((prev) => (prev + 1) % pool.length);
    setQuizStatus("idle");
    setSpeakFailed(false);
  };

  // Memory Sparkle deck
  const pairCount = tier === 1 ? 4 : 6;
  const memoryDeck = useMemo(
    () => createMemoryDeck(pool, activeTarget, lang, pairCount, memorySeed),
    [pool, activeTarget, lang, pairCount, memorySeed],
  );

  const handleMemoryFlip = (cardIndex: number) => {
    if (memoryWon) return;
    clearMismatchTimer();

    const activeFlipped = flippedIndices.length === 2 ? [] : flippedIndices;
    const picked = memoryDeck[cardIndex];
    if (!picked || matchedPairIds.includes(picked.pairId) || activeFlipped.includes(cardIndex)) {
      return;
    }

    onPop();
    if (picked.kind === "target") {
      onSpeak(picked.label, activeTarget, 0.9);
    }

    const res = evaluateMemoryPick(matchedPairIds, activeFlipped, cardIndex, memoryDeck);
    setFlippedIndices(res.flippedIndices);

    if (res.flippedIndices.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (res.isMatch && res.matchedPairId) {
        const nextMatched = [...matchedPairIds, res.matchedPairId];
        setMatchedPairIds(nextMatched);
        setFlippedIndices([]);
        if (res.completed) {
          setMemoryWon(true);
          onChime(true);
          onMemoryWin(activeTarget, nextMoves, pairCount);
        } else {
          onChime(true);
        }
      } else if (res.isMismatch) {
        mismatchTimerRef.current = setTimeout(() => {
          setFlippedIndices([]);
          mismatchTimerRef.current = null;
        }, 850);
      }
    }
  };

  const handleResetMemory = () => {
    clearMismatchTimer();
    onPop();
    setMemorySeed((s) => s + 1);
    setFlippedIndices([]);
    setMatchedPairIds([]);
    setMoves(0);
    setMemoryWon(false);
  };

  return (
    <section className="space-y-5">
      {/* Sub-mode switcher */}
      <div
        role="group"
        aria-label={tLang("tabPlay", lang)}
        className="inline-flex flex-wrap rounded-2xl bg-surface p-1 ring-1 ring-text/10 gap-1"
      >
        <button
          type="button"
          onClick={() => {
            onPop();
            setSubMode("match");
          }}
          aria-pressed={subMode === "match"}
          className={`px-4 min-h-[44px] rounded-xl text-sm font-bold inline-flex items-center gap-2 transition duration-gentle ${
            subMode === "match"
              ? "bg-primary text-white shadow-sm"
              : "text-text hover:bg-bg"
          }`}
        >
          <span aria-hidden>🎯</span>
          <span className={scriptClass(tLang("subListenMatch", lang))}>
            {tLang("subListenMatch", lang)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onPop();
            setSubMode("memory");
          }}
          aria-pressed={subMode === "memory"}
          className={`px-4 min-h-[44px] rounded-xl text-sm font-bold inline-flex items-center gap-2 transition duration-gentle ${
            subMode === "memory"
              ? "bg-primary text-white shadow-sm"
              : "text-text hover:bg-bg"
          }`}
        >
          <span aria-hidden>🃏</span>
          <span className={scriptClass(tLang("subMemorySparkle", lang))}>
            {tLang("subMemorySparkle", lang)}
          </span>
        </button>
      </div>

      {/* Sub-Mode 1: Listen & Match */}
      {subMode === "match" && (
        <div className="card max-w-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-muted">
              <span className={scriptClass(tLang("subListenMatch", lang))}>
                {tLang("subListenMatch", lang)}
              </span>{" "}
              ·{" "}
              <span className={scriptClass(tLang("roundCounter", lang))}>
                {tLang("roundCounter", lang)}
              </span>{" "}
              <span dir="ltr" className="inline-block">
                {(quizIdx % pool.length) + 1}/{pool.length}
              </span>
            </span>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => triggerSpeak(targetWord, 0.9)}
                className="px-4 min-h-[44px] rounded-xl bg-[#2A9D8F] text-white text-sm font-bold inline-flex items-center gap-1.5 hover:brightness-95"
              >
                <span aria-hidden>🔊</span>
                <span className={scriptClass(tHub("hear", lang))}>{tHub("hear", lang)}</span>
              </button>
              <button
                type="button"
                onClick={() => triggerSpeak(targetWord, 0.72)}
                className="px-3.5 min-h-[44px] rounded-xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/35 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#E1F6F0]"
              >
                <span aria-hidden>🐢</span>
                <span className={scriptClass(tLang("hearAgainSlow", lang))}>
                  {tLang("hearAgainSlow", lang)}
                </span>
              </button>
            </div>
          </div>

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

          {/* Target prompt card with phonetic cue + tappable syllables */}
          <div className="text-center py-5 px-4 bg-bg rounded-3xl space-y-2.5">
            <p
              dir={targetDir}
              className={`text-3xl font-extrabold text-text ${scriptClass(targetWord)}`}
            >
              {targetWord}
            </p>
            {formattedPhonetic && (
              <p dir="ltr" className="text-sm font-semibold text-[#1E6F63]">
                {formattedPhonetic}
              </p>
            )}
            <div dir={targetDir} className="flex flex-wrap justify-center gap-1.5 pt-1">
              {syllables.map((syl, idx) => (
                <button
                  key={`${currentCard.id}-q-syl-${idx}`}
                  type="button"
                  onClick={() => triggerSpeak(syl, 0.72)}
                  aria-label={`${tHub("hear", lang)} ${syl}`}
                  className={`min-h-[44px] px-3.5 rounded-xl bg-surface ring-1 ring-[#2A9D8F]/30 text-sm font-bold text-[#1E6F63] hover:bg-[#EFFAF7] ${scriptClass(syl)}`}
                >
                  {syl}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Chunky Answer Options */}
          <div className="grid grid-cols-2 gap-3">
            {quizOptions.map((opt) => {
              const label = L(opt.words, lang);
              const isSolvedChoice = quizStatus === "correct" && opt.id === currentCard.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={quizStatus === "correct"}
                  onClick={() => handleQuizPick(opt.id)}
                  className={`rounded-2xl p-4 ring-1 transition duration-gentle flex flex-col items-center gap-1.5 min-h-[96px] justify-center ${
                    isSolvedChoice
                      ? "bg-[#E8F3EE] ring-primary text-primary-dark"
                      : "bg-surface ring-text/15 hover:bg-bg active:scale-95 text-text"
                  } ${quizStatus === "correct" && !isSolvedChoice ? "opacity-60" : ""}`}
                >
                  <span aria-hidden className="text-3xl">
                    {opt.emoji}
                  </span>
                  <span dir={uiDir} className={`text-sm font-bold ${scriptClass(label)}`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          {quizStatus === "retry" && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#B36A2E] bg-[#FFF5E8] rounded-2xl px-4 py-3"
            >
              <span className={scriptClass(tHub("tryAgain", lang))}>{tHub("tryAgain", lang)}</span>
              <button
                type="button"
                onClick={() => triggerSpeak(targetWord, 0.72)}
                className="min-h-[44px] px-3.5 rounded-xl bg-surface ring-1 ring-[#D4A373]/50 text-xs font-bold text-[#9E4B16] inline-flex items-center gap-1"
              >
                <span aria-hidden>🐢</span>
                <span className={scriptClass(tLang("hearAgainSlow", lang))}>
                  {tLang("hearAgainSlow", lang)}
                </span>
              </button>
            </div>
          )}

          {quizStatus === "correct" && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 bg-[#E8F3EE] rounded-2xl p-4"
            >
              <p className={`text-sm font-bold text-primary-dark ${scriptClass(tHub("greatJob", lang))}`}>
                🌟 {tHub("greatJob", lang)}
              </p>
              <button
                type="button"
                onClick={handleNextQuiz}
                className={`btn-primary min-h-[44px] px-5 text-sm ${scriptClass(tHub("next", lang))}`}
              >
                {tHub("next", lang)} {isRtl(lang) ? "←" : "→"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sub-Mode 2: Memory Sparkle */}
      {subMode === "memory" && (
        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={`text-lg font-bold text-text ${scriptClass(tLang("subMemorySparkle", lang))}`}>
                🃏 {tLang("subMemorySparkle", lang)}
              </h2>
              <p className={`text-xs text-muted ${scriptClass(tLang("memoryFlipHint", lang))}`}>
                {tLang("memoryFlipHint", lang)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1.5 rounded-full bg-bg ring-1 ring-text/10 text-xs font-bold text-text">
                <span className={scriptClass(tLang("memoryMatched", lang))}>
                  {tLang("memoryMatched", lang)}:
                </span>{" "}
                <span dir="ltr" className="inline-block">
                  {matchedPairIds.length}/{pairCount}
                </span>
              </span>
              <span className="px-3 py-1.5 rounded-full bg-bg ring-1 ring-text/10 text-xs font-bold text-text">
                <span className={scriptClass(tLang("memoryMoves", lang))}>
                  {tLang("memoryMoves", lang)}:
                </span>{" "}
                <span dir="ltr" className="inline-block">
                  {moves}
                </span>
              </span>
              <button
                type="button"
                onClick={handleResetMemory}
                className={`px-3.5 min-h-[44px] rounded-xl bg-surface ring-1 ring-text/15 text-xs font-bold text-text hover:bg-bg ${scriptClass(tLang("memoryPlayAgain", lang))}`}
              >
                🔄 {tLang("memoryPlayAgain", lang)}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {memoryDeck.map((card, idx) => {
              const isMatched = matchedPairIds.includes(card.pairId);
              const isFlipped = flippedIndices.includes(idx);
              const isRevealed = isMatched || isFlipped;
              const ariaLabel = isRevealed
                ? `${card.label}${card.emoji ? ` ${card.emoji}` : ""}`
                : `${tLang("subMemorySparkle", lang)} ${idx + 1}`;

              return (
                <button
                  key={card.id}
                  type="button"
                  aria-pressed={isRevealed}
                  aria-label={ariaLabel}
                  disabled={isMatched}
                  onClick={() => handleMemoryFlip(idx)}
                  className={`min-h-[96px] rounded-2xl p-3 flex flex-col items-center justify-center gap-1 text-center ring-1 transition duration-gentle ${
                    isMatched
                      ? "bg-[#E8F3EE] ring-primary text-primary-dark"
                      : isFlipped
                        ? "bg-[#FFF9EB] ring-[#F4C430] text-text"
                        : "bg-bg ring-text/15 hover:bg-[#EFFAF7] active:scale-95 text-muted"
                  }`}
                >
                  {isRevealed ? (
                    <>
                      {card.emoji && (
                        <span aria-hidden className="text-2xl">
                          {card.emoji}
                        </span>
                      )}
                      <span
                        dir={card.dir}
                        className={`text-base font-extrabold leading-tight ${scriptClass(card.label)}`}
                      >
                        {card.label}
                      </span>
                      {card.sub && (
                        <span dir="ltr" className="text-[11px] font-semibold text-[#1E6F63]">
                          {card.sub.startsWith("/") ? card.sub : `/${card.sub}/`}
                        </span>
                      )}
                    </>
                  ) : (
                    <span aria-hidden className="text-2xl">
                      ✨
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {memoryWon && (
            <div
              role="status"
              className="rounded-2xl bg-[#E8F3EE] p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <p className={`text-sm font-bold text-primary-dark ${scriptClass(tLang("memoryWinMsg", lang))}`}>
                🎉 {tLang("memoryWinMsg", lang)}
              </p>
              <button
                type="button"
                onClick={handleResetMemory}
                className={`btn-primary min-h-[44px] px-4 text-sm ${scriptClass(tLang("memoryPlayAgain", lang))}`}
              >
                {tLang("memoryPlayAgain", lang)}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
