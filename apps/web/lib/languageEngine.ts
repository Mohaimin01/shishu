// Pure TypeScript engine for Shishu Language Studio.
// Zero React or DOM imports so all logic is deterministic and unit-testable.

import { isRtl, L, type HubLang } from "@/lib/hubI18n";
import {
  CONCEPT_DETAILS,
  DAILY_LANGUAGE_SPARKS,
  LANGUAGE_CARDS,
  LANGUAGE_STAMPS,
  type DailyLanguageSpark,
  type LanguageBadgeId,
  type LanguageCard,
  type LanguageStampId,
  type LanguageTab,
  type LanguageThemeId,
  type LanguageTier,
  type MasteryStage,
} from "@/lib/languageData";

export type { LanguageTier, LanguageTab, MasteryStage };

export const HOUR_MS = 60 * 60 * 1000;

export type MemoryCard = {
  id: string;
  pairId: string;
  kind: "target" | "meaning";
  label: string;
  sub: string;
  emoji: string;
  dir: "ltr" | "rtl";
};

export type MemoryPickResult = {
  flippedIndices: number[];
  matchedPairId: string | null;
  isMatch: boolean;
  isMismatch: boolean;
  completed: boolean;
};

export type SentenceTile = {
  tileId: string;
  text: string;
  isDistractor: boolean;
};

export type SentenceCheckResult = {
  correct: boolean;
  matchedPrefix: number;
  feedback: "exact" | "length" | "order";
};

export type WordMasteryEntry = {
  reps: number;
  dueAt: number;
  misses: number;
};

export type LanguageProgressSnapshot = {
  practicedCardIds: string[];
  exploredTargetLangs: HubLang[];
  quizSolvedCount: number;
  bestQuizStreak: number;
  memoryGamesWon: number;
  completedSentenceIds: string[];
  completedMissionIds: string[];
  reviewCount: number;
  unlockedBadges: LanguageBadgeId[];
  unlockedStamps: LanguageStampId[];
};

export type LanguageUnlockEvaluation = {
  unlockedBadges: LanguageBadgeId[];
  newlyUnlockedBadges: LanguageBadgeId[];
  unlockedStamps: LanguageStampId[];
  newlyUnlockedStamps: LanguageStampId[];
};

