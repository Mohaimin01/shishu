import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  AD_DETECTIVE_SCENARIOS,
  BUDGET_OPPORTUNITY_SCENARIOS,
  BUSINESS_BADGES,
  BUSINESS_STANDS,
  CHANGE_CHALLENGES,
  CURRENCY_MODES,
  CURRICULUM_ROADMAP,
  ETHICAL_SCENARIOS,
  JAR_SPLIT_PRESETS,
  NEEDS_WANTS_ITEMS,
  SAVING_GOALS,
  SCAM_SPOTTER_SCENARIOS,
  WEATHER_EVENTS,
} from "@/lib/businessData";
import {
  applyLoanBorrow,
  applyLoanRepay,
  applySavingsGrowth,
  checkCoinChallenge,
  DENOMINATIONS,
  effectiveUnitCost,
  evaluateUnlocks,
  formatMoney,
  HELPER_GRANT_COINS,
  LOAN_PRINCIPAL,
  LOAN_TOTAL_OWED,
  MARKETING_FEE,
  MAX_COINS,
  maxAffordableStock,
  needsRecoveryGrant,
  simulateMarketDay,
  splitEarnings,
  weatherForDay,
  type BusinessLang,
  type JarSplitPreset,
  type Localized7,
} from "@/lib/businessEngine";
import { useBusinessStore } from "@/lib/businessStore";
import { useGamify } from "@/lib/gamify";
import * as hubData from "@/lib/hubData";
import { HUB_LANGS, type HubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";

const ALL_LANGS: HubLang[] = ["en", "bn", "ar", "hi", "ur", "es", "fr"];
const SPLIT_PRESETS: JarSplitPreset[] = ["balanced", "saver", "grower", "save-all"];

function resetAllStores() {
  localStorage.clear();
  useBusinessStore.getState().resetBusinessProfile();
  useGamify.setState({ xp: 0, streak: 0, bestStreak: 0, lastDay: null, gapDays: 0 });
  useHubStore.setState({
    completedIds: [],
    starsBySubject: {
      preschool: 0,
      languages: 0,
      science: 0,
      arts: 0,
      business: 0,
      printables: 0,
    },
    bestStreak: 0,
    currentStreak: 0,
  });
}

beforeEach(() => {
  resetAllStores();
});

afterEach(() => {
  resetAllStores();
});

describe("1. Supply vs. Demand Independence", () => {
  const lemonade = BUSINESS_STANDS.find((s) => s.id === "lemonade")!;

  it("keeps potentialCustomers strictly independent of stockQty and caps sold at potentialCustomers", () => {
    const stockLevels = [0, 1, 5, 10, 17, 25, 40, 50];
    const outcomes = stockLevels.map((stockQty) =>
      simulateMarketDay({
        stand: lemonade,
        dayNumber: 1,
        walletCoins: 500,
        reputation: 50,
        price: lemonade.sweetPrice,
        stockQty,
        quality: "standard",
        marketingBoost: false,
        splitPreset: "balanced",
        weatherId: "sunny",
      }),
    );

    const expectedDemand = outcomes[0].potentialCustomers;
    expect(expectedDemand).toBeGreaterThan(0);

    for (const outcome of outcomes) {
      expect(outcome.potentialCustomers).toBe(expectedDemand);
      expect(outcome.sold).toBe(Math.min(outcome.stockQty, expectedDemand));
      expect(outcome.sold).toBeLessThanOrEqual(expectedDemand);
      expect(outcome.unsoldStock).toBe(Math.max(0, outcome.stockQty - expectedDemand));
      expect(outcome.missedDemand).toBe(Math.max(0, expectedDemand - outcome.stockQty));
    }
  });

  it("penalizes overstocking with higher unsoldStock, lower netProfit, and negative netProfit at high waste", () => {
    const exactMatch = simulateMarketDay({
      stand: lemonade,
      dayNumber: 1,
      walletCoins: 500,
      reputation: 50,
      price: lemonade.sweetPrice,
      stockQty: 17,
      quality: "standard",
      marketingBoost: false,
      splitPreset: "balanced",
      weatherId: "sunny",
    });

    const mildOverstock = simulateMarketDay({
      stand: lemonade,
      dayNumber: 1,
      walletCoins: 500,
      reputation: 50,
      price: lemonade.sweetPrice,
      stockQty: 25,
      quality: "standard",
      marketingBoost: false,
      splitPreset: "balanced",
      weatherId: "sunny",
    });

    const heavyOverstock = simulateMarketDay({
      stand: lemonade,
      dayNumber: 1,
      walletCoins: 500,
      reputation: 50,
      price: lemonade.sweetPrice,
      stockQty: 50,
      quality: "standard",
      marketingBoost: false,
      splitPreset: "balanced",
      weatherId: "sunny",
    });

    expect(exactMatch.sold).toBe(exactMatch.potentialCustomers);
    expect(mildOverstock.sold).toBe(exactMatch.sold);
    expect(heavyOverstock.sold).toBe(exactMatch.sold);

    expect(mildOverstock.unsoldStock).toBeGreaterThan(exactMatch.unsoldStock);
    expect(heavyOverstock.unsoldStock).toBeGreaterThan(mildOverstock.unsoldStock);

    expect(mildOverstock.netProfit).toBeLessThan(exactMatch.netProfit);
    expect(heavyOverstock.netProfit).toBeLessThan(mildOverstock.netProfit);
    expect(heavyOverstock.netProfit).toBeLessThan(0);
  });

  it("models weather & indoor/cold-drink affinities independently of stockQty", () => {
    const books = BUSINESS_STANDS.find((s) => s.id === "books")!;
    const drizzleOutdoor = simulateMarketDay({
      stand: lemonade,
      dayNumber: 5,
      walletCoins: 100,
      reputation: 50,
      price: lemonade.sweetPrice,
      stockQty: 30,
      quality: "standard",
      marketingBoost: false,
      splitPreset: "balanced",
      weatherId: "drizzle",
    });
    const heatwaveOutdoor = simulateMarketDay({
      stand: lemonade,
      dayNumber: 3,
      walletCoins: 100,
      reputation: 50,
      price: lemonade.sweetPrice,
      stockQty: 30,
      quality: "standard",
      marketingBoost: false,
      splitPreset: "balanced",
      weatherId: "heatwave",
    });
    const drizzleIndoor = simulateMarketDay({
      stand: books,
      dayNumber: 5,
      walletCoins: 200,
      reputation: 50,
      price: books.sweetPrice,
      stockQty: 30,
      quality: "standard",
      marketingBoost: false,
      splitPreset: "balanced",
      weatherId: "drizzle",
    });

    expect(heatwaveOutdoor.potentialCustomers).toBeGreaterThan(drizzleOutdoor.potentialCustomers);
    expect(drizzleIndoor.potentialCustomers).toBeGreaterThan(drizzleOutdoor.potentialCustomers);
  });
});

describe("2. Atomic Wallet Accounting & Split Conservation", () => {
  const stand = BUSINESS_STANDS[0];

  it.each(SPLIT_PRESETS)(
    "conserves splitEarnings for preset '%s' across zero, negative, odd, and large profits",
    (preset) => {
      for (const net of [-15, -1, 0, 1, 3, 7, 13, 25, 99, 100]) {
        const split = splitEarnings(net, preset);
        expect(Number.isInteger(split.toWallet)).toBe(true);
        expect(Number.isInteger(split.toSave)).toBe(true);
        expect(Number.isInteger(split.toShare)).toBe(true);
        expect(split.toWallet).toBeGreaterThanOrEqual(0);
        expect(split.toSave).toBeGreaterThanOrEqual(0);
        expect(split.toShare).toBeGreaterThanOrEqual(0);
        expect(split.toWallet + split.toSave + split.toShare).toBe(Math.max(0, net));
      }
    },
  );

  it.each(SPLIT_PRESETS)(
    "maintains exact wallet accounting on profitable and unprofitable days for preset '%s'",
    (preset) => {
      const profitableWallet = 40;
      const win = simulateMarketDay({
        stand,
        dayNumber: 1,
        walletCoins: profitableWallet,
        reputation: 50,
        price: stand.sweetPrice,
        stockQty: 8,
        quality: "standard",
        marketingBoost: false,
        splitPreset: preset,
        weatherId: "sunny",
      });

      expect(win.netProfit).toBeGreaterThan(0);
      expect(win.split.toWallet + win.split.toSave + win.split.toShare).toBe(win.netProfit);
      expect(win.nextWallet).toBe(
        profitableWallet - win.totalCost + win.revenue - win.split.toSave - win.split.toShare,
      );
      expect(win.nextWallet).toBeGreaterThanOrEqual(0);

      const lossWallet = 120;
      const loss = simulateMarketDay({
        stand,
        dayNumber: 5,
        walletCoins: lossWallet,
        reputation: 50,
        price: stand.minPrice,
        stockQty: 45,
        quality: "fresh",
        marketingBoost: true,
        splitPreset: preset,
        weatherId: "drizzle",
      });

      expect(loss.netProfit).toBeLessThan(0);
      expect(loss.split).toEqual({ toWallet: 0, toSave: 0, toShare: 0 });
      expect(loss.nextWallet).toBe(Math.max(0, lossWallet - loss.totalCost + loss.revenue));
      expect(loss.nextWallet).toBeGreaterThanOrEqual(0);
    },
  );

  it("returns totalCost principal to walletCoins under 'save-all' while putting 100% of profit into savings", () => {
    const startWallet = 30;
    const outcome = simulateMarketDay({
      stand,
      dayNumber: 1,
      walletCoins: startWallet,
      reputation: 50,
      price: stand.sweetPrice,
      stockQty: 10,
      quality: "standard",
      marketingBoost: false,
      splitPreset: "save-all",
      weatherId: "sunny",
    });

    expect(outcome.netProfit).toBe(20);
    expect(outcome.split).toEqual({ toWallet: 0, toSave: 20, toShare: 0 });
    // Principal (totalCost = 20) plus remaining unspent cash (10) stays in wallet = 30
    expect(outcome.nextWallet).toBe(startWallet);
  });
});

describe("3. Division-by-Zero & Tight-Wallet Stock Clamping", () => {
  it("returns 0 safely for non-positive, NaN, or Infinite unitCost and invalid wallets", () => {
    expect(maxAffordableStock(100, 0, 0)).toBe(0);
    expect(maxAffordableStock(100, -3, 0)).toBe(0);
    expect(maxAffordableStock(100, Number.NaN, 0)).toBe(0);
    expect(maxAffordableStock(100, Number.POSITIVE_INFINITY, 0)).toBe(0);
    expect(maxAffordableStock(Number.NaN, 2, 0)).toBe(0);
    expect(maxAffordableStock(Number.POSITIVE_INFINITY, 2, 0)).toBe(0);
    expect(maxAffordableStock(-5, 2, 0)).toBe(0);
    expect(maxAffordableStock(20, 2, 0, 0)).toBe(0);
  });

  it("clamps exact integer division boundaries across all 6 stands", () => {
    expect(BUSINESS_STANDS).toHaveLength(6);

    for (const stand of BUSINESS_STANDS) {
      const stdCost = effectiveUnitCost(stand, "standard", "sunny");
      const freshBulkCost = effectiveUnitCost(stand, "fresh", "bulk-deal");
      expect(stdCost).toBeGreaterThanOrEqual(1);
      expect(freshBulkCost).toBeGreaterThanOrEqual(1);

      for (const fee of [0, MARKETING_FEE]) {
        expect(maxAffordableStock(fee + stdCost - 1, stdCost, fee, 50)).toBe(0);
        expect(maxAffordableStock(fee + stdCost, stdCost, fee, 50)).toBe(1);
        expect(maxAffordableStock(fee + stdCost * 4 - 1, stdCost, fee, 50)).toBe(3);
        expect(maxAffordableStock(fee + stdCost * 4, stdCost, fee, 50)).toBe(4);
        expect(maxAffordableStock(fee + stdCost * 100, stdCost, fee, 12)).toBe(12);
      }
    }
  });

  it("prevents spending above walletCoins and waives marketingFee when affordable stock is 0", () => {
    const robotics = BUSINESS_STANDS.find((s) => s.id === "robotics")!;
    // unitCost = 7, marketingFee = 4 -> need 11 for 1 unit; wallet = 9 cannot afford even 1 with marketing
    const outcome = simulateMarketDay({
      stand: robotics,
      dayNumber: 1,
      walletCoins: 9,
      reputation: 50,
      price: robotics.sweetPrice,
      stockQty: 5,
      quality: "standard",
      marketingBoost: true,
      splitPreset: "balanced",
      weatherId: "sunny",
    });

    expect(outcome.stockQty).toBe(0);
    expect(outcome.marketingFee).toBe(0);
    expect(outcome.totalCost).toBe(0);
    expect(outcome.nextWallet).toBe(9);
  });

  it("guards non-finite reputation (NaN/Infinity) in simulateMarketDay so demand, profit, and wallet never become NaN", () => {
    const lemonade = BUSINESS_STANDS.find((s) => s.id === "lemonade")!;
    for (const badRep of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const outcome = simulateMarketDay({
        stand: lemonade,
        dayNumber: 1,
        walletCoins: 24,
        reputation: badRep,
        price: lemonade.sweetPrice,
        stockQty: 5,
        quality: "standard",
        marketingBoost: false,
        splitPreset: "balanced",
        weatherId: "sunny",
      });

      expect(Number.isFinite(outcome.potentialCustomers)).toBe(true);
      expect(Number.isFinite(outcome.sold)).toBe(true);
      expect(Number.isFinite(outcome.unsoldStock)).toBe(true);
      expect(Number.isFinite(outcome.missedDemand)).toBe(true);
      expect(Number.isFinite(outcome.revenue)).toBe(true);
      expect(Number.isFinite(outcome.netProfit)).toBe(true);
      expect(Number.isFinite(outcome.nextWallet)).toBe(true);
      expect(outcome.nextWallet).toBeGreaterThanOrEqual(0);
      expect(outcome.nextReputation).toBeGreaterThanOrEqual(10);
      expect(outcome.nextReputation).toBeLessThanOrEqual(100);
    }
  });

  it("returns null from runMarketDay when fractional stockQty floors to 0 (e.g. 0.5)", () => {
    const res = useBusinessStore.getState().runMarketDay({
      price: 4,
      stockQty: 0.5,
      quality: "standard",
      marketingBoost: false,
      splitPreset: "balanced",
    });

    expect(res).toBeNull();
    expect(useBusinessStore.getState().dayCount).toBe(0);
    expect(useBusinessStore.getState().history).toHaveLength(0);
    expect(useHubStore.getState().starsBySubject.business).toBe(0);
  });
});

describe("4. Savings Compound Growth & Ceiling", () => {
  it("gives 0 bonus below 10, floor(s * 0.1) from 10..500, caps daily bonus at 50, and caps balance at MAX_COINS", () => {
    for (const s of [-10, 0, 1, 5, 9, Number.NaN]) {
      expect(applySavingsGrowth(s)).toEqual({
        bonusEarned: 0,
        nextSavings: Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0,
      });
    }

    expect(applySavingsGrowth(10)).toEqual({ bonusEarned: 1, nextSavings: 11 });
    expect(applySavingsGrowth(19)).toEqual({ bonusEarned: 1, nextSavings: 20 });
    expect(applySavingsGrowth(25)).toEqual({ bonusEarned: 2, nextSavings: 27 });
    expect(applySavingsGrowth(499)).toEqual({ bonusEarned: 49, nextSavings: 548 });
    expect(applySavingsGrowth(500)).toEqual({ bonusEarned: 50, nextSavings: 550 });

    // Daily bonus ceiling of 50
    expect(applySavingsGrowth(600)).toEqual({ bonusEarned: 50, nextSavings: 650 });
    expect(applySavingsGrowth(5_000)).toEqual({ bonusEarned: 50, nextSavings: 5_050 });

    // MAX_COINS ceiling (100_000)
    expect(MAX_COINS).toBe(100_000);
    expect(applySavingsGrowth(99_970)).toEqual({ bonusEarned: 30, nextSavings: MAX_COINS });
    expect(applySavingsGrowth(MAX_COINS)).toEqual({ bonusEarned: 0, nextSavings: MAX_COINS });
    expect(applySavingsGrowth(MAX_COINS + 500)).toEqual({ bonusEarned: 0, nextSavings: MAX_COINS });
  });
});

describe("5. Micro-Loan Cap, Repayment & 'debt-free' Badge Integrity", () => {
  it("grants +20 principal (22 owed) only when loanBalance === 0 and blocks concurrent loans", () => {
    const first = applyLoanBorrow(10, 0);
    expect(first).toEqual({
      granted: true,
      nextWallet: 10 + LOAN_PRINCIPAL,
      nextLoanBalance: LOAN_TOTAL_OWED,
      principalAdded: LOAN_PRINCIPAL,
      totalOwed: LOAN_TOTAL_OWED,
    });
    expect(LOAN_PRINCIPAL).toBe(20);
    expect(LOAN_TOTAL_OWED).toBe(22);

    const second = applyLoanBorrow(first.nextWallet, first.nextLoanBalance);
    expect(second).toEqual({
      granted: false,
      nextWallet: first.nextWallet,
      nextLoanBalance: LOAN_TOTAL_OWED,
      principalAdded: 0,
      totalOwed: 0,
    });
  });

  it("clamps repayments cleanly to min(amount, walletCoins, loanBalance) and tracks cleared loans", () => {
    const partial = applyLoanRepay({ walletCoins: 30, loanBalance: 22, loansRepaidCount: 0 }, 10);
    expect(partial).toEqual({
      paid: 10,
      nextWallet: 20,
      nextLoanBalance: 12,
      nextLoansRepaidCount: 0,
      clearedLoan: false,
    });

    const walletTight = applyLoanRepay({ walletCoins: 7, loanBalance: 12, loansRepaidCount: 0 }, 20);
    expect(walletTight).toEqual({
      paid: 7,
      nextWallet: 0,
      nextLoanBalance: 5,
      nextLoansRepaidCount: 0,
      clearedLoan: false,
    });

    const overAmount = applyLoanRepay({ walletCoins: 50, loanBalance: 5, loansRepaidCount: 0 }, 999);
    expect(overAmount).toEqual({
      paid: 5,
      nextWallet: 45,
      nextLoanBalance: 0,
      nextLoansRepaidCount: 1,
      clearedLoan: true,
    });

    const invalid = applyLoanRepay({ walletCoins: 50, loanBalance: 10, loansRepaidCount: 1 }, -5);
    expect(invalid.paid).toBe(0);
    expect(invalid.clearedLoan).toBe(false);
  });

  it("awards 'debt-free' badge ONLY when loansRepaidCount >= 1 && loanBalance === 0", () => {
    const baseSnapshot = {
      totalProfit: 100,
      savingsJarCoins: 0,
      shareJarCoins: 0,
      loanBalance: 0,
      loansRepaidCount: 0,
      bestHappyStreak: 0,
      completedMissionIds: [],
      unlockedStands: ["lemonade", "mango"] as ("lemonade" | "mango")[],
      unlockedBadges: [] as ("debt-free")[],
    };

    const neverBorrowed = evaluateUnlocks(baseSnapshot, BUSINESS_STANDS);
    expect(neverBorrowed.unlockedBadges).not.toContain("debt-free");

    const repaidOnceThenBorrowedAgain = evaluateUnlocks(
      { ...baseSnapshot, loansRepaidCount: 1, loanBalance: 22 },
      BUSINESS_STANDS,
    );
    expect(repaidOnceThenBorrowedAgain.unlockedBadges).not.toContain("debt-free");

    const repaidAndClear = evaluateUnlocks(
      { ...baseSnapshot, loansRepaidCount: 1, loanBalance: 0 },
      BUSINESS_STANDS,
    );
    expect(repaidAndClear.unlockedBadges).toContain("debt-free");
    expect(repaidAndClear.newlyUnlockedBadges).toContain("debt-free");
  });
});

describe("6. Zero-Coin Recovery & Anti-Farming Guard", () => {
  it("requires BOTH walletCoins < minRequired AND savingsJarCoins < minRequired for needsRecoveryGrant", () => {
    expect(needsRecoveryGrant(0, 0, 2)).toBe(true);
    expect(needsRecoveryGrant(1, 1, 2)).toBe(true);
    expect(needsRecoveryGrant(1, 2, 2)).toBe(false);
    expect(needsRecoveryGrant(2, 0, 2)).toBe(false);
    expect(needsRecoveryGrant(10, 10, 2)).toBe(false);
    expect(needsRecoveryGrant(0, 0, 0)).toBe(false);
    expect(needsRecoveryGrant(0, 0, Number.NaN)).toBe(false);
  });

  it("grants +12 coins in store when stranded and blocks repeat farming or hoarding in savings", () => {
    useBusinessStore.setState({ walletCoins: 0, savingsJarCoins: 0 });
    expect(useBusinessStore.getState().claimHelperGrant()).toBe(true);
    expect(useBusinessStore.getState().walletCoins).toBe(HELPER_GRANT_COINS);
    expect(HELPER_GRANT_COINS).toBe(12);

    // Anti-farming: immediate second claim is rejected because wallet now covers minimum cost
    expect(useBusinessStore.getState().claimHelperGrant()).toBe(false);
    expect(useBusinessStore.getState().walletCoins).toBe(HELPER_GRANT_COINS);

    // Anti-farming: cannot claim when wallet is 0 but savingsJarCoins covers minimum cost
    useBusinessStore.setState({ walletCoins: 0, savingsJarCoins: 5 });
    expect(useBusinessStore.getState().claimHelperGrant()).toBe(false);
    expect(useBusinessStore.getState().walletCoins).toBe(0);
  });
});

describe("7. Store Progression, Single-Truth Savings & Mission Badges", () => {
  it("unlocks stands, increments happyStreak, unlocks first-profit & streak-5, and syncs to useHubStore", () => {
    const store = useBusinessStore.getState();
    expect(store.unlockedStands).toEqual(["lemonade", "mango"]);

    // Locked stand cannot be selected before unlocking
    store.setActiveStandId("cookies");
    expect(useBusinessStore.getState().activeStandId).toBe("lemonade");

    // Run 5 profitable, fair-priced days with sunny/festival weather & grow-friendly wallet
    for (let i = 0; i < 5; i++) {
      // Ensure plenty of stock capacity to maximize profit & reach cookies unlock (>= 20)
      const outcome = useBusinessStore.getState().runMarketDay({
        price: 4,
        stockQty: 14,
        quality: "standard",
        marketingBoost: false,
        splitPreset: "grower",
        weatherId: "sunny",
      });
      expect(outcome).not.toBeNull();
      expect(outcome!.happyDay).toBe(true);
    }

    const after5 = useBusinessStore.getState();
    expect(after5.dayCount).toBe(5);
    expect(after5.happyStreak).toBe(5);
    expect(after5.bestHappyStreak).toBe(5);
    expect(after5.totalProfit).toBeGreaterThanOrEqual(45);
    expect(after5.unlockedStands).toContain("cookies");
    expect(after5.unlockedStands).toContain("books");
    expect(after5.unlockedBadges).toContain("first-profit");
    expect(after5.unlockedBadges).toContain("streak-5");

    // Unlocked stand can now be selected
    after5.setActiveStandId("cookies");
    expect(useBusinessStore.getState().activeStandId).toBe("cookies");

    // Hub store synced stars and activity IDs
    const hub = useHubStore.getState();
    expect(hub.starsBySubject.business).toBeGreaterThanOrEqual(15);
    expect(hub.completedIds.some((id) => id.startsWith("business:shop-"))).toBe(true);

    // An unprofitable day resets happyStreak to 0 while keeping bestHappyStreak
    useBusinessStore.getState().runMarketDay({
      price: 3,
      stockQty: 40,
      quality: "fresh",
      marketingBoost: true,
      splitPreset: "balanced",
      weatherId: "drizzle",
    });
    expect(useBusinessStore.getState().happyStreak).toBe(0);
    expect(useBusinessStore.getState().bestHappyStreak).toBe(5);
  });

  it("conserves total coins across depositToSavings / withdrawSavings and unlocks super-saver", () => {
    useBusinessStore.setState({ walletCoins: 45, savingsJarCoins: 5 });
    const initialTotal = 50;

    expect(useBusinessStore.getState().depositToSavings(25)).toBe(25);
    expect(useBusinessStore.getState().walletCoins).toBe(20);
    expect(useBusinessStore.getState().savingsJarCoins).toBe(30);
    expect(useBusinessStore.getState().walletCoins + useBusinessStore.getState().savingsJarCoins).toBe(initialTotal);
    expect(useBusinessStore.getState().unlockedBadges).toContain("super-saver");

    // Requesting more than savingsJarCoins clamps cleanly
    expect(useBusinessStore.getState().withdrawSavings(100)).toBe(30);
    expect(useBusinessStore.getState().walletCoins).toBe(50);
    expect(useBusinessStore.getState().savingsJarCoins).toBe(0);
    expect(useBusinessStore.getState().walletCoins + useBusinessStore.getState().savingsJarCoins).toBe(initialTotal);

    // Invalid amounts are no-ops
    expect(useBusinessStore.getState().depositToSavings(-5)).toBe(0);
    expect(useBusinessStore.getState().withdrawSavings(Number.NaN)).toBe(0);
    expect(useBusinessStore.getState().walletCoins + useBusinessStore.getState().savingsJarCoins).toBe(initialTotal);
  });

  it("executes micro-loan borrow & full repayment through the store to unlock debt-free", () => {
    expect(useBusinessStore.getState().takeMicroLoan()).toBe(true);
    expect(useBusinessStore.getState().takeMicroLoan()).toBe(false);
    expect(useBusinessStore.getState().walletCoins).toBe(24 + LOAN_PRINCIPAL);
    expect(useBusinessStore.getState().loanBalance).toBe(LOAN_TOTAL_OWED);

    expect(useBusinessStore.getState().repayLoan(10)).toBe(10);
    expect(useBusinessStore.getState().unlockedBadges).not.toContain("debt-free");

    expect(useBusinessStore.getState().repayLoan(50)).toBe(12);
    expect(useBusinessStore.getState().loanBalance).toBe(0);
    expect(useBusinessStore.getState().loansRepaidCount).toBe(1);
    expect(useBusinessStore.getState().unlockedBadges).toContain("debt-free");
  });

  it("unlocks change-master, ad-detective, and scam-spotter badges only after 3 unique mission completions", () => {
    const store = useBusinessStore.getState();

    // Repeating the same mission ID must not count 3 times
    store.recordMissionSolved("change-1");
    store.recordMissionSolved("change-1");
    store.recordMissionSolved("change-1");
    expect(useBusinessStore.getState().completedMissionIds).toEqual(["change-1"]);
    expect(useBusinessStore.getState().unlockedBadges).not.toContain("change-master");

    store.recordMissionSolved("change-2");
    store.recordMissionSolved("change-3");
    expect(useBusinessStore.getState().unlockedBadges).toContain("change-master");

    store.recordMissionSolved("ad-1");
    store.recordMissionSolved("ad-2");
    expect(useBusinessStore.getState().unlockedBadges).not.toContain("ad-detective");
    store.recordMissionSolved("ad-3");
    expect(useBusinessStore.getState().unlockedBadges).toContain("ad-detective");

    store.recordMissionSolved("scam-1");
    store.recordMissionSolved("scam-2");
    expect(useBusinessStore.getState().unlockedBadges).not.toContain("scam-spotter");
    store.recordMissionSolved("scam-3");
    expect(useBusinessStore.getState().unlockedBadges).toContain("scam-spotter");

    expect(useHubStore.getState().currentStreak).toBeGreaterThanOrEqual(9);
  });

  it("verifies helper utilities formatMoney, weatherForDay, checkCoinChallenge, and hubData exports", () => {
    expect(formatMoney(12, "coins")).toBe("🪙 12");
    expect(formatMoney(-4, "coins")).toBe("-🪙 4");
    expect(formatMoney(5, "usd")).toBe("$5");
    expect(formatMoney(Number.NaN, "coins")).toBe("🪙 0");

    expect(weatherForDay(1)).toBe("sunny");
    expect(weatherForDay(7)).toBe("sunny");

    expect(checkCoinChallenge(7, [5, 2])).toEqual({
      correct: true,
      target: 7,
      total: 7,
      difference: 0,
    });
    expect(checkCoinChallenge(7, [5, 1])).toEqual({
      correct: false,
      target: 7,
      total: 6,
      difference: -1,
    });

    expect(hubData.SHOP_STANDS.length).toBeGreaterThanOrEqual(2);
    expect(hubData.CURRENCY_MODES.map((m) => m.id)).toEqual(["usd", "bdt"]);
    expect(hubData.NEEDS_WANTS_ITEMS).toBe(NEEDS_WANTS_ITEMS);
    expect(hubData.SAVING_GOALS).toBe(SAVING_GOALS);
    expect(hubData.ETHICAL_SCENARIOS).toBe(ETHICAL_SCENARIOS);
  });
});

describe("8. Global & Multilingual Dataset Hygiene", () => {
  const PLACEHOLDER_RE = /\b(TODO|TBD|undefined|NaN|null)\b/;
  const CURRENCY_LOCKIN_RE =
    /[$₹৳€£]|([0-9০-৯]+\s*টাকা)|\b(dollars?|euros?|pounds?|taka|rupees?|USD|EUR|GBP|BDT|INR)\b/i;

  function assertLocalized7Clean(
    entry: Localized7,
    context: string,
    opts: { allowCurrencySymbols?: boolean } = {},
  ) {
    for (const lang of ALL_LANGS) {
      const value = entry[lang as BusinessLang];
      expect(typeof value, `${context}.${lang} must be string`).toBe("string");
      expect(value.trim().length, `${context}.${lang} must be non-empty`).toBeGreaterThan(0);
      expect(PLACEHOLDER_RE.test(value), `${context}.${lang} has placeholder: ${value}`).toBe(false);
      if (!opts.allowCurrencySymbols) {
        expect(
          CURRENCY_LOCKIN_RE.test(value),
          `${context}.${lang} has currency lock-in: ${value}`,
        ).toBe(false);
      }
    }
  }

  it("matches the canonical 7 hub languages", () => {
    expect(HUB_LANGS.map((l) => l.code)).toEqual(ALL_LANGS);
  });

  it("ensures every entry across all 13 business datasets has complete 7-language text, zero placeholders, and zero currency lock-in in prose", () => {
    for (const stand of BUSINESS_STANDS) {
      assertLocalized7Clean(stand.name, `BUSINESS_STANDS[${stand.id}].name`);
      assertLocalized7Clean(stand.tip, `BUSINESS_STANDS[${stand.id}].tip`);
    }

    for (const weather of WEATHER_EVENTS) {
      assertLocalized7Clean(weather.name, `WEATHER_EVENTS[${weather.id}].name`);
      assertLocalized7Clean(weather.hint, `WEATHER_EVENTS[${weather.id}].hint`);
    }

    expect(CURRENCY_MODES.map((m) => m.id)).toEqual(["coins", "usd", "eur", "gbp", "bdt", "inr"]);
    for (const mode of CURRENCY_MODES) {
      assertLocalized7Clean(mode.name, `CURRENCY_MODES[${mode.id}].name`, {
        allowCurrencySymbols: mode.id !== "coins",
      });
      expect(mode.coins.map((c) => c.value)).toEqual([...DENOMINATIONS]);
      for (const coin of mode.coins) {
        expect(coin.label.trim().length).toBeGreaterThan(0);
        expect(PLACEHOLDER_RE.test(coin.label)).toBe(false);
        if (mode.id === "coins") {
          expect(CURRENCY_LOCKIN_RE.test(coin.label)).toBe(false);
        }
      }
    }

    for (const preset of JAR_SPLIT_PRESETS) {
      assertLocalized7Clean(preset.label, `JAR_SPLIT_PRESETS[${preset.id}].label`);
      assertLocalized7Clean(preset.desc, `JAR_SPLIT_PRESETS[${preset.id}].desc`);
      expect(preset.walletPct + preset.savePct + preset.sharePct).toBe(100);
    }

    for (const item of NEEDS_WANTS_ITEMS) {
      assertLocalized7Clean(item.label, `NEEDS_WANTS_ITEMS[${item.id}].label`);
      assertLocalized7Clean(item.why, `NEEDS_WANTS_ITEMS[${item.id}].why`);
    }

    for (const goal of SAVING_GOALS) {
      assertLocalized7Clean(goal.title, `SAVING_GOALS[${goal.id}].title`);
    }

    for (const challenge of CHANGE_CHALLENGES) {
      expect(challenge.paid - challenge.price).toBe(challenge.changeDue);
      assertLocalized7Clean(challenge.itemName, `CHANGE_CHALLENGES[${challenge.id}].itemName`);
      assertLocalized7Clean(challenge.prompt, `CHANGE_CHALLENGES[${challenge.id}].prompt`);
      assertLocalized7Clean(challenge.why, `CHANGE_CHALLENGES[${challenge.id}].why`);
    }

    for (const scenario of BUDGET_OPPORTUNITY_SCENARIOS) {
      assertLocalized7Clean(scenario.prompt, `BUDGET_OPPORTUNITY_SCENARIOS[${scenario.id}].prompt`);
      scenario.options.forEach((opt, idx) => {
        assertLocalized7Clean(opt.label, `BUDGET_OPPORTUNITY_SCENARIOS[${scenario.id}].opt[${idx}].label`);
        assertLocalized7Clean(opt.why, `BUDGET_OPPORTUNITY_SCENARIOS[${scenario.id}].opt[${idx}].why`);
      });
    }

    for (const scenario of AD_DETECTIVE_SCENARIOS) {
      assertLocalized7Clean(scenario.prompt, `AD_DETECTIVE_SCENARIOS[${scenario.id}].prompt`);
      scenario.options.forEach((opt, idx) => {
        assertLocalized7Clean(opt.label, `AD_DETECTIVE_SCENARIOS[${scenario.id}].opt[${idx}].label`);
        assertLocalized7Clean(opt.why, `AD_DETECTIVE_SCENARIOS[${scenario.id}].opt[${idx}].why`);
      });
    }

    for (const scenario of SCAM_SPOTTER_SCENARIOS) {
      assertLocalized7Clean(scenario.prompt, `SCAM_SPOTTER_SCENARIOS[${scenario.id}].prompt`);
      scenario.options.forEach((opt, idx) => {
        assertLocalized7Clean(opt.label, `SCAM_SPOTTER_SCENARIOS[${scenario.id}].opt[${idx}].label`);
        assertLocalized7Clean(opt.why, `SCAM_SPOTTER_SCENARIOS[${scenario.id}].opt[${idx}].why`);
      });
    }

    for (const scenario of ETHICAL_SCENARIOS) {
      assertLocalized7Clean(scenario.prompt, `ETHICAL_SCENARIOS[${scenario.id}].prompt`);
      scenario.options.forEach((opt, idx) => {
        assertLocalized7Clean(opt.label, `ETHICAL_SCENARIOS[${scenario.id}].opt[${idx}].label`);
        assertLocalized7Clean(opt.feedback, `ETHICAL_SCENARIOS[${scenario.id}].opt[${idx}].feedback`);
      });
    }

    for (const badge of BUSINESS_BADGES) {
      assertLocalized7Clean(badge.title, `BUSINESS_BADGES[${badge.id}].title`);
      assertLocalized7Clean(badge.desc, `BUSINESS_BADGES[${badge.id}].desc`);
    }

    expect(CURRICULUM_ROADMAP.map((r) => r.tier)).toEqual([1, 2, 3]);
    for (const tier of CURRICULUM_ROADMAP) {
      assertLocalized7Clean(tier.title, `CURRICULUM_ROADMAP[${tier.tier}].title`);
      assertLocalized7Clean(tier.subtitle, `CURRICULUM_ROADMAP[${tier.tier}].subtitle`);
      tier.topics.forEach((topic, idx) => {
        assertLocalized7Clean(topic, `CURRICULUM_ROADMAP[${tier.tier}].topics[${idx}]`);
      });
    }
  });
});
