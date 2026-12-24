"use client";

import { useState } from "react";
import HubHeader from "@/components/hub/HubHeader";
import { CountingIcon, ShapeSvg } from "@/components/art/OriginalIllustrations";
import { chime, pop, speak } from "@/lib/audio";
import {
  ARABIC_ALPHABET,
  BANGLA_ALPHABET,
  ENGLISH_ALPHABET,
  NUMBERS_1_TO_20,
  PATTERN_PUZZLES,
  PRESCHOOL_COLORS,
  PRESCHOOL_SHAPES,
  type ScriptLetter,
} from "@/lib/hubData";
import { isRtl, L, scriptClass, tHub, useHubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";

type PreschoolTab = "letters" | "numbers" | "shapes" | "patterns";
type ScriptTab = "en" | "bn" | "ar";

export default function PreschoolStudio() {
  const [lang, setLang] = useHubLang();
  const [tab, setTab] = useState<PreschoolTab>("letters");

  // Letters state
  const [scriptTab, setScriptTab] = useState<ScriptTab>("en");
  const letters: ScriptLetter[] =
    scriptTab === "en" ? ENGLISH_ALPHABET : scriptTab === "bn" ? BANGLA_ALPHABET : ARABIC_ALPHABET;
  const [selectedLetterId, setSelectedLetterId] = useState<string>("en-A");
  const activeLetter = letters.find((l) => l.id === selectedLetterId) ?? letters[0];

  // Numbers state
  const [selectedNumber, setSelectedNumber] = useState<number>(3);
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const activeNumber = NUMBERS_1_TO_20.find((n) => n.value === selectedNumber) ?? NUMBERS_1_TO_20[0];

  // Shapes & Colors state
  const [selectedShapeId, setSelectedShapeId] = useState(PRESCHOOL_SHAPES[0].id);
  const [selectedColorId, setSelectedColorId] = useState(PRESCHOOL_COLORS[0].id);
  const activeShape = PRESCHOOL_SHAPES.find((s) => s.id === selectedShapeId) ?? PRESCHOOL_SHAPES[0];
  const activeColor = PRESCHOOL_COLORS.find((c) => c.id === selectedColorId) ?? PRESCHOOL_COLORS[0];

  // Patterns state
  const [patternIdx, setPatternIdx] = useState<number>(0);
  const [patternFeedback, setPatternFeedback] = useState<"idle" | "correct" | "retry">("idle");
  const activePuzzle = PATTERN_PUZZLES[patternIdx % PATTERN_PUZZLES.length];

  const completeActivity = useHubStore((s) => s.completeActivity);
  const recordQuizCorrect = useHubStore((s) => s.recordQuizCorrect);
  const resetStreak = useHubStore((s) => s.resetStreak);
  const completedIds = useHubStore((s) => s.completedIds);

  const handleSelectLetter = (item: ScriptLetter) => {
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
    pop();
    speak(String(next.length), lang);
    if (next.length === activeNumber.value) {
      chime(true);
      completeActivity("preschool", `num-${activeNumber.value}`, 2);
    }
  };

  const handlePatternPick = (optIdx: number) => {
    if (optIdx === activePuzzle.answerIndex) {
      setPatternFeedback("correct");
      chime(true);
      recordQuizCorrect("preschool");
      completeActivity("preschool", activePuzzle.id, 2);
    } else {
      setPatternFeedback("retry");
      chime(false);
      resetStreak();
    }
  };

  const nextPattern = () => {
    setPatternIdx((i) => (i + 1) % PATTERN_PUZZLES.length);
    setPatternFeedback("idle");
  };

  return (
    <main dir={isRtl(lang) ? "rtl" : "ltr"} className="min-h-screen px-4 sm:px-6 pb-16">
      <HubHeader
        title={tHub("preschoolTitle", lang)}
        subtitle={tHub("preschoolDesc", lang)}
        subject="preschool"
        lang={lang}
        setLang={setLang}
      />

      <div className="max-w-5xl mx-auto space-y-5">
        {/* Tabs */}
        <nav aria-label="Preschool sections" className="flex flex-wrap gap-2">
          {(
            [
              { id: "letters", key: "tabLetters", emoji: "🔤" },
              { id: "numbers", key: "tabNumbers", emoji: "🔢" },
              { id: "shapes", key: "tabShapesColors", emoji: "🔷" },
              { id: "patterns", key: "tabPatterns", emoji: "🧩" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={tab === item.id}
              className={`px-4 min-h-[44px] rounded-2xl text-sm font-semibold transition duration-gentle flex items-center gap-2 ${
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

        {/* Tab 1: Letters & Scripts */}
        {tab === "letters" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {(
                  [
                    { id: "en", label: "English A–Z" },
                    { id: "bn", label: "বাংলা অ–ঙ" },
                    { id: "ar", label: "العربية أ–ي" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setScriptTab(s.id);
                      const first =
                        s.id === "en"
                          ? ENGLISH_ALPHABET[0]
                          : s.id === "bn"
                            ? BANGLA_ALPHABET[0]
                            : ARABIC_ALPHABET[0];
                      setSelectedLetterId(first.id);
                    }}
                    className={`px-3.5 min-h-[40px] rounded-xl text-sm font-semibold ${
                      scriptTab === s.id
                        ? "bg-[#2A9D8F] text-white"
                        : "bg-surface text-text ring-1 ring-text/10"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted">{tHub("tapToHear", lang)}</p>
            </div>

            {/* Active Letter Spotlight */}
            <div className="card bg-gradient-to-br from-surface to-[#FFF9EB] ring-1 ring-[#F4C430]/35 flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-5">
                <div className="w-24 h-24 rounded-3xl bg-surface shadow-sm ring-1 ring-text/10 flex items-center justify-center text-5xl font-bold text-primary">
                  <span className={scriptClass(activeLetter.char)}>{activeLetter.char}</span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wide text-muted font-semibold">
                    {activeLetter.name} · {activeLetter.phonics}
                  </p>
                  <p className={`text-2xl font-bold text-text ${scriptClass(activeLetter.word)}`}>
                    <span aria-hidden className="me-2">{activeLetter.emoji}</span>
                    {activeLetter.word}
                  </p>
                  <p className={`text-sm text-muted ${scriptClass(L(activeLetter.meaning, lang))}`}>
                    {L(activeLetter.meaning, lang)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => speak(`${activeLetter.char}. ${activeLetter.word}`, scriptTab)}
                className="btn-primary min-h-[48px] px-5 text-base inline-flex items-center gap-2"
              >
                <span aria-hidden>🔊</span> {tHub("hear", lang)}
              </button>
            </div>

            {/* Letter Grid */}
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
                    <span className={`text-2xl font-bold ${scriptClass(item.char)}`}>{item.char}</span>
                    <span className="text-[11px] opacity-80">
                      {item.emoji} {done ? "✓" : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Tab 2: Numbers & Counting 1–20 */}
        {tab === "numbers" && (
          <section className="space-y-4">
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {NUMBERS_1_TO_20.map((n) => (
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
                  <h2 className={`text-2xl font-bold text-text ${scriptClass(L(activeNumber.words, lang))}`}>
                    {activeNumber.value} — {L(activeNumber.words, lang)}
                  </h2>
                  <p className="text-sm text-muted">
                    {tHub("countTogether", lang)} ({countedIndices.length}/{activeNumber.value})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speak(String(activeNumber.value), lang)}
                  className="btn-primary min-h-[44px] px-4 text-sm"
                >
                  🔊 {tHub("hear", lang)}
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
                      {counted && <span className="text-[10px] font-bold text-primary-dark">{idx + 1}</span>}
                    </button>
                  );
                })}
              </div>

              {countedIndices.length === activeNumber.value && (
                <p role="status" className="text-sm font-bold text-primary-dark bg-[#E8F3EE] rounded-2xl px-4 py-2.5">
                  🎉 {tHub("greatJob", lang)} ({activeNumber.value})
                </p>
              )}
            </div>
          </section>
        )}

        {/* Tab 3: Shapes & Colors */}
        {tab === "shapes" && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-text">
                  {L(activeShape.name, lang)}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    speak(L(activeShape.name, lang), lang);
                    completeActivity("preschool", `shape-${activeShape.id}`, 1);
                  }}
                  className="px-3.5 min-h-[38px] rounded-xl bg-primary text-white text-sm font-semibold"
                >
                  🔊 {tHub("hear", lang)}
                </button>
              </div>

              <div className="flex items-center gap-4 bg-bg rounded-2xl p-4">
                <ShapeSvg shape={activeShape.id} color={activeColor.hex} size={84} />
                <div className="space-y-1">
                  <p className={`text-sm text-text font-medium ${scriptClass(L(activeShape.desc, lang))}`}>
                    {L(activeShape.desc, lang)}
                  </p>
                  <p className="text-xs text-muted">
                    {activeShape.sides > 0 ? `${activeShape.sides} sides` : "Curved shape"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {PRESCHOOL_SHAPES.map((sh) => (
                  <button
                    key={sh.id}
                    type="button"
                    onClick={() => {
                      setSelectedShapeId(sh.id);
                      speak(L(sh.name, lang), lang);
                      completeActivity("preschool", `shape-${sh.id}`, 1);
                    }}
                    className={`rounded-2xl p-2.5 flex flex-col items-center gap-1 transition duration-gentle ${
                      selectedShapeId === sh.id
                        ? "bg-primary text-white"
                        : "bg-bg text-text ring-1 ring-text/10"
                    }`}
                  >
                    <ShapeSvg shape={sh.id} color={sh.color} size={36} />
                    <span className={`text-xs font-semibold ${scriptClass(L(sh.name, lang))}`}>
                      {L(sh.name, lang)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-text">
                  {L(activeColor.name, lang)}
                </h2>
                <span
                  className="w-8 h-8 rounded-full ring-2 ring-text/15"
                  style={{ backgroundColor: activeColor.hex }}
                  aria-hidden
                />
              </div>

              <p className={`text-sm text-muted ${scriptClass(L(activeColor.example, lang))}`}>
                {L(activeColor.example, lang)}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {PRESCHOOL_COLORS.map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      setSelectedColorId(col.id);
                      speak(L(col.name, lang), lang);
                      completeActivity("preschool", `color-${col.id}`, 1);
                    }}
                    className={`rounded-2xl p-3 flex items-center gap-2.5 ring-1 transition duration-gentle ${
                      selectedColorId === col.id
                        ? "ring-2 ring-text bg-bg font-bold"
                        : "ring-text/10 bg-surface hover:bg-bg"
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full shrink-0 ring-1 ring-black/10"
                      style={{ backgroundColor: col.hex }}
                    />
                    <span className={`text-sm ${scriptClass(L(col.name, lang))}`}>
                      {L(col.name, lang)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Tab 4: Patterns & Logic */}
        {tab === "patterns" && (
          <section className="card space-y-5 max-w-2xl">
            <div className="flex items-center justify-between">
              <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("findNext", lang))}`}>
                {tHub("findNext", lang)}
              </h2>
              <span className="text-xs text-muted font-semibold">
                {(patternIdx % PATTERN_PUZZLES.length) + 1} / {PATTERN_PUZZLES.length}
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
              <p role="status" className="text-sm text-[#B36A2E] bg-[#FFF5E8] rounded-2xl px-4 py-2.5">
                {tHub("tryAgain", lang)}
              </p>
            )}
            {patternFeedback === "correct" && (
              <div role="status" className="space-y-3 bg-[#E8F3EE] rounded-2xl p-4">
                <p className="text-sm font-bold text-primary-dark">🌟 {tHub("greatJob", lang)}</p>
                <p className={`text-sm text-text ${scriptClass(L(activePuzzle.hint, lang))}`}>
                  {L(activePuzzle.hint, lang)}
                </p>
                <button
                  type="button"
                  onClick={nextPattern}
                  className="btn-primary min-h-[44px] px-5 text-sm"
                >
                  {tHub("next", lang)} →
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