function hashSeed(seed: number): number {
  let x = (Math.floor(Number.isFinite(seed) ? seed : 1) ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

function deterministicShuffle<T>(items: readonly T[], seed: number): T[] {
  const arr = [...items];
  let h = hashSeed(seed);
  for (let i = arr.length - 1; i > 0; i--) {
    h = hashSeed(h + i * 37 + 13);
    const j = h % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/** Filters LANGUAGE_CARDS cleanly; "all" returns all 42 cards. */
export function getCardsForTheme(theme: LanguageThemeId | "all"): LanguageCard[] {
  if (theme === "all") return [...LANGUAGE_CARDS];
  return LANGUAGE_CARDS.filter((card) => card.theme === theme);
}

/**
 * Deterministic 4-option picker ensuring targetCard is included exactly once
 * and rotates across positions 0..3 without duplicate IDs.
 */
export function getQuizOptions(
  pool: readonly LanguageCard[],
  targetCard: LanguageCard,
  seed: number,
): LanguageCard[] {
  const basePool = pool.length >= 4 ? pool : LANGUAGE_CARDS;
  const seenIds = new Set<string>([targetCard.id]);
  const distractors: LanguageCard[] = [];

  const startIdx = Math.max(
    0,
    basePool.findIndex((c) => c.id === targetCard.id),
  );
  const safeSeed = Number.isFinite(seed) ? Math.abs(Math.floor(seed)) : 0;
  const stride = Math.max(1, (safeSeed % 5) + 2);

  for (let pass = 0; pass < 2 && distractors.length < 3; pass++) {
    const source = pass === 0 ? basePool : LANGUAGE_CARDS;
    for (let step = 1; step <= source.length && distractors.length < 3; step++) {
      const candidate = source[(startIdx + step * stride + safeSeed) % source.length];
      if (!seenIds.has(candidate.id)) {
        seenIds.add(candidate.id);
        distractors.push(candidate);
      }
    }
  }

  const ordered = [targetCard, ...distractors.slice(0, 3)];
  const shift = safeSeed % ordered.length;
  return [...ordered.slice(shift), ...ordered.slice(0, shift)];
}

/**
 * Builds pairCount * 2 deterministic shuffled MemoryCard items pairing L2 target script
 * with L1 meaning + emoji. Falls back / tops up from LANGUAGE_CARDS if filtered pool < pairCount.
 */
export function createMemoryDeck(
  cards: readonly LanguageCard[],
  targetLang: HubLang,
  uiLang: HubLang,
  pairCount: number,
  seed: number,
): MemoryCard[] {
  const desiredPairs = Math.max(1, Math.min(LANGUAGE_CARDS.length, Math.floor(pairCount)));
  const uniquePairs: LanguageCard[] = [];
  const seen = new Set<string>();

  for (const card of cards) {
    if (!seen.has(card.id)) {
      seen.add(card.id);
      uniquePairs.push(card);
    }
  }
  if (uniquePairs.length < desiredPairs) {
    for (const fallbackCard of LANGUAGE_CARDS) {
      if (uniquePairs.length >= desiredPairs) break;
      if (!seen.has(fallbackCard.id)) {
        seen.add(fallbackCard.id);
        uniquePairs.push(fallbackCard);
      }
    }
  }

  const chosen = deterministicShuffle(uniquePairs, seed + 19).slice(0, desiredPairs);
  const deckCards: MemoryCard[] = [];

  for (const card of chosen) {
    const detail = CONCEPT_DETAILS[card.id];
    const targetWord = L(card.words, targetLang);
    const phoneticCue = detail ? L(detail.phonetic, targetLang) : "";
    const meaningWord = L(card.words, uiLang);

    deckCards.push({
      id: `${card.id}::target`,
      pairId: card.id,
      kind: "target",
      label: targetWord,
      sub: phoneticCue,
      emoji: "",
      dir: isRtl(targetLang) ? "rtl" : "ltr",
    });

    deckCards.push({
      id: `${card.id}::meaning`,
      pairId: card.id,
      kind: "meaning",
      label: meaningWord,
      sub: "",
      emoji: card.emoji,
      dir: isRtl(uiLang) ? "rtl" : "ltr",
    });
  }

  return deterministicShuffle(deckCards, seed + 73);
}

/**
 * Pure state transition for Memory Sparkle card picks.
 * Never matches a card with itself or already-matched cards.
 */
export function evaluateMemoryPick(
  matchedIds: readonly string[],
  flippedIndices: readonly number[],
  nextIndex: number,
  deck: readonly MemoryCard[],
): MemoryPickResult {
  const totalPairs = new Set(deck.map((c) => c.pairId)).size;
  const alreadyCompleted = totalPairs > 0 && new Set(matchedIds).size >= totalPairs;

  if (
    !Number.isInteger(nextIndex) ||
    nextIndex < 0 ||
    nextIndex >= deck.length
  ) {
    return {
      flippedIndices: [...flippedIndices],
      matchedPairId: null,
      isMatch: false,
      isMismatch: false,
      completed: alreadyCompleted,
    };
  }

  const pickedCard = deck[nextIndex];
  if (matchedIds.includes(pickedCard.pairId) || flippedIndices.includes(nextIndex)) {
    return {
      flippedIndices: [...flippedIndices],
      matchedPairId: null,
      isMatch: false,
      isMismatch: false,
      completed: alreadyCompleted,
    };
  }

  if (flippedIndices.length !== 1) {
    return {
      flippedIndices: [nextIndex],
      matchedPairId: null,
      isMatch: false,
      isMismatch: false,
      completed: alreadyCompleted,
    };
  }

  const firstIdx = flippedIndices[0];
  const firstCard = deck[firstIdx];
  if (!firstCard || firstIdx === nextIndex) {
    return {
      flippedIndices: [nextIndex],
      matchedPairId: null,
      isMatch: false,
      isMismatch: false,
      completed: alreadyCompleted,
    };
  }

  if (firstCard.pairId === pickedCard.pairId) {
    const nextMatched = new Set(matchedIds);
    nextMatched.add(pickedCard.pairId);
    return {
      flippedIndices: [firstIdx, nextIndex],
      matchedPairId: pickedCard.pairId,
      isMatch: true,
      isMismatch: false,
      completed: totalPairs > 0 && nextMatched.size >= totalPairs,
    };
  }

  return {
    flippedIndices: [firstIdx, nextIndex],
    matchedPairId: null,
    isMatch: false,
    isMismatch: true,
    completed: alreadyCompleted,
  };
}

/**
 * Deterministically shuffles ordered tokens + distractors into unique tileId items
 * so repeated words never collide.
 */
export function buildTileBank(
  tokens: readonly string[],
  distractors: readonly string[],
  seed: number,
): SentenceTile[] {
  const raw: SentenceTile[] = [
    ...tokens.map((text, idx) => ({
      tileId: `t-${idx}`,
      text,
      isDistractor: false,
    })),
    ...distractors.map((text, idx) => ({
      tileId: `d-${idx}`,
      text,
      isDistractor: true,
    })),
  ];

  if (raw.length <= 1) return raw;

  const shuffled = deterministicShuffle(raw, seed + 41);
  // Avoid returning the exact solved prefix when multiple tokens exist
  const sameAsTarget =
    tokens.length >= 2 &&
    tokens.every((tok, idx) => shuffled[idx]?.text === tok && !shuffled[idx]?.isDistractor);
  if (sameAsTarget) {
    const swapIdx = shuffled.length - 1;
    const tmp = shuffled[0];
    shuffled[0] = shuffled[swapIdx];
    shuffled[swapIdx] = tmp;
  }
  return shuffled;
}

/** Consolidated sentence-check contract supporting non-punitive prefix hints. */
export function checkSentenceOrder(
  targetTokens: readonly string[],
  placedTexts: readonly string[],
): SentenceCheckResult {
  let matchedPrefix = 0;
  const minLen = Math.min(targetTokens.length, placedTexts.length);
  while (matchedPrefix < minLen && placedTexts[matchedPrefix] === targetTokens[matchedPrefix]) {
    matchedPrefix++;
  }

  if (placedTexts.length !== targetTokens.length) {
    return {
      correct: false,
      matchedPrefix,
      feedback: "length",
    };
  }

  if (matchedPrefix === targetTokens.length) {
    return {
      correct: true,
      matchedPrefix,
      feedback: "exact",
    };
  }

  return {
    correct: false,
    matchedPrefix,
    feedback: "order",
  };
}

/**
 * Normalizes display labels before speech synthesis:
 * picks the first clean variant before "/" and strips emojis/decorative punctuation.
 */
export function cleanSpokenText(text: string): string {
  const firstVariant = text.split("/")[0] ?? text;
  return firstVariant
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, " ")
    .replace(/[·•|—–]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Maps repetition count to gentle growth stage. */
export function computeMasteryStage(reps: number): MasteryStage {
  if (!Number.isFinite(reps) || reps <= 0) return "new";
  if (reps === 1) return "sprouting";
  if (reps === 2) return "blooming";
  return "mastered";
}

/** Gentle non-punitive spaced-review interval: again -> 0, good -> 1h -> 4h -> 24h -> 72h. */
export function computeNextReviewIntervalMs(
  reps: number,
  quality: "again" | "good",
): number {
  if (quality === "again") return 0;
  const safeReps = Number.isFinite(reps) ? Math.max(0, Math.floor(reps)) : 0;
  if (safeReps <= 0) return 1 * HOUR_MS;
  if (safeReps === 1) return 4 * HOUR_MS;
  if (safeReps === 2) return 24 * HOUR_MS;
  return 72 * HOUR_MS;
}

/**
 * Returns concept IDs due for gentle review (dueAt <= now),
 * prioritizing missed/sprouting words first.
 */
export function getDueReviewConceptIds(
  wordMastery: Readonly<Record<string, WordMasteryEntry>>,
  cards: readonly LanguageCard[],
  now: number,
  targetLang?: HubLang,
): string[] {
  const dueItems: Array<{ id: string; misses: number; reps: number; dueAt: number; idx: number }> = [];

  cards.forEach((card, idx) => {
    let entry: WordMasteryEntry | undefined;
    if (targetLang) {
      entry = wordMastery[`${targetLang}:${card.id}`];
    } else {
      entry = wordMastery[card.id];
      if (!entry) {
        const suffix = `:${card.id}`;
        for (const [k, v] of Object.entries(wordMastery)) {
          if (k.endsWith(suffix) && v && v.dueAt <= now) {
            if (!entry || v.misses > entry.misses || v.dueAt < entry.dueAt) {
              entry = v;
            }
          }
        }
      }
    }

    if (entry && Number.isFinite(entry.dueAt) && entry.dueAt <= now) {
      dueItems.push({
        id: card.id,
        misses: entry.misses ?? 0,
        reps: entry.reps ?? 0,
        dueAt: entry.dueAt,
        idx,
      });
    }
  });

  dueItems.sort(
    (a, b) =>
      b.misses - a.misses ||
      a.reps - b.reps ||
      a.dueAt - b.dueAt ||
      a.idx - b.idx,
  );

  return dueItems.map((item) => item.id);
}

function extractCardId(practicedKey: string): string {
  const colonIdx = practicedKey.indexOf(":");
  return colonIdx >= 0 ? practicedKey.slice(colonIdx + 1) : practicedKey;
}

/** Evaluates all 8 badges & 8 stamps deterministically from Language Studio progress. */
export function evaluateLanguageUnlocks(
  snapshot: LanguageProgressSnapshot,
): LanguageUnlockEvaluation {
  const badgeConditions: Record<LanguageBadgeId, boolean> = {
    "first-word": snapshot.practicedCardIds.length >= 1,
    "sound-detective": snapshot.quizSolvedCount >= 3,
    "memory-wiz": snapshot.memoryGamesWon >= 1,
    "sentence-builder": snapshot.completedSentenceIds.length >= 2,
    "culture-explorer": snapshot.completedMissionIds.length >= 2,
    "bridge-scholar": snapshot.exploredTargetLangs.length >= 2,
    "review-gardener": snapshot.reviewCount >= 3,
    "streak-5": snapshot.bestQuizStreak >= 5,
  };

  const existingBadges = new Set<LanguageBadgeId>(snapshot.unlockedBadges);
  const newlyUnlockedBadges: LanguageBadgeId[] = [];
  for (const [badgeId, earned] of Object.entries(badgeConditions) as [
    LanguageBadgeId,
    boolean,
  ][]) {
    if (earned && !existingBadges.has(badgeId)) {
      existingBadges.add(badgeId);
      newlyUnlockedBadges.push(badgeId);
    }
  }

  const practicedThemes = new Set<LanguageThemeId>();
  const cardThemeMap = new Map<string, LanguageThemeId>(
    LANGUAGE_CARDS.map((c) => [c.id, c.theme]),
  );
  for (const rawKey of snapshot.practicedCardIds) {
    const theme = cardThemeMap.get(extractCardId(rawKey));
    if (theme) practicedThemes.add(theme);
  }

  const starterStamps = LANGUAGE_STAMPS.filter((s) => s.starter).map((s) => s.id);
  const existingStamps = new Set<LanguageStampId>([
    ...starterStamps,
    ...snapshot.unlockedStamps,
  ]);

  const stampConditions: Record<
    Exclude<LanguageStampId, "stamp-greetings" | "stamp-animals">,
    boolean
  > = {
    "stamp-nature":
      practicedThemes.has("nature") ||
      snapshot.completedMissionIds.includes("mission-t1-river-morning") ||
      snapshot.completedMissionIds.includes("mission-t3-rain-garden"),
    "stamp-food":
      practicedThemes.has("food") ||
      snapshot.completedMissionIds.includes("mission-t2-market-fruit"),
    "stamp-everyday":
      practicedThemes.has("everyday") ||
      snapshot.completedSentenceIds.some((id) => id.includes("sent-t2-read-book-home")),
    "stamp-numbers":
      practicedThemes.has("numbers") ||
      snapshot.completedSentenceIds.some((id) => id.includes("sent-t1-two-apples")),
    "stamp-school":
      practicedThemes.has("school") ||
      snapshot.completedMissionIds.includes("mission-t2-classroom-story"),
    "stamp-polyglot":
      snapshot.exploredTargetLangs.length >= 2 || existingBadges.size >= 4,
  };

  const newlyUnlockedStamps: LanguageStampId[] = [];
  for (const [stampId, earned] of Object.entries(stampConditions) as [
    keyof typeof stampConditions,
    boolean,
  ][]) {
    if (earned && !existingStamps.has(stampId)) {
      existingStamps.add(stampId);
      newlyUnlockedStamps.push(stampId);
    }
  }

  return {
    unlockedBadges: Array.from(existingBadges),
    newlyUnlockedBadges,
    unlockedStamps: Array.from(existingStamps),
    newlyUnlockedStamps,
  };
}

/** Deterministic Daily Language Spark selector from a date string or day index. */
export function getDailyLanguageSpark(
  dayKey: string | number = "2026-01-01",
): DailyLanguageSpark {
  let idx = 0;
  if (typeof dayKey === "number" && Number.isFinite(dayKey)) {
    idx = Math.abs(Math.floor(dayKey));
  } else {
    const str = String(dayKey || "2026-01-01");
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    idx = hash;
  }
  return DAILY_LANGUAGE_SPARKS[idx % DAILY_LANGUAGE_SPARKS.length];
}
