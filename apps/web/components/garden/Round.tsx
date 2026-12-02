"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  applyAnswer, makeQuestion, modeFor, newState, planRound, scoreRound,
  type CardState, type Item, type Planned, type Question, type Result, type Subject,
} from "@shishu/core";
import { chime, pop, speak } from "@/lib/audio";
import { dayKey } from "@shishu/core";
import { saveState } from "@/lib/gardenData";
import { t, tList } from "@/lib/gardenI18n";
import type { UiLang } from "@/lib/gardenStore";
import Confetti from "./Confetti";

const BN = /[\u0980-\u09FF]/;
const calm = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

type Learned = { emoji?: string; prompt: string; answer: string };

/**
 * One round: 8 questions, one at a time, one screen, no scrolling, no timer.
 * New things are shown with the answer first; the child is then asked to RECALL them.
 * A wrong tap never costs anything: the alien says the answer, the child taps it, it comes back once.
 */
export default function Round({ subject, items, states, uiLang, canHear, baseSeeds, onFinish, onExit }: {
  subject: Subject;
  items: Item[];
  states: Record<string, CardState>;
  uiLang: UiLang;
  canHear: boolean;
  baseSeeds: number;
  onFinish: (seedsEarned: number) => void;
  onExit: () => void;
}) {
  const [queue, setQueue] = useState<Planned[]>(() => planRound(items, states, { now: Date.now() }));
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);       // option ids already tried on this question
  const [phase, setPhase] = useState<"intro" | "choose" | "feedback">("intro");
  const [bubble, setBubble] = useState<string | null>(null);
  const [encourage, setEncourage] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [sessionSeeds, setSessionSeeds] = useState(0);
  const results = useRef<Result[]>([]);
  const learned = useRef<Learned[]>([]);
  const retried = useRef<Set<string>>(new Set());
  const counter = useRef<HTMLSpanElement>(null);
  const finished = useRef(false);

  const day = dayKey();
  const p: Planned | undefined = queue[i];

  const q: Question | null = useMemo(() => {
    if (!p) return null;
    const st = states[p.item.key];
    const mode = p.kind === "retrieve" ? (canHear && p.item.hear ? "hear" : "see") : p.kind === "teach" ? "see" : modeFor(p.item, st, canHear);
    return makeQuestion(p.item, items, mode);
    // a question is built once per queue position
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.item.key, p?.kind, i]);

  // skip an item that cannot make a fair 4-option question (tiny word list)
  useEffect(() => {
    if (p && !q) setQueue((cur) => cur.filter((_, idx) => idx !== i));
  }, [p, q, i]);

  // a new question: reset, speak, then show the options after a short breath (stops impulsive tapping)
  useEffect(() => {
    if (!q || !p) return;
    setWrong([]); setBubble(null); setEncourage(null); setPhase("intro");
    const speakIt = () => {
      if (q.speakPrompt) speak(q.speakPrompt.text, q.speakPrompt.lang);
      else if (p.kind === "teach" && q.answer.speak) speak(q.answer.speak.text, q.answer.speak.lang);
    };
    const a = setTimeout(speakIt, 350);
    const b = setTimeout(() => setPhase("choose"), q.mode === "hear" ? 1100 : 750);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [q, p]);

  // finish
  useEffect(() => {
    if (!p && !finished.current && queue.length >= 0 && i >= queue.length) {
      finished.current = true;
      const score = scoreRound(results.current);
      onFinish(score.seeds);
    }
  }, [p, i, queue.length, onFinish]);

  const record = useCallback((kind: Planned["kind"], key: string, firstTry: boolean) => {
    results.current.push({ key, kind, firstTry });
    if (kind === "retry" || kind === "teach") return;       // never scored, never changes memory
    const now = Date.now();
    const cur = states[key] ?? newState(key, now);
    const next = applyAnswer(cur, firstTry, day, now);
    if (next !== cur) { states[key] = next; void saveState(next); }
    else if (!states[key]) { states[key] = cur; void saveState(cur); }
  }, [states, day]);

  const advance = useCallback(() => setI((n) => n + 1), []);

  const flyStar = (from: HTMLElement | null) => {
    const to = counter.current;
    // old WebViews lack the Web Animations API: skip the flourish rather than break the game
    if (!from || !to || calm() || typeof from.animate !== "function") return;
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const star = document.createElement("span");
    star.textContent = "⭐";
    star.setAttribute("aria-hidden", "true");
    Object.assign(star.style, { position: "fixed", left: `${a.left + a.width / 2 - 14}px`, top: `${a.top + a.height / 2 - 14}px`, fontSize: "28px", zIndex: "60", pointerEvents: "none" });
    document.body.appendChild(star);
    star.animate(
      [{ transform: "translate(0,0) scale(1)", opacity: 1 },
       { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(0.5)`, opacity: 0.9 }],
      { duration: 650, easing: "cubic-bezier(.2,.7,.3,1)" },
    ).onfinish = () => star.remove();
  };

  const onPick = (id: string, el: HTMLElement) => {
    if (!q || !p || phase !== "choose" || wrong.includes(id)) return;
    if (id === q.correctId) {
      const firstTry = wrong.length === 0;
      if (wrong.length === 0) record(p.kind, p.item.key, true);
      const earns = firstTry && (p.kind === "retrieve" || p.kind === "review");
      const bonus = earns && p.kind === "review";
      if (earns) { setSessionSeeds((s) => s + 1 + (bonus ? 1 : 0)); flyStar(el); setBurst((b) => b + 1); }
      if (p.kind === "teach" || (p.kind === "retrieve" && firstTry)) {
        learned.current.push({ emoji: q.emoji ?? q.answer.emoji, prompt: q.mode === "hear" ? q.answer.label : q.prompt, answer: q.mode === "hear" ? (q.speakPrompt?.text ?? "") : q.answer.label });
      }
      chime(true);
      if (q.answer.speak && !q.speakPrompt) speak(q.answer.speak.text, q.answer.speak.lang);
      setEncourage(earns ? tList("aliens", uiLang)[p.item.key.length % 4] : null);
      setPhase("feedback");
      if (!q.why) setTimeout(advance, 1300);
      return;
    }
    // a wrong tap: no red X, no cost — the alien helps and the child taps the right one
    if (wrong.length === 0) {
      record(p.kind, p.item.key, false);
      if (p.kind !== "teach" && p.kind !== "retry" && !retried.current.has(p.item.key)) {
        retried.current.add(p.item.key);
        setQueue((cur) => [...cur, { item: p.item, kind: "retry" }]);
      }
    }
    setWrong((w) => [...w, id]);
    setBubble(`${t("almost", uiLang)} “${q.answer.label}”`);
    pop();
    const spk = q.answer.speak ?? (q.speakPrompt ? q.speakPrompt : undefined);
    if (spk) speak(spk.text, spk.lang);
  };

  // ---------- summary ----------
  if (!p) {
    const score = scoreRound(results.current);
    return (
      <div className="fixed inset-0 sky flex flex-col items-center justify-center px-5 gap-4 text-center" role="status">
        <Confetti burst={score.seeds > 0 ? 1 : 0} />
        <div aria-hidden className="text-6xl">🌱</div>
        <h2 className="text-2xl font-bold font-bengali">{t("done", uiLang)}</h2>
        <p className="text-xl">⭐ {score.seeds} {t("earned", uiLang)}{score.remembered > 0 ? ` · ${score.remembered} ${t("remembered", uiLang)}` : ""}</p>
        {learned.current.length > 0 && (
          <div className="glass rounded-3xl px-4 py-3 w-full max-w-sm">
            <p className="text-sm opacity-80 mb-2 font-bengali">{t("learned", uiLang)}</p>
            <ul className="grid gap-1 text-lg">
              {learned.current.slice(0, 5).map((l, n) => (
                <li key={n} className={`flex justify-between gap-3 ${BN.test(l.prompt) ? "font-bengali" : ""}`}>
                  <span>{l.emoji} {l.prompt}</span><span className="font-semibold">{l.answer}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-sm opacity-80 font-bengali max-w-xs">{t("growTip", uiLang)}</p>
        <button onClick={onExit} className="glass glass-btn rounded-2xl px-8 min-h-[56px] text-lg font-semibold font-bengali">{t("garden", uiLang)}</button>
      </div>
    );
  }
  if (!q) return null;

  const teach = p.kind === "teach";
  const dots = Math.max(8, queue.length);
  const showOptions = phase !== "intro";
  const textCls = (s: string) => (BN.test(s) ? "font-bengali" : "");

  return (
    <div className="fixed inset-0 sky flex flex-col px-4 pt-3 pb-4 overflow-hidden select-none" data-testid="round">
      <Confetti burst={burst} />
      <div className="flex items-center justify-between gap-2 h-11">
        <button onClick={onExit} aria-label={t("close", uiLang)} className="glass glass-btn w-11 h-11 rounded-full text-lg">✕</button>
        <div className="flex gap-1.5" aria-label={`${Math.min(i + 1, dots)} / ${dots}`}>
          {Array.from({ length: dots }, (_, n) => (
            <span key={n} className={`w-2.5 h-2.5 rounded-full ${n < i ? "bg-[#7fe3a8]" : n === i ? "bg-white" : "bg-white/25"}`} />
          ))}
        </div>
        <span className="glass rounded-full px-3 h-11 flex items-center gap-1 text-lg font-semibold" aria-label={`${baseSeeds + sessionSeeds} ${t("seeds", uiLang)}`}>
          <span ref={counter} aria-hidden>⭐</span>{baseSeeds + sessionSeeds}
        </span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 min-h-0">
        {teach && <p className="text-sm tracking-wide opacity-80 font-bengali fade-up">✨ {t("meet", uiLang)}</p>}
        {q.mode === "hear" ? (
          <button
            onClick={() => q.speakPrompt && speak(q.speakPrompt.text, q.speakPrompt.lang)}
            aria-label={t("hear", uiLang)}
            className="glass glass-btn w-28 h-28 rounded-full text-5xl"
          >🔊</button>
        ) : (
          <>
            {q.emoji && <div aria-hidden className="text-6xl leading-none">{q.emoji}</div>}
            <h1 className={`text-3xl font-bold leading-snug px-2 ${textCls(q.prompt)}`}>{q.prompt}</h1>
            {q.promptSub && <p className="opacity-70">{q.promptSub}</p>}
          </>
        )}
        <div className="min-h-[84px] w-full max-w-md flex items-center justify-center" role="status" aria-live="polite">
          {bubble && (
            <div className="flex items-start gap-2 fade-up text-left">
              <span aria-hidden className="text-4xl">👽</span>
              <p className={`glass rounded-2xl rounded-tl-sm px-4 py-2 text-lg ${textCls(bubble)}`} style={{ background: "rgba(120,220,160,.22)" }}>{bubble}</p>
            </div>
          )}
          {!bubble && phase === "feedback" && encourage && (
            <p className={`text-xl font-semibold fade-up ${textCls(encourage)}`}>🌟 {encourage}</p>
          )}
          {phase === "feedback" && q.why && (
            <div className="glass rounded-2xl px-4 py-2 text-base fade-up max-w-sm">
              <p className={textCls(q.why)}>{q.why}</p>
              <button onClick={advance} className="glass glass-btn mt-2 rounded-xl px-5 min-h-[44px] font-semibold font-bengali">{t("next", uiLang)} →</button>
            </div>
          )}
        </div>
      </div>

      <div className={`grid grid-cols-2 gap-3 transition-opacity duration-300 ${showOptions ? "opacity-100" : "opacity-0 pointer-events-none"}`} aria-hidden={!showOptions}>
        {q.options.map((o) => {
          const isCorrect = o.id === q.correctId;
          const tried = wrong.includes(o.id);
          const glow = isCorrect && (teach || wrong.length > 0 || phase === "feedback");
          return (
            <button
              key={o.id}
              disabled={phase === "feedback" || tried}
              onClick={(e) => onPick(o.id, e.currentTarget)}
              aria-label={o.label}
              className={`glass glass-btn rounded-2xl min-h-[84px] px-2 py-2 flex flex-col items-center justify-center text-xl font-semibold ${textCls(o.label)} ${glow ? "glow-correct" : ""} ${tried ? "dim-option" : ""}`}
            >
              {o.emoji && <span aria-hidden className="text-2xl leading-none mb-0.5">{o.emoji}</span>}
              <span>{o.label}</span>
              {o.sub && <span className="text-xs font-normal opacity-70">{o.sub}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
