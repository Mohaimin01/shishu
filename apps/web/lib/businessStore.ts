"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { BUSINESS_STANDS } from "@/lib/businessData";
import {
  applyLoanBorrow,
  applyLoanRepay,
  applySavingsGrowth,
  effectiveUnitCost,
  evaluateUnlocks,
  HELPER_GRANT_COINS,
  MARKETING_FEE,
  MAX_COINS,
  maxAffordableStock,
  needsRecoveryGrant,
  simulateMarketDay,
  weatherForDay,
  type BadgeId,
  type CurrencyModeId,
  type CurriculumTier,
  type JarSplitPreset,
  type MarketDayOutcome,
  type ProductQuality,
  type StandId,
  type WeatherId,
} from "@/lib/businessEngine";
import { useHubStore } from "@/lib/hubStore";

export type RunMarketDayParams = {
  price: number;
  stockQty: number;
  quality: ProductQuality;
  marketingBoost: boolean;
  splitPreset: JarSplitPreset;
  weatherId?: WeatherId;
};

export type BusinessStoreData = {
  tier: CurriculumTier;
  currencyId: CurrencyModeId;
  walletCoins: number;
  savingsJarCoins: number;
  shareJarCoins: number;
  loanBalance: number;
  loansRepaidCount: number;
  dayCount: number;
  reputation: number;
  totalProfit: number;
  bestDayProfit: number;
  happyStreak: number;
  bestHappyStreak: number;
  activeStandId: StandId;
  unlockedStands: StandId[];
  unlockedBadges: BadgeId[];
  completedMissionIds: string[];
  activeGoalId: string;
  lastOutcome: MarketDayOutcome | null;
  history: MarketDayOutcome[];
};

export type BusinessStoreState = BusinessStoreData & {
  setTier: (tier: CurriculumTier) => void;
  setCurrencyId: (currencyId: CurrencyModeId) => void;
  setActiveStandId: (standId: StandId) => void;
  runMarketDay: (params: RunMarketDayParams) => MarketDayOutcome | null;
  takeMicroLoan: () => boolean;
  repayLoan: (amount: number) => number;
  depositToSavings: (amount: number) => number;
  withdrawSavings: (amount: number) => number;
  claimHelperGrant: () => boolean;
  setActiveGoalId: (goalId: string) => void;
  recordMissionSolved: (missionId: string) => void;
  resetBusinessProfile: () => void;
};

