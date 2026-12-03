import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  makeQuestion, planRound, applyAnswer, newState, stageOf, scoreRound, roundsLeft, todayLog, dayKey,
  summarize, modeFor, shuffle, ROUND_SIZE, gardenPlants, learningEvidence, type Item, type CardState, type Choice,
} from "./garden";
import { parseConceptsTsv } from "./words";

const DAY = 86400000;
const ch = (id: string, label = id): Choice => ({ id, label });
const lang = (n: number, pool = "noun"): Item => ({
  key: `language:w${n}`, subject: "language", pool, prompt: `bn${n}`, answer: ch(`a${n}`, `word${n}`),
  hear: { prompt: "", answer: ch(`h${n}`, `meaning${n}`), speakPrompt: { text: `word${n}`, lang: "en" } },
});
const items = Array.from({ length: 30 }, (_, i) => lang(i));
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe("questions", () => {
  it("always 4 different options with exactly one correct answer", () => {
    for (const it of items) {
      const q = makeQuestion(it, items)!;
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
      expect(q.options.filter((o) => o.id === q.correctId)).toHaveLength(1);
    }
  });

  it("option ids are always unique, even if the content gave every answer the same id", () => {
    const same: Item[] = Array.from({ length: 6 }, (_, n) => ({
      key: `k${n}`, subject: "language", pool: "p", prompt: `p${n}`, answer: { id: "a", label: `w${n}` },
    }));
    for (const it of same) {
      const q = makeQuestion(it, same)!;
      expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
      expect(q.options.find((o) => o.id === q.correctId)!.label).toBe(it.answer.label);
      expect(q.answer.id).toBe(q.correctId);
    }
  });

  it("is reshuffled every run (the right answer does not sit in one place)", () => {
    const spots = new Set<number>();
    for (let i = 0; i < 60; i++) { const q = makeQuestion(items[0], items)!; spots.add(q.options.findIndex((o) => o.id === q.correctId)); }
    expect(spots.size).toBe(4);
  });

  it("hand-written distractors are used for science/arts and never contain the answer", () => {
    const sci: Item = { key: "s1", subject: "science", pool: "sci", prompt: "q", answer: ch("a", "Star"),
      distractors: [ch("x", "Planet"), ch("y", "Moon"), ch("z", "Cloud"), ch("w", "Star")] };
    for (let i = 0; i < 30; i++) {
      const q = makeQuestion(sci, [sci])!;
      expect(q.options.filter((o) => o.label === "Star")).toHaveLength(1);
      expect(q.options).toHaveLength(4);
    }
  });

  it("hear mode asks with sound and answers in the child's own language", () => {
    const q = makeQuestion(items[3], items, "hear")!;
    expect(q.mode).toBe("hear");
    expect(q.speakPrompt?.text).toBe("word3");
    expect(q.options.every((o) => o.label.startsWith("meaning"))).toBe(true);
  });

  it("refuses to make a question with too few different wrong answers", () => {
    expect(makeQuestion(items[0], items.slice(0, 3))).toBeNull();
  });

  it("hear mode is only used for things already met, and only if a voice exists", () => {
    const s = { ...newState("k"), reps: 1 };
    expect(modeFor(items[0], s, true)).toBe("hear");
    expect(modeFor(items[0], s, false)).toBe("see");
    expect(modeFor(items[0], undefined, true)).toBe("see");
  });
});

