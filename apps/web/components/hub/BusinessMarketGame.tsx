"use client";

import { useEffect, useRef, useState } from "react";
import { chime, pop } from "@/lib/audio";
import {
  BUSINESS_BADGES,
  BUSINESS_STANDS,
  JAR_SPLIT_PRESETS,
  WEATHER_EVENTS,
} from "@/lib/businessData";
import {
  applySavingsGrowth,
  effectiveUnitCost,
  formatMoney,
  LOAN_PRINCIPAL,
  LOAN_TOTAL_OWED,
  MARKETING_FEE,
  maxAffordableStock,
  needsRecoveryGrant,
  weatherForDay,
  type BadgeId,
  type CurrencyModeId,
  type CurriculumTier,
  type JarSplitPreset,
  type MarketDayOutcome,
  type ProductQuality,
  type StandId,
} from "@/lib/businessEngine";
import { L, scriptClass, tHub, type HubLang } from "@/lib/hubI18n";
import { useSettings } from "@/store";

export type BusinessMarketGameProps = {
  lang: HubLang;
  tier: CurriculumTier;
  currencyId: CurrencyModeId;
  walletCoins: number;
  savingsJarCoins: number;
  loanBalance: number;
  dayCount: number;
  activeStandId: StandId;
  unlockedStands: StandId[];
  unlockedBadges: BadgeId[];
  lastOutcome: MarketDayOutcome | null;
  onSelectStand: (standId: StandId) => void;
  onRunMarketDay: (params: {
    price: number;
    stockQty: number;
    quality: ProductQuality;
    marketingBoost: boolean;
    splitPreset: JarSplitPreset;
  }) => MarketDayOutcome | null;
  onTakeMicroLoan: () => boolean;
  onRepayLoan: (amount: number) => number;
  onWithdrawSavings: (amount: number) => number;
  onClaimHelperGrant: () => boolean;
};

function playChime(success: boolean) {
  if (useSettings.getState().sound) chime(success);
}

function playPop() {
  if (useSettings.getState().sound) pop();
}

