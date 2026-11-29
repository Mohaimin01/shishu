"use client";

// The multilingual passport — one page that says, in stamps, how far the learner has walked:
// every chosen language gets a stamp with meanings heard, reviews mastered and stories waiting,
// plus the garden line (seeds, streak) and the widest single meaning carried across languages.
// Printable as-is (Print button below) — a child can tape it to the fridge.

import { useMemo } from "react";
import { type Concept, type LexiconLanguage } from "@shishu/core";
import { fontClassForText } from "@/lib/script";

type LangProgress = { lang: string; total: number; learned: number; mastered: number };

type Props = {
  columns: string[];
  langs: Record<string, LexiconLanguage>;
  concepts: Concept[];
  known: ReadonlySet<string>;
  perLang: LangProgress[];
  storiesByLang: Record<string, number>;
  seeds: number;
  streak: number;
  totalRows: number;
};

export default function Passport({
  columns, langs, concepts, known, perLang, storiesByLang, seeds, streak, totalRows,
}: Props) {
  const names = useMemo(
    () => Object.fromEntries(columns.map((c) => [c, langs[c]?.nativeName ?? c])),
    [columns, langs],
  );
  const progressByLang = useMemo(
    () => new Map(perLang.map((p) => [p.lang, p])),
    [perLang],
  );

  // the widest meaning: how many of the learner's languages carry one and the same concept
  const widest = useMemo(() => {
    let best = 0;
    let bestWord = "";
    for (const c of concepts) {
      if (!known.has(c.id)) continue;
      let span = 0;
      for (const lang of columns) {
        if (langs[lang]?.entries[c.id]?.[0]?.text) span++;
      }
      if (span > best) {
        best = span;
        bestWord = langs[columns[0]]?.entries[c.id]?.[0]?.text ?? c.gloss;
      }
    }
    return { count: best, word: bestWord };
  }, [concepts, known, langs, columns]);

  if (known.size === 0) {
    return (
      <div className="bg-surface rounded-3xl shadow-sm p-8 text-center grid gap-2 max-w-[560px] mx-auto">
        <div aria-hidden className="text-5xl">🛂</div>
        <p className="text-xl font-bold">Your passport is blank</p>
        <p className="text-muted text-sm">
          Learn your first row and the first stamp appears here — one stamp for every language
          you carry a word in.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 max-w-[720px] mx-auto">
      <section className="bg-surface rounded-3xl shadow-sm p-6 grid gap-3">
        <h2 className="text-lg font-bold flex items-center gap-2"><span aria-hidden>🛂</span> Word Rows Passport</h2>
        <p className="text-sm text-muted">
          {known.size} of {totalRows} meanings learned · {columns.length} languages carried ·
          <span aria-hidden> 🌱</span> {seeds} seeds{streak > 1 && <> · <span aria-hidden>🔥</span> {streak}-day streak</>}
        </p>
        {widest.count > 1 && (
          <p className="text-sm">
            Widest meaning: <strong>{widest.word}</strong> — one word held in {widest.count} languages at once.
          </p>
        )}
      </section>

      <ul className="grid gap-3 sm:grid-cols-2">
        {columns.map((lang) => {
          const p = progressByLang.get(lang);
          const learned = p?.learned ?? 0;
          const mastered = p?.mastered ?? 0;
          const stories = storiesByLang[lang] ?? 0;
          return (
            <li key={lang} className="bg-surface rounded-3xl shadow-sm p-4 ring-1 ring-primary/20">
              <h3 className={`text-base font-bold ${fontClassForText(names[lang])}`}>
                {names[lang]}
                <span className="text-xs text-muted font-normal"> · {lang}</span>
              </h3>
              <p className="text-sm mt-1">
                <span aria-hidden>📗</span> {learned} meanings heard
                {mastered > 0 && <> · <span aria-hidden>✅</span> {mastered} mastered</>}
              </p>
              {stories > 0 && <p className="text-sm"><span aria-hidden>📖</span> {stories} stories to read</p>}
              {learned === 0 && <p className="text-xs text-muted">first stamp arrives with the first row</p>}
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-muted text-center">
        Stamps grow from honest review: a meaning counts once the review queue has heard it,
        and “mastered” after three good visits.
      </p>

      <div className="flex justify-center print:hidden">
        <button onClick={() => window.print()} className="btn-primary min-h-[48px] px-6 text-base">
          🖨 Print my passport
        </button>
      </div>
    </div>
  );
}
