/**
 * Seed Garden — the learning engine behind the game. Pure functions, no DOM, fully tested.
 *
 * Design rules (they are what make children actually learn, and keep the game from being a trap):
 *  - A plant grows ONLY when the child remembers something after a gap (spaced retrieval).
 *    Playing the same item again the same day never grows it, so cramming cannot "win".
 *  - Wrong answers never cost anything. The correct answer is shown and spoken, the child taps it
 *    (so they act on the right answer), and the item comes back once later in the round.
 *  - Seeds reward getting it right and, extra, REMEMBERING what was learned earlier.
 *  - Rounds are short (8 questions) and there is a daily limit: the garden rests. No streaks.
 */
import { gradeCard } from "./spaced-repetition";

export type Subject = "language" | "science" | "arts";
export const SUBJECTS: Subject[] = ["language", "science", "arts"];

export type Speak = { text: string; lang: string };
export type Choice = { id: string; label: string; sub?: string; emoji?: string; speak?: Speak };

/** How the question is asked: read the prompt, or hear it. */
export type Mode = "see" | "hear";

export type ItemView = {
  prompt: string;
  promptSub?: string;
  emoji?: string;
  speakPrompt?: Speak;
  answer: Choice;
};

export type Item = ItemView & {
  /** unique and stable across sessions: the child's progress is stored under this */
  key: string;
  subject: Subject;
  /** items in the same pool make plausible wrong answers for each other */
  pool: string;
  /** hand-written wrong answers (science, arts). Language items use their pool. */
  distractors?: Choice[];
  /** one kind sentence that explains the answer */
  why?: string;
  /** a second way to ask the same thing: hear the word, pick its meaning */
  hear?: ItemView;
};

export type Question = {
  key: string;
  subject: Subject;
  mode: Mode;
  prompt: string;
  promptSub?: string;
  emoji?: string;
  speakPrompt?: Speak;
  options: Choice[];
  correctId: string;
  answer: Choice;
  why?: string;
};

// ---------- randomness ----------

export type Rand = () => number;

export function shuffle<T>(items: readonly T[], rand: Rand = Math.random): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- questions ----------

export const OPTIONS = 4;

/** Builds one 4-option question. Returns null if there are not enough different wrong answers. */
export function makeQuestion(item: Item, pool: readonly Item[], mode: Mode = "see", rand: Rand = Math.random): Question | null {
  const view: ItemView = mode === "hear" && item.hear ? item.hear : item;
  const useHear = view === item.hear;
  const answer = view.answer;

  let wrong: Choice[];
  if (item.distractors && !useHear) {
    wrong = item.distractors;
  } else {
    const samePool = pool.filter((p) => p.key !== item.key && p.pool === item.pool);
    const others = pool.filter((p) => p.key !== item.key && p.pool !== item.pool);
    const pick = (list: Item[]) => list.map((p) => (useHear ? p.hear?.answer : p.answer)).filter((c): c is Choice => !!c);
    wrong = [...shuffle(pick(samePool), rand), ...shuffle(pick(others), rand)];
  }
  const seen = new Set([answer.label]);
  const chosen: Choice[] = [];
  for (const w of item.distractors && !useHear ? shuffle(wrong, rand) : wrong) {
    if (seen.has(w.label)) continue;
    seen.add(w.label);
    chosen.push(w);
    if (chosen.length === OPTIONS - 1) break;
  }
  if (chosen.length < OPTIONS - 1) return null;

  // Option ids are assigned HERE, by position, so they are always unique — whatever ids the content
  // had (every language word used to carry the same id, which made any tap count as correct).
  const shuffled = shuffle([answer, ...chosen], rand);
  const options = shuffled.map((o, n) => ({ ...o, id: `o${n}` }));
  const correctId = `o${shuffled.indexOf(answer)}`;
  return {
    key: item.key, subject: item.subject, mode: useHear ? "hear" : "see",
    prompt: view.prompt, promptSub: view.promptSub, emoji: view.emoji, speakPrompt: view.speakPrompt,
    options, correctId, answer: options.find((o) => o.id === correctId)!, why: item.why,
  };
}

// ---------- memory (one card per item) ----------

const DAY = 24 * 60 * 60 * 1000;

export type CardState = {
  key: string;
  ease: number;
  intervalDays: number;
  dueAt: number;
  reps: number;
  lapses: number;
  /** local calendar day of the last scheduled answer, e.g. "2026-12-01" */
  lastDay?: string;
  /** highest growth stage ever reached — plants never shrink or die */
  peak: GrowthStage;
};

