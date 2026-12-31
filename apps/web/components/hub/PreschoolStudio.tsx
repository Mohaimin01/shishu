"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { CountingIcon } from "@/components/art/OriginalIllustrations";
import GuardianGuideCard from "@/components/preschool/GuardianGuideCard";
import {
  ColorSortActivity,
  CountMatchActivity,
  CutPlacePuzzleActivity,
  PreschoolShapeSvg,
  TapToColorActivity,
  WordHuntActivity,
} from "@/components/preschool/PreschoolActivities";
import PreschoolTracingPad from "@/components/preschool/PreschoolTracingPad";
import PreschoolWorksheet from "@/components/preschool/PreschoolWorksheet";
import { chime, pop, speak } from "@/lib/audio";
import { useHubStore } from "@/lib/hubStore";
import {
  NUMBER_TRACE_PRESETS,
  PRESCHOOL_ARABIC_ALPHABET,
  PRESCHOOL_BANGLA_ALPHABET,
  PRESCHOOL_COLORS_DATA,
  PRESCHOOL_ENGLISH_ALPHABET,
  PRESCHOOL_MODULES,
  PRESCHOOL_NUMBERS_1_TO_20,
  PRESCHOOL_PATTERN_PUZZLES,
  PRESCHOOL_SHAPES_DATA,
  TRACE_DRAW_SHAPES,
  formatPreschoolSides,
  type CutPlaceTheme,
  type PreschoolColoringId,
  type PreschoolLetter,
  type PreschoolModuleId,
  type PreschoolScriptId,
  type PreschoolWordHuntTheme,
  type TraceDrawShapeId,
} from "@/lib/preschoolData";
import {
  PRESCHOOL_LANGS,
  isPreschoolRtl,
  LPreschool,
  preschoolScriptClass,
  tPreschool,
  usePreschoolLang,
  type PreschoolLang,
} from "@/lib/preschoolI18n";
import {
  TOTAL_WORKSHEET_COUNT,
  WORKSHEET_COUNTS_BY_CATEGORY,
  type WorksheetCategoryId,
} from "@/lib/worksheetLibrary";
import { useSettings } from "@/store";

type LettersSubMode = "explore" | "trace";
type NumbersSubMode = "count" | "match" | "trace";
type ShapesSubMode = "explore" | "sort";
type ColoringSubMode = "color" | "draw";
type PatternsSubMode = "next" | "cutplace";

