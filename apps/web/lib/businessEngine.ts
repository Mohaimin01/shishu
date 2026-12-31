// Pure TypeScript simulation & curriculum math engine for Kids Business & Money.
// Zero React or DOM imports so it can be tested and reused anywhere.

export type BusinessLang = "en" | "bn" | "ar" | "hi" | "ur" | "es" | "fr";
export type Localized7 = Record<BusinessLang, string>;

export type CurrencyModeId = "coins" | "usd" | "eur" | "gbp" | "bdt" | "inr";

export type StandId =
  | "lemonade"
  | "mango"
  | "cookies"
  | "books"
  | "crafts"
  | "robotics";

export type WeatherId =
  | "sunny"
  | "heatwave"
  | "breeze"
  | "drizzle"
  | "festival"
  | "bulk-deal";

export type BadgeId =
  | "first-profit"
  | "super-saver"
  | "kind-sharer"
  | "change-master"
  | "ad-detective"
  | "scam-spotter"
  | "debt-free"
  | "streak-5";

export type CurriculumTier = 1 | 2 | 3;

export type JarSplitPreset = "balanced" | "saver" | "grower" | "save-all";

export type ProductQuality = "standard" | "fresh";

export const DENOMINATIONS = [1, 2, 5, 10, 20] as const;
export const LOAN_PRINCIPAL = 20;
export const LOAN_TOTAL_OWED = 22;
export const HELPER_GRANT_COINS = 12;
export const MAX_COINS = 100_000;
export const MARKETING_FEE = 4;
export const MIN_REPUTATION = 10;
export const MAX_REPUTATION = 100;

export type BusinessStandSpec = {
  id: StandId;
  emoji: string;
  name: Localized7;
  tip: Localized7;
  unlockProfit: number;
  baseCost: number;
  minPrice: number;
  sweetPrice: number;
  maxPrice: number;
  baseDemand: number;
  indoor: boolean;
  coldDrink: boolean;
};

export type WeatherEventSpec = {
  id: WeatherId;
  emoji: string;
  name: Localized7;
  hint: Localized7;
};

export type CurrencyModeSpec = {
  id: CurrencyModeId;
  symbol: string;
  name: Localized7;
  coins: { value: number; label: string }[];
};

export type MarketDayInput = {
  stand: BusinessStandSpec;
  dayNumber: number;
  walletCoins: number;
  reputation: number;
  price: number;
  stockQty: number;
  quality: ProductQuality;
  marketingBoost: boolean;
  splitPreset: JarSplitPreset;
  weatherId?: WeatherId;
};

export type EarningsSplit = {
  toWallet: number;
  toSave: number;
  toShare: number;
};

export type MarketDayOutcome = {
  dayNumber: number;
  standId: StandId;
  weatherId: WeatherId;
  price: number;
  stockQty: number;
  unitCost: number;
  marketingFee: number;
  potentialCustomers: number;
  sold: number;
  unsoldStock: number;
  missedDemand: number;
  revenue: number;
  totalCost: number;
  netProfit: number;
  split: EarningsSplit;
  nextWallet: number;
  reputationDelta: number;
  nextReputation: number;
  happyDay: boolean;
};

export type BusinessProgressSnapshot = {
  totalProfit: number;
  savingsJarCoins: number;
  shareJarCoins: number;
  loanBalance: number;
  loansRepaidCount: number;
  bestHappyStreak: number;
  completedMissionIds: string[];
  unlockedStands: StandId[];
  unlockedBadges: BadgeId[];
};

export type LoanBorrowResult = {
  granted: boolean;
  nextWallet: number;
  nextLoanBalance: number;
  principalAdded: number;
  totalOwed: number;
};

export type LoanRepayResult = {
  paid: number;
  nextWallet: number;
  nextLoanBalance: number;
  nextLoansRepaidCount: number;
  clearedLoan: boolean;
};

export type SavingsGrowthResult = {
  bonusEarned: number;
  nextSavings: number;
};

export type UnlockEvaluation = {
  unlockedStands: StandId[];
  newlyUnlockedStands: StandId[];
  unlockedBadges: BadgeId[];
  newlyUnlockedBadges: BadgeId[];
};

export type CoinChallengeResult = {
  correct: boolean;
  target: number;
  total: number;
  difference: number;
};

const CURRENCY_SYMBOLS: Record<CurrencyModeId, string> = {
  coins: "🪙",
  usd: "$",
  eur: "€",
  gbp: "£",
  bdt: "৳",
  inr: "₹",
};

