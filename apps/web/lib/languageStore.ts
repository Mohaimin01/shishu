"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { EXPLORE_LANGS, type HubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";
import {
  LANGUAGE_BADGES,
  LANGUAGE_STAMPS,
  type LanguageBadgeId,
  type LanguageStampId,
  type LanguageTier,
} from "@/lib/languageData";
import {
  computeNextReviewIntervalMs,
  evaluateLanguageUnlocks,
  type WordMasteryEntry,
} from "@/lib/languageEngine";

export const STARTER_LANGUAGE_STAMPS: LanguageStampId[] = LANGUAGE_STAMPS.filter(
  (s) => s.starter,
).map((s) => s.id);

export type LanguageStoreData = {
  tier: LanguageTier;
  targetLang: HubLang;
  quietMode: boolean;
  practicedCardIds: string[];
  exploredTargetLangs: HubLang[];
  quizSolvedCount: number;
  quizStreak: number;
  bestQuizStreak: number;
  memoryGamesWon: number;
  bestMemoryCombo: number;
  completedSentenceIds: string[];
  completedMissionIds: string[];
  reviewCount: number;
  wordMastery: Record<string, WordMasteryEntry>;
  unlockedBadges: LanguageBadgeId[];
  unlockedStamps: LanguageStampId[];
};

export type LanguageStoreState = LanguageStoreData & {
  setTier: (tier: LanguageTier) => void;
  setTargetLang: (targetLang: HubLang) => void;
  setQuietMode: (quietMode: boolean) => void;
  recordCardPracticed: (targetLang: HubLang, cardId: string) => void;
  recordQuizOutcome: (
    targetLang: HubLang,
    cardId: string,
    correct: boolean,
    now?: number,
  ) => void;
  recordMemoryWin: (targetLang: HubLang, moves: number, pairCount: number) => void;
  recordSentenceSolved: (targetLang: HubLang, sentenceId: string) => void;
  recordMissionSolved: (missionId: string) => void;
  recordGentleReview: (
    targetLang: HubLang,
    cardId: string,
    remembered: boolean,
    now?: number,
  ) => void;
  resetLanguageProfile: () => void;
};

export const DEFAULT_SYNCED_LANGUAGE: LanguageStoreData = {
  tier: 1,
  targetLang: "bn",
  quietMode: false,
  practicedCardIds: [],
  exploredTargetLangs: [],
  quizSolvedCount: 0,
  quizStreak: 0,
  bestQuizStreak: 0,
  memoryGamesWon: 0,
  bestMemoryCombo: 0,
  completedSentenceIds: [],
  completedMissionIds: [],
  reviewCount: 0,
  wordMastery: {},
  unlockedBadges: [],
  unlockedStamps: [...STARTER_LANGUAGE_STAMPS],
};

const memoryFallback = new Map<string, string>();

const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.getItem === "function") {
        return window.localStorage.getItem(name);
      }
    } catch {
      // fall back to in-memory map
    }
    return memoryFallback.get(name) ?? null;
  },
  setItem: (name, value) => {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.setItem === "function") {
        window.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // fall back to in-memory map
    }
    memoryFallback.set(name, value);
  },
  removeItem: (name) => {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.removeItem === "function") {
        window.localStorage.removeItem(name);
        return;
      }
    } catch {
      // fall back to in-memory map
    }
    memoryFallback.delete(name);
  },
};