/** 0 seed (not yet remembered) · 1 sprout · 2 plant · 3 flower · 4 tree */
export type GrowthStage = 0 | 1 | 2 | 3 | 4;
export const STAGE_EMOJI = ["🫘", "🌱", "🌿", "🌼", "🌳"] as const;

export function newState(key: string, now = Date.now()): CardState {
  return { key, ease: 2.5, intervalDays: 0, dueAt: now, reps: 0, lapses: 0, peak: 0 };
}

export function stageOf(s: Pick<CardState, "reps" | "intervalDays">): GrowthStage {
  if (s.reps >= 4 || s.intervalDays >= 20) return 4;
  if (s.reps >= 3) return 3;
  if (s.reps >= 2) return 2;
  if (s.reps >= 1) return 1;
  return 0;
}

export const isDue = (s: CardState | undefined, now: number) => !s || s.dueAt <= now;

/**
 * Records the child's FIRST answer to an item in a round.
 *  - Due (or new) + right  -> the memory strengthens: next review is further away.
 *  - Due (or new) + wrong  -> a gentle reset: it comes back tomorrow.
 *  - Not due + right       -> nothing changes (extra practice is welcome, it just isn't "growth").
 *  - Not due + wrong       -> that is real forgetting, so it resets too.
 *  - Already advanced today -> never advances twice in one day.
 */
export function applyAnswer(s: CardState, firstTryCorrect: boolean, day: string, now = Date.now()): CardState {
  const due = s.dueAt <= now;
  if (firstTryCorrect && (!due || s.lastDay === day)) return s;
  const g = gradeCard(
    { conceptId: s.key, variantLang: "", ease: s.ease, intervalDays: s.intervalDays, dueAt: s.dueAt, reps: s.reps },
    firstTryCorrect ? 2 : 0,
    now,
  );
  const next: CardState = {
    ...s, ease: g.ease, intervalDays: g.intervalDays, dueAt: g.dueAt, reps: g.reps,
    lapses: s.lapses + (firstTryCorrect ? 0 : 1), lastDay: day,
  };
  next.peak = Math.max(s.peak, stageOf(next)) as GrowthStage;
  return next;
}

// ---------- planning a round ----------

export const ROUND_SIZE = 8;
export const NEW_PER_ROUND = 4;

/**
 * teach    — a NEW item, shown with its answer highlighted (errorless first meeting; never scored)
 * retrieve — the same new item asked again later: the child must recall it (scored, starts the plant)
 * review   — something remembered before and now due (scored, double seeds: remembering is the point)
 * practice — extra practice on something not yet due (never grows a plant, never earns seeds)
 * retry    — a missed item coming back once at the end of the round (never scored)
 */
export type Kind = "teach" | "retrieve" | "review" | "practice" | "retry";
export type Planned = { item: Item; kind: Kind };

/**
 * Which questions to ask. What is due comes first (remembering is what builds memory); new things are
 * few (default 4), met first with the answer shown, then asked again later in the same round.
 */
export function planRound(
  items: readonly Item[],
  states: Readonly<Record<string, CardState>>,
  opts: { now?: number; size?: number; newCap?: number; rand?: Rand } = {},
): Planned[] {
  const now = opts.now ?? Date.now();
  const size = opts.size ?? ROUND_SIZE;
  const newCap = opts.newCap ?? NEW_PER_ROUND;
  const rand = opts.rand ?? Math.random;

  const due = items
    .filter((i) => states[i.key] && states[i.key].dueAt <= now)
    .sort((a, b) => states[a.key].dueAt - states[b.key].dueAt);
  const fresh = items.filter((i) => !states[i.key]);
  const rest = items.filter((i) => states[i.key] && states[i.key].dueAt > now);

  // Remembering comes first: reviews are placed before new material, which only gets what room is left
  // (each new word takes 2 slots: shown, then recalled). One new word is always kept if any exist.
  const reviewCount = Math.min(due.length, fresh.length > 0 ? size - 2 : size);
  const nNew = Math.min(fresh.length, newCap, Math.floor((size - reviewCount) / 2));
  const newItems = fresh.slice(0, nNew);
  const reviews = due.slice(0, reviewCount);
  const room = size - reviews.length - 2 * nNew;
  const practice = room > 0
    ? shuffle(rest, rand).sort((a, b) => states[a.key].ease - states[b.key].ease).slice(0, room)
    : [];

  const body: Planned[] = shuffle(
    [
      ...reviews.map((item): Planned => ({ item, kind: "review" })),
      ...practice.map((item): Planned => ({ item, kind: "practice" })),
    ],
    rand,
  );
  const half = Math.ceil(body.length / 2);
  return [
    ...newItems.map((item): Planned => ({ item, kind: "teach" })),
    ...body.slice(0, half),
    ...shuffle(newItems, rand).map((item): Planned => ({ item, kind: "retrieve" })),
    ...body.slice(half),
  ];
}

