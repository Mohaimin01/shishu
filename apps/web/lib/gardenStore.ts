"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_ROUNDS_PER_DAY, dayKey, todayLog, type DayLog } from "@shishu/core";

export type UiLang = "bn" | "en";

type GardenState = {
  uiLang: UiLang;
  /** the language being learned in the "language" garden */
  target: string;
  /** the child's own language */
  native: string;
  seeds: number;
  day: DayLog;
  /** parent setting: how many rounds a day before the garden rests */
  roundsPerDay: number;
  set: (patch: Partial<Pick<GardenState, "uiLang" | "target" | "native" | "roundsPerDay">>) => void;
  finishRound: (seeds: number) => void;
};

export const useGarden = create<GardenState>()(
  persist(
    (set, get) => ({
      uiLang: "bn",
      target: "en",
      native: "bn",
      seeds: 0,
      day: { day: dayKey(), rounds: 0, seeds: 0 },
      roundsPerDay: DEFAULT_ROUNDS_PER_DAY,
      set: (patch) => set(patch),
      finishRound: (seeds) => {
        const today = todayLog(get().day, dayKey());
        set({
          seeds: get().seeds + seeds,
          day: { day: today.day, rounds: today.rounds + 1, seeds: today.seeds + seeds },
        });
      },
    }),
    { name: "shishu-garden", version: 1 },
  ),
);
