"use client";

import Link from "next/link";
import { useState } from "react";
import HubHeader from "@/components/hub/HubHeader";
import { chime, pop } from "@/lib/audio";
import {
  CURRENCY_MODES,
  ETHICAL_SCENARIOS,
  NEEDS_WANTS_ITEMS,
  SAVING_GOALS,
  SHOP_STANDS,
} from "@/lib/hubData";
import { isRtl, L, scriptClass, tHub, useHubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";

type BusinessTab = "shop" | "coins" | "saving";

const COIN_TARGETS = [7, 13, 18, 24, 9, 16];

export default function BusinessStudio() {
  const [lang, setLang] = useHubLang();
  const [tab, setTab] = useState<BusinessTab>("shop");
  const [currencyId, setCurrencyId] = useState<"usd" | "bdt">("usd");

  // Lemonade / Mini-Shop state
  const [standId, setStandId] = useState(SHOP_STANDS[0].id);
  const stand = SHOP_STANDS.find((s) => s.id === standId) ?? SHOP_STANDS[0];
  const [price, setPrice] = useState<number>(stand.defaultPrice);
  const [cups, setCups] = useState<number>(12);
  const [dayCount, setDayCount] = useState<number>(0);
  const [simResult, setSimResult] = useState<{
    sold: number;
    revenue: number;
    cost: number;
    profit: number;
    weather: string;
  } | null>(null);

  // Coin math state
  const [targetIdx, setTargetIdx] = useState<number>(0);
  const [trayTotal, setTrayTotal] = useState<number>(0);
  const [coinFeedback, setCoinFeedback] = useState<"idle" | "correct" | "retry">("idle");

  // Needs vs Wants + Saving Jar + Ethics state
  const [nwIdx, setNwIdx] = useState<number>(0);
  const [nwFeedback, setNwFeedback] = useState<"idle" | "correct" | "retry">("idle");
  const [goalId, setGoalId] = useState(SAVING_GOALS[0].id);
  const [savedAmount, setSavedAmount] = useState<number>(5);
  const [ethIdx, setEthIdx] = useState<number>(0);
  const [ethChoice, setEthChoice] = useState<number | null>(null);

  const completeActivity = useHubStore((s) => s.completeActivity);
  const recordQuizCorrect = useHubStore((s) => s.recordQuizCorrect);
  const resetStreak = useHubStore((s) => s.resetStreak);

  const currency = CURRENCY_MODES.find((c) => c.id === currencyId) ?? CURRENCY_MODES[0];
  const fmt = (n: number) => `${currency.symbol}${n}`;

  const runShopDay = () => {
    const nextDay = dayCount + 1;
    setDayCount(nextDay);
    const weathers = ["☀️ Sunny Park Day", "🌤️ Warm Breeze", "🎉 Neighborhood Fair"];
    const weather = weathers[(nextDay - 1) % weathers.length];
    const priceDiff = Math.max(0, price - stand.defaultPrice);
    const demandFactor = Math.max(0.4, 1 - priceDiff * 0.12 + (nextDay % 2 === 0 ? 0.1 : 0));
    const sold = Math.min(cups, Math.max(1, Math.round(cups * demandFactor)));
    const revenue = sold * price;
    const cost = cups * stand.unitCost;
    const profit = revenue - cost;
    setSimResult({ sold, revenue, cost, profit, weather });
    if (profit > 0) {
      chime(true);
      completeActivity("business", `shop-${stand.id}-day-${nextDay}`, 3);
    } else {
      pop();
      completeActivity("business", `shop-try-${nextDay}`, 1);
    }
  };

  const targetAmount = COIN_TARGETS[targetIdx % COIN_TARGETS.length];

  const addCoin = (val: number) => {
    pop();
    setTrayTotal((t) => t + val);
    setCoinFeedback("idle");
  };

  const checkCoins = () => {
    if (trayTotal === targetAmount) {
      setCoinFeedback("correct");
      chime(true);
      recordQuizCorrect("business");
      completeActivity("business", `coins-${targetAmount}`, 2);
    } else {
      setCoinFeedback("retry");
      chime(false);
      resetStreak();
    }
  };

  const nextCoinChallenge = () => {
    setTargetIdx((i) => (i + 1) % COIN_TARGETS.length);
    setTrayTotal(0);
    setCoinFeedback("idle");
  };

  const activeNw = NEEDS_WANTS_ITEMS[nwIdx % NEEDS_WANTS_ITEMS.length];
  const activeGoal = SAVING_GOALS.find((g) => g.id === goalId) ?? SAVING_GOALS[0];
  const goalPct = Math.min(100, Math.round((savedAmount / activeGoal.target) * 100));
  const activeScenario = ETHICAL_SCENARIOS[ethIdx % ETHICAL_SCENARIOS.length];

  const pickNw = (choice: "need" | "want") => {
    if (choice === activeNw.kind) {
      setNwFeedback("correct");
      chime(true);
      recordQuizCorrect("business");
      completeActivity("business", activeNw.id, 1);
    } else {
      setNwFeedback("retry");
      chime(false);
      resetStreak();
    }
  };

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
        {/* Top Tabs & Currency Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Business sections" className="flex flex-wrap gap-2">
            {(
              [
                { id: "shop", key: "tabShop", emoji: "🍋" },
                { id: "coins", key: "tabCoins", emoji: "🪙" },
                { id: "saving", key: "tabSaving", emoji: "🏺" },
              ] as const
            ).map((item) => (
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
            aria-label="Currency"
            className="inline-flex rounded-full bg-surface p-1 ring-1 ring-text/10"
          >
            {CURRENCY_MODES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCurrencyId(c.id)}
                aria-pressed={currencyId === c.id}
                className={`px-3 h-8 rounded-full text-xs font-semibold ${
                  currencyId === c.id ? "bg-primary text-white" : "text-muted"
                }`}
              >
                {L(c.name, lang)}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Mini-Shop / Lemonade Stand */}
        {tab === "shop" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 card space-y-4">
              <div className="flex flex-wrap gap-2">
                {SHOP_STANDS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setStandId(s.id);
                      setPrice(s.defaultPrice);
                      setSimResult(null);
                    }}
                    className={`px-3.5 min-h-[42px] rounded-2xl text-sm font-semibold flex items-center gap-2 ${
                      standId === s.id
                        ? "bg-primary text-white"
                        : "bg-bg text-text ring-1 ring-text/10"
                    }`}
                  >
                    <span aria-hidden>{s.emoji}</span>
                    <span>{L(s.name, lang)}</span>
                  </button>
                ))}
              </div>

              <p className={`text-sm text-muted ${scriptClass(L(stand.tip, lang))}`}>
                {L(stand.tip, lang)}
              </p>

              <div className="space-y-3 bg-bg rounded-2xl p-4">
                <div>
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span>{tHub("cupPrice", lang)}</span>
                    <span className="text-primary-dark font-bold">{fmt(price)}</span>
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
                  <div className="flex justify-between text-sm font-semibold mb-1">
                    <span>{tHub("cupsSupply", lang)}</span>
                    <span className="text-primary-dark font-bold">
                      {cups} ({tHub("cost", lang)}: {fmt(cups * stand.unitCost)})
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={30}
                    step={1}
                    value={cups}
                    onChange={(e) => setCups(Number(e.target.value))}
                    className="w-full accent-primary"
                    aria-label={tHub("cupsSupply", lang)}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={runShopDay}
                className="btn-primary w-full min-h-[50px] text-base"
              >
                {stand.emoji} {tHub("runDay", lang)}
              </button>
            </div>

            <div className="lg:col-span-6 card flex flex-col justify-between space-y-4">
              {simResult ? (
                <>
                  <div className="space-y-1">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {simResult.weather}
                    </span>
                    <h2 className="text-xl font-bold text-text">
                      {simResult.sold} / {cups} cups sold!
                    </h2>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-2xl bg-[#EFFAF7] p-3 text-center">
                      <p className="text-xs text-muted">{tHub("revenue", lang)}</p>
                      <p className="text-xl font-bold text-[#1E6F63]">{fmt(simResult.revenue)}</p>
                    </div>
                    <div className="rounded-2xl bg-[#FFF5E8] p-3 text-center">
                      <p className="text-xs text-muted">{tHub("cost", lang)}</p>
                      <p className="text-xl font-bold text-[#B36A2E]">{fmt(simResult.cost)}</p>
                    </div>
                    <div className="rounded-2xl bg-[#E8F3EE] p-3 text-center">
                      <p className="text-xs text-muted">{tHub("profit", lang)}</p>
                      <p className="text-xl font-bold text-primary-dark">
                        {simResult.profit >= 0 ? "+" : ""}
                        {fmt(simResult.profit)}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-muted">
                    {fmt(simResult.revenue)} − {fmt(simResult.cost)} ={" "}
                    <strong>{fmt(simResult.profit)}</strong>
                    {simResult.profit <= 0 && " — Try raising the price slightly or adjusting cups!"}
                  </p>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-8 gap-2">
                  <span aria-hidden className="text-5xl">{stand.emoji}</span>
                  <p className="text-base font-bold text-text">{L(stand.name, lang)}</p>
                  <p className="text-sm text-muted max-w-xs">
                    Set a fair price and supply amount, then open your stand to calculate revenue, cost, and profit!
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Tab 2: Coin & Change Math */}
        {tab === "coins" && (
          <section className="card max-w-2xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-text">
                Build exact amount: <span className="text-2xl text-primary">{fmt(targetAmount)}</span>
              </h2>
              <span className="text-sm font-semibold text-muted">
                Tray: <strong className="text-text">{fmt(trayTotal)}</strong>
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              {currency.coins.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => addCoin(c.value)}
                  className="min-w-[72px] min-h-[56px] px-4 rounded-2xl bg-[#FFF9EB] ring-2 ring-[#F4C430]/60 text-lg font-bold text-[#7B5B00] hover:scale-105 active:scale-95 transition duration-gentle"
                >
                  +{c.label}
                </button>
              ))}
            </div>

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
                onClick={() => {
                  setTrayTotal(0);
                  setCoinFeedback("idle");
                }}
                className="px-4 min-h-[44px] rounded-2xl bg-bg ring-1 ring-text/15 text-sm font-semibold"
              >
                Reset
              </button>
            </div>

            {coinFeedback === "retry" && (
              <p role="status" className="text-sm text-[#B36A2E] bg-[#FFF5E8] rounded-2xl px-4 py-2.5">
                {tHub("tryAgain", lang)} ({fmt(trayTotal)} vs {fmt(targetAmount)})
              </p>
            )}
            {coinFeedback === "correct" && (
              <div role="status" className="flex flex-wrap items-center justify-between gap-3 bg-[#E8F3EE] rounded-2xl p-4">
                <p className="text-sm font-bold text-primary-dark">🪙 {tHub("greatJob", lang)}</p>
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

        {/* Tab 3: Needs vs Wants, Saving Jar & Ethical Decisions */}
        {tab === "saving" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Needs vs Wants Sorter */}
            <div className="card space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-text">Needs vs Wants</h2>
                <span className="text-xs text-muted">
                  {(nwIdx % NEEDS_WANTS_ITEMS.length) + 1}/{NEEDS_WANTS_ITEMS.length}
                </span>
              </div>

              <div className="bg-bg rounded-3xl p-5 text-center space-y-2">
                <span aria-hidden className="text-5xl block">{activeNw.emoji}</span>
                <p className={`text-lg font-bold text-text ${scriptClass(L(activeNw.label, lang))}`}>
                  {L(activeNw.label, lang)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => pickNw("need")}
                  className="min-h-[48px] rounded-2xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/40 font-bold text-sm"
                >
                  ✅ {tHub("need", lang)}
                </button>
                <button
                  type="button"
                  onClick={() => pickNw("want")}
                  className="min-h-[48px] rounded-2xl bg-[#FFF3F4] text-[#9E3945] ring-1 ring-[#EC7D88]/40 font-bold text-sm"
                >
                  ✨ {tHub("want", lang)}
                </button>
              </div>

              {nwFeedback !== "idle" && (
                <div
                  role="status"
                  className={`rounded-2xl p-3.5 text-sm space-y-2 ${
                    nwFeedback === "correct" ? "bg-[#E8F3EE]" : "bg-[#FFF5E8]"
                  }`}
                >
                  <p className="font-bold">
                    {nwFeedback === "correct" ? tHub("greatJob", lang) : tHub("tryAgain", lang)}
                  </p>
                  <p className={`text-muted ${scriptClass(L(activeNw.why, lang))}`}>
                    {L(activeNw.why, lang)}
                  </p>
                  {nwFeedback === "correct" && (
                    <button
                      type="button"
                      onClick={() => {
                        setNwIdx((i) => (i + 1) % NEEDS_WANTS_ITEMS.length);
                        setNwFeedback("idle");
                      }}
                      className="btn-primary min-h-[38px] px-4 text-xs"
                    >
                      {tHub("next", lang)} →
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Saving Jar + Ethical Scenarios */}
            <div className="space-y-5">
              <div className="card space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-text">🏺 Saving Jar</h2>
                  <div className="flex gap-1.5">
                    {SAVING_GOALS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          setGoalId(g.id);
                          setSavedAmount(0);
                        }}
                        className={`px-2.5 h-8 rounded-xl text-xs font-semibold ${
                          goalId === g.id ? "bg-primary text-white" : "bg-bg text-text"
                        }`}
                      >
                        {g.emoji} {fmt(g.target)}
                      </button>
                    ))}
                  </div>
                </div>

                <p className={`text-sm font-semibold ${scriptClass(L(activeGoal.title, lang))}`}>
                  {activeGoal.emoji} {L(activeGoal.title, lang)}: {fmt(savedAmount)} /{" "}
                  {fmt(activeGoal.target)} ({goalPct}%)
                </p>

                <div className="w-full h-4 rounded-full bg-bg overflow-hidden ring-1 ring-text/10">
                  <div
                    className="h-full bg-primary transition-all duration-gentle"
                    style={{ width: `${goalPct}%` }}
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {[1, 5].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        pop();
                        const next = savedAmount + amt;
                        setSavedAmount(next);
                        if (next >= activeGoal.target) {
                          chime(true);
                          completeActivity("business", `goal-${activeGoal.id}`, 3);
                        }
                      }}
                      className="px-4 min-h-[40px] rounded-xl bg-[#FFF9EB] ring-1 ring-[#F4C430]/50 font-bold text-sm"
                    >
                      +{fmt(amt)}
                    </button>
                  ))}
                  {savedAmount >= activeGoal.target && (
                    <span role="status" className="text-sm font-bold text-primary-dark self-center">
                      🎉 Goal reached!
                    </span>
                  )}
                </div>
              </div>

              {/* Ethical Entrepreneurship Scenario */}
              <div className="card space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-text">🤝 Smart &amp; Kind Choices</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setEthIdx((i) => (i + 1) % ETHICAL_SCENARIOS.length);
                      setEthChoice(null);
                    }}
                    className="text-xs font-semibold text-primary underline underline-offset-4"
                  >
                    {tHub("next", lang)} →
                  </button>
                </div>
                <p className={`text-sm text-text font-medium ${scriptClass(L(activeScenario.prompt, lang))}`}>
                  {L(activeScenario.prompt, lang)}
                </p>
                <div className="space-y-2">
                  {activeScenario.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setEthChoice(idx);
                        if (opt.kind === "wise") {
                          chime(true);
                          completeActivity("business", activeScenario.id, 2);
                        } else {
                          chime(false);
                        }
                      }}
                      className={`w-full text-start rounded-2xl p-3 text-sm font-semibold ring-1 transition duration-gentle ${
                        ethChoice === idx
                          ? opt.kind === "wise"
                            ? "bg-[#E8F3EE] ring-primary"
                            : "bg-[#FFF5E8] ring-[#D4A373]"
                          : "bg-bg ring-text/10 hover:bg-surface"
                      } ${scriptClass(L(opt.label, lang))}`}
                    >
                      {L(opt.label, lang)}
                    </button>
                  ))}
                </div>
                {ethChoice !== null && (
                  <p role="status" className="text-xs text-muted">
                    {L(activeScenario.options[ethChoice].feedback, lang)}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="rounded-2xl bg-[#F1F9F3] border border-[#2E8B57]/25 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-text">🧮 Printable Money, Time &amp; Math Packs (240 sheets)</p>
            <p className="text-xs text-muted">Science, Coins, Clocks &amp; Habits (80) plus Numbers &amp; Counting (160).</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/printables?cat=everyday-stem" className="rounded-full px-3 h-9 bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg">Money &amp; Time 80</Link>
            <Link href="/printables?cat=numbers-counting" className="rounded-full px-3 h-9 bg-primary text-white text-xs font-bold inline-flex items-center hover:bg-primary-dark">Numbers &amp; Math 160 →</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
