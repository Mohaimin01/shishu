"use client";

// Listen — Layer 3 begins: audio-first practice. A target language speaks a word;
// the learner finds the meaning in their own language. The two-strike rule holds:
// the first miss just replays the word silently, the second glows the answer.
// A first-try hit feeds the cell to the spaced-repetition queue and earns a seed.

import { useEffect, useMemo, useRef, useState } from "react";
import type { Row } from "@shishu/core";
import { chime, speakOrPlay } from "@/lib/audio";
import { shuffle } from "@/lib/shuffle";
import { useReview } from "@/lib/review";
import { useGamify } from "@/lib/gamify";
import { fontClassForText } from "@/lib/script";

const SESSION_SIZE = 10;

type Question = {
  conceptId: string;
  lang: string;      // the target language speaking
  term: string;      // the word spoken, in its own script
  correct: string;   // the meaning in the learner's own language
  options: string[]; // 2–4 native-language choices, shuffled
};

export default function ListenDrill({ rows, native, targets, names }: {
  rows: Row[];
  native: string;
  targets: string[];
  /** language code → native name, for the small "which language is speaking" line */
  names: Record<string, string>;
}) {
  const enqueueCell = useReview((s) => s.enqueueCell);
  const award = useGamify((s) => s.awardRaw);

  const [round, setRound] = useState(0);
  const [idx, setIdx] = useState(0);
  const [misses, setMisses] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState({ done: 0, firstTry: 0 });
  const timer = useRef<number | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const questions = useMemo<Question[]>(() => {
    if (targets.length === 0 || rows.length < 2) return [];
    const nativeTerm = (r: Row): string =>
      r.cells.find((c) => c.langCode === native)?.forms[0]?.term.text ?? r.concept.gloss;
    const targetTerm = (r: Row, lang: string): string =>
      r.cells.find((c) => c.langCode === lang)?.forms[0]?.term.text ?? "";

    const seen = new Set<string>();
    const out: Question[] = [];
    for (const r of shuffle(rows)) {
      if (out.length >= SESSION_SIZE) break;
      const lang = targets[out.length % targets.length];
      const term = targetTerm(r, lang);
      const correct = nativeTerm(r);
      if (!term || seen.has(correct)) continue;
      const distract = shuffle(rows)
        .filter((x) => x.concept.id !== r.concept.id)
        .map(nativeTerm)
        .filter((t) => t !== correct)
        .slice(0, 3);
      const options = shuffle([correct, ...distract]);
      if (options.length < 2) continue;
      seen.add(correct);
      out.push({ conceptId: r.concept.id, lang, term, correct, options });
    }
    return out;
  }, [rows, native, targets, round]);

  const q = questions.length > 0 && idx < questions.length ? questions[idx] : null;
  const finished = questions.length > 0 && idx >= questions.length;

  // the word speaks when the question appears; replaying is one tap away
  useEffect(() => {
    if (q) speakOrPlay(q.term, q.lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, round]);

  if (targets.length === 0) {
    return (
      <div className="bg-surface rounded-3xl shadow-sm p-8 text-center grid gap-2 max-w-[560px] mx-auto">
        <div aria-hidden className="text-5xl">🎧</div>
        <p className="text-xl font-bold">Listening needs a target language</p>
        <p className="text-muted text-sm">
          Add at least one language besides your own in My languages — then the drill speaks
          target words and you find the meaning in your own.
        </p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="bg-surface rounded-3xl shadow-sm p-8 text-center grid gap-2 max-w-[560px] mx-auto">
        <div aria-hidden className="text-5xl">🎧</div>
        <p className="text-xl font-bold">Nothing to hear yet</p>
        <p className="text-muted text-sm">
          The languages you chose do not carry enough shared meanings yet. Add or switch a
          column in My languages and come back.
        </p>
      </div>
    );
  }

  const next = () => {
    setIdx(idx + 1);
    setMisses([]);
    setRevealed(false);
  };

  const restart = () => {
    setRound(round + 1);
    setIdx(0);
    setMisses([]);
    setRevealed(false);
    setScore({ done: 0, firstTry: 0 });
  };

  const pick = (option: string, i: number) => {
    if (revealed || misses.includes(i)) return;
    if (option === q!.correct) {
      chime(true);
      enqueueCell(q!.conceptId, q!.lang);
      if (misses.length === 0) award(1);
      setScore({ done: score.done + 1, firstTry: score.firstTry + (misses.length === 0 ? 1 : 0) });
      setRevealed(true);
      timer.current = window.setTimeout(next, 900);
    } else {
      const next1 = [...misses, i];
      setMisses(next1);
      if (next1.length === 1) {
        speakOrPlay(q!.term, q!.lang); // two-strike: first miss silently replays, no hint
      } else {
        setRevealed(true); // second miss: the answer glows, never scolds
        timer.current = window.setTimeout(next, 1400);
      }
    }
  };

  if (finished) {
    return (
      <div className="bg-surface rounded-3xl shadow-sm p-8 text-center grid gap-3 max-w-[560px] mx-auto">
        <div aria-hidden className="text-5xl">🎧</div>
        <p className="text-xl font-bold">You heard {score.done} words</p>
        <p className="text-muted text-sm">
          {score.firstTry} on the first listen{score.firstTry === score.done ? " — sharp ears 🌟" : ""}.
          Every word you caught is waiting in the Review queue.
        </p>
        <button onClick={restart} className="btn-primary min-h-[48px] px-6 text-base justify-self-center">
          Listen to {SESSION_SIZE} more
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-4 max-w-[560px] mx-auto">
      <section className="bg-surface rounded-3xl shadow-sm p-6 grid gap-4 text-center">
        <p className="text-xs text-muted uppercase tracking-wide">
          {names[q!.lang] ?? q!.lang} is speaking
        </p>
        <button
          onClick={() => speakOrPlay(q!.term, q!.lang)}
          className="justify-self-center w-24 h-24 rounded-full bg-bg ring-1 ring-primary/30 text-5xl active:scale-95 transition duration-gentle"
          aria-label="hear the word again"
        >
          🔊
        </button>
        <p className="text-sm text-muted">What did you hear? Pick it in your own words.</p>
      </section>

      <ul className="grid gap-3 sm:grid-cols-2">
        {q!.options.map((o, i) => {
          const isMiss = misses.includes(i);
          const isAnswer = revealed && o === q!.correct;
          return (
            <li key={o + i}>
              <button
                onClick={() => pick(o, i)}
                disabled={revealed || isMiss}
                className={`w-full min-h-[64px] rounded-2xl px-4 text-lg font-semibold transition duration-gentle active:scale-95 ${fontClassForText(o)} ${
                  isAnswer
                    ? "bg-primary text-white ring-2 ring-primary"
                    : isMiss
                      ? "bg-bg/50 text-muted opacity-60"
                      : "bg-surface shadow-sm hover:shadow"
                }`}
              >
                {o}
              </button>
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-muted text-center">
        {idx + 1} / {questions.length} · first-try {score.firstTry} this session
      </p>
    </div>
  );
}