const VALID_LANGS = new Set<string>(EXPLORE_LANGS.map((l) => l.code));
const VALID_BADGES = new Set<string>(LANGUAGE_BADGES.map((b) => b.id));
const VALID_STAMPS = new Set<string>(LANGUAGE_STAMPS.map((s) => s.id));

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nonNegInt(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

function uniqueStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === "string" && item.length > 0 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function sanitizeWordMastery(raw: unknown): Record<string, WordMasteryEntry> {
  if (!isPlainRecord(raw)) return {};
  const cleaned: Record<string, WordMasteryEntry> = {};
  for (const [key, entry] of Object.entries(raw)) {
    if (!key || !isPlainRecord(entry)) continue;
    const { reps, dueAt, misses } = entry;
    if (
      typeof reps !== "number" ||
      !Number.isFinite(reps) ||
      reps < 0 ||
      typeof dueAt !== "number" ||
      !Number.isFinite(dueAt) ||
      dueAt < 0 ||
      typeof misses !== "number" ||
      !Number.isFinite(misses) ||
      misses < 0
    ) {
      continue;
    }
    cleaned[key] = {
      reps: Math.floor(reps),
      dueAt: Math.floor(dueAt),
      misses: Math.floor(misses),
    };
  }
  return cleaned;
}

export function sanitizePersistedLanguageData(
  persisted: unknown,
): Partial<LanguageStoreData> {
  if (!isPlainRecord(persisted)) return {};

  const tier: LanguageTier =
    persisted.tier === 1 || persisted.tier === 2 || persisted.tier === 3
      ? persisted.tier
      : DEFAULT_SYNCED_LANGUAGE.tier;

  const targetLang: HubLang =
    typeof persisted.targetLang === "string" && VALID_LANGS.has(persisted.targetLang)
      ? (persisted.targetLang as HubLang)
      : DEFAULT_SYNCED_LANGUAGE.targetLang;

  const quietMode =
    typeof persisted.quietMode === "boolean"
      ? persisted.quietMode
      : DEFAULT_SYNCED_LANGUAGE.quietMode;

  const exploredTargetLangs = uniqueStringList(persisted.exploredTargetLangs).filter(
    (code): code is HubLang => VALID_LANGS.has(code),
  );

  const unlockedBadges = uniqueStringList(persisted.unlockedBadges).filter(
    (id): id is LanguageBadgeId => VALID_BADGES.has(id),
  );

  const validPersistedStamps = uniqueStringList(persisted.unlockedStamps).filter(
    (id): id is LanguageStampId => VALID_STAMPS.has(id),
  );
  const unlockedStamps = Array.from(
    new Set<LanguageStampId>([...STARTER_LANGUAGE_STAMPS, ...validPersistedStamps]),
  );

  return {
    tier,
    targetLang,
    quietMode,
    practicedCardIds: uniqueStringList(persisted.practicedCardIds),
    exploredTargetLangs,
    quizSolvedCount: nonNegInt(persisted.quizSolvedCount),
    quizStreak: nonNegInt(persisted.quizStreak),
    bestQuizStreak: nonNegInt(persisted.bestQuizStreak),
    memoryGamesWon: nonNegInt(persisted.memoryGamesWon),
    bestMemoryCombo: nonNegInt(persisted.bestMemoryCombo),
    completedSentenceIds: uniqueStringList(persisted.completedSentenceIds),
    completedMissionIds: uniqueStringList(persisted.completedMissionIds),
    reviewCount: nonNegInt(persisted.reviewCount),
    wordMastery: sanitizeWordMastery(persisted.wordMastery),
    unlockedBadges,
    unlockedStamps,
  };
}

function appendUnique<T>(list: readonly T[], item: T): T[] {
  return list.includes(item) ? [...list] : [...list, item];
}

export const useLanguageStore = create<LanguageStoreState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_SYNCED_LANGUAGE,
      practicedCardIds: [],
      exploredTargetLangs: [],
      completedSentenceIds: [],
      completedMissionIds: [],
      wordMastery: {},
      unlockedBadges: [],
      unlockedStamps: [...STARTER_LANGUAGE_STAMPS],

      setTier: (tier) => set({ tier }),

      setTargetLang: (targetLang) => set({ targetLang }),

      setQuietMode: (quietMode) => set({ quietMode }),

      recordCardPracticed: (targetLang, cardId) => {
        const state = get();
        const key = `${targetLang}:${cardId}`;
        const isNew = !state.practicedCardIds.includes(key);
        const nextPracticed = isNew
          ? [...state.practicedCardIds, key]
          : state.practicedCardIds;
        const nextExplored = appendUnique(state.exploredTargetLangs, targetLang);
        const nextMastery = state.wordMastery[key]
          ? state.wordMastery
          : {
              ...state.wordMastery,
              [key]: { reps: 0, dueAt: 0, misses: 0 },
            };

        const unlocks = evaluateLanguageUnlocks({
          practicedCardIds: nextPracticed,
          exploredTargetLangs: nextExplored,
          quizSolvedCount: state.quizSolvedCount,
          bestQuizStreak: state.bestQuizStreak,
          memoryGamesWon: state.memoryGamesWon,
          completedSentenceIds: state.completedSentenceIds,
          completedMissionIds: state.completedMissionIds,
          reviewCount: state.reviewCount,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          practicedCardIds: nextPracticed,
          exploredTargetLangs: nextExplored,
          wordMastery: nextMastery,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        if (isNew) {
          useHubStore.getState().completeActivity("languages", `${targetLang}-${cardId}`, 1);
        }
      },

      recordQuizOutcome: (targetLang, cardId, correct, now = Date.now()) => {
        const state = get();
        const safeNow = Number.isFinite(now) && now >= 0 ? Math.floor(now) : Date.now();
        const key = `${targetLang}:${cardId}`;
        const prevEntry = state.wordMastery[key];

        if (!correct) {
          const nextMastery: Record<string, WordMasteryEntry> = {
            ...state.wordMastery,
            [key]: {
              reps: prevEntry?.reps ?? 0,
              dueAt: safeNow,
              misses: (prevEntry?.misses ?? 0) + 1,
            },
          };
          set({
            quizStreak: 0,
            wordMastery: nextMastery,
          });
          useHubStore.getState().resetStreak();
          return;
        }

        const nextSolved = state.quizSolvedCount + 1;
        const nextStreak = state.quizStreak + 1;
        const nextBestStreak = Math.max(state.bestQuizStreak, nextStreak);
        const nextExplored = appendUnique(state.exploredTargetLangs, targetLang);
        const nextPracticed = appendUnique(state.practicedCardIds, key);
        const prevReps = prevEntry?.reps ?? 0;
        const nextMastery: Record<string, WordMasteryEntry> = {
          ...state.wordMastery,
          [key]: {
            reps: prevReps + 1,
            dueAt: safeNow + computeNextReviewIntervalMs(prevReps, "good"),
            misses: prevEntry?.misses ?? 0,
          },
        };

        const unlocks = evaluateLanguageUnlocks({
          practicedCardIds: nextPracticed,
          exploredTargetLangs: nextExplored,
          quizSolvedCount: nextSolved,
          bestQuizStreak: nextBestStreak,
          memoryGamesWon: state.memoryGamesWon,
          completedSentenceIds: state.completedSentenceIds,
          completedMissionIds: state.completedMissionIds,
          reviewCount: state.reviewCount,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          practicedCardIds: nextPracticed,
          exploredTargetLangs: nextExplored,
          quizSolvedCount: nextSolved,
          quizStreak: nextStreak,
          bestQuizStreak: nextBestStreak,
          wordMastery: nextMastery,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        const hub = useHubStore.getState();
        hub.recordQuizCorrect("languages");
        hub.completeActivity("languages", `match-${targetLang}-${cardId}`, 2);
      },

      recordMemoryWin: (targetLang, moves, pairCount) => {
        const state = get();
        const nextWon = state.memoryGamesWon + 1;
        const safePairs = Number.isFinite(pairCount) ? Math.max(0, Math.floor(pairCount)) : 0;
        const safeMoves = Number.isFinite(moves) ? Math.max(0, Math.floor(moves)) : 0;
        const score = safeMoves > 0 ? Math.max(safePairs, safePairs * 2 - Math.max(0, safeMoves - safePairs)) : safePairs;
        const nextBestCombo = Math.max(state.bestMemoryCombo, score);
        const nextExplored = appendUnique(state.exploredTargetLangs, targetLang);

        const unlocks = evaluateLanguageUnlocks({
          practicedCardIds: state.practicedCardIds,
          exploredTargetLangs: nextExplored,
          quizSolvedCount: state.quizSolvedCount,
          bestQuizStreak: state.bestQuizStreak,
          memoryGamesWon: nextWon,
          completedSentenceIds: state.completedSentenceIds,
          completedMissionIds: state.completedMissionIds,
          reviewCount: state.reviewCount,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          exploredTargetLangs: nextExplored,
          memoryGamesWon: nextWon,
          bestMemoryCombo: nextBestCombo,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        useHubStore
          .getState()
          .completeActivity("languages", `memory-${targetLang}-${nextWon}`, 3);
      },

      recordSentenceSolved: (targetLang, sentenceId) => {
        const state = get();
        const key = `${targetLang}:${sentenceId}`;
        if (state.completedSentenceIds.includes(key)) {
          return;
        }

        const nextSentences = [...state.completedSentenceIds, key];
        const nextExplored = appendUnique(state.exploredTargetLangs, targetLang);

        const unlocks = evaluateLanguageUnlocks({
          practicedCardIds: state.practicedCardIds,
          exploredTargetLangs: nextExplored,
          quizSolvedCount: state.quizSolvedCount,
          bestQuizStreak: state.bestQuizStreak,
          memoryGamesWon: state.memoryGamesWon,
          completedSentenceIds: nextSentences,
          completedMissionIds: state.completedMissionIds,
          reviewCount: state.reviewCount,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          exploredTargetLangs: nextExplored,
          completedSentenceIds: nextSentences,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        const hub = useHubStore.getState();
        hub.completeActivity("languages", `sentence-${key}`, 3);
        hub.recordQuizCorrect("languages");
      },

      recordMissionSolved: (missionId) => {
        const state = get();
        if (state.completedMissionIds.includes(missionId)) {
          return;
        }

        const nextMissions = [...state.completedMissionIds, missionId];

        const unlocks = evaluateLanguageUnlocks({
          practicedCardIds: state.practicedCardIds,
          exploredTargetLangs: state.exploredTargetLangs,
          quizSolvedCount: state.quizSolvedCount,
          bestQuizStreak: state.bestQuizStreak,
          memoryGamesWon: state.memoryGamesWon,
          completedSentenceIds: state.completedSentenceIds,
          completedMissionIds: nextMissions,
          reviewCount: state.reviewCount,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          completedMissionIds: nextMissions,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        const hub = useHubStore.getState();
        hub.completeActivity("languages", `mission-${missionId}`, 3);
        hub.recordQuizCorrect("languages");
      },

      recordGentleReview: (targetLang, cardId, remembered, now = Date.now()) => {
        const state = get();
        const safeNow = Number.isFinite(now) && now >= 0 ? Math.floor(now) : Date.now();
        const key = `${targetLang}:${cardId}`;
        const entry = state.wordMastery[key];

        if (!remembered) {
          set({
            wordMastery: {
              ...state.wordMastery,
              [key]: {
                reps: 0,
                dueAt: safeNow,
                misses: (entry?.misses ?? 0) + 1,
              },
            },
          });
          return;
        }

        const isEligibleForReward =
          entry === undefined || entry.reps === 0 || entry.dueAt <= safeNow;

        const prevReps = entry?.reps ?? 0;
        const nextReps = prevReps + 1;
        const nextMastery: Record<string, WordMasteryEntry> = {
          ...state.wordMastery,
          [key]: {
            reps: nextReps,
            dueAt: safeNow + computeNextReviewIntervalMs(prevReps, "good"),
            misses: entry?.misses ?? 0,
          },
        };

        if (!isEligibleForReward) {
          set({ wordMastery: nextMastery });
          return;
        }

        const nextReviewCount = state.reviewCount + 1;
        const nextExplored = appendUnique(state.exploredTargetLangs, targetLang);
        const nextPracticed = appendUnique(state.practicedCardIds, key);

        const unlocks = evaluateLanguageUnlocks({
          practicedCardIds: nextPracticed,
          exploredTargetLangs: nextExplored,
          quizSolvedCount: state.quizSolvedCount,
          bestQuizStreak: state.bestQuizStreak,
          memoryGamesWon: state.memoryGamesWon,
          completedSentenceIds: state.completedSentenceIds,
          completedMissionIds: state.completedMissionIds,
          reviewCount: nextReviewCount,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          practicedCardIds: nextPracticed,
          exploredTargetLangs: nextExplored,
          reviewCount: nextReviewCount,
          wordMastery: nextMastery,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        useHubStore
          .getState()
          .completeActivity("languages", `review-${key}-${nextReviewCount}`, 2);
      },

      resetLanguageProfile: () =>
        set({
          ...DEFAULT_SYNCED_LANGUAGE,
          practicedCardIds: [],
          exploredTargetLangs: [],
          completedSentenceIds: [],
          completedMissionIds: [],
          wordMastery: {},
          unlockedBadges: [],
          unlockedStamps: [...STARTER_LANGUAGE_STAMPS],
        }),
    }),
    {
      name: "shishu-language",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...sanitizePersistedLanguageData(persistedState),
      }),
    },
  ),
);
