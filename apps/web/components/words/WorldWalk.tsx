"use client";

// World Walk — a stroll through a little village where the learner's own words greet them.
// The nine garden themes become stops on the path; every learned word waits there as a friend.
// Tap a friend and it says hello in your own language first, then in each language you learn.
// Words not yet learned are only a quiet count — the walk never scolds, it invites.

import { useEffect, useMemo, useRef, useState } from "react";
import { THEMES, type Concept, type LexiconLanguage } from "@shishu/core";
import { speakOrPlay } from "@/lib/audio";
import { fontClassForText } from "@/lib/script";

type Props = {
  concepts: Concept[];
  known: ReadonlySet<string>;
  /** the learner's languages in column order (native first) */
  columns: string[];
  langs: Record<string, LexiconLanguage>;
  showRoman: boolean;
};

export default function WorldWalk({ concepts, known, columns, langs, showRoman }: Props) {
  const byTheme = useMemo(() => {
    const groups = new Map<string, Concept[]>();
    for (const c of concepts) {
      if (!known.has(c.id)) continue;
      const t = c.theme ?? "world";
      const list = groups.get(t) ?? [];
      list.push(c);
      groups.set(t, list);
    }
    for (const list of groups.values()) list.sort((a, b) => a.rank - b.rank);
    return groups;
  }, [concepts, known]);

  // remaining (unlearned) meanings per stop — "friends still to meet", never a to-do list
  const waiting = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of concepts) {
      if (known.has(c.id)) continue;
      const t = c.theme ?? "world";
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    return counts;
  }, [concepts, known]);

  const [friend, setFriend] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => { for (const t of timers.current) clearTimeout(t); }, []);

  const meet = (c: Concept) => {
    setFriend(c.id);
    for (const t of timers.current) clearTimeout(t);
    timers.current = [];
    // hello in every column, native language first; one voice at a time
    columns.forEach((lang, i) => {
      const label = langs[lang]?.entries[c.id]?.[0]?.text;
      if (!label) return;
      timers.current.push(
        window.setTimeout(() => { speakOrPlay(label, lang); }, i * 1100),
      );
    });
  };

  const friendConcept = friend ? concepts.find((c) => c.id === friend) : null;

  if (known.size === 0) {
    return (
      <div className="bg-surface rounded-3xl shadow-sm p-8 text-center grid gap-2 max-w-[560px] mx-auto">
        <div aria-hidden className="text-5xl">🚶</div>
        <p className="text-xl font-bold">The walk is waiting</p>
        <p className="text-muted text-sm">
          Learn your first rows in the Table or Study tab, and the village will fill up with
          friends who say hello in every language you chose.
        </p>
      </div>
    );
  }

  const stops = THEMES.filter((t) => byTheme.has(t.id));

  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted text-center">
        A little walk through the village — tap a friend and it greets you in every language you learn.
      </p>

      {stops.map((t) => {
        const list = byTheme.get(t.id)!;
        return (
          <section key={t.id} className="bg-surface rounded-3xl shadow-sm p-4">
            <h2 className="text-sm font-bold flex items-center gap-2 mb-3">
              <span aria-hidden className="text-lg">{t.emoji}</span>
              {t.name}
              <span className="text-muted font-normal">· {list.length} friends</span>
            </h2>
            <ul className="flex flex-wrap gap-2">
              {list.map((c) => {
                const active = friend === c.id;
                const native = langs[columns[0]]?.entries[c.id]?.[0];
                const label = native?.text ?? c.gloss;
                return (
                  <li key={c.id}>
                    <button
                      onClick={() => meet(c)}
                      className={`rounded-2xl px-3 py-2 ring-1 transition duration-gentle active:scale-95 ${fontClassForText(label)} ${
                        active ? "bg-primary text-white ring-primary" : "bg-bg ring-text/10 hover:shadow"
                      }`}
                      title={c.gloss}
                    >
                      <span className="font-bold text-lg">{label}</span>
                      {showRoman && native?.roman && (
                        <span className={`text-[11px] ${active ? "text-white/80" : "text-muted"}`}> {native.roman}</span>
                      )}
                      {active && <span aria-hidden className="ml-1">♪</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            {(waiting.get(t.id) ?? 0) > 0 && (
              <p className="text-xs text-muted mt-3">
                {waiting.get(t.id)} more friends to meet here — they arrive as you learn their rows.
              </p>
            )}
          </section>
        );
      })}

      {friendConcept && (
        <section className="bg-bg rounded-3xl ring-1 ring-primary/30 p-4" aria-live="polite">
          <h3 className="text-sm font-bold mb-2">
            {friendConcept.gloss}
            <span className="text-muted font-normal"> · saying hello now</span>
          </h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {columns.map((lang) => {
              const term = langs[lang]?.entries[friendConcept.id]?.[0];
              if (!term) return null;
              return (
                <li key={lang} className="flex items-baseline justify-between gap-3 bg-surface rounded-2xl px-3 py-2">
                  <span className={`text-lg font-bold ${fontClassForText(term.text)}`}>{term.text}</span>
                  <span className="text-xs text-muted">{lang}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