const WEATHER_CYCLE: readonly WeatherId[] = [
  "sunny",
  "breeze",
  "heatwave",
  "festival",
  "drizzle",
  "bulk-deal",
];

const SPLIT_RATIOS: Record<JarSplitPreset, { save: number; share: number }> = {
  balanced: { save: 0.3, share: 0.2 },
  saver: { save: 0.4, share: 0.2 },
  grower: { save: 0.2, share: 0.1 },
  "save-all": { save: 1.0, share: 0 },
};

export function formatMoney(amount: number, currencyId: CurrencyModeId = "coins"): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const sign = safe < 0 ? "-" : "";
  const abs = Math.abs(safe);
  const symbol = CURRENCY_SYMBOLS[currencyId] ?? CURRENCY_SYMBOLS.coins;
  if (currencyId === "coins") {
    return `${sign}${symbol} ${abs}`;
  }
  return `${sign}${symbol}${abs}`;
}

export function effectiveUnitCost(
  stand: BusinessStandSpec,
  quality: ProductQuality,
  weatherId: WeatherId,
): number {
  const qualityExtra = quality === "fresh" ? 1 : 0;
  const bulkDiscount = weatherId === "bulk-deal" ? 1 : 0;
  return Math.max(1, stand.baseCost + qualityExtra - bulkDiscount);
}

export function maxAffordableStock(
  walletCoins: number,
  unitCost: number,
  marketingFee: number,
  maxStock = 50,
): number {
  const fee = Number.isFinite(marketingFee) && marketingFee > 0 ? marketingFee : 0;
  const cap = Number.isFinite(maxStock) && maxStock > 0 ? Math.floor(maxStock) : 0;
  if (
    cap === 0 ||
    !Number.isFinite(walletCoins) ||
    !Number.isFinite(unitCost) ||
    unitCost <= 0 ||
    walletCoins < fee + unitCost
  ) {
    return 0;
  }
  return Math.min(cap, Math.floor((walletCoins - fee) / unitCost));
}

export function weatherForDay(dayNumber: number): WeatherId {
  const safeDay = Number.isFinite(dayNumber) ? Math.max(1, Math.floor(dayNumber)) : 1;
  return WEATHER_CYCLE[(safeDay - 1) % WEATHER_CYCLE.length];
}

export function splitEarnings(netProfit: number, preset: JarSplitPreset): EarningsSplit {
  if (!Number.isFinite(netProfit) || netProfit <= 0) {
    return { toWallet: 0, toSave: 0, toShare: 0 };
  }
  const profit = Math.floor(netProfit);
  const ratio = SPLIT_RATIOS[preset] ?? SPLIT_RATIOS.balanced;
  const toSave = Math.floor(profit * ratio.save);
  const toShare = Math.floor(profit * ratio.share);
  const toWallet = profit - toSave - toShare;
  return { toWallet, toSave, toShare };
}

function computePotentialCustomers(
  stand: BusinessStandSpec,
  price: number,
  weatherId: WeatherId,
  quality: ProductQuality,
  marketingBoost: boolean,
  reputation: number,
): number {
  // Strictly independent of stockQty!
  const safePrice = Number.isFinite(price) ? price : stand.sweetPrice;
  const priceDiff = safePrice - stand.sweetPrice;
  let priceEffect = 0;
  if (priceDiff > 0) {
    priceEffect = -Math.round(priceDiff * 3.2);
  } else if (priceDiff < 0) {
    priceEffect = Math.min(4, Math.abs(priceDiff));
  }

  let weatherEffect = 0;
  switch (weatherId) {
    case "sunny":
      weatherEffect = stand.indoor ? 1 : 3;
      break;
    case "heatwave":
      weatherEffect = stand.coldDrink ? 6 : stand.indoor ? 1 : -1;
      break;
    case "breeze":
      weatherEffect = 1;
      break;
    case "drizzle":
      weatherEffect = stand.indoor ? 1 : -5;
      break;
    case "festival":
      weatherEffect = 5;
      break;
    case "bulk-deal":
      weatherEffect = 0;
      break;
  }

  const qualityEffect = quality === "fresh" ? 2 : 0;
  const marketingEffect = marketingBoost ? 3 : 0;
  const safeRep = Number.isFinite(reputation) ? Math.round(reputation) : 50;
  const clampedRep = Math.min(MAX_REPUTATION, Math.max(MIN_REPUTATION, safeRep));
  const repEffect = Math.round((clampedRep - 50) / 15);

  return Math.max(
    0,
    Math.round(
      stand.baseDemand +
        priceEffect +
        weatherEffect +
        qualityEffect +
        marketingEffect +
        repEffect,
    ),
  );
}