/** Hear-the-word questions are for things the child has met before, and only if a voice exists. */
export function modeFor(item: Item, s: CardState | undefined, canHear: boolean): Mode {
  return canHear && item.hear && s && s.reps >= 1 ? "hear" : "see";
}

// ---------- seeds, days, limits ----------

export type Result = { key: string; kind: Kind; firstTry: boolean };
export type RoundScore = { seeds: number; firstTry: number; remembered: number; total: number };

/**
 * +1 seed for each right first-try answer that had to be RECALLED (new-then-asked-again, or due review),
 * +1 more for REMEMBERING something from an earlier day. Teaching, practice and retries earn nothing,
 * so there is nothing to farm: seeds follow real learning.
 */
export function scoreRound(results: readonly Result[]): RoundScore {
  const counted = results.filter((r) => r.kind === "retrieve" || r.kind === "review");
  const firstTry = counted.filter((r) => r.firstTry).length;
  const remembered = counted.filter((r) => r.firstTry && r.kind === "review").length;
  return { seeds: firstTry + remembered, firstTry, remembered, total: counted.length };
}

export const DEFAULT_ROUNDS_PER_DAY = 3;
export type DayLog = { day: string; rounds: number; seeds: number };

export function todayLog(log: DayLog | undefined, day: string): DayLog {
  return log && log.day === day ? log : { day, rounds: 0, seeds: 0 };
}
export const roundsLeft = (log: DayLog | undefined, day: string, limit = DEFAULT_ROUNDS_PER_DAY) =>
  Math.max(0, limit - todayLog(log, day).rounds);

/** Local calendar day as YYYY-MM-DD (never UTC: a child's "today" is where they live). */
export function dayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// ---------- the garden ----------

export type GardenSummary = Record<Subject, { stages: [number, number, number, number, number]; thirsty: number; total: number }>;

/** Counts per growth stage; "thirsty" = remembered once but due for a drink (review). */
export function summarize(
  items: readonly Item[],
  states: Readonly<Record<string, CardState>>,
  now = Date.now(),
): GardenSummary {
  const out: GardenSummary = {
    language: { stages: [0, 0, 0, 0, 0], thirsty: 0, total: 0 },
    science: { stages: [0, 0, 0, 0, 0], thirsty: 0, total: 0 },
    arts: { stages: [0, 0, 0, 0, 0], thirsty: 0, total: 0 },
  };
  for (const it of items) {
    const s = states[it.key];
    const o = out[it.subject];
    o.total++;
    o.stages[s ? s.peak : 0]++;
    if (s && s.peak > 0 && s.dueAt <= now) o.thirsty++;
  }
  return out;
}

// ---------- the picture of the garden ----------

export type Plant = { key: string; subject: Subject; stage: GrowthStage; thirsty: boolean };

/**
 * The plants to draw: everything that has grown at least to a sprout, tallest first, capped so the
 * picture stays calm. "thirsty" plants are due for a review — a gentle, positive nudge to come back.
 */
export function gardenPlants(
  items: readonly Item[],
  states: Readonly<Record<string, CardState>>,
  now = Date.now(),
  cap = 36,
): Plant[] {
  const plants: Plant[] = [];
  for (const it of items) {
    const s = states[it.key];
    if (!s || s.peak < 1) continue;
    plants.push({ key: it.key, subject: it.subject, stage: s.peak, thirsty: s.dueAt <= now });
  }
  plants.sort((a, b) => b.stage - a.stage || (a.key < b.key ? -1 : 1));
  return plants.slice(0, cap);
}

export type Evidence = { met: number; remembered: number; strong: number; trees: number };

/** What the child has really learned, for parents: remembered on a LATER day is the honest signal. */
export function learningEvidence(states: Readonly<Record<string, CardState>>): Evidence {
  const all = Object.values(states);
  return {
    met: all.length,
    remembered: all.filter((s) => s.peak >= 2).length, // right again after a gap
    strong: all.filter((s) => s.peak >= 3).length,     // right after several days
    trees: all.filter((s) => s.peak >= 4).length,      // right after more than a week
  };
}