const INITIAL_BUSINESS_DATA: BusinessStoreData = {
  tier: 1,
  currencyId: "coins",
  walletCoins: 24,
  savingsJarCoins: 0,
  shareJarCoins: 0,
  loanBalance: 0,
  loansRepaidCount: 0,
  dayCount: 0,
  reputation: 50,
  totalProfit: 0,
  bestDayProfit: 0,
  happyStreak: 0,
  bestHappyStreak: 0,
  activeStandId: "lemonade",
  unlockedStands: ["lemonade", "mango"],
  unlockedBadges: [],
  completedMissionIds: [],
  activeGoalId: "artbox",
  lastOutcome: null,
  history: [],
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

function findActiveStand(standId: StandId) {
  return BUSINESS_STANDS.find((s) => s.id === standId) ?? BUSINESS_STANDS[0];
}

export const useBusinessStore = create<BusinessStoreState>()(
  persist(
    (set, get) => ({
      ...INITIAL_BUSINESS_DATA,

      setTier: (tier) => set({ tier }),

      setCurrencyId: (currencyId) => set({ currencyId }),

      setActiveStandId: (standId) => {
        const state = get();
        if (!state.unlockedStands.includes(standId)) return;
        set({ activeStandId: standId });
      },

      runMarketDay: (params) => {
        const state = get();
        const stand = findActiveStand(state.activeStandId);
        const nextDay = state.dayCount + 1;
        const weatherId = params.weatherId ?? weatherForDay(nextDay);
        const unitCost = effectiveUnitCost(stand, params.quality, weatherId);
        const fee = params.marketingBoost ? MARKETING_FEE : 0;
        const maxAff = maxAffordableStock(state.walletCoins, unitCost, fee, 50);
        if (maxAff === 0 || !Number.isFinite(params.stockQty) || Math.floor(params.stockQty) < 1) {
          return null;
        }

        const outcome = simulateMarketDay({
          stand,
          dayNumber: nextDay,
          walletCoins: state.walletCoins,
          reputation: state.reputation,
          price: params.price,
          stockQty: params.stockQty,
          quality: params.quality,
          marketingBoost: params.marketingBoost,
          splitPreset: params.splitPreset,
          weatherId,
        });

        const grown = applySavingsGrowth(state.savingsJarCoins);
        const nextSavings = Math.min(MAX_COINS, grown.nextSavings + outcome.split.toSave);
        const nextShare = Math.min(MAX_COINS, state.shareJarCoins + outcome.split.toShare);
        const nextTotalProfit = state.totalProfit + outcome.netProfit;
        const nextBestDayProfit = Math.max(state.bestDayProfit, outcome.netProfit);
        const nextHappyStreak = outcome.happyDay ? state.happyStreak + 1 : 0;
        const nextBestHappyStreak = Math.max(state.bestHappyStreak, nextHappyStreak);

        const unlocks = evaluateUnlocks(
          {
            totalProfit: nextTotalProfit,
            savingsJarCoins: nextSavings,
            shareJarCoins: nextShare,
            loanBalance: state.loanBalance,
            loansRepaidCount: state.loansRepaidCount,
            bestHappyStreak: nextBestHappyStreak,
            completedMissionIds: state.completedMissionIds,
            unlockedStands: state.unlockedStands,
            unlockedBadges: state.unlockedBadges,
          },
          BUSINESS_STANDS,
        );

        set({
          dayCount: outcome.dayNumber,
          walletCoins: outcome.nextWallet,
          savingsJarCoins: nextSavings,
          shareJarCoins: nextShare,
          reputation: outcome.nextReputation,
          totalProfit: nextTotalProfit,
          bestDayProfit: nextBestDayProfit,
          happyStreak: nextHappyStreak,
          bestHappyStreak: nextBestHappyStreak,
          unlockedStands: unlocks.unlockedStands,
          unlockedBadges: unlocks.unlockedBadges,
          lastOutcome: outcome,
          history: [outcome, ...state.history].slice(0, 10),
        });

        const hub = useHubStore.getState();
        if (outcome.netProfit > 0) {
          hub.completeActivity("business", `shop-${stand.id}-day-${outcome.dayNumber}`, 3);
        } else {
          hub.completeActivity("business", `shop-try-${outcome.dayNumber}`, 1);
        }

        return outcome;
      },

      takeMicroLoan: () => {
        const state = get();
        const res = applyLoanBorrow(state.walletCoins, state.loanBalance);
        if (!res.granted) return false;
        set({
          walletCoins: res.nextWallet,
          loanBalance: res.nextLoanBalance,
        });
        return true;
      },

      repayLoan: (amount) => {
        const state = get();
        const res = applyLoanRepay(
          {
            walletCoins: state.walletCoins,
            loanBalance: state.loanBalance,
            loansRepaidCount: state.loansRepaidCount,
          },
          amount,
        );
        if (res.paid <= 0) return 0;

        const unlocks = evaluateUnlocks(
          {
            totalProfit: state.totalProfit,
            savingsJarCoins: state.savingsJarCoins,
            shareJarCoins: state.shareJarCoins,
            loanBalance: res.nextLoanBalance,
            loansRepaidCount: res.nextLoansRepaidCount,
            bestHappyStreak: state.bestHappyStreak,
            completedMissionIds: state.completedMissionIds,
            unlockedStands: state.unlockedStands,
            unlockedBadges: state.unlockedBadges,
          },
          BUSINESS_STANDS,
        );

        set({
          walletCoins: res.nextWallet,
          loanBalance: res.nextLoanBalance,
          loansRepaidCount: res.nextLoansRepaidCount,
          unlockedStands: unlocks.unlockedStands,
          unlockedBadges: unlocks.unlockedBadges,
        });

        if (res.clearedLoan) {
          useHubStore.getState().completeActivity(
            "business",
            `loan-repaid-${res.nextLoansRepaidCount}`,
            3,
          );
        }

        return res.paid;
      },

      depositToSavings: (amount) => {
        const state = get();
        const req = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
        const room = Math.max(0, MAX_COINS - state.savingsJarCoins);
        const moved = Math.min(req, state.walletCoins, room);
        if (moved <= 0) return 0;

        const nextWallet = state.walletCoins - moved;
        const nextSavings = state.savingsJarCoins + moved;
        const unlocks = evaluateUnlocks(
          {
            totalProfit: state.totalProfit,
            savingsJarCoins: nextSavings,
            shareJarCoins: state.shareJarCoins,
            loanBalance: state.loanBalance,
            loansRepaidCount: state.loansRepaidCount,
            bestHappyStreak: state.bestHappyStreak,
            completedMissionIds: state.completedMissionIds,
            unlockedStands: state.unlockedStands,
            unlockedBadges: state.unlockedBadges,
          },
          BUSINESS_STANDS,
        );

        set({
          walletCoins: nextWallet,
          savingsJarCoins: nextSavings,
          unlockedStands: unlocks.unlockedStands,
          unlockedBadges: unlocks.unlockedBadges,
        });

        return moved;
      },

      withdrawSavings: (amount) => {
        const state = get();
        const req = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
        const room = Math.max(0, MAX_COINS - state.walletCoins);
        const moved = Math.min(req, state.savingsJarCoins, room);
        if (moved <= 0) return 0;

        set({
          savingsJarCoins: state.savingsJarCoins - moved,
          walletCoins: state.walletCoins + moved,
        });

        return moved;
      },

      claimHelperGrant: () => {
        const state = get();
        const stand = findActiveStand(state.activeStandId);
        const minRequired = effectiveUnitCost(
          stand,
          "standard",
          weatherForDay(state.dayCount + 1),
        );
        if (!needsRecoveryGrant(state.walletCoins, state.savingsJarCoins, minRequired)) {
          return false;
        }
        set({
          walletCoins: Math.min(MAX_COINS, state.walletCoins + HELPER_GRANT_COINS),
        });
        useHubStore.getState().completeActivity("business", `helper-grant-${state.dayCount}`, 1);
        return true;
      },

      setActiveGoalId: (goalId) => set({ activeGoalId: goalId }),

      recordMissionSolved: (missionId) => {
        const state = get();
        const nextMissionIds = state.completedMissionIds.includes(missionId)
          ? state.completedMissionIds
          : [...state.completedMissionIds, missionId];

        const unlocks = evaluateUnlocks(
          {
            totalProfit: state.totalProfit,
            savingsJarCoins: state.savingsJarCoins,
            shareJarCoins: state.shareJarCoins,
            loanBalance: state.loanBalance,
            loansRepaidCount: state.loansRepaidCount,
            bestHappyStreak: state.bestHappyStreak,
            completedMissionIds: nextMissionIds,
            unlockedStands: state.unlockedStands,
            unlockedBadges: state.unlockedBadges,
          },
          BUSINESS_STANDS,
        );

        set({
          completedMissionIds: nextMissionIds,
          unlockedStands: unlocks.unlockedStands,
          unlockedBadges: unlocks.unlockedBadges,
        });

        const hub = useHubStore.getState();
        hub.recordQuizCorrect("business");
        hub.completeActivity("business", missionId, 2);
      },

      resetBusinessProfile: () =>
        set({
          ...INITIAL_BUSINESS_DATA,
          unlockedStands: [...INITIAL_BUSINESS_DATA.unlockedStands],
          unlockedBadges: [],
          completedMissionIds: [],
          history: [],
        }),
    }),
    {
      name: "shishu-business",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
    },
  ),
);