export function simulateMarketDay(input: MarketDayInput): MarketDayOutcome {
  const dayNumber = Number.isFinite(input.dayNumber)
    ? Math.max(1, Math.floor(input.dayNumber))
    : 1;
  const weatherId = input.weatherId ?? weatherForDay(dayNumber);
  const walletCoins = Number.isFinite(input.walletCoins)
    ? Math.max(0, Math.floor(input.walletCoins))
    : 0;
  const price = Math.min(
    input.stand.maxPrice,
    Math.max(input.stand.minPrice, Math.round(Number.isFinite(input.price) ? input.price : input.stand.sweetPrice)),
  );
  const baseRep = Math.min(
    MAX_REPUTATION,
    Math.max(MIN_REPUTATION, Number.isFinite(input.reputation) ? Math.round(input.reputation) : 50),
  );
  const unitCost = effectiveUnitCost(input.stand, input.quality, weatherId);
  const requestedFee = input.marketingBoost ? MARKETING_FEE : 0;
  const maxAff = maxAffordableStock(walletCoins, unitCost, requestedFee, 50);
  const requestedStock = Number.isFinite(input.stockQty) ? Math.max(0, Math.floor(input.stockQty)) : 0;
  const stockQty = Math.min(requestedStock, maxAff);
  const marketingFee = stockQty > 0 ? requestedFee : 0;

  const potentialCustomers = computePotentialCustomers(
    input.stand,
    price,
    weatherId,
    input.quality,
    input.marketingBoost && marketingFee > 0,
    baseRep,
  );

  const sold = Math.min(stockQty, Math.max(0, potentialCustomers));
  const unsoldStock = stockQty - sold;
  const missedDemand = Math.max(0, potentialCustomers - stockQty);

  const totalCost = stockQty * unitCost + marketingFee;
  const revenue = sold * price;
  const netProfit = revenue - totalCost;

  const split = splitEarnings(netProfit, input.splitPreset);
  const rawNextWallet = walletCoins - totalCost + revenue - split.toSave - split.toShare;
  const nextWallet = Math.min(MAX_COINS, Math.max(0, rawNextWallet));

  const happyDay = netProfit > 0 && sold > 0 && price <= input.stand.sweetPrice + 1;
  let reputationDelta = 0;
  if (happyDay) {
    reputationDelta = input.quality === "fresh" ? 4 : 2;
  } else if (price > input.stand.sweetPrice + 2) {
    reputationDelta = -4;
  } else if (netProfit < 0) {
    reputationDelta = -2;
  }

  const nextReputation = Math.min(
    MAX_REPUTATION,
    Math.max(MIN_REPUTATION, baseRep + reputationDelta),
  );

  return {
    dayNumber,
    standId: input.stand.id,
    weatherId,
    price,
    stockQty,
    unitCost,
    marketingFee,
    potentialCustomers,
    sold,
    unsoldStock,
    missedDemand,
    revenue,
    totalCost,
    netProfit,
    split,
    nextWallet,
    reputationDelta,
    nextReputation,
    happyDay,
  };
}

export function applySavingsGrowth(savingsCoins: number): SavingsGrowthResult {
  const base = Number.isFinite(savingsCoins)
    ? Math.min(MAX_COINS, Math.max(0, Math.floor(savingsCoins)))
    : 0;
  const rawBonus = base >= 10 ? Math.min(50, Math.floor(base * 0.1)) : 0;
  const nextSavings = Math.min(MAX_COINS, base + rawBonus);
  return {
    bonusEarned: nextSavings - base,
    nextSavings,
  };
}

export function applyLoanBorrow(walletCoins: number, loanBalance: number): LoanBorrowResult {
  const safeWallet = Number.isFinite(walletCoins) ? Math.max(0, Math.floor(walletCoins)) : 0;
  const safeLoan = Number.isFinite(loanBalance) ? Math.max(0, Math.floor(loanBalance)) : 0;
  if (safeLoan > 0) {
    return {
      granted: false,
      nextWallet: safeWallet,
      nextLoanBalance: safeLoan,
      principalAdded: 0,
      totalOwed: 0,
    };
  }
  return {
    granted: true,
    nextWallet: Math.min(MAX_COINS, safeWallet + LOAN_PRINCIPAL),
    nextLoanBalance: LOAN_TOTAL_OWED,
    principalAdded: LOAN_PRINCIPAL,
    totalOwed: LOAN_TOTAL_OWED,
  };
}