describe("planning a round", () => {
  const now = 1_000_000 * DAY;
  const states = (due: number[], later: number[]) => {
    const s: Record<string, CardState> = {};
    for (const n of due) s[`language:w${n}`] = { ...newState(`language:w${n}`), reps: 1, dueAt: now - n };
    for (const n of later) s[`language:w${n}`] = { ...newState(`language:w${n}`), reps: 1, dueAt: now + 5 * DAY };
    return s;
  };
  const count = (plan: { kind: string }[], k: string) => plan.filter((p) => p.kind === k).length;

  it("first day: 4 new words, each met once with its answer shown and asked again later", () => {
    const plan = planRound(items, {}, { now, rand: seeded() });
    expect(plan).toHaveLength(ROUND_SIZE);
    expect(count(plan, "teach")).toBe(4);
    expect(count(plan, "retrieve")).toBe(4);
    for (const p of plan.filter((x) => x.kind === "retrieve")) {
      const t = plan.findIndex((x) => x.kind === "teach" && x.item.key === p.item.key);
      expect(t).toBeGreaterThanOrEqual(0);
      expect(plan.indexOf(p)).toBeGreaterThan(t + 1); // spaced inside the round
    }
  });

  it("remembering what is due comes first; new items are few; no repeats except teach→retrieve", () => {
    const plan = planRound(items, states([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], []), { now, rand: seeded() });
    expect(plan.length).toBeLessThanOrEqual(ROUND_SIZE);
    expect(count(plan, "review")).toBe(6);
    expect(count(plan, "teach")).toBe(1);
    const firsts = plan.filter((p) => p.kind !== "retrieve").map((p) => p.item.key);
    expect(new Set(firsts).size).toBe(firsts.length);
  });

  it("a few due reviews are never crowded out by new words", () => {
    const plan = planRound(items, states([1, 2, 3, 4], []), { now, rand: seeded() });
    expect(count(plan, "review")).toBe(4);
    expect(count(plan, "teach")).toBe(2);
    expect(plan).toHaveLength(ROUND_SIZE);
  });

  it("when nothing is due it still offers new things plus extra practice", () => {
    const plan = planRound(items.slice(0, 10), states([], [0, 1, 2, 3, 4, 5, 6, 7]), { now, rand: seeded() });
    expect(count(plan, "teach")).toBe(2);
    expect(count(plan, "practice")).toBe(4);
    expect(plan).toHaveLength(ROUND_SIZE);
  });

  it("a tiny word list gives a shorter round, never a crash or a repeat of the same question back to back", () => {
    const plan = planRound(items.slice(0, 2), {}, { now, rand: seeded() });
    expect(plan.length).toBe(4);
  });
});

describe("memory: plants grow only with spaced remembering", () => {
  it("cannot be crammed: asking again on the same day never advances it", () => {
    let s = newState("k", 0);
    s = applyAnswer(s, true, "d1", 0);
    expect(s.reps).toBe(1);
    for (let i = 0; i < 20; i++) s = applyAnswer(s, true, "d1", i * 1000);
    expect(s.reps).toBe(1);
    expect(stageOf(s)).toBe(1);
  });

  it("a right answer to something not yet due is welcome extra practice but changes nothing", () => {
    let s = applyAnswer(newState("k", 0), true, "d1", 0);
    const before = { ...s };
    s = applyAnswer(s, true, "d1b", 1000);
    expect(s).toEqual(before);
  });

  it("a wrong answer resets the schedule gently and the plant never shrinks", () => {
    let s = newState("k", 0);
    s = applyAnswer(s, true, "d1", 0);
    s = applyAnswer(s, true, "d2", 2 * DAY);
    expect(s.peak).toBe(2);
    s = applyAnswer(s, false, "d5", 5 * DAY);
    expect(s.reps).toBe(0);
    expect(s.lapses).toBe(1);
    expect(s.intervalDays).toBe(1);
    expect(s.peak).toBe(2); // the plant keeps its growth
  });

  it("a perfect child needs about 12 days of spaced remembering to grow a tree", () => {
    let s = newState("k", 0);
    let day = 0;
    const stagesByDay: Record<number, number> = {};
    for (; day <= 30; day++) {
      const now = day * DAY;
      if (s.dueAt <= now) s = applyAnswer(s, true, `d${day}`, now);
      stagesByDay[day] = s.peak;
    }
    expect(stagesByDay[0]).toBe(1);   // sprout the day it is first remembered
    expect(stagesByDay[1]).toBe(2);   // a plant after remembering it the next day
    expect(stagesByDay[3]).toBe(2);   // nothing more happens until it is due again: no rushing
    expect(stagesByDay[4]).toBe(3);   // flower after remembering across a 3-day gap
    expect(stagesByDay[11]).toBe(3);
    expect(stagesByDay[12]).toBe(4);  // tree after remembering across a ~8-day gap
    expect(stagesByDay[30]).toBe(4);
  });
});

