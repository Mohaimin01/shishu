"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import HubHeader from "@/components/hub/HubHeader";
import { chime, speak } from "@/lib/audio";
import { VOCAB_CARDS, VOCAB_THEMES, type VocabTheme } from "@/lib/hubData";
import {
  EXPLORE_LANGS,
  isRtl,
  L,
  scriptClass,
  tHub,
  useHubLang,
  type HubLang,
} from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";

type LangMode = "cards" | "match";

export default function LanguageStudio() {
  const [lang, setLang] = useHubLang();
  const [targetLang, setTargetLang] = useState<HubLang>("bn");
  const [theme, setTheme] = useState<VocabTheme | "all">("all");
  const [mode, setMode] = useState<LangMode>("cards");
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizStatus, setQuizStatus] = useState<"idle" | "correct" | "retry">("idle");

  const completeActivity = useHubStore((s) => s.completeActivity);
  const recordQuizCorrect = useHubStore((s) => s.recordQuizCorrect);
  const resetStreak = useHubStore((s) => s.resetStreak);
  const completedIds = useHubStore((s) => s.completedIds);

  const activeTarget: HubLang = targetLang === lang ? (lang === "en" ? "bn" : "en") : targetLang;

  const cards = useMemo(
    () => (theme === "all" ? VOCAB_CARDS : VOCAB_CARDS.filter((c) => c.theme === theme)),
    [theme],
  );

  const currentCard = cards[quizIdx % cards.length] ?? VOCAB_CARDS[0];

  const quizOptions = useMemo(() => {
    const pool = cards.length >= 4 ? cards : VOCAB_CARDS;
    const baseIdx = pool.findIndex((c) => c.id === currentCard.id);
    const start = baseIdx >= 0 ? baseIdx : 0;
    const picks = [currentCard];
    for (let step = 1; step < pool.length && picks.length < 4; step++) {
      const candidate = pool[(start + step * 3) % pool.length];
      if (!picks.some((p) => p.id === candidate.id)) picks.push(candidate);
    }
    // Deterministic rotation so the correct answer moves across positions 0..3
    const shift = quizIdx % picks.length;
    return [...picks.slice(shift), ...picks.slice(0, shift)];
  }, [cards, currentCard, quizIdx]);

  const handleHearCard = (cardId: string, text: string) => {
    speak(text, activeTarget);
    completeActivity("languages", `${activeTarget}-${cardId}`, 1);
  };

  const handleQuizPick = (pickedId: string) => {
    if (pickedId === currentCard.id) {
      setQuizStatus("correct");
      chime(true);
      recordQuizCorrect("languages");
      completeActivity("languages", `match-${activeTarget}-${currentCard.id}`, 2);
    } else {
      setQuizStatus("retry");
      chime(false);
      resetStreak();
    }
  };

  const nextQuiz = () => {
    setQuizIdx((i) => (i + 1) % cards.length);
    setQuizStatus("idle");
  };

  return (
    <main dir={isRtl(lang) ? "rtl" : "ltr"} className="min-h-screen px-4 sm:px-6 pb-16">
      <HubHeader
        title={tHub("languagesTitle", lang)}
        subtitle={tHub("languagesDesc", lang)}
        subject="languages"
        lang={lang}
        setLang={setLang}
      />

      <div className="max-w-5xl mx-auto space-y-5">
        {/* Controls bar */}
        <section className="card flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <span className="text-muted">{tHub("targetLang", lang)}:</span>
              <select
                value={activeTarget}
                onChange={(e) => setTargetLang(e.target.value as HubLang)}
                aria-label={tHub("targetLang", lang)}
                className="min-h-[40px] rounded-xl bg-bg px-3 ring-1 ring-text/15 font-semibold"
              >
                {EXPLORE_LANGS.filter((l) => l.code !== lang).map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.flag} {l.native}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode("cards")}
                aria-pressed={mode === "cards"}
                className={`px-4 min-h-[40px] rounded-xl text-sm font-semibold ${
                  mode === "cards" ? "bg-primary text-white" : "bg-bg text-text ring-1 ring-text/10"
                }`}
              >
                🗂️ {tHub("flashcards", lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("match");
                  setQuizStatus("idle");
                }}
                aria-pressed={mode === "match"}
                className={`px-4 min-h-[40px] rounded-xl text-sm font-semibold ${
                  mode === "match" ? "bg-primary text-white" : "bg-bg text-text ring-1 ring-text/10"
                }`}
              >
                🎯 {tHub("listenAndMatch", lang)}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/words"
              className="px-3.5 min-h-[38px] rounded-xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/30 text-xs sm:text-sm font-semibold inline-flex items-center"
            >
              {tHub("openWordRows", lang)}
            </Link>
            <Link
              href="/learn"
              className="px-3.5 min-h-[38px] rounded-xl bg-bg text-text ring-1 ring-text/15 text-xs sm:text-sm font-semibold inline-flex items-center"
            >
              {tHub("openLetterPlay", lang)}
            </Link>
          </div>
        </section>

        {/* Theme filter pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTheme("all");
              setQuizIdx(0);
              setQuizStatus("idle");
            }}
            className={`px-3.5 min-h-[38px] rounded-full text-xs sm:text-sm font-semibold ${
              theme === "all" ? "bg-[#2A9D8F] text-white" : "bg-surface text-text ring-1 ring-text/10"
            }`}
          >
            {tHub("all", lang)} ({VOCAB_CARDS.length})
          </button>
          {VOCAB_THEMES.map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => {
                setTheme(th.id);
                setQuizIdx(0);
                setQuizStatus("idle");
              }}
              className={`px-3.5 min-h-[38px] rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 ${
                theme === th.id ? "bg-[#2A9D8F] text-white" : "bg-surface text-text ring-1 ring-text/10"
              }`}
            >
              <span aria-hidden>{th.emoji}</span>
              <span className={scriptClass(L(th.label, lang))}>{L(th.label, lang)}</span>
            </button>
          ))}
        </div>

        {/* Mode 1: Vocabulary Cards */}
        {mode === "cards" && (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {cards.map((card) => {
              const targetWord = L(card.words, activeTarget);
              const nativeWord = L(card.words, lang);
              const done = completedIds.includes(`languages:${activeTarget}-${card.id}`);
              return (
                <div
                  key={card.id}
                  className="card p-4 flex items-center justify-between gap-3 ring-1 ring-text/10 hover:shadow-md transition duration-gentle"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span aria-hidden className="text-3xl shrink-0">
                      {card.emoji}
                    </span>
                    <div className="min-w-0">
                      <p
                        dir={isRtl(activeTarget) ? "rtl" : "ltr"}
                        className={`text-lg font-bold text-text truncate ${scriptClass(targetWord)}`}
                      >
                        {targetWord}
                      </p>
                      <p className={`text-xs text-muted truncate ${scriptClass(nativeWord)}`}>
                        {nativeWord} {done ? "✓" : ""}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleHearCard(card.id, targetWord)}
                    aria-label={`${tHub("hear", lang)} ${targetWord}`}
                    className="w-11 h-11 rounded-2xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/30 flex items-center justify-center text-lg shrink-0 hover:bg-[#2A9D8F] hover:text-white active:scale-95 transition duration-gentle"
                  >
                    🔊
                  </button>
                </div>
              );
            })}
          </section>
        )}

        {/* Mode 2: Listen & Match Quiz */}
        {mode === "match" && (
          <section className="card max-w-2xl space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                {tHub("listenAndMatch", lang)} · {(quizIdx % cards.length) + 1}/{cards.length}
              </span>
              <button
                type="button"
                onClick={() => speak(L(currentCard.words, activeTarget), activeTarget)}
                className="px-4 min-h-[40px] rounded-xl bg-[#2A9D8F] text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                🔊 {tHub("hear", lang)}
              </button>
            </div>

            <div className="text-center py-4 bg-bg rounded-3xl">
              <p
                dir={isRtl(activeTarget) ? "rtl" : "ltr"}
                className={`text-3xl font-bold text-text ${scriptClass(L(currentCard.words, activeTarget))}`}
              >
                {L(currentCard.words, activeTarget)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {quizOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleQuizPick(opt.id)}
                  className="rounded-2xl p-4 bg-surface ring-1 ring-text/15 hover:bg-bg active:scale-95 transition duration-gentle flex flex-col items-center gap-1.5 min-h-[96px] justify-center"
                >
                  <span aria-hidden className="text-3xl">
                    {opt.emoji}
                  </span>
                  <span className={`text-sm font-bold text-text ${scriptClass(L(opt.words, lang))}`}>
                    {L(opt.words, lang)}
                  </span>
                </button>
              ))}
            </div>

            {quizStatus === "retry" && (
              <p role="status" className="text-sm text-[#B36A2E] bg-[#FFF5E8] rounded-2xl px-4 py-2.5">
                {tHub("tryAgain", lang)}
              </p>
            )}
            {quizStatus === "correct" && (
              <div role="status" className="flex flex-wrap items-center justify-between gap-3 bg-[#E8F3EE] rounded-2xl p-4">
                <p className="text-sm font-bold text-primary-dark">🌟 {tHub("greatJob", lang)}</p>
                <button
                  type="button"
                  onClick={nextQuiz}
                  className="btn-primary min-h-[42px] px-5 text-sm"
                >
                  {tHub("next", lang)} →
                </button>
              </div>
            )}
          </section>
        )}

        <section className="rounded-2xl bg-[#EFFAF7] border border-[#2A9D8F]/25 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-text">🖨 Printable Script &amp; Word Search Packs (410 sheets)</p>
            <p className="text-xs text-muted">English A–Z (130), Bangla full alphabet (80), Arabic 28 letters (80), Word Search (120).</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/printables?cat=english-alphabet" className="rounded-full px-3 h-9 bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg">English 130</Link>
            <Link href="/printables?cat=bangla-script" className="rounded-full px-3 h-9 bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg">বাংলা 80</Link>
            <Link href="/printables?cat=arabic-script" className="rounded-full px-3 h-9 bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg">العربية 80</Link>
            <Link href="/printables?cat=word-search" className="rounded-full px-3 h-9 bg-primary text-white text-xs font-bold inline-flex items-center hover:bg-primary-dark">Word Search 120 →</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