export default function BusinessMarketGame({
  lang,
  tier,
  currencyId,
  walletCoins,
  savingsJarCoins,
  loanBalance,
  dayCount,
  activeStandId,
  unlockedStands,
  unlockedBadges,
  lastOutcome,
  onSelectStand,
  onRunMarketDay,
  onTakeMicroLoan,
  onRepayLoan,
  onWithdrawSavings,
  onClaimHelperGrant,
}: BusinessMarketGameProps) {
  const stand = BUSINESS_STANDS.find((s) => s.id === activeStandId) ?? BUSINESS_STANDS[0];
  const nextWeatherId = weatherForDay(dayCount + 1);
  const nextWeather = WEATHER_EVENTS.find((w) => w.id === nextWeatherId) ?? WEATHER_EVENTS[0];

  const [price, setPrice] = useState<number>(stand.sweetPrice);
  const [stockQty, setStockQty] = useState<number>(6);
  const [quality, setQuality] = useState<ProductQuality>("standard");
  const [marketingBoost, setMarketingBoost] = useState<boolean>(false);
  const [splitPreset, setSplitPreset] = useState<JarSplitPreset>("balanced");
  const [showAdvancedInTier1, setShowAdvancedInTier1] = useState<boolean>(false);
  const [celebration, setCelebration] = useState<{
    stands: StandId[];
    badges: BadgeId[];
    growthBonus: number;
  } | null>(null);
  const prevUnlocksRef = useRef<{
    dayCount: number;
    stands: StandId[];
    badges: BadgeId[];
    pendingGrowthBonus: number;
  }>({
    dayCount,
    stands: unlockedStands,
    badges: unlockedBadges,
    pendingGrowthBonus: 0,
  });

  useEffect(() => {
    const prev = prevUnlocksRef.current;
    if (dayCount > prev.dayCount) {
      const prevStandSet = new Set(prev.stands);
      const prevBadgeSet = new Set(prev.badges);
      const newStands = unlockedStands.filter((id) => !prevStandSet.has(id));
      const newBadges = unlockedBadges.filter((id) => !prevBadgeSet.has(id));
      setCelebration({
        stands: newStands,
        badges: newBadges,
        growthBonus: prev.pendingGrowthBonus,
      });
    }
    prevUnlocksRef.current = {
      dayCount,
      stands: unlockedStands,
      badges: unlockedBadges,
      pendingGrowthBonus: 0,
    };
  }, [dayCount, unlockedStands, unlockedBadges]);

  const unitCost = effectiveUnitCost(stand, quality, nextWeatherId);
  const marketingFee = marketingBoost ? MARKETING_FEE : 0;
  const maxAffordable = maxAffordableStock(walletCoins, unitCost, marketingFee, 50);
  const minRequiredStandard = effectiveUnitCost(stand, "standard", nextWeatherId);
  const showRecoveryGrant = needsRecoveryGrant(walletCoins, savingsJarCoins, minRequiredStandard);

  // Sync price when activeStandId changes
  useEffect(() => {
    setPrice(stand.sweetPrice);
  }, [stand.id, stand.sweetPrice]);

  // Clamp stockQty safely whenever stand, quality, marketing, or wallet changes
  useEffect(() => {
    if (maxAffordable === 0) {
      setStockQty(0);
    } else {
      setStockQty((prev) => {
        if (prev < 1) return Math.min(6, maxAffordable);
        if (prev > maxAffordable) return maxAffordable;
        return prev;
      });
    }
  }, [maxAffordable]);

  const effectiveStock = maxAffordable === 0 ? 0 : Math.min(Math.max(1, stockQty), maxAffordable);
  const plannedCost = effectiveStock > 0 ? effectiveStock * unitCost + marketingFee : 0;

  const showQualityAndMarketing = tier >= 2 || showAdvancedInTier1;
  const showSplitControls = tier >= 2 || showAdvancedInTier1;
  const showLoanSection = tier === 3 || showAdvancedInTier1 || loanBalance > 0;

  const handleOpenStand = () => {
    if (maxAffordable === 0 || effectiveStock <= 0) return;

    const growthBonus = applySavingsGrowth(savingsJarCoins).bonusEarned;
    prevUnlocksRef.current = {
      dayCount,
      stands: unlockedStands,
      badges: unlockedBadges,
      pendingGrowthBonus: growthBonus,
    };

    const outcome = onRunMarketDay({
      price,
      stockQty: effectiveStock,
      quality,
      marketingBoost,
      splitPreset,
    });

    if (!outcome) return;

    if (outcome.netProfit > 0) {
      playChime(true);
    } else {
      playPop();
    }
  };

  const outcomeWeather = lastOutcome
    ? WEATHER_EVENTS.find((w) => w.id === lastOutcome.weatherId) ?? WEATHER_EVENTS[0]
    : null;
  const outcomeStand = lastOutcome
    ? BUSINESS_STANDS.find((s) => s.id === lastOutcome.standId) ?? stand
    : stand;

  const getCoachingTip = (outcome: MarketDayOutcome): string => {
    if (outcome.netProfit <= 0) return tHub("whyTipLowProfit", lang);
    if (outcome.missedDemand >= 3) return tHub("whyTipMissedDemand", lang);
    if (outcome.unsoldStock >= 4) return tHub("whyTipUnsold", lang);
    return tHub("whyTipGreatDay", lang);
  };

  const getMoodEmoji = (outcome: MarketDayOutcome): string => {
    if (outcome.happyDay && outcome.missedDemand === 0) return "🤩";
    if (outcome.netProfit > 0) return "😊";
    return "🙂";
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Column: Stand Setup & Controls */}
      <div className="lg:col-span-6 space-y-4">
        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-base font-bold text-text ${scriptClass(tHub("chooseStand", lang))}`}>
              {tHub("chooseStand", lang)}
            </h2>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF9EB] px-3 py-1 text-xs font-semibold text-[#7B5B00] ring-1 ring-[#F4C430]/40">
              <span aria-hidden>{nextWeather.emoji}</span>
              <span className={scriptClass(tHub("nextWeather", lang))}>
                {tHub("nextWeather", lang)}: {L(nextWeather.name, lang)}
              </span>
            </div>
          </div>

          {/* Stand Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {BUSINESS_STANDS.map((s) => {
              const unlocked = unlockedStands.includes(s.id);
              const selected = activeStandId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    playPop();
                    onSelectStand(s.id);
                  }}
                  aria-pressed={selected}
                  className={`text-start px-3.5 py-2.5 rounded-2xl text-sm font-semibold flex items-center justify-between gap-2 transition duration-gentle ${
                    selected
                      ? "bg-primary text-white shadow-sm"
                      : unlocked
                        ? "bg-bg text-text ring-1 ring-text/10 hover:bg-surface"
                        : "bg-bg/60 text-muted ring-1 ring-text/10 opacity-75 cursor-not-allowed"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span aria-hidden>{unlocked ? s.emoji : "🔒"}</span>
                    <span className={`truncate ${scriptClass(L(s.name, lang))}`}>
                      {L(s.name, lang)}
                    </span>
                  </span>
                  {!unlocked && (
                    <span dir="ltr" className="inline-block text-[11px] font-bold shrink-0">
                      {formatMoney(s.unlockProfit, currencyId)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Weather & Stand Tips */}
          <div className="rounded-2xl bg-[#F3FAF6] ring-1 ring-[#6B9080]/25 p-3 space-y-1 text-xs">
            <p className={`font-semibold text-text ${scriptClass(L(nextWeather.hint, lang))}`}>
              {nextWeather.emoji} {L(nextWeather.hint, lang)}
            </p>
            <p className={`text-muted ${scriptClass(L(stand.tip, lang))}`}>
              {stand.emoji} {L(stand.tip, lang)}
            </p>
          </div>

          {/* Sliders */}
          <div className="space-y-3 bg-bg rounded-2xl p-4">
            <div>
              <div className="flex justify-between text-sm font-semibold mb-1">
                <span className={scriptClass(tHub("cupPrice", lang))}>{tHub("cupPrice", lang)}</span>
                <span dir="ltr" className="inline-block text-primary-dark font-bold">
                  {formatMoney(price, currencyId)}
                </span>
              </div>
              <input
                type="range"
                min={stand.minPrice}
                max={stand.maxPrice}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full accent-primary"
                aria-label={tHub("cupPrice", lang)}
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-semibold mb-1 gap-2">
                <span className={scriptClass(tHub("cupsSupply", lang))}>{tHub("cupsSupply", lang)}</span>
                <span dir="ltr" className="inline-block text-primary-dark font-bold">
                  {effectiveStock} ({tHub("cost", lang)}: {formatMoney(plannedCost, currencyId)})
                </span>
              </div>
              <input
                type="range"
                min={maxAffordable >= 1 ? 1 : 0}
                max={Math.max(1, maxAffordable)}
                step={1}
                disabled={maxAffordable === 0}
                value={effectiveStock}
                onChange={(e) => setStockQty(Number(e.target.value))}
                className="w-full accent-primary disabled:opacity-50"
                aria-label={tHub("cupsSupply", lang)}
              />
            </div>
          </div>

          {/* Optional Advanced Toggle in Tier 1 */}
          {tier === 1 && (
            <button
              type="button"
              onClick={() => setShowAdvancedInTier1((v) => !v)}
              aria-expanded={showAdvancedInTier1}
              className="w-full px-3.5 py-2 rounded-2xl bg-bg ring-1 ring-text/10 text-xs font-semibold text-text flex items-center justify-between hover:bg-surface"
            >
              <span className={scriptClass(tHub("moreShopTools", lang))}>
                ✨ {tHub("moreShopTools", lang)}
              </span>
              <span aria-hidden>{showAdvancedInTier1 ? "▲" : "▼"}</span>
            </button>
          )}

          {/* Quality & Handmade Poster Sign (Visible in Tier 2+, expandable in Tier 1) */}
          {showQualityAndMarketing && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-bg p-3 space-y-2 ring-1 ring-text/10">
                <p className={`text-xs font-bold text-text ${scriptClass(tHub("qualityLabel", lang))}`}>
                  {tHub("qualityLabel", lang)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(["standard", "fresh"] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        playPop();
                        setQuality(q);
                      }}
                      aria-pressed={quality === q}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition duration-gentle ${
                        quality === q
                          ? "bg-primary text-white"
                          : "bg-surface text-text ring-1 ring-text/10"
                      }`}
                    >
                      {q === "standard" ? tHub("qualityStandard", lang) : tHub("qualityFresh", lang)}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playPop();
                  setMarketingBoost((m) => !m);
                }}
                aria-pressed={marketingBoost}
                className={`text-start rounded-2xl p-3 ring-1 transition duration-gentle flex flex-col justify-between gap-1 ${
                  marketingBoost
                    ? "bg-[#EFFAF7] ring-primary text-text"
                    : "bg-bg ring-text/10 text-text hover:bg-surface"
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className={`text-xs font-bold ${scriptClass(tHub("marketingLabel", lang))}`}>
                    📣 {tHub("marketingLabel", lang)}
                  </span>
                  <span dir="ltr" className="inline-block text-xs font-bold text-primary-dark">
                    {formatMoney(MARKETING_FEE, currencyId)}
                  </span>
                </div>
                <span className={`text-[11px] text-muted ${scriptClass(tHub("marketingDesc", lang))}`}>
                  {tHub("marketingDesc", lang)}
                </span>
              </button>
            </div>
          )}

          {/* Profit Split Presets */}
          {showSplitControls && (
            <div className="rounded-2xl bg-bg p-3 space-y-2 ring-1 ring-text/10">
              <p className={`text-xs font-bold text-text ${scriptClass(tHub("profitSplitLabel", lang))}`}>
                🏺 {tHub("profitSplitLabel", lang)}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {JAR_SPLIT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      playPop();
                      setSplitPreset(preset.id);
                    }}
                    aria-pressed={splitPreset === preset.id}
                    className={`text-start px-3 py-2 rounded-xl text-xs font-semibold transition duration-gentle ${
                      splitPreset === preset.id
                        ? "bg-primary text-white"
                        : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                    }`}
                  >
                    <span className={`block ${scriptClass(L(preset.label, lang))}`}>
                      {L(preset.label, lang)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Zero-Coin Recovery Inline Card */}
          {maxAffordable === 0 && (
            <div
              role="region"
              aria-label={tHub("recoveryTitle", lang)}
              className="rounded-2xl bg-[#FFF5E8] ring-1 ring-[#D4A373]/60 p-4 space-y-3"
            >
              <div className="space-y-1">
                <p className={`text-sm font-bold text-[#8A4F16] ${scriptClass(tHub("recoveryTitle", lang))}`}>
                  🛟 {tHub("recoveryTitle", lang)}
                </p>
                <p className={`text-xs text-text ${scriptClass(tHub("recoveryDesc", lang))}`}>
                  {walletCoins >= minRequiredStandard
                    ? tHub("noAffordStock", lang)
                    : tHub("recoveryDesc", lang)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {savingsJarCoins > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      const needed = Math.max(unitCost + marketingFee - walletCoins, 5);
                      onWithdrawSavings(Math.min(savingsJarCoins, needed));
                    }}
                    className="px-3.5 min-h-[40px] rounded-xl bg-surface ring-1 ring-text/15 text-xs font-bold text-text hover:bg-bg"
                  >
                    🏺 {tHub("withdrawSavingsBtn", lang)} (
                    <span dir="ltr" className="inline-block">
                      {formatMoney(Math.min(savingsJarCoins, Math.max(unitCost + marketingFee - walletCoins, 5)), currencyId)}
                    </span>
                    )
                  </button>
                )}
                {showRecoveryGrant && (
                  <button
                    type="button"
                    onClick={() => {
                      const ok = onClaimHelperGrant();
                      if (ok) playChime(true);
                    }}
                    className="btn-primary min-h-[40px] px-4 text-xs"
                  >
                    🤝 {tHub("helperGigBtn", lang)}
                  </button>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={maxAffordable === 0 || effectiveStock <= 0}
            onClick={handleOpenStand}
            className="btn-primary w-full min-h-[50px] text-base disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {stand.emoji} {tHub("runDay", lang)}
          </button>
        </div>

        {/* Micro-Loan Card (Tier 3, expandable in Tier 1–2, or active loan) */}
        {showLoanSection && (
          <div className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className={`text-sm font-bold text-text ${scriptClass(tHub("microLoanTitle", lang))}`}>
                🏦 {tHub("microLoanTitle", lang)}
              </h3>
              {loanBalance > 0 && (
                <span
                  dir="ltr"
                  className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFF5E8] text-[#B36A2E] text-xs font-bold ring-1 ring-[#D4A373]/40"
                >
                  {tHub("loanOwedLabel", lang)}: {formatMoney(loanBalance, currencyId)}
                </span>
              )}
            </div>
            <p className={`text-xs text-muted ${scriptClass(tHub("microLoanDesc", lang))}`}>
              {loanBalance === 0
                ? tHub("microLoanDesc", lang)
                : `${tHub("loanOwedLabel", lang)}: ${formatMoney(loanBalance, currencyId)}`}
            </p>
            {loanBalance === 0 ? (
              <button
                type="button"
                onClick={() => {
                  const ok = onTakeMicroLoan();
                  if (ok) playChime(true);
                }}
                className="px-4 min-h-[40px] rounded-2xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/40 text-xs font-bold hover:bg-[#E0F5EF]"
              >
                {tHub("borrowLoanBtn", lang)} (
                <span dir="ltr" className="inline-block">
                  +{LOAN_PRINCIPAL} → {LOAN_TOTAL_OWED}
                </span>
                )
              </button>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={walletCoins <= 0}
                  onClick={() => {
                    const paid = onRepayLoan(5);
                    if (paid > 0) playPop();
                  }}
                  className="px-3.5 min-h-[38px] rounded-xl bg-bg ring-1 ring-text/15 text-xs font-bold disabled:opacity-50"
                >
                  {tHub("repay5", lang)}
                </button>
                <button
                  type="button"
                  disabled={walletCoins <= 0}
                  onClick={() => {
                    const paid = onRepayLoan(10);
                    if (paid > 0) playPop();
                  }}
                  className="px-3.5 min-h-[38px] rounded-xl bg-bg ring-1 ring-text/15 text-xs font-bold disabled:opacity-50"
                >
                  {tHub("repay10", lang)}
                </button>
                <button
                  type="button"
                  disabled={walletCoins < loanBalance}
                  onClick={() => {
                    const paid = onRepayLoan(loanBalance);
                    if (paid > 0) playChime(true);
                  }}
                  className="btn-primary min-h-[38px] px-4 text-xs disabled:opacity-50"
                >
                  {tHub("repayAll", lang)} (
                  <span dir="ltr" className="inline-block">
                    {formatMoney(loanBalance, currencyId)}
                  </span>
                  )
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Column: Day Results & Coaching Feedback */}
      <div className="lg:col-span-6 space-y-4">
        <div className="card flex flex-col justify-between space-y-4 h-full">
          {lastOutcome && outcomeWeather ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                    {outcomeWeather.emoji} {L(outcomeWeather.name, lang)} · {tHub("dayLabel", lang)}{" "}
                    <span dir="ltr" className="inline-block">
                      {lastOutcome.dayNumber}
                    </span>
                  </span>
                  <h2 className="text-xl font-bold text-text flex items-center gap-2">
                    <span aria-hidden>{getMoodEmoji(lastOutcome)}</span>
                    <span>
                      <span dir="ltr" className="inline-block">
                        {lastOutcome.sold} / {lastOutcome.stockQty}
                      </span>{" "}
                      {tHub("soldUnits", lang)} · {L(outcomeStand.name, lang)}
                    </span>
                  </h2>
                </div>
              </div>

              {/* Celebration Banner on New Stand/Badge Unlock */}
              {celebration && (celebration.stands.length > 0 || celebration.badges.length > 0) && (
                <div
                  role="status"
                  className="rounded-2xl bg-[#FFF9EB] ring-2 ring-[#F4C430]/70 p-3.5 space-y-1"
                >
                  <p className="text-xs font-bold text-[#7B5B00]">
                    🎉 {tHub("unlockedCelebrate", lang)}
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs font-semibold text-text">
                    {celebration.stands.map((id) => {
                      const s = BUSINESS_STANDS.find((item) => item.id === id);
                      return s ? (
                        <span key={id} className="px-2.5 py-1 rounded-full bg-surface ring-1 ring-text/10">
                          {s.emoji} {L(s.name, lang)}
                        </span>
                      ) : null;
                    })}
                    {celebration.badges.map((id) => {
                      const b = BUSINESS_BADGES.find((item) => item.id === id);
                      return b ? (
                        <span key={id} className="px-2.5 py-1 rounded-full bg-surface ring-1 ring-text/10">
                          {b.emoji} {L(b.title, lang)}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              {/* Revenue - Cost = Profit Cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#EFFAF7] p-3 text-center">
                  <p className="text-xs text-muted">{tHub("revenue", lang)}</p>
                  <p dir="ltr" className="inline-block text-xl font-bold text-[#1E6F63]">
                    {formatMoney(lastOutcome.revenue, currencyId)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFF5E8] p-3 text-center">
                  <p className="text-xs text-muted">{tHub("cost", lang)}</p>
                  <p dir="ltr" className="inline-block text-xl font-bold text-[#B36A2E]">
                    {formatMoney(lastOutcome.totalCost, currencyId)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#E8F3EE] p-3 text-center">
                  <p className="text-xs text-muted">{tHub("profit", lang)}</p>
                  <p dir="ltr" className="inline-block text-xl font-bold text-primary-dark">
                    {lastOutcome.netProfit >= 0 ? "+" : ""}
                    {formatMoney(lastOutcome.netProfit, currencyId)}
                  </p>
                </div>
              </div>

              {/* Demand vs Supply & Equation */}
              <div className="rounded-2xl bg-bg p-3.5 space-y-2 text-xs">
                <p className="font-semibold text-text">
                  <span dir="ltr" className="inline-block">
                    {formatMoney(lastOutcome.revenue, currencyId)} − {formatMoney(lastOutcome.totalCost, currencyId)} ={" "}
                    {lastOutcome.netProfit >= 0 ? "+" : ""}
                    {formatMoney(lastOutcome.netProfit, currencyId)}
                  </span>
                </p>
                <div className="flex flex-wrap gap-3 text-muted font-semibold">
                  <span>
                    {tHub("soldUnits", lang)}:{" "}
                    <span dir="ltr" className="inline-block text-text">
                      {lastOutcome.sold}
                    </span>
                  </span>
                  <span>
                    {tHub("missedDemand", lang)}:{" "}
                    <span dir="ltr" className="inline-block text-text">
                      {lastOutcome.missedDemand}
                    </span>
                  </span>
                  <span>
                    {tHub("unsoldStock", lang)}:{" "}
                    <span dir="ltr" className="inline-block text-text">
                      {lastOutcome.unsoldStock}
                    </span>
                  </span>
                </div>
                {lastOutcome.netProfit > 0 && (
                  <p className="text-muted">
                    {tHub("splitSummary", lang)}:{" "}
                    <span dir="ltr" className="inline-block font-bold text-text">
                      {tHub("walletLabel", lang)} +{lastOutcome.split.toWallet} · {tHub("saveJarLabel", lang)} +{lastOutcome.split.toSave} ·{" "}
                      {tHub("shareJarLabel", lang)} +{lastOutcome.split.toShare}
                    </span>
                  </p>
                )}
                {celebration && celebration.growthBonus > 0 && (
                  <p className="text-primary-dark font-bold">
                    🌱 +
                    <span dir="ltr" className="inline-block">
                      {formatMoney(celebration.growthBonus, currencyId)}
                    </span>{" "}
                    {tHub("saveJarLabel", lang)} (+10%)
                  </p>
                )}
              </div>

              {/* Coaching Why-Explanation */}
              <div className="rounded-2xl bg-[#F0F7FF] ring-1 ring-[#4DA8DA]/30 p-3.5 text-xs space-y-1">
                <p className={`font-semibold text-text ${scriptClass(getCoachingTip(lastOutcome))}`}>
                  💡 {getCoachingTip(lastOutcome)}
                </p>
                <p className={`text-muted ${scriptClass(tHub("savingsGrowthNote", lang))}`}>
                  {tHub("savingsGrowthNote", lang)}
                </p>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 gap-3">
              <span aria-hidden className="text-5xl">
                {stand.emoji}
              </span>
              <p className={`text-base font-bold text-text ${scriptClass(L(stand.name, lang))}`}>
                {L(stand.name, lang)}
              </p>
              <p className={`text-sm text-muted max-w-sm ${scriptClass(tHub("standIdleHint", lang))}`}>
                {tHub("standIdleHint", lang)}
              </p>
              <p className={`text-xs text-primary-dark max-w-sm ${scriptClass(tHub("savingsGrowthNote", lang))}`}>
                🌱 {tHub("savingsGrowthNote", lang)}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