describe("seeds, days and limits", () => {
  it("1 seed per first-try answer, +1 for remembering something from before", () => {
    const score = scoreRound([
      { key: "a", kind: "retrieve", firstTry: true },
      { key: "b", kind: "review", firstTry: true },
      { key: "c", kind: "review", firstTry: false },
      { key: "d", kind: "retrieve", firstTry: false },
    ]);
    expect(score).toMatchObject({ seeds: 3, firstTry: 2, remembered: 1, total: 4 });
  });

  it("nothing to farm: teaching, practice and retries never earn seeds", () => {
    const score = scoreRound([
      { key: "a", kind: "teach", firstTry: true },
      { key: "b", kind: "practice", firstTry: true },
      { key: "c", kind: "retry", firstTry: true },
    ]);
    expect(score.seeds).toBe(0);
  });

  it("a wrong answer never costs seeds", () => {
    expect(scoreRound([{ key: "a", kind: "retrieve", firstTry: false }]).seeds).toBe(0);
  });

  it("the garden rests after the daily rounds, and a new day starts fresh", () => {
    const d1 = { day: "2026-12-01", rounds: 3, seeds: 20 };
    expect(roundsLeft(d1, "2026-12-01", 3)).toBe(0);
    expect(roundsLeft(d1, "2026-12-02", 3)).toBe(3);
    expect(todayLog(d1, "2026-12-02")).toEqual({ day: "2026-12-02", rounds: 0, seeds: 0 });
  });

  it("uses the local calendar day, not UTC", () => {
    expect(dayKey(new Date(2026, 11, 1, 23, 59))).toBe("2026-12-01");
    expect(dayKey(new Date(2026, 11, 1, 0, 1))).toBe("2026-12-01");
  });

  it("summarizes the garden and counts plants that need a drink (review)", () => {
    const now = 100 * DAY;
    const s = { "language:w0": { ...newState("language:w0"), peak: 2 as const, reps: 2, dueAt: now - 1 },
                "language:w1": { ...newState("language:w1"), peak: 1 as const, reps: 1, dueAt: now + DAY } };
    const sum = summarize(items.slice(0, 3), s, now);
    expect(sum.language.stages).toEqual([1, 1, 1, 0, 0]);
    expect(sum.language.thirsty).toBe(1);
    expect(sum.language.total).toBe(3);
  });
});

describe("the picture of the garden", () => {
  const now = 50 * DAY;
  const mk = (n: number, peak: 0 | 1 | 2 | 3 | 4, due = false): [string, CardState] =>
    [`language:w${n}`, { ...newState(`language:w${n}`), peak, reps: peak, dueAt: due ? now - 1 : now + DAY }];
  const states = Object.fromEntries([mk(0, 4), mk(1, 1, true), mk(2, 3), mk(3, 0), mk(4, 2, true)]);

  it("draws only what has grown, tallest first, and marks the thirsty ones", () => {
    const plants = gardenPlants(items.slice(0, 6), states, now);
    expect(plants.map((p) => p.stage)).toEqual([4, 3, 2, 1]);
    expect(plants.find((p) => p.stage === 1)!.thirsty).toBe(true);
    expect(plants.find((p) => p.stage === 4)!.thirsty).toBe(false);
  });

  it("keeps the picture calm: never more than the cap", () => {
    const many = Object.fromEntries(Array.from({ length: 30 }, (_, n) => mk(n, 2)));
    expect(gardenPlants(items, many, now, 12)).toHaveLength(12);
  });

  it("reports honest learning evidence for parents", () => {
    expect(learningEvidence(states)).toEqual({ met: 5, remembered: 3, strong: 2, trees: 1 });
    expect(learningEvidence({})).toEqual({ met: 0, remembered: 0, strong: 0, trees: 0 });
  });
});

