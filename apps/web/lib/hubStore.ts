"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { useGamify } from "@/lib/gamify";

export type HubSubjectId =
  | "preschool"
  | "languages"
  | "science"
  | "arts"
  | "business"
  | "printables";

export type HubProgressState = {
  completedIds: string[];
  starsBySubject: Record<HubSubjectId, number>;
  bestStreak: number;
  currentStreak: number;
  completeActivity: (subject: HubSubjectId, activityId: string, stars?: number) => void;
  recordQuizCorrect: (subject: HubSubjectId) => void;
  resetStreak: () => void;
};

const EMPTY_STARS: Record<HubSubjectId, number> = {
  preschool: 0,
  languages: 0,
  science: 0,
  arts: 0,
  business: 0,
  printables: 0,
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

export const useHubStore = create<HubProgressState>()(
  persist(
    (set, get) => ({
      completedIds: [],
      starsBySubject: { ...EMPTY_STARS },
      bestStreak: 0,
      currentStreak: 0,
      completeActivity: (subject, activityId, stars = 2) => {
        const key = activityId.includes(":") ? activityId : `${subject}:${activityId}`;
        const prev = get();
        const already = prev.completedIds.includes(key);
        const award = already ? Math.min(1, stars) : stars;
        const nextIds = already ? prev.completedIds : [...prev.completedIds, key];
        set({
          completedIds: nextIds,
          starsBySubject: {
            ...prev.starsBySubject,
            [subject]: (prev.starsBySubject[subject] ?? 0) + award,
          },
        });
        if (award > 0) useGamify.getState().awardRaw(award);
      },
      recordQuizCorrect: (subject) => {
        const prev = get();
        const nextStreak = prev.currentStreak + 1;
        set({
          currentStreak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          starsBySubject: {
            ...prev.starsBySubject,
            [subject]: (prev.starsBySubject[subject] ?? 0) + 1,
          },
        });
        useGamify.getState().awardRaw(1);
      },
      resetStreak: () => set({ currentStreak: 0 }),
    }),
    {
      name: "shishu-hub",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
    },
  ),
);