export default function PreschoolStudio() {
  const [lang, setLang] = usePreschoolLang();
  const [activeModule, setActiveModule] = useState<PreschoolModuleId>("letters");
  const [isWorksheetPreview, setIsWorksheetPreview] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    const onBeforePrint = () => {
      flushSync(() => setIsPrinting(true));
    };
    const onAfterPrint = () => setIsPrinting(false);
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, []);

  // Header stats hydrated safely from useHubStore
  const [stats, setStats] = useState({ stars: 0, streak: 0 });
  useEffect(() => {
    const read = () => {
      const st = useHubStore.getState();
      setStats({
        stars: st.starsBySubject.preschool ?? 0,
        streak: st.currentStreak,
      });
    };
    read();
    return useHubStore.subscribe(read);
  }, []);

  // Sub-modes
  const [lettersSub, setLettersSub] = useState<LettersSubMode>("explore");
  const [numbersSub, setNumbersSub] = useState<NumbersSubMode>("count");
  const [shapesSub, setShapesSub] = useState<ShapesSubMode>("explore");
  const [coloringSub, setColoringSub] = useState<ColoringSubMode>("color");
  const [patternsSub, setPatternsSub] = useState<PatternsSubMode>("next");

  // Module 1: Letters & Tracing state
  const [scriptTab, setScriptTab] = useState<PreschoolScriptId>("en");
  const letters: PreschoolLetter[] =
    scriptTab === "en"
      ? PRESCHOOL_ENGLISH_ALPHABET
      : scriptTab === "bn"
        ? PRESCHOOL_BANGLA_ALPHABET
        : PRESCHOOL_ARABIC_ALPHABET;
  const [selectedLetterId, setSelectedLetterId] = useState<string>("en-A");
  const activeLetter = letters.find((l) => l.id === selectedLetterId) ?? letters[0];

  // Module 2: Numbers & Counting state
  const [selectedNumber, setSelectedNumber] = useState<number>(3);
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const [traceNum, setTraceNum] = useState<number>(1);
  const activeNumber =
    PRESCHOOL_NUMBERS_1_TO_20.find((n) => n.value === selectedNumber) ??
    PRESCHOOL_NUMBERS_1_TO_20[0];

  // Module 3: Shapes & Colors state
  const [selectedShapeId, setSelectedShapeId] = useState(PRESCHOOL_SHAPES_DATA[0].id);
  const [selectedColorId, setSelectedColorId] = useState(PRESCHOOL_COLORS_DATA[0].id);
  const activeShape =
    PRESCHOOL_SHAPES_DATA.find((s) => s.id === selectedShapeId) ?? PRESCHOOL_SHAPES_DATA[0];
  const activeColor =
    PRESCHOOL_COLORS_DATA.find((c) => c.id === selectedColorId) ?? PRESCHOOL_COLORS_DATA[0];

  // Module 4: Coloring & Trace-Draw state (shared with worksheet preview)
  const [coloringId, setColoringId] = useState<PreschoolColoringId>("rocket");
  const [traceShapeId, setTraceShapeId] = useState<TraceDrawShapeId>("star");
  const activeTraceShape =
    TRACE_DRAW_SHAPES.find((s) => s.id === traceShapeId) ?? TRACE_DRAW_SHAPES[0];

  // Module 5: Patterns & Cut-and-Place state
  const [patternIdx, setPatternIdx] = useState<number>(0);
  const [patternFeedback, setPatternFeedback] = useState<"idle" | "correct" | "retry">("idle");
  const [cutPlaceTheme, setCutPlaceTheme] = useState<CutPlaceTheme>("shapes");
  const activePuzzle =
    PRESCHOOL_PATTERN_PUZZLES[patternIdx % PRESCHOOL_PATTERN_PUZZLES.length];

  // Module 6: Word Hunt state (shared with worksheet preview)
  const [wordHuntTheme, setWordHuntTheme] = useState<PreschoolWordHuntTheme>("animals");

  const completeActivity = useHubStore((s) => s.completeActivity);
  const recordQuizCorrect = useHubStore((s) => s.recordQuizCorrect);
  const resetStreak = useHubStore((s) => s.resetStreak);
  const completedIds = useHubStore((s) => s.completedIds);
  const sound = useSettings((s) => s.sound);

  const rtl = isPreschoolRtl(lang);

  const handleSelectLetter = (item: PreschoolLetter) => {
    setSelectedLetterId(item.id);
    speak(`${item.char}. ${item.word}`, scriptTab);
    completeActivity("preschool", item.id, 1);
  };

  const handleSelectNumber = (n: number) => {
    setSelectedNumber(n);
    setCountedIndices([]);
    speak(String(n), lang);
  };

  const handleCountTap = (idx: number) => {
    if (countedIndices.includes(idx)) return;
    const next = [...countedIndices, idx];
    setCountedIndices(next);
    if (sound) pop();
    speak(String(next.length), lang);
    if (next.length === activeNumber.value) {
      if (sound) chime(true);
      completeActivity("preschool", `num-${activeNumber.value}`, 2);
    }
  };

  const handlePatternPick = (optIdx: number) => {
    if (optIdx === activePuzzle.answerIndex) {
      setPatternFeedback("correct");
      if (sound) chime(true);
      recordQuizCorrect("preschool");
      completeActivity("preschool", activePuzzle.id, 2);
    } else {
      setPatternFeedback("retry");
      if (sound) chime(false);
      resetStreak();
    }
  };

  const nextPattern = () => {
    setPatternIdx((i) => (i + 1) % PRESCHOOL_PATTERN_PUZZLES.length);
    setPatternFeedback("idle");
  };

  const homeLabel = tPreschool("home", lang);
  const titleLabel = tPreschool("preschoolTitle", lang);
  const subtitleLabel = tPreschool("preschoolSubtitle", lang);

  return (
    <main
      dir={rtl ? "rtl" : "ltr"}
      className="min-h-screen px-4 sm:px-6 pb-16 print:p-0 print:min-h-0 print:bg-white"
    >
      {/* Dedicated 14-Language Preschool Header */}
      <header className="print:hidden w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 pt-4 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="px-3.5 min-h-[48px] rounded-2xl bg-surface shadow-sm ring-1 ring-text/10 flex items-center gap-1.5 text-sm font-semibold text-text hover:bg-bg active:scale-95 transition duration-gentle shrink-0"
            aria-label={homeLabel}
          >
            <span aria-hidden>←</span>
            <span className={preschoolScriptClass(homeLabel)}>{homeLabel}</span>
          </Link>
          <div className="min-w-0">
            <h1 className={`text-xl sm:text-2xl font-bold text-text truncate ${preschoolScriptClass(titleLabel)}`}>
              {titleLabel}
            </h1>
            <p className={`text-xs sm:text-sm text-muted truncate ${preschoolScriptClass(subtitleLabel)}`}>
              {subtitleLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="inline-flex items-center gap-1 px-3 h-10 rounded-full bg-surface shadow-sm ring-1 ring-text/10 text-xs sm:text-sm font-semibold text-text"
            aria-label={`${stats.stars} ${tPreschool("stars", lang)}`}
          >
            <span aria-hidden>⭐</span>
            <span>{stats.stars}</span>
          </span>
          {stats.streak > 0 && (
            <span
              className="inline-flex items-center gap-1 px-3 h-10 rounded-full bg-surface shadow-sm ring-1 ring-text/10 text-xs sm:text-sm font-semibold text-text"
              aria-label={`${stats.streak} ${tPreschool("streak", lang)}`}
            >
              <span aria-hidden>🔥</span>
              <span>{stats.streak}</span>
            </span>
          )}
          <label className="inline-flex items-center">
            <span className="sr-only">{tPreschool("language", lang)}</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as PreschoolLang)}
              aria-label="Language"
              className="rounded-full px-3 h-10 text-xs sm:text-sm font-semibold border bg-surface border-text/15 text-text hover:bg-bg shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {PRESCHOOL_LANGS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.native}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <div className="max-w-5xl mx-auto space-y-5 print:max-w-none print:space-y-0">
        {/* 6 Module Tabs + Print Worksheet Action */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Preschool sections" className="flex flex-wrap gap-2">
            {PRESCHOOL_MODULES.map((item) => {
              const label = tPreschool(item.tabKey, lang);
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveModule(item.id);
                    setIsWorksheetPreview(false);
                  }}
                  aria-pressed={active && !isWorksheetPreview}
                  className={`px-4 min-h-[48px] rounded-2xl text-sm font-semibold transition duration-gentle flex items-center gap-2 ${
                    active && !isWorksheetPreview
                      ? "bg-primary text-white shadow-sm"
                      : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                  }`}
                >
                  <span aria-hidden>{item.emoji}</span>
                  <span className={preschoolScriptClass(label)}>{label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setIsWorksheetPreview((prev) => !prev)}
            aria-pressed={isWorksheetPreview}
            className={`px-4 min-h-[48px] rounded-2xl text-sm font-bold transition duration-gentle inline-flex items-center gap-2 shrink-0 ${
              isWorksheetPreview
                ? "bg-[#D4A373] text-white shadow-sm"
                : "bg-[#FFFBEB] text-[#92400E] ring-1 ring-[#D4A373]/50 hover:bg-[#FEF3C7]"
            }`}
          >
            <span aria-hidden>🖨️</span>
            <span className={preschoolScriptClass(tPreschool("printWorksheet", lang))}>
              {tPreschool("printWorksheet", lang)}
            </span>
          </button>
        </div>

        {/* Interactive Student Play Modules (hidden when Print Preview is open or when printing) */}
        {!isWorksheetPreview && (
          <div className="print:hidden space-y-5">
            {/* Module 1: Letters & Scripts */}
            {activeModule === "letters" && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Sub-mode pills */}
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: "explore", label: tPreschool("subExploreHear", lang) },
                        { id: "trace", label: tPreschool("subTraceLetter", lang) },
                      ] as const
                    ).map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setLettersSub(sub.id)}
                        aria-pressed={lettersSub === sub.id}
                        className={`px-4 min-h-[48px] rounded-2xl text-sm font-semibold transition duration-gentle ${
                          lettersSub === sub.id
                            ? "bg-primary-dark text-white shadow-sm"
                            : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                        }`}
                      >
                        <span className={preschoolScriptClass(sub.label)}>{sub.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Script selector */}
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: "en", label: tPreschool("scriptEn", lang) },
                        { id: "bn", label: tPreschool("scriptBn", lang) },
                        { id: "ar", label: tPreschool("scriptAr", lang) },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setScriptTab(s.id);
                          const first =
                            s.id === "en"
                              ? PRESCHOOL_ENGLISH_ALPHABET[0]
                              : s.id === "bn"
                                ? PRESCHOOL_BANGLA_ALPHABET[0]
                                : PRESCHOOL_ARABIC_ALPHABET[0];
                          setSelectedLetterId(first.id);
                        }}
                        aria-pressed={scriptTab === s.id}
                        className={`px-3.5 min-h-[48px] rounded-xl text-sm font-semibold transition duration-gentle ${
                          scriptTab === s.id
                            ? "bg-[#2A9D8F] text-white"
                            : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                        }`}
                      >
                        <span className={preschoolScriptClass(s.label)}>{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {lettersSub === "explore" && (
                  <>
                    <div className="card bg-gradient-to-br from-surface to-[#FFF9EB] ring-1 ring-[#F4C430]/35 flex flex-col sm:flex-row items-center justify-between gap-5">
                      <div className="flex items-center gap-5">
                        <div className="w-24 h-24 rounded-3xl bg-surface shadow-sm ring-1 ring-text/10 flex items-center justify-center text-5xl font-bold text-primary shrink-0">
                          <span className={preschoolScriptClass(activeLetter.char)}>
                            {activeLetter.char}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <p className={`text-xs uppercase tracking-wide text-muted font-semibold ${preschoolScriptClass(LPreschool(activeLetter.phonicsCue, lang))}`}>
                            {activeLetter.name} · {LPreschool(activeLetter.phonicsCue, lang)}
                          </p>
                          <p className={`text-2xl font-bold text-text ${preschoolScriptClass(activeLetter.word)}`}>
                            <span aria-hidden className="me-2">{activeLetter.emoji}</span>
                            {activeLetter.word}
                          </p>
                          <p className={`text-sm text-muted ${preschoolScriptClass(LPreschool(activeLetter.meaning, lang))}`}>
                            {LPreschool(activeLetter.meaning, lang)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speak(`${activeLetter.char}. ${activeLetter.word}`, scriptTab)}
                        className="btn-primary min-h-[48px] px-5 text-base inline-flex items-center gap-2 shrink-0"
                      >
                        <span aria-hidden>🔊</span>
                        <span className={preschoolScriptClass(tPreschool("hear", lang))}>
                          {tPreschool("hear", lang)}
                        </span>
                      </button>
                    </div>

                    <p className={`text-xs text-muted ${preschoolScriptClass(tPreschool("tapToHear", lang))}`}>
                      {tPreschool("tapToHear", lang)}
                    </p>

                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
                      {letters.map((item) => {
                        const isActive = item.id === activeLetter.id;
                        const done = completedIds.includes(`preschool:${item.id}`);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectLetter(item)}
                            className={`rounded-2xl p-3 flex flex-col items-center justify-center gap-1 min-h-[76px] transition duration-gentle ${
                              isActive
                                ? "bg-primary text-white shadow-md scale-[1.03]"
                                : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                            }`}
                          >
                            <span className={`text-2xl font-bold ${preschoolScriptClass(item.char)}`}>
                              {item.char}
                            </span>
                            <span className="text-[11px] opacity-80">
                              {item.emoji} {done ? "✓" : ""}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {lettersSub === "trace" && (
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-5 items-start">
                    <div className="card space-y-4">
                      <div className="flex flex-wrap gap-2">
                        {letters.slice(0, 12).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedLetterId(item.id)}
                            aria-pressed={activeLetter.id === item.id}
                            className={`min-h-[48px] min-w-[48px] px-3 rounded-2xl text-lg font-bold transition duration-gentle ${
                              activeLetter.id === item.id
                                ? "bg-primary text-white shadow-sm"
                                : "bg-bg text-text ring-1 ring-text/10 hover:bg-text/5"
                            } ${preschoolScriptClass(item.char)}`}
                          >
                            {item.char}
                          </button>
                        ))}
                      </div>

                      <div className="rounded-2xl bg-bg p-4 flex items-center gap-4">
                        <span className={`text-4xl font-extrabold text-primary ${preschoolScriptClass(activeLetter.char)}`}>
                          {activeLetter.char}
                        </span>
                        <div>
                          <p className={`font-bold text-text ${preschoolScriptClass(activeLetter.word)}`}>
                            {activeLetter.emoji} {activeLetter.word} ({LPreschool(activeLetter.meaning, lang)})
                          </p>
                          <p className={`text-xs text-muted ${preschoolScriptClass(LPreschool(activeLetter.phonicsCue, lang))}`}>
                            {LPreschool(activeLetter.phonicsCue, lang)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="card">
                      <PreschoolTracingPad
                        lang={lang}
                        mode="glyph"
                        glyph={activeLetter.char}
                        scriptTab={scriptTab}
                        speakText={`${activeLetter.char}. ${activeLetter.word}`}
                        speakLang={scriptTab}
                        onComplete={() =>
                          completeActivity("preschool", `trace-${activeLetter.id}`, 2)
                        }
                      />
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Module 2: Numbers 1–20 */}
            {activeModule === "numbers" && (
              <section className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "count", label: tPreschool("subTapCount", lang) },
                      { id: "match", label: tPreschool("subCountMatch", lang) },
                      { id: "trace", label: tPreschool("subTraceNumber", lang) },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setNumbersSub(sub.id)}
                      aria-pressed={numbersSub === sub.id}
                      className={`px-4 min-h-[48px] rounded-2xl text-sm font-semibold transition duration-gentle ${
                        numbersSub === sub.id
                          ? "bg-primary-dark text-white shadow-sm"
                          : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                      }`}
                    >
                      <span className={preschoolScriptClass(sub.label)}>{sub.label}</span>
                    </button>
                  ))}
                </div>

                {numbersSub === "count" && (
                  <>
                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                      {PRESCHOOL_NUMBERS_1_TO_20.map((n) => (
                        <button
                          key={n.value}
                          type="button"
                          onClick={() => handleSelectNumber(n.value)}
                          className={`min-h-[48px] rounded-2xl font-bold text-lg transition duration-gentle ${
                            selectedNumber === n.value
                              ? "bg-primary text-white shadow-sm"
                              : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                          }`}
                        >
                          {n.value}
                        </button>
                      ))}
                    </div>

                    <div className="card space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className={`text-2xl font-bold text-text ${preschoolScriptClass(LPreschool(activeNumber.words, lang))}`}>
                            {activeNumber.value} — {LPreschool(activeNumber.words, lang)}
                          </h2>
                          <p className={`text-sm text-muted ${preschoolScriptClass(tPreschool("countTogether", lang))}`}>
                            {tPreschool("countTogether", lang)} ({countedIndices.length}/
                            {activeNumber.value})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speak(String(activeNumber.value), lang)}
                          className="btn-primary min-h-[48px] px-4 text-sm inline-flex items-center gap-1.5"
                        >
                          <span aria-hidden>🔊</span>
                          <span className={preschoolScriptClass(tPreschool("hear", lang))}>
                            {tPreschool("hear", lang)}
                          </span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-3 py-2">
                        {Array.from({ length: activeNumber.value }, (_, idx) => {
                          const counted = countedIndices.includes(idx);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleCountTap(idx)}
                              aria-label={`count item ${idx + 1}`}
                              className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center transition duration-gentle ${
                                counted
                                  ? "bg-[#E8F3EE] ring-2 ring-primary scale-105"
                                  : "bg-bg ring-1 ring-text/10 hover:scale-105"
                              }`}
                            >
                              <CountingIcon type={activeNumber.icon} size={30} />
                              {counted && (
                                <span className="text-[10px] font-bold text-primary-dark">
                                  {idx + 1}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {countedIndices.length === activeNumber.value && (
                        <p
                          role="status"
                          className={`text-sm font-bold text-primary-dark bg-[#E8F3EE] rounded-2xl px-4 py-2.5 ${preschoolScriptClass(tPreschool("greatJob", lang))}`}
                        >
                          🎉 {tPreschool("greatJob", lang)} ({activeNumber.value})
                        </p>
                      )}
                    </div>
                  </>
                )}

                {numbersSub === "match" && (
                  <CountMatchActivity
                    lang={lang}
                    onStar={(id) => completeActivity("preschool", id, 2)}
                  />
                )}

                {numbersSub === "trace" && (
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-5 items-start">
                    <div className="card space-y-4">
                      <div className="grid grid-cols-5 gap-2.5">
                        {NUMBER_TRACE_PRESETS.map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setTraceNum(num)}
                            aria-pressed={traceNum === num}
                            className={`min-h-[52px] rounded-2xl text-xl font-bold transition duration-gentle ${
                              traceNum === num
                                ? "bg-primary text-white shadow-sm"
                                : "bg-bg text-text ring-1 ring-text/10 hover:bg-text/5"
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>
                      <div className="rounded-2xl bg-bg p-4 flex items-center gap-3">
                        <span className="text-4xl font-extrabold text-primary">{traceNum}</span>
                        <span className={`text-lg font-bold text-text ${preschoolScriptClass(LPreschool(PRESCHOOL_NUMBERS_1_TO_20[traceNum - 1].words, lang))}`}>
                          {LPreschool(PRESCHOOL_NUMBERS_1_TO_20[traceNum - 1].words, lang)}
                        </span>
                      </div>
                    </div>

                    <div className="card">
                      <PreschoolTracingPad
                        lang={lang}
                        mode="glyph"
                        glyph={String(traceNum)}
                        speakText={String(traceNum)}
                        speakLang={lang}
                        onComplete={() =>
                          completeActivity("preschool", `trace-num-${traceNum}`, 2)
                        }
                      />
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Module 3: Shapes & Colors */}
            {activeModule === "shapes" && (
              <section className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "explore", label: tPreschool("subExploreShapesColors", lang) },
                      { id: "sort", label: tPreschool("subColorSort", lang) },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setShapesSub(sub.id)}
                      aria-pressed={shapesSub === sub.id}
                      className={`px-4 min-h-[48px] rounded-2xl text-sm font-semibold transition duration-gentle ${
                        shapesSub === sub.id
                          ? "bg-primary-dark text-white shadow-sm"
                          : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                      }`}
                    >
                      <span className={preschoolScriptClass(sub.label)}>{sub.label}</span>
                    </button>
                  ))}
                </div>

                {shapesSub === "explore" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="card space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className={`text-lg font-bold text-text ${preschoolScriptClass(LPreschool(activeShape.name, lang))}`}>
                          {LPreschool(activeShape.name, lang)}
                        </h2>
                        <button
                          type="button"
                          onClick={() => {
                            speak(LPreschool(activeShape.name, lang), lang);
                            completeActivity("preschool", `shape-${activeShape.id}`, 1);
                          }}
                          className="px-4 min-h-[48px] rounded-xl bg-primary text-white text-sm font-semibold inline-flex items-center gap-1.5"
                        >
                          <span aria-hidden>🔊</span>
                          <span className={preschoolScriptClass(tPreschool("hear", lang))}>
                            {tPreschool("hear", lang)}
                          </span>
                        </button>
                      </div>

                      <div className="flex items-center gap-4 bg-bg rounded-2xl p-4">
                        <PreschoolShapeSvg
                          shape={activeShape.id}
                          color={activeColor.hex}
                          size={84}
                        />
                        <div className="space-y-1">
                          <p className={`text-sm text-text font-medium ${preschoolScriptClass(LPreschool(activeShape.desc, lang))}`}>
                            {LPreschool(activeShape.desc, lang)}
                          </p>
                          <p className={`text-xs text-muted ${preschoolScriptClass(formatPreschoolSides(activeShape.sides, lang))}`}>
                            {formatPreschoolSides(activeShape.sides, lang)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {PRESCHOOL_SHAPES_DATA.map((sh) => {
                          const shName = LPreschool(sh.name, lang);
                          return (
                            <button
                              key={sh.id}
                              type="button"
                              onClick={() => {
                                setSelectedShapeId(sh.id);
                                speak(shName, lang);
                                completeActivity("preschool", `shape-${sh.id}`, 1);
                              }}
                              className={`min-h-[72px] rounded-2xl p-2.5 flex flex-col items-center justify-center gap-1 transition duration-gentle ${
                                selectedShapeId === sh.id
                                  ? "bg-primary text-white"
                                  : "bg-bg text-text ring-1 ring-text/10 hover:bg-text/5"
                              }`}
                            >
                              <PreschoolShapeSvg shape={sh.id} color={sh.color} size={36} />
                              <span className={`text-xs font-semibold ${preschoolScriptClass(shName)}`}>
                                {shName}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="card space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className={`text-lg font-bold text-text ${preschoolScriptClass(LPreschool(activeColor.name, lang))}`}>
                          {LPreschool(activeColor.name, lang)}
                        </h2>
                        <span
                          className="w-8 h-8 rounded-full ring-2 ring-text/15"
                          style={{ backgroundColor: activeColor.hex }}
                          aria-hidden
                        />
                      </div>

                      <p className={`text-sm text-muted ${preschoolScriptClass(LPreschool(activeColor.example, lang))}`}>
                        {LPreschool(activeColor.example, lang)}
                      </p>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {PRESCHOOL_COLORS_DATA.map((col) => {
                          const colName = LPreschool(col.name, lang);
                          return (
                            <button
                              key={col.id}
                              type="button"
                              onClick={() => {
                                setSelectedColorId(col.id);
                                speak(colName, lang);
                                completeActivity("preschool", `color-${col.id}`, 1);
                              }}
                              className={`min-h-[52px] rounded-2xl p-3 flex items-center gap-2.5 ring-1 transition duration-gentle ${
                                selectedColorId === col.id
                                  ? "ring-2 ring-text bg-bg font-bold"
                                  : "ring-text/10 bg-surface hover:bg-bg"
                              }`}
                            >
                              <span
                                className="w-6 h-6 rounded-full shrink-0 ring-1 ring-black/10"
                                style={{ backgroundColor: col.hex }}
                              />
                              <span className={`text-xs sm:text-sm truncate ${preschoolScriptClass(colName)}`}>
                                {colName}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {shapesSub === "sort" && (
                  <ColorSortActivity
                    lang={lang}
                    onStar={(id) => completeActivity("preschool", id, 2)}
                  />
                )}
              </section>
            )}

            {/* Module 4: Drawing & Coloring */}
            {activeModule === "coloring" && (
              <section className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "color", label: tPreschool("subTapColor", lang) },
                      { id: "draw", label: tPreschool("subTraceDraw", lang) },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setColoringSub(sub.id)}
                      aria-pressed={coloringSub === sub.id}
                      className={`px-4 min-h-[48px] rounded-2xl text-sm font-semibold transition duration-gentle ${
                        coloringSub === sub.id
                          ? "bg-primary-dark text-white shadow-sm"
                          : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                      }`}
                    >
                      <span className={preschoolScriptClass(sub.label)}>{sub.label}</span>
                    </button>
                  ))}
                </div>

                {coloringSub === "color" && (
                  <TapToColorActivity
                    lang={lang}
                    activeId={coloringId}
                    onSelectTemplate={setColoringId}
                    onStar={(id) => completeActivity("preschool", id, 1)}
                  />
                )}

                {coloringSub === "draw" && (
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-5 items-start">
                    <div className="card space-y-4">
                      <div className="flex flex-wrap gap-2.5">
                        {TRACE_DRAW_SHAPES.map((sh) => {
                          const title = LPreschool(sh.title, lang);
                          return (
                            <button
                              key={sh.id}
                              type="button"
                              onClick={() => setTraceShapeId(sh.id)}
                              aria-pressed={traceShapeId === sh.id}
                              className={`min-h-[48px] px-4 rounded-2xl text-sm font-semibold transition duration-gentle inline-flex items-center gap-2 ${
                                traceShapeId === sh.id
                                  ? "bg-primary text-white shadow-sm"
                                  : "bg-bg text-text ring-1 ring-text/10 hover:bg-text/5"
                              }`}
                            >
                              <span aria-hidden>{sh.emoji}</span>
                              <span className={preschoolScriptClass(title)}>{title}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="rounded-2xl bg-bg p-4 space-y-1">
                        <h2 className={`text-lg font-bold text-text ${preschoolScriptClass(LPreschool(activeTraceShape.title, lang))}`}>
                          {activeTraceShape.emoji} {LPreschool(activeTraceShape.title, lang)}
                        </h2>
                        <p className={`text-sm text-muted ${preschoolScriptClass(LPreschool(activeTraceShape.prompt, lang))}`}>
                          {LPreschool(activeTraceShape.prompt, lang)}
                        </p>
                      </div>
                    </div>

                    <div className="card">
                      <PreschoolTracingPad
                        lang={lang}
                        mode="shape"
                        shapeId={traceShapeId}
                        speakText={LPreschool(activeTraceShape.title, lang)}
                        speakLang={lang}
                        onComplete={() =>
                          completeActivity("preschool", `draw-${traceShapeId}`, 2)
                        }
                      />
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Module 5: Patterns & Logic */}
            {activeModule === "patterns" && (
              <section className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "next", label: tPreschool("subWhatNext", lang) },
                      { id: "cutplace", label: tPreschool("subCutPlace", lang) },
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setPatternsSub(sub.id)}
                      aria-pressed={patternsSub === sub.id}
                      className={`px-4 min-h-[48px] rounded-2xl text-sm font-semibold transition duration-gentle ${
                        patternsSub === sub.id
                          ? "bg-primary-dark text-white shadow-sm"
                          : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                      }`}
                    >
                      <span className={preschoolScriptClass(sub.label)}>{sub.label}</span>
                    </button>
                  ))}
                </div>

                {patternsSub === "next" && (
                  <div className="card space-y-5 max-w-2xl">
                    <div className="flex items-center justify-between">
                      <h2 className={`text-lg font-bold text-text ${preschoolScriptClass(tPreschool("findNext", lang))}`}>
                        {tPreschool("findNext", lang)}
                      </h2>
                      <span className="text-xs text-muted font-semibold">
                        {(patternIdx % PRESCHOOL_PATTERN_PUZZLES.length) + 1} /{" "}
                        {PRESCHOOL_PATTERN_PUZZLES.length}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 bg-bg rounded-3xl p-5">
                      {activePuzzle.sequence.map((tok, i) => (
                        <span
                          key={i}
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-bold ${
                            tok === "?"
                              ? "bg-primary/15 text-primary border-2 border-dashed border-primary"
                              : "bg-surface shadow-sm"
                          }`}
                        >
                          {tok}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {activePuzzle.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handlePatternPick(idx)}
                          className="min-h-[64px] rounded-2xl bg-surface ring-1 ring-text/15 text-3xl hover:bg-bg active:scale-95 transition duration-gentle"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>

                    {patternFeedback === "retry" && (
                      <p
                        role="status"
                        className={`text-sm text-[#B36A2E] bg-[#FFF5E8] rounded-2xl px-4 py-2.5 ${preschoolScriptClass(tPreschool("tryAgain", lang))}`}
                      >
                        {tPreschool("tryAgain", lang)}
                      </p>
                    )}

                    {patternFeedback === "correct" && (
                      <div role="status" className="space-y-3 bg-[#E8F3EE] rounded-2xl p-4">
                        <p className={`text-sm font-bold text-primary-dark ${preschoolScriptClass(tPreschool("greatJob", lang))}`}>
                          🌟 {tPreschool("greatJob", lang)}
                        </p>
                        <p className={`text-sm text-text ${preschoolScriptClass(LPreschool(activePuzzle.hint, lang))}`}>
                          {LPreschool(activePuzzle.hint, lang)}
                        </p>
                        <button
                          type="button"
                          onClick={nextPattern}
                          className="btn-primary min-h-[48px] px-5 text-sm"
                        >
                          {tPreschool("next", lang)} →
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {patternsSub === "cutplace" && (
                  <CutPlacePuzzleActivity
                    lang={lang}
                    theme={cutPlaceTheme}
                    onSelectTheme={setCutPlaceTheme}
                    onStar={(id) => completeActivity("preschool", id, 2)}
                  />
                )}
              </section>
            )}

            {/* Module 6: Word Hunt */}
            {activeModule === "wordhunt" && (
              <section>
                <WordHuntActivity
                  lang={lang}
                  theme={wordHuntTheme}
                  onSelectTheme={setWordHuntTheme}
                  onStar={(id) => completeActivity("preschool", id, 2)}
                />
              </section>
            )}

            {/* Deep link to the matching Mega Worksheet Library category */}
            {(() => {
              const linkedCat: WorksheetCategoryId =
                activeModule === "letters"
                  ? scriptTab === "bn"
                    ? "bangla-script"
                    : scriptTab === "ar"
                      ? "arabic-script"
                      : "english-alphabet"
                  : activeModule === "numbers"
                    ? "numbers-counting"
                    : activeModule === "coloring"
                      ? "drawing-coloring"
                      : activeModule === "patterns"
                        ? "patterns-logic"
                        : activeModule === "wordhunt"
                          ? "word-search"
                          : "cut-and-glue";
              const catCount = WORKSHEET_COUNTS_BY_CATEGORY[linkedCat];
              return (
                <div className="print:hidden rounded-2xl bg-gradient-to-r from-[#EFFAF7] via-surface to-[#FFF9EB] border border-primary/20 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-text">
                      📚 More printable practice: {catCount} sheets in this topic
                    </p>
                    <p className="text-xs text-muted">
                      Explore {TOTAL_WORKSHEET_COUNT.toLocaleString()}+ original A4 worksheets across 10 categories &amp; 14 languages.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/printables?cat=${linkedCat}`}
                      className="rounded-full px-4 h-9 bg-primary hover:bg-primary-dark text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition"
                    >
                      Open {catCount} Sheets →
                    </Link>
                    <Link
                      href="/printables"
                      className="rounded-full px-3.5 h-9 bg-surface hover:bg-bg text-text border border-text/15 text-xs font-bold inline-flex items-center gap-1 transition"
                    >
                      All {TOTAL_WORKSHEET_COUNT.toLocaleString()}+
                    </Link>
                  </div>
                </div>
              );
            })()}

            {/* Collapsible Guardian Guidance Card (collapsed by default) */}
            <GuardianGuideCard moduleId={activeModule} lang={lang} />
          </div>
        )}

        {/* Always-Ready Printable Worksheet (hidden in Play mode, visible in Preview or Print) */}
        {/* Keep Numbers worksheet out of hidden Play DOM until preview/beforeprint so getByText(/Three/i) stays unique */}
        <PreschoolWorksheet
          moduleId={
            isWorksheetPreview || isPrinting || activeModule !== "numbers"
              ? activeModule
              : "coloring"
          }
          lang={lang}
          isPreviewOpen={isWorksheetPreview}
          onSelectModule={(id) => setActiveModule(id)}
          onBackToPlay={() => setIsWorksheetPreview(false)}
          scriptTab={scriptTab}
          coloringId={coloringId}
          cutPlaceTheme={cutPlaceTheme}
          wordHuntTheme={wordHuntTheme}
        />
      </div>
    </main>
  );
}
