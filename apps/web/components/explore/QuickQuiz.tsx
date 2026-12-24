"use client";

import { useState } from "react";
import { chime, speak, stopSpeaking } from "@/lib/audio";
import { EXPLORE_UI, type ExploreLang, type ExploreQuizQuestion } from "@/lib/exploreData";
import Confetti from "@/components/garden/Confetti";

const BN = /[\u0980-\u09FF]/;

/**
 * Gentle, no-red-X quick quiz that lives right inside every 3D Explorer module.
 * Learners can verify what they just explored with instant audio + confetti feedback.
 */
export default function QuickQuiz({
  questions,
  lang,
  onClose,
}: {
  questions: ExploreQuizQuestion[];
  lang: ExploreLang;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [burst, setBurst] = useState(0);
  const [done, setDone] = useState(false);

  const cur = questions[idx];
  const cls = (s: string) => (BN.test(s) ? "font-bengali" : "");

  const handlePick = (optIdx: number) => {
    if (answered || wrong.includes(optIdx)) return;
    if (optIdx === cur.answerIndex) {
      chime(true);
      if (wrong.length === 0) setScore((s) => s + 1);
      setBurst((b) => b + 1);
      setAnswered(true);
      speak(cur.why[lang], lang);
    } else {
      chime(false);
      setWrong((w) => [...w, optIdx]);
    }
  };

  const handleNext = () => {
    stopSpeaking();
    if (idx + 1 >= questions.length) {
      setDone(true);
      setBurst((b) => b + 1);
    } else {
      setIdx((n) => n + 1);
      setWrong([]);
      setAnswered(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#132026]/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={EXPLORE_UI.quickQuiz[lang]}
    >
      <Confetti burst={burst} />
      <div className="rounded-3xl p-5 sm:p-6 w-full max-w-md text-[#2B2B2B] border border-[#2B2B2B]/10 bg-[#F7F5F0] shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <span className={`text-sm font-semibold text-[#4F7064] ${cls(EXPLORE_UI.quickQuiz[lang])}`}>
            {EXPLORE_UI.quickQuiz[lang]} {!done && `· ${idx + 1}/${questions.length}`}
          </span>
          <button
            onClick={() => { stopSpeaking(); onClose(); }}
            aria-label={EXPLORE_UI.close[lang]}
            className="w-9 h-9 rounded-full bg-white border border-[#2B2B2B]/10 hover:bg-[#E9EFEA] flex items-center justify-center text-sm"
          >
            ✕
          </button>
        </div>

        {done ? (
          <div className="text-center py-4 space-y-3">
            <div className="text-5xl" aria-hidden>🌱</div>
            <h3 className={`text-2xl font-bold ${cls(EXPLORE_UI.quizDone[lang])}`}>
              {EXPLORE_UI.quizDone[lang]}
            </h3>
            <p className="text-lg text-[#4F7064] font-semibold">
              {score} / {questions.length}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setIdx(0);
                  setWrong([]);
                  setAnswered(false);
                  setScore(0);
                  setDone(false);
                }}
                className="rounded-2xl px-5 py-2.5 bg-white border border-[#2B2B2B]/15 hover:bg-[#E9EFEA] text-sm font-semibold min-h-[44px]"
              >
                {EXPLORE_UI.tryAgain[lang]}
              </button>
              <button
                onClick={() => { stopSpeaking(); onClose(); }}
                className="rounded-2xl px-5 py-2.5 bg-[#6B9080] text-white text-sm font-semibold min-h-[44px]"
              >
                {EXPLORE_UI.close[lang]}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="text-center space-y-2">
              <div className="text-4xl" aria-hidden>{cur.emoji}</div>
              <h3 className={`text-xl font-bold leading-snug ${cls(cur.q[lang])}`}>
                {cur.q[lang]}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {cur.options.map((opt, i) => {
                const isRight = i === cur.answerIndex;
                const tried = wrong.includes(i);
                const glow = isRight && (answered || wrong.length > 0);
                return (
                  <button
                    key={i}
                    disabled={answered || tried}
                    onClick={() => handlePick(i)}
                    className={`rounded-2xl p-3 min-h-[56px] text-sm sm:text-base font-semibold border transition ${cls(opt[lang])} ${
                      glow
                        ? "bg-[#DDE9E3] border-[#6B9080] text-[#2B433B]"
                        : tried
                        ? "opacity-40 bg-white/50 border-[#2B2B2B]/10"
                        : "bg-white hover:bg-[#EEF3F0] border-[#2B2B2B]/12"
                    }`}
                  >
                    {opt[lang]}
                  </button>
                );
              })}
            </div>

            {wrong.length > 0 && !answered && (
              <p className={`text-sm text-[#8F6540] text-center ${cls(EXPLORE_UI.almost[lang])}`}>
                {EXPLORE_UI.almost[lang]} <b>{cur.options[cur.answerIndex][lang]}</b>
              </p>
            )}

            {answered && (
              <div className="rounded-2xl bg-[#E9EFEA] border border-[#6B9080]/30 p-3 text-sm space-y-2 fade-up">
                <p className={`font-semibold text-[#4F7064] ${cls(EXPLORE_UI.great[lang])}`}>
                  {EXPLORE_UI.great[lang]}
                </p>
                <p className={`text-[#3C3C3C] ${cls(cur.why[lang])}`}>{cur.why[lang]}</p>
                <button
                  onClick={handleNext}
                  className="w-full rounded-xl py-2.5 bg-[#6B9080] hover:bg-[#4F7064] text-white font-semibold min-h-[44px]"
                >
                  {EXPLORE_UI.next[lang]} →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