describe("a whole simulated month (the 'play the game yourself' check)", () => {
  it("a child playing the 3 allowed rounds a day: capped, learning accumulates, no tree before day 12", () => {
    const pool = items;
    const states: Record<string, CardState> = {};
    const rand = seeded(7);
    const seedsByDay: number[] = [];
    const firstTree: Record<string, number> = {};
    let seedsTotal = 0;
    for (let day = 0; day < 30; day++) {
      const now = day * DAY + 9 * 3600000;
      const dk = `d${day}`;
      let log = todayLog(undefined, dk);
      while (roundsLeft(log, dk, 3) > 0) {
        const plan = planRound(pool, states, { now, rand });
        expect(plan.length).toBeGreaterThan(0);
        const results: { key: string; kind: typeof plan[number]["kind"]; firstTry: boolean }[] = [];
        for (const p of plan) {
          const mode = modeFor(p.item, states[p.item.key], true);
          const q = makeQuestion(p.item, pool, mode, rand)!;
          expect(q).toBeTruthy();
          const firstTry = p.kind === "teach" ? true : rand() < 0.85; // an 85% child
          if (p.kind !== "teach") {
            states[p.item.key] = applyAnswer(states[p.item.key] ?? newState(p.item.key, now), firstTry, dk, now);
            if (states[p.item.key].peak === 4 && firstTree[p.item.key] === undefined) firstTree[p.item.key] = day;
          }
          results.push({ key: p.item.key, kind: p.kind, firstTry });
        }
        const sc = scoreRound(results);
        seedsTotal += sc.seeds;
        log = { day: dk, rounds: log.rounds + 1, seeds: log.seeds + sc.seeds };
      }
      expect(log.rounds).toBe(3);
      seedsByDay.push(log.seeds);
    }
    const sum = summarize(pool, states, 30 * DAY);
    expect(seedsTotal).toBeGreaterThan(100);
    expect(Math.max(...seedsByDay)).toBeLessThanOrEqual(3 * ROUND_SIZE * 2); // hard ceiling per day
    expect(Math.min(...Object.values(firstTree))).toBeGreaterThanOrEqual(12); // trees cannot be rushed
    expect(sum.language.stages[0]).toBe(0);                                     // everything has been met
    expect(sum.language.stages[4]).toBeGreaterThan(5);                          // and many reached a tree
  });
});

describe("shipped quiz content", () => {
  const dir = path.resolve(__dirname, "..", "..", "..", "content-packs");
  type Q = { id: string; emoji: string; level: number; q: Record<string, string>; a: Record<string, string>; d: Record<string, string[]>; why: Record<string, string> };
  const packs: Record<string, Q[]> = {
    science: JSON.parse(fs.readFileSync(path.join(dir, "quiz", "science.json"), "utf8")),
    arts: JSON.parse(fs.readFileSync(path.join(dir, "quiz", "arts.json"), "utf8")),
  };
  const ids = Object.values(packs).flat().map((q) => q.id);

  it("has enough questions, unique ids", () => {
    expect(packs.science.length).toBeGreaterThanOrEqual(20);
    expect(packs.arts.length).toBeGreaterThanOrEqual(20);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const lg of ["bn", "en"]) {
    it(`every question is complete in ${lg}: text, answer, 3 different wrong answers, a kind explanation`, () => {
      for (const q of Object.values(packs).flat()) {
        expect(q.q[lg], q.id).toBeTruthy();
        expect(q.a[lg], q.id).toBeTruthy();
        expect(q.why[lg], q.id).toBeTruthy();
        expect(q.d[lg].length, q.id).toBeGreaterThanOrEqual(3);
        expect(new Set([q.a[lg], ...q.d[lg]]).size, q.id).toBe(1 + q.d[lg].length); // all different, answer not among them
        expect([1, 2, 3]).toContain(q.level);
      }
    });
  }

  it("the Bengali text is Bengali and the English text is not", () => {
    const bn = /[\u0980-\u09FF]/;
    for (const q of Object.values(packs).flat()) {
      expect(bn.test(q.q.bn), q.id).toBe(true);
      expect(bn.test(q.q.en), q.id).toBe(false);
    }
  });

  it("no feedback sentence blames the child", () => {
    const blame = /\b(wrong|stupid|bad|fail|incorrect)\b|ভুল|বোকা/i;
    for (const q of Object.values(packs).flat()) expect(blame.test(q.why.en + q.why.bn), q.id).toBe(false);
  });

  it("emoji map only points at real concepts", () => {
    const { concepts } = parseConceptsTsv(fs.readFileSync(path.join(dir, "lexicon", "concepts.tsv"), "utf8"));
    const emoji = JSON.parse(fs.readFileSync(path.join(dir, "lexicon", "emoji.json"), "utf8")) as Record<string, string>;
    const known = new Set(concepts.map((c) => c.id));
    for (const k of Object.keys(emoji)) expect(known.has(k), k).toBe(true);
  });
});

it("shuffle keeps every item", () => {
  expect(shuffle([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
});