export function applyLoanRepay(
  state: { walletCoins: number; loanBalance: number; loansRepaidCount: number },
  amount: number,
): LoanRepayResult {
  const safeWallet = Number.isFinite(state.walletCoins)
    ? Math.max(0, Math.floor(state.walletCoins))
    : 0;
  const safeLoan = Number.isFinite(state.loanBalance)
    ? Math.max(0, Math.floor(state.loanBalance))
    : 0;
  const safeRepaid = Number.isFinite(state.loansRepaidCount)
    ? Math.max(0, Math.floor(state.loansRepaidCount))
    : 0;
  const reqAmount = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;

  const paid = Math.min(reqAmount, safeWallet, safeLoan);
  const nextWallet = Math.max(0, safeWallet - paid);
  const nextLoanBalance = Math.max(0, safeLoan - paid);
  const clearedLoan = safeLoan > 0 && nextLoanBalance === 0;
  const nextLoansRepaidCount = safeRepaid + (clearedLoan ? 1 : 0);

  return {
    paid,
    nextWallet,
    nextLoanBalance,
    nextLoansRepaidCount,
    clearedLoan,
  };
}

export function checkCoinChallenge(target: number, trayCoins: number[]): CoinChallengeResult {
  const safeTarget = Number.isFinite(target) ? Math.max(0, Math.round(target)) : 0;
  const total = trayCoins.reduce((acc, coin) => {
    if (!Number.isFinite(coin) || coin <= 0) return acc;
    return acc + Math.round(coin);
  }, 0);
  return {
    correct: total === safeTarget,
    target: safeTarget,
    total,
    difference: total - safeTarget,
  };
}

export function needsRecoveryGrant(
  walletCoins: number,
  savingsJarCoins: number,
  minRequiredCoins: number,
): boolean {
  if (!Number.isFinite(minRequiredCoins) || minRequiredCoins <= 0) {
    return false;
  }
  const safeWallet = Number.isFinite(walletCoins) ? Math.max(0, walletCoins) : 0;
  const safeSavings = Number.isFinite(savingsJarCoins) ? Math.max(0, savingsJarCoins) : 0;
  return safeWallet < minRequiredCoins && safeSavings < minRequiredCoins;
}

export function evaluateUnlocks(
  snapshot: BusinessProgressSnapshot,
  stands: BusinessStandSpec[],
): UnlockEvaluation {
  const existingStands = new Set<StandId>(snapshot.unlockedStands);
  const newlyUnlockedStands: StandId[] = [];
  for (const stand of stands) {
    if (snapshot.totalProfit >= stand.unlockProfit && !existingStands.has(stand.id)) {
      existingStands.add(stand.id);
      newlyUnlockedStands.push(stand.id);
    }
  }

  const countPrefix = (prefix: string) =>
    snapshot.completedMissionIds.filter((id) => id.startsWith(prefix)).length;

  const badgeConditions: Record<BadgeId, boolean> = {
    "first-profit": snapshot.totalProfit > 0,
    "super-saver": snapshot.savingsJarCoins >= 30,
    "kind-sharer": snapshot.shareJarCoins >= 10,
    "change-master": countPrefix("change-") >= 3,
    "ad-detective": countPrefix("ad-") >= 3,
    "scam-spotter": countPrefix("scam-") >= 3,
    "debt-free": snapshot.loansRepaidCount >= 1 && snapshot.loanBalance === 0,
    "streak-5": snapshot.bestHappyStreak >= 5,
  };

  const existingBadges = new Set<BadgeId>(snapshot.unlockedBadges);
  const newlyUnlockedBadges: BadgeId[] = [];
  for (const [badgeId, earned] of Object.entries(badgeConditions) as [BadgeId, boolean][]) {
    if (earned && !existingBadges.has(badgeId)) {
      existingBadges.add(badgeId);
      newlyUnlockedBadges.push(badgeId);
    }
  }

  return {
    unlockedStands: Array.from(existingStands),
    newlyUnlockedStands,
    unlockedBadges: Array.from(existingBadges),
    newlyUnlockedBadges,
  };
}
