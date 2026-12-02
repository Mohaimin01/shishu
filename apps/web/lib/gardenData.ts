"use client";

import { formFor, type CardState, type Choice, type Item, type ScriptId, type Subject } from "@shishu/core";
import { assetPath } from "./paths";
import { db } from "./db";
import { loadCatalogue, loadLanguage } from "./lexicon";
import type { UiLang } from "./gardenStore";

type QuizRow = {
  id: string; emoji: string; level: number;
  q: Record<UiLang, string>; a: Record<UiLang, string>;
  d: Record<UiLang, string[]>; why: Record<UiLang, string>;
};

async function json<T>(path: string): Promise<T> {
  const res = await fetch(assetPath(path));
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

/** Science and arts: hand-written bilingual questions, shown in the child's chosen language. */
export async function loadQuizItems(subject: "science" | "arts", lang: UiLang): Promise<Item[]> {
  const rows = await json<QuizRow[]>(`/quiz/${subject}.json`);
  return rows
    .slice()
    .sort((a, b) => a.level - b.level)          // easy things first
    .map((r) => ({
      key: `${subject}:${r.id}`,
      subject,
      pool: subject,
      prompt: r.q[lang],
      emoji: r.emoji,
      answer: { id: "a", label: r.a[lang] },
      distractors: r.d[lang].map((label, i) => ({ id: `d${i}`, label })),
      why: r.why[lang],
    }));
}

/** Languages: one item per everyday meaning, easiest/most useful first (the word list's own order). */
export async function loadLanguageItems(native: string, target: string, readable: ScriptId[]): Promise<Item[]> {
  const [{ metas, concepts }, emoji] = await Promise.all([
    loadCatalogue(),
    json<Record<string, string>>("/lexicon/emoji.json").catch(() => ({} as Record<string, string>)),
  ]);
  const nm = metas.find((m) => m.code === native);
  const tm = metas.find((m) => m.code === target);
  if (!nm || !tm) return [];
  const [nl, tl] = await Promise.all([loadLanguage(nm), loadLanguage(tm)]);

  const items: Item[] = [];
  for (const c of [...concepts].sort((a, b) => a.rank - b.rank)) {
    const nTerm = nl.entries[c.id]?.[0];
    const tTerm = tl.entries[c.id]?.[0];
    if (!nTerm || !tTerm) continue;
    if (c.pos === "phrase" || c.pos === "conj" || c.pos === "prep") continue; // keep early questions concrete
    const nForm = formFor(nTerm, nl.script, readable).text;
    const tForm = formFor(tTerm, tl.script, readable);
    const roman = tl.script !== "latin" && readable.includes("latin") && tForm.kind === "native" ? tTerm.roman : undefined;
    const pic = emoji[c.id];
    const speakT = { text: tTerm.text, lang: tl.code };
    const answer: Choice = { id: "a", label: tForm.text, sub: roman, speak: speakT };
    items.push({
      key: `language:${native}>${target}:${c.id}`,
      subject: "language",
      pool: c.pos ?? "x",
      prompt: nForm,
      emoji: pic,
      answer,
      // the first meeting is by sight; later we ask by sound: hear the word, pick its meaning
      hear: { prompt: "", emoji: undefined, speakPrompt: speakT, answer: { id: "h", label: nForm, emoji: pic } },
    });
  }
  return items;
}

export async function loadStates(): Promise<Record<string, CardState>> {
  try {
    const rows = await db.garden.toArray();
    return Object.fromEntries(rows.map((r) => [r.key, r]));
  } catch {
    return {}; // private mode: the game still works for this visit
  }
}

export async function saveState(s: CardState): Promise<void> {
  try { await db.garden.put(s); } catch { /* playing never fails because storage did */ }
}

export const SUBJECT_LIST: Subject[] = ["language", "science", "arts"];
