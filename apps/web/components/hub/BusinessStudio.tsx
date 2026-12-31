"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import BusinessMarketGame from "@/components/hub/BusinessMarketGame";
import {
  BusinessBadgesView,
  BusinessSavingMissions,
} from "@/components/hub/BusinessMissions";
import HubHeader from "@/components/hub/HubHeader";
import { chime, pop, speak } from "@/lib/audio";
import {
  CHANGE_CHALLENGES,
  CURRENCY_MODES,
} from "@/lib/businessData";
import {
  checkCoinChallenge,
  formatMoney,
  type BadgeId,
  type CurrencyModeId,
  type CurriculumTier,
  type MarketDayOutcome,
  type StandId,
} from "@/lib/businessEngine";
import { useBusinessStore } from "@/lib/businessStore";
import { isRtl, L, scriptClass, tHub, useHubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";
import { useSettings } from "@/store";

type BusinessTab = "shop" | "coins" | "saving" | "badges";
type CoinLabMode = "exact" | "change";

const COIN_TARGETS = [7, 13, 18, 24, 9, 16];

type SyncedBusinessState = {
  tier: CurriculumTier;
  currencyId: CurrencyModeId;
  walletCoins: number;
  savingsJarCoins: number;
  shareJarCoins: number;
  loanBalance: number;
  dayCount: number;
  reputation: number;
  totalProfit: number;
  happyStreak: number;
  activeStandId: StandId;
  unlockedStands: StandId[];
  unlockedBadges: BadgeId[];
  completedMissionIds: string[];
  activeGoalId: string;
  lastOutcome: MarketDayOutcome | null;
};

const DEFAULT_SYNCED_STATE: SyncedBusinessState = {
  tier: 1,
  currencyId: "coins",
  walletCoins: 24,
  savingsJarCoins: 0,
  shareJarCoins: 0,
  loanBalance: 0,
  dayCount: 0,
  reputation: 50,
  totalProfit: 0,
  happyStreak: 0,
  activeStandId: "lemonade",
  unlockedStands: ["lemonade", "mango"],
  unlockedBadges: [],
  completedMissionIds: [],
  activeGoalId: "artbox",
  lastOutcome: null,
};

function playChime(success: boolean) {
  if (useSettings.getState().sound) chime(success);
}

function playPop() {
  if (useSettings.getState().sound) pop();
}

function playSpeak(text: string, lang: string) {
  if (useSettings.getState().sound) speak(text, lang);
}

export default function BusinessStudio() {
  const [lang, setLang] = useHubLang();
  const [tab, setTab] = useState<BusinessTab>("shop");
  const [biz, setBiz] = useState<SyncedBusinessState>(DEFAULT_SYNCED_STATE);
  const prevTierRef = useRef<CurriculumTier>(1);

  // Coin & Change Lab state
  const [coinMode, setCoinMode] = useState<CoinLabMode>("exact");
  const [targetIdx, setTargetIdx] = useState<number>(0);
  const [changeIdx, setChangeIdx] = useState<number>(0);
  const [trayCoins, setTrayCoins] = useState<number[]>([]);
  const [coinFeedback, setCoinFeedback] = useState<"idle" | "correct" | "retry">("idle");

  // Hydration-safe store sync
  useEffect(() => {
    const sync = () => {
      const st = useBusinessStore.getState();
      if (st.tier !== prevTierRef.current) {
        prevTierRef.current = st.tier;
        setCoinMode(st.tier >= 2 ? "change" : "exact");
        setTrayCoins([]);
        setCoinFeedback("idle");
      }
      setBiz({
        tier: st.tier,
        currencyId: st.currencyId,
        walletCoins: st.walletCoins,
        savingsJarCoins: st.savingsJarCoins,
        shareJarCoins: st.shareJarCoins,
        loanBalance: st.loanBalance,
        dayCount: st.dayCount,
        reputation: st.reputation,
        totalProfit: st.totalProfit,
        happyStreak: st.happyStreak,
        activeStandId: st.activeStandId,
        unlockedStands: st.unlockedStands,
        unlockedBadges: st.unlockedBadges,
        completedMissionIds: st.completedMissionIds,
        activeGoalId: st.activeGoalId,
        lastOutcome: st.lastOutcome,
      });
    };
    sync();
    return useBusinessStore.subscribe(sync);
  }, []);

  const currency =
    CURRENCY_MODES.find((c) => c.id === biz.currencyId) ?? CURRENCY_MODES[0];

  const handleSelectTier = (nextTier: CurriculumTier) => {
    playPop();
    useBusinessStore.getState().setTier(nextTier);
  };

  const handleSelectCurrency = (nextCurrencyId: CurrencyModeId) => {
    playPop();
    useBusinessStore.getState().setCurrencyId(nextCurrencyId);
  };

  // Coin & Change Lab derived values
  const targetAmount = COIN_TARGETS[targetIdx % COIN_TARGETS.length];
  const activeChange = CHANGE_CHALLENGES[changeIdx % CHANGE_CHALLENGES.length];
  const activeCoinTarget = coinMode === "exact" ? targetAmount : activeChange.changeDue;
  const trayTotal = trayCoins.reduce((acc, v) => acc + v, 0);

  const addCoin = (val: number) => {
    playPop();
    setTrayCoins((prev) => [...prev, val]);
    setCoinFeedback("idle");
  };

  const resetCoinTray = () => {
    setTrayCoins([]);
    setCoinFeedback("idle");
  };

  const checkCoins = () => {
    const res = checkCoinChallenge(activeCoinTarget, trayCoins);
    if (res.correct) {
      setCoinFeedback("correct");
      playChime(true);
      if (coinMode === "change") {
        useBusinessStore.getState().recordMissionSolved(activeChange.id);
      } else {
        useHubStore.getState().recordQuizCorrect("business");
        useHubStore.getState().completeActivity("business", `coins-${targetAmount}`, 2);
      }
    } else {
      setCoinFeedback("retry");
      playChime(false);
      useHubStore.getState().resetStreak();
    }
  };

  const nextCoinChallenge = () => {
    if (coinMode === "exact") {
      setTargetIdx((i) => (i + 1) % COIN_TARGETS.length);
    } else {
      setChangeIdx((i) => (i + 1) % CHANGE_CHALLENGES.length);
    }
    setTrayCoins([]);
    setCoinFeedback("idle");
  };

  const tierOptions: { tier: CurriculumTier; emoji: string; key: "tier1Title" | "tier2Title" | "tier3Title" }[] = [
    { tier: 1, emoji: "🌱", key: "tier1Title" },
    { tier: 2, emoji: "🍋", key: "tier2Title" },
    { tier: 3, emoji: "🚀", key: "tier3Title" },
  ];

  const tabOptions: { id: BusinessTab; key: "tabShop" | "tabCoins" | "tabSaving" | "tabBadges"; emoji: string }[] = [
    { id: "shop", key: "tabShop", emoji: "🍋" },
    { id: "coins", key: "tabCoins", emoji: "🪙" },
    { id: "saving", key: "tabSaving", emoji: "🏺" },
    { id: "badges", key: "tabBadges", emoji: "🏅" },
  ];

  return (
    <main dir={isRtl(lang) ? "rtl" : "ltr"} className="min-h-screen px-4 sm:px-6 pb-16">
      <HubHeader
        title={tHub("businessTitle", lang)}
        subtitle={tHub("businessDesc", lang)}
        subject="business"
        lang={lang}
        setLang={setLang}
      />

      <div className="max-w-5xl mx-auto space-y-5">
        {/* Progress HUD Strip */}
        <section
          aria-label="Progress summary"
          className="card py-3 px-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#FFF9EB] ring-1 ring-[#F4C430]/50 text-xs sm:text-sm font-bold text-[#7B5B00]">
              <span aria-hidden>👛</span>
              <span>{tHub("walletLabel", lang)}:</span>
              <span dir="ltr" className="inline-block">
                {formatMoney(biz.walletCoins, biz.currencyId)}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#E8F3EE] ring-1 ring-primary/30 text-xs sm:text-sm font-bold text-primary-dark">
              <span aria-hidden>🏺</span>
              <span>{tHub("saveJarLabel", lang)}:</span>
              <span dir="ltr" className="inline-block">
                {formatMoney(biz.savingsJarCoins, biz.currencyId)}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#EFFAF7] ring-1 ring-[#2A9D8F]/30 text-xs sm:text-sm font-bold text-[#1E6F63]">
              <span aria-hidden>🤝</span>
              <span>{tHub("shareJarLabel", lang)}:</span>
              <span dir="ltr" className="inline-block">
                {formatMoney(biz.shareJarCoins, biz.currencyId)}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-bg ring-1 ring-text/10 text-xs font-semibold text-text">
              <span aria-hidden>⭐</span>
              <span>{tHub("reputationLabel", lang)}:</span>
              <span dir="ltr" className="inline-block font-bold">
                {biz.reputation}/100
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-bg ring-1 ring-text/10 text-xs font-semibold text-text">
              <span aria-hidden>📅</span>
              <span>{tHub("dayLabel", lang)}:</span>
              <span dir="ltr" className="inline-block font-bold">
                {biz.dayCount}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-bg ring-1 ring-text/10 text-xs font-semibold text-text">
              <span aria-hidden>🔥</span>
              <span>{tHub("happyStreakLabel", lang)}:</span>
              <span dir="ltr" className="inline-block font-bold">
                {biz.happyStreak}
              </span>
            </span>

            {biz.loanBalance > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#FFF5E8] ring-1 ring-[#D4A373]/60 text-xs font-bold text-[#B36A2E]">
                <span aria-hidden>🏦</span>
                <span>{tHub("loanOwedLabel", lang)}:</span>
                <span dir="ltr" className="inline-block">
                  {formatMoney(biz.loanBalance, biz.currencyId)}
                </span>
              </span>
            )}
          </div>

          {/* Currency Selector */}
          <div
            role="group"
            aria-label={tHub("currencyLabel", lang)}
            className="inline-flex flex-wrap rounded-2xl bg-bg p-1 ring-1 ring-text/10 gap-1"
          >
            {CURRENCY_MODES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectCurrency(c.id)}
                aria-pressed={biz.currencyId === c.id}
                className={`px-2.5 h-8 rounded-xl text-xs font-semibold transition duration-gentle ${
                  biz.currencyId === c.id
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted hover:text-text"
                }`}
              >
                <span aria-hidden className="me-1">
                  {c.symbol}
                </span>
                <span className={scriptClass(L(c.name, lang))}>{L(c.name, lang)}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Tier Selector & Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Business sections" className="flex flex-wrap gap-2">
            {tabOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={`px-4 min-h-[44px] rounded-2xl text-sm font-semibold flex items-center gap-2 transition duration-gentle ${
                  tab === item.id
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                }`}
              >
                <span aria-hidden>{item.emoji}</span>
                <span className={scriptClass(tHub(item.key, lang))}>{tHub(item.key, lang)}</span>
              </button>
            ))}
          </nav>

          <div
            role="group"
            aria-label={tHub("tierLabel", lang)}
            className="inline-flex flex-wrap rounded-2xl bg-surface p-1 ring-1 ring-text/10 gap-1"
          >
            {tierOptions.map((opt) => (
              <button
                key={opt.tier}
                type="button"
                onClick={() => handleSelectTier(opt.tier)}
                aria-pressed={biz.tier === opt.tier}
                className={`px-3 h-9 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition duration-gentle ${
                  biz.tier === opt.tier
                    ? "bg-primary text-white shadow-sm"
                    : "text-muted hover:text-text"
                }`}
              >
                <span aria-hidden>{opt.emoji}</span>
                <span className={scriptClass(tHub(opt.key, lang))}>{tHub(opt.key, lang)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Market Stand Simulation */}
        {tab === "shop" && (
          <BusinessMarketGame
            lang={lang}
            tier={biz.tier}
            currencyId={biz.currencyId}
            walletCoins={biz.walletCoins}
            savingsJarCoins={biz.savingsJarCoins}
            loanBalance={biz.loanBalance}
            dayCount={biz.dayCount}
            activeStandId={biz.activeStandId}
            unlockedStands={biz.unlockedStands}
            unlockedBadges={biz.unlockedBadges}
            lastOutcome={biz.lastOutcome}
            onSelectStand={(id) => useBusinessStore.getState().setActiveStandId(id)}
            onRunMarketDay={(params) => useBusinessStore.getState().runMarketDay(params)}
            onTakeMicroLoan={() => useBusinessStore.getState().takeMicroLoan()}
            onRepayLoan={(amount) => useBusinessStore.getState().repayLoan(amount)}
            onWithdrawSavings={(amount) => useBusinessStore.getState().withdrawSavings(amount)}
            onClaimHelperGrant={() => useBusinessStore.getState().claimHelperGrant()}
          />
        )}

        {/* Tab 2: Coin & Change Lab */}
        {tab === "coins" && (
          <section className="card max-w-2xl space-y-5">
            {/* Mode Switcher: Exact Count vs Change Maker */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div role="group" aria-label={tHub("tabCoins", lang)} className="inline-flex rounded-2xl bg-bg p-1 ring-1 ring-text/10 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setCoinMode("exact");
                    resetCoinTray();
                  }}
                  aria-pressed={coinMode === "exact"}
                  className={`px-3.5 h-9 rounded-xl text-xs font-bold transition duration-gentle ${
                    coinMode === "exact" ? "bg-primary text-white" : "text-muted hover:text-text"
                  }`}
                >
                  🪙 {tHub("coinModeExact", lang)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setCoinMode("change");
                    resetCoinTray();
                  }}
                  aria-pressed={coinMode === "change"}
                  className={`px-3.5 h-9 rounded-xl text-xs font-bold transition duration-gentle ${
                    coinMode === "change" ? "bg-primary text-white" : "text-muted hover:text-text"
                  }`}
                >
                  🧾 {tHub("coinModeChange", lang)}
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  playSpeak(
                    coinMode === "exact"
                      ? `${tHub("buildExactAmount", lang)} ${targetAmount}`
                      : L(activeChange.prompt, lang),
                    lang,
                  )
                }
                className="px-3 h-9 rounded-xl bg-[#EFFAF7] text-[#1E6F63] text-xs font-semibold ring-1 ring-[#2A9D8F]/30 hover:bg-[#E2F5EF]"
              >
                🔊 {tHub("hear", lang)}
              </button>
            </div>

            {coinMode === "exact" ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("buildExactAmount", lang))}`}>
                  {tHub("buildExactAmount", lang)}:{" "}
                  <span dir="ltr" className="inline-block text-2xl text-primary">
                    {formatMoney(targetAmount, biz.currencyId)}
                  </span>
                </h2>
                <span className="text-sm font-semibold text-muted">
                  {tHub("trayLabel", lang)}:{" "}
                  <strong dir="ltr" className="inline-block text-text">
                    {formatMoney(trayTotal, biz.currencyId)}
                  </strong>
                </span>
              </div>
            ) : (
              <div className="rounded-2xl bg-bg p-4 space-y-3 ring-1 ring-text/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-base font-bold text-text flex items-center gap-2">
                    <span aria-hidden>{activeChange.itemEmoji}</span>
                    <span className={scriptClass(L(activeChange.itemName, lang))}>
                      {L(activeChange.itemName, lang)}
                    </span>
                  </span>
                  <span className="text-sm font-semibold text-muted">
                    {tHub("trayLabel", lang)}:{" "}
                    <strong dir="ltr" className="inline-block text-text">
                      {formatMoney(trayTotal, biz.currencyId)}
                    </strong>
                  </span>
                </div>
                <p className={`text-sm text-text font-medium ${scriptClass(L(activeChange.prompt, lang))}`}>
                  {L(activeChange.prompt, lang)}
                </p>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-surface p-2 ring-1 ring-text/10">
                    <p className="text-muted">{tHub("customerPays", lang)}</p>
                    <p dir="ltr" className="inline-block text-base font-bold text-text">
                      {formatMoney(activeChange.paid, biz.currencyId)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-surface p-2 ring-1 ring-text/10">
                    <p className="text-muted">{tHub("itemPriceLabel", lang)}</p>
                    <p dir="ltr" className="inline-block text-base font-bold text-text">
                      {formatMoney(activeChange.price, biz.currencyId)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#E8F3EE] p-2 ring-1 ring-primary/30">
                    <p className="text-muted">{tHub("changeDueLabel", lang)}</p>
                    <p dir="ltr" className="inline-block text-base font-bold text-primary-dark">
                      ?
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Coin Buttons */}
            <div className="flex flex-wrap gap-3">
              {currency.coins.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => addCoin(c.value)}
                  className="min-w-[72px] min-h-[56px] px-4 rounded-2xl bg-[#FFF9EB] ring-2 ring-[#F4C430]/60 text-lg font-bold text-[#7B5B00] hover:scale-105 active:scale-95 transition duration-gentle"
                >
                  <span dir="ltr" className="inline-block">
                    +{c.label}
                  </span>
                </button>
              ))}
            </div>

            {trayCoins.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {trayCoins.map((val, idx) => (
                  <span
                    key={idx}
                    dir="ltr"
                    className="inline-block px-2.5 py-1 rounded-full bg-[#FFF9EB] text-[#7B5B00] font-bold ring-1 ring-[#F4C430]/50"
                  >
                    {formatMoney(val, biz.currencyId)}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={checkCoins}
                className="btn-primary min-h-[44px] px-5 text-sm"
              >
                {tHub("check", lang)}
              </button>
              <button
                type="button"
                onClick={resetCoinTray}
                className="px-4 min-h-[44px] rounded-2xl bg-bg ring-1 ring-text/15 text-sm font-semibold"
              >
                {tHub("resetLabel", lang)}
              </button>
              <button
                type="button"
                onClick={nextCoinChallenge}
                className="px-4 min-h-[44px] rounded-2xl bg-bg ring-1 ring-text/15 text-sm font-semibold"
              >
                {tHub("next", lang)} →
              </button>
            </div>

            {coinFeedback === "retry" && (
              <div role="status" className="text-sm text-[#B36A2E] bg-[#FFF5E8] rounded-2xl px-4 py-2.5 space-y-1">
                <p className="font-bold">
                  {tHub("tryAgain", lang)}{" "}
                  <span dir="ltr" className="inline-block">
                    ({formatMoney(trayTotal, biz.currencyId)} vs {formatMoney(activeCoinTarget, biz.currencyId)})
                  </span>
                </p>
                <p className="text-xs">
                  {trayTotal > activeCoinTarget
                    ? tHub("coinHintTooHigh", lang)
                    : tHub("coinHintTooLow", lang)}
                </p>
              </div>
            )}

            {coinFeedback === "correct" && (
              <div role="status" className="flex flex-wrap items-center justify-between gap-3 bg-[#E8F3EE] rounded-2xl p-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-primary-dark">🪙 {tHub("greatJob", lang)}</p>
                  {coinMode === "change" && (
                    <p className={`text-xs text-muted ${scriptClass(L(activeChange.why, lang))}`}>
                      {L(activeChange.why, lang)}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={nextCoinChallenge}
                  className="btn-primary min-h-[40px] px-4 text-sm"
                >
                  {tHub("next", lang)} →
                </button>
              </div>
            )}
          </section>
        )}

        {/* Tab 3: Needs vs Wants, Saving Goal Jar & Missions */}
        {tab === "saving" && (
          <BusinessSavingMissions
            lang={lang}
            tier={biz.tier}
            currencyId={biz.currencyId}
            walletCoins={biz.walletCoins}
            savingsJarCoins={biz.savingsJarCoins}
            activeGoalId={biz.activeGoalId}
            completedMissionIds={biz.completedMissionIds}
            onSetActiveGoalId={(goalId) => useBusinessStore.getState().setActiveGoalId(goalId)}
            onDepositToSavings={(amount) => useBusinessStore.getState().depositToSavings(amount)}
            onWithdrawSavings={(amount) => useBusinessStore.getState().withdrawSavings(amount)}
            onRecordMissionSolved={(id) => useBusinessStore.getState().recordMissionSolved(id)}
            onRecordQuizCorrect={() => useHubStore.getState().recordQuizCorrect("business")}
            onCompleteActivity={(id, stars) =>
              useHubStore.getState().completeActivity("business", id, stars)
            }
            onResetStreak={() => useHubStore.getState().resetStreak()}
          />
        )}

        {/* Tab 4: Badges, Unlockable Stands & Curriculum Roadmap */}
        {tab === "badges" && (
          <BusinessBadgesView
            lang={lang}
            tier={biz.tier}
            currencyId={biz.currencyId}
            totalProfit={biz.totalProfit}
            unlockedStands={biz.unlockedStands}
            unlockedBadges={biz.unlockedBadges}
            completedMissionIds={biz.completedMissionIds}
            onSelectTier={handleSelectTier}
          />
        )}

        {/* Printable Money, Time & Math Packs Footer */}
        <section className="rounded-2xl bg-[#F1F9F3] border border-[#2E8B57]/25 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-text">🧮 Printable Money, Time &amp; Math Packs (240 sheets)</p>
            <p className="text-xs text-muted">Science, Coins, Clocks &amp; Habits (80) plus Numbers &amp; Counting (160).</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/printables?cat=everyday-stem"
              className="rounded-full px-3 h-9 bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg"
            >
              Money &amp; Time 80
            </Link>
            <Link
              href="/printables?cat=numbers-counting"
              className="rounded-full px-3 h-9 bg-primary text-white text-xs font-bold inline-flex items-center hover:bg-primary-dark"
            >
              Numbers &amp; Math 160 →
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
