"use client";

import { useState } from "react";
import { chime, pop, speak } from "@/lib/audio";
import {
  AD_DETECTIVE_SCENARIOS,
  BUDGET_OPPORTUNITY_SCENARIOS,
  BUSINESS_BADGES,
  BUSINESS_STANDS,
  CURRICULUM_ROADMAP,
  ETHICAL_SCENARIOS,
  NEEDS_WANTS_ITEMS,
  SAVING_GOALS,
  SCAM_SPOTTER_SCENARIOS,
  type ChoiceScenario,
  type EthicalScenario,
} from "@/lib/businessData";
import {
  formatMoney,
  type BadgeId,
  type CurrencyModeId,
  type CurriculumTier,
  type StandId,
} from "@/lib/businessEngine";
import { L, scriptClass, tHub, type HubLang, type HubUiKey } from "@/lib/hubI18n";
import { useSettings } from "@/store";

function playChime(success: boolean) {
  if (useSettings.getState().sound) chime(success);
}

function playPop() {
  if (useSettings.getState().sound) pop();
}

function playSpeak(text: string, lang: HubLang) {
  if (useSettings.getState().sound) speak(text, lang);
}

type DeckItem = {
  id: string;
  prompt: ChoiceScenario["prompt"];
  options: {
    label: ChoiceScenario["prompt"];
    kind: "wise" | "oops";
    whyText: ChoiceScenario["prompt"];
  }[];
};

function toDeckItems(list: ChoiceScenario[]): DeckItem[] {
  return list.map((item) => ({
    id: item.id,
    prompt: item.prompt,
    options: item.options.map((o) => ({
      label: o.label,
      kind: o.kind,
      whyText: o.why,
    })),
  }));
}

function ethicalToDeckItems(list: EthicalScenario[]): DeckItem[] {
  return list.map((item) => ({
    id: item.id,
    prompt: item.prompt,
    options: item.options.map((o) => ({
      label: o.label,
      kind: o.kind,
      whyText: o.feedback,
    })),
  }));
}

function ChoiceMissionDeck({
  titleKey,
  emoji,
  items,
  lang,
  highlighted,
  completedMissionIds,
  onSolved,
  onWrong,
}: {
  titleKey: HubUiKey;
  emoji: string;
  items: DeckItem[];
  lang: HubLang;
  highlighted?: boolean;
  completedMissionIds: string[];
  onSolved: (missionId: string) => void;
  onWrong: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);

  const active = items[idx % items.length];
  const solvedCount = items.filter((item) => completedMissionIds.includes(item.id)).length;
  const titleText = tHub(titleKey, lang);
  const promptText = L(active.prompt, lang);

  return (
    <div
      className={`card space-y-3 ${
        highlighted ? "ring-2 ring-primary/45 bg-[#FAFEFC]" : ""
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span aria-hidden>{emoji}</span>
          <h3 className={`text-base font-bold text-text ${scriptClass(titleText)}`}>{titleText}</h3>
          <span
            dir="ltr"
            className="inline-block px-2 py-0.5 rounded-full bg-bg text-xs font-semibold text-muted ring-1 ring-text/10"
          >
            {solvedCount}/{items.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => playSpeak(promptText, lang)}
            className="px-2.5 h-8 rounded-xl bg-[#EFFAF7] text-[#1E6F63] text-xs font-semibold ring-1 ring-[#2A9D8F]/30 hover:bg-[#E2F5EF]"
            aria-label={`${tHub("hear", lang)}: ${titleText}`}
          >
            🔊 {tHub("hear", lang)}
          </button>
          <button
            type="button"
            onClick={() => {
              setIdx((i) => (i + 1) % items.length);
              setPickedIdx(null);
            }}
            className="text-xs font-semibold text-primary underline underline-offset-4"
          >
            {tHub("next", lang)} →
          </button>
        </div>
      </div>

      <p className={`text-sm text-text font-medium ${scriptClass(promptText)}`}>{promptText}</p>

      <div className="space-y-2">
        {active.options.map((opt, optIdx) => {
          const label = L(opt.label, lang);
          const isPicked = pickedIdx === optIdx;
          return (
            <button
              key={optIdx}
              type="button"
              onClick={() => {
                setPickedIdx(optIdx);
                if (opt.kind === "wise") {
                  playChime(true);
                  onSolved(active.id);
                } else {
                  playChime(false);
                  onWrong();
                }
              }}
              className={`w-full text-start rounded-2xl p-3 text-sm font-semibold ring-1 transition duration-gentle ${
                isPicked
                  ? opt.kind === "wise"
                    ? "bg-[#E8F3EE] ring-primary text-text"
                    : "bg-[#FFF5E8] ring-[#D4A373] text-text"
                  : "bg-bg ring-text/10 hover:bg-surface text-text"
              } ${scriptClass(label)}`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {pickedIdx !== null && (
        <div
          role="status"
          className={`rounded-2xl p-3 text-xs space-y-1 ${
            active.options[pickedIdx].kind === "wise" ? "bg-[#E8F3EE]" : "bg-[#FFF5E8]"
          }`}
        >
          <p className="font-bold text-text">
            {active.options[pickedIdx].kind === "wise"
              ? tHub("greatJob", lang)
              : tHub("tryAgain", lang)}
          </p>
          <p className={`text-muted ${scriptClass(L(active.options[pickedIdx].whyText, lang))}`}>
            {L(active.options[pickedIdx].whyText, lang)}
          </p>
        </div>
      )}
    </div>
  );
}

export type BusinessSavingMissionsProps = {
  lang: HubLang;
  tier: CurriculumTier;
  currencyId: CurrencyModeId;
  walletCoins: number;
  savingsJarCoins: number;
  activeGoalId: string;
  completedMissionIds: string[];
  onSetActiveGoalId: (goalId: string) => void;
  onDepositToSavings: (amount: number) => number;
  onWithdrawSavings: (amount: number) => number;
  onRecordMissionSolved: (missionId: string) => void;
  onRecordQuizCorrect: () => void;
  onCompleteActivity: (activityId: string, stars?: number) => void;
  onResetStreak: () => void;
};

export function BusinessSavingMissions({
  lang,
  tier,
  currencyId,
  walletCoins,
  savingsJarCoins,
  activeGoalId,
  completedMissionIds,
  onSetActiveGoalId,
  onDepositToSavings,
  onWithdrawSavings,
  onRecordMissionSolved,
  onRecordQuizCorrect,
  onCompleteActivity,
  onResetStreak,
}: BusinessSavingMissionsProps) {
  const [nwIdx, setNwIdx] = useState(0);
  const [nwFeedback, setNwFeedback] = useState<"idle" | "correct" | "retry">("idle");

  const activeNw = NEEDS_WANTS_ITEMS[nwIdx % NEEDS_WANTS_ITEMS.length];
  const activeGoal = SAVING_GOALS.find((g) => g.id === activeGoalId) ?? SAVING_GOALS[0];
  const goalPct = Math.min(100, Math.round((savingsJarCoins / activeGoal.target) * 100));

  const pickNw = (choice: "need" | "want") => {
    if (choice === activeNw.kind) {
      setNwFeedback("correct");
      playChime(true);
      onRecordQuizCorrect();
      onCompleteActivity(activeNw.id, 1);
    } else {
      setNwFeedback("retry");
      playChime(false);
      onResetStreak();
    }
  };

  const handleDeposit = (amount: number) => {
    const moved = onDepositToSavings(amount);
    if (moved <= 0) return;
    const nextSavings = savingsJarCoins + moved;
    if (nextSavings >= activeGoal.target) {
      playChime(true);
      onCompleteActivity(`goal-${activeGoal.id}`, 3);
    } else {
      playPop();
    }
  };

  const handleWithdraw = (amount: number) => {
    const moved = onWithdrawSavings(amount);
    if (moved > 0) playPop();
  };

  const budgetDeck = toDeckItems(BUDGET_OPPORTUNITY_SCENARIOS);
  const adDeck = toDeckItems(AD_DETECTIVE_SCENARIOS);
  const scamDeck = toDeckItems(SCAM_SPOTTER_SCENARIOS);
  const ethicsDeck = ethicalToDeckItems(ETHICAL_SCENARIOS);

  const decks =
    tier === 3
      ? [
          { key: "scamSpotterTitle" as const, emoji: "🛡️", items: scamDeck, highlight: true },
          { key: "ethicalChoicesTitle" as const, emoji: "🤝", items: ethicsDeck, highlight: true },
          { key: "budgetOpportunityTitle" as const, emoji: "📊", items: budgetDeck, highlight: false },
          { key: "adDetectiveTitle" as const, emoji: "🔍", items: adDeck, highlight: false },
        ]
      : tier === 2
        ? [
            { key: "budgetOpportunityTitle" as const, emoji: "📊", items: budgetDeck, highlight: true },
            { key: "adDetectiveTitle" as const, emoji: "🔍", items: adDeck, highlight: true },
            { key: "ethicalChoicesTitle" as const, emoji: "🤝", items: ethicsDeck, highlight: false },
            { key: "scamSpotterTitle" as const, emoji: "🛡️", items: scamDeck, highlight: false },
          ]
        : [
            { key: "ethicalChoicesTitle" as const, emoji: "🤝", items: ethicsDeck, highlight: false },
            { key: "budgetOpportunityTitle" as const, emoji: "📊", items: budgetDeck, highlight: false },
            { key: "adDetectiveTitle" as const, emoji: "🔍", items: adDeck, highlight: false },
            { key: "scamSpotterTitle" as const, emoji: "🛡️", items: scamDeck, highlight: false },
          ];

  return (
    <section className="space-y-5">
      {/* Row 1: Needs vs Wants + Saving Goal Jar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Needs vs Wants Sorter */}
        <div className={`card space-y-4 ${tier === 1 ? "ring-2 ring-primary/35" : ""}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("needsVsWantsTitle", lang))}`}>
              {tHub("needsVsWantsTitle", lang)}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playSpeak(L(activeNw.label, lang), lang)}
                className="px-2.5 h-8 rounded-xl bg-[#EFFAF7] text-[#1E6F63] text-xs font-semibold ring-1 ring-[#2A9D8F]/30 hover:bg-[#E2F5EF]"
                aria-label={`${tHub("hear", lang)}: ${L(activeNw.label, lang)}`}
              >
                🔊 {tHub("hear", lang)}
              </button>
              <span dir="ltr" className="inline-block text-xs text-muted font-semibold">
                {(nwIdx % NEEDS_WANTS_ITEMS.length) + 1}/{NEEDS_WANTS_ITEMS.length}
              </span>
            </div>
          </div>

          <div className="bg-bg rounded-3xl p-5 text-center space-y-2">
            <span aria-hidden className="text-5xl block">
              {activeNw.emoji}
            </span>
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
              <p className="font-bold text-text">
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

        {/* Saving Goal Jar (Linked directly to savingsJarCoins) */}
        <div className={`card space-y-4 ${tier === 1 || tier === 3 ? "ring-2 ring-primary/25" : ""}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("savingGoalTitle", lang))}`}>
              🏺 {tHub("savingGoalTitle", lang)}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {SAVING_GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    playPop();
                    onSetActiveGoalId(g.id);
                  }}
                  aria-pressed={activeGoal.id === g.id}
                  className={`px-2.5 h-8 rounded-xl text-xs font-semibold ${
                    activeGoal.id === g.id ? "bg-primary text-white" : "bg-bg text-text ring-1 ring-text/10"
                  }`}
                >
                  {g.emoji}{" "}
                  <span dir="ltr" className="inline-block">
                    {formatMoney(g.target, currencyId)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className={`text-sm font-semibold text-text ${scriptClass(L(activeGoal.title, lang))}`}>
            {activeGoal.emoji} {L(activeGoal.title, lang)}:{" "}
            <span dir="ltr" className="inline-block font-bold text-primary-dark">
              {formatMoney(savingsJarCoins, currencyId)} / {formatMoney(activeGoal.target, currencyId)} ({goalPct}%)
            </span>
          </p>

          <div className="w-full h-4 rounded-full bg-bg overflow-hidden ring-1 ring-text/10">
            <div
              className="h-full bg-primary transition-all duration-gentle"
              style={{ width: `${goalPct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={walletCoins < 1}
              onClick={() => handleDeposit(1)}
              className="px-3.5 min-h-[40px] rounded-xl bg-[#FFF9EB] ring-1 ring-[#F4C430]/60 font-bold text-sm text-[#7B5B00] disabled:opacity-50"
            >
              {tHub("deposit1", lang)}
            </button>
            <button
              type="button"
              disabled={walletCoins < 1}
              onClick={() => handleDeposit(5)}
              className="px-3.5 min-h-[40px] rounded-xl bg-[#FFF9EB] ring-1 ring-[#F4C430]/60 font-bold text-sm text-[#7B5B00] disabled:opacity-50"
            >
              {tHub("deposit5", lang)}
            </button>
            <button
              type="button"
              disabled={savingsJarCoins <= 0}
              onClick={() => handleWithdraw(5)}
              className="px-3.5 min-h-[40px] rounded-xl bg-bg ring-1 ring-text/15 font-semibold text-xs text-text disabled:opacity-50"
            >
              {tHub("withdraw5", lang)}
            </button>
            {savingsJarCoins >= activeGoal.target && (
              <span role="status" className="text-sm font-bold text-primary-dark">
                🎉 {tHub("goalReached", lang)}
              </span>
            )}
          </div>

          <p className={`text-xs text-muted bg-[#F3FAF6] rounded-2xl p-3 ${scriptClass(tHub("savingsGrowthNote", lang))}`}>
            🌱 {tHub("savingsGrowthNote", lang)}
          </p>
        </div>
      </div>

      {/* Row 2: Tier-Highlighted Mission Decks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {decks.map((deck) => (
          <ChoiceMissionDeck
            key={deck.key}
            titleKey={deck.key}
            emoji={deck.emoji}
            items={deck.items}
            lang={lang}
            highlighted={deck.highlight}
            completedMissionIds={completedMissionIds}
            onSolved={onRecordMissionSolved}
            onWrong={onResetStreak}
          />
        ))}
      </div>
    </section>
  );
}

export type BusinessBadgesViewProps = {
  lang: HubLang;
  tier: CurriculumTier;
  currencyId: CurrencyModeId;
  totalProfit: number;
  unlockedStands: StandId[];
  unlockedBadges: BadgeId[];
  completedMissionIds: string[];
  onSelectTier: (tier: CurriculumTier) => void;
};

export function BusinessBadgesView({
  lang,
  tier,
  currencyId,
  totalProfit,
  unlockedStands,
  unlockedBadges,
  completedMissionIds,
  onSelectTier,
}: BusinessBadgesViewProps) {
  return (
    <section className="space-y-6">
      {/* Badges Grid */}
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("badgesSectionTitle", lang))}`}>
            🏅 {tHub("badgesSectionTitle", lang)}
          </h2>
          <div className="flex flex-wrap gap-2 text-xs font-semibold text-muted">
            <span dir="ltr" className="inline-block px-3 py-1 rounded-full bg-bg ring-1 ring-text/10">
              {unlockedBadges.length}/{BUSINESS_BADGES.length} {tHub("badgeUnlocked", lang)}
            </span>
            <span dir="ltr" className="inline-block px-3 py-1 rounded-full bg-bg ring-1 ring-text/10">
              {completedMissionIds.length} {tHub("missionsCompleted", lang)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {BUSINESS_BADGES.map((badge) => {
            const earned = unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl p-4 space-y-2 ring-1 transition duration-gentle ${
                  earned
                    ? "bg-[#FFF9EB] ring-[#F4C430]/70"
                    : "bg-bg ring-text/10 opacity-75"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span aria-hidden className="text-3xl">
                    {earned ? badge.emoji : "🔒"}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      earned ? "bg-primary text-white" : "bg-surface text-muted ring-1 ring-text/10"
                    }`}
                  >
                    {earned ? tHub("badgeUnlocked", lang) : tHub("badgeLocked", lang)}
                  </span>
                </div>
                <p className={`text-sm font-bold text-text ${scriptClass(L(badge.title, lang))}`}>
                  {L(badge.title, lang)}
                </p>
                <p className={`text-xs text-muted ${scriptClass(L(badge.desc, lang))}`}>
                  {L(badge.desc, lang)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Unlockable Market Stands Map */}
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("standsMapTitle", lang))}`}>
            🏪 {tHub("standsMapTitle", lang)}
          </h2>
          <span dir="ltr" className="inline-block text-xs font-bold text-primary-dark">
            {tHub("profit", lang)}: {formatMoney(totalProfit, currencyId)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BUSINESS_STANDS.map((stand) => {
            const unlocked = unlockedStands.includes(stand.id);
            return (
              <div
                key={stand.id}
                className={`rounded-2xl p-4 space-y-2 ring-1 ${
                  unlocked ? "bg-[#EFFAF7] ring-[#2A9D8F]/40" : "bg-bg ring-text/10 opacity-80"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-bold text-sm text-text">
                    <span aria-hidden className="text-2xl">
                      {stand.emoji}
                    </span>
                    <span className={scriptClass(L(stand.name, lang))}>{L(stand.name, lang)}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                      unlocked ? "bg-primary text-white" : "bg-surface text-muted ring-1 ring-text/10"
                    }`}
                  >
                    {unlocked ? tHub("unlockedStatus", lang) : tHub("lockedStatus", lang)}
                  </span>
                </div>
                <p className={`text-xs text-muted ${scriptClass(L(stand.tip, lang))}`}>
                  {L(stand.tip, lang)}
                </p>
                {!unlocked && (
                  <p className="text-xs font-bold text-[#B36A2E]">
                    {tHub("unlockAtProfit", lang)}:{" "}
                    <span dir="ltr" className="inline-block">
                      {formatMoney(stand.unlockProfit, currencyId)}
                    </span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3-Tier Curriculum Roadmap */}
      <div className="card space-y-4">
        <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("roadmapTitle", lang))}`}>
          🗺️ {tHub("roadmapTitle", lang)}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {CURRICULUM_ROADMAP.map((item) => {
            const active = tier === item.tier;
            return (
              <div
                key={item.tier}
                className={`rounded-2xl p-4 space-y-2.5 ring-1 transition duration-gentle ${
                  active ? "bg-[#E8F3EE] ring-primary" : "bg-bg ring-text/10"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-text">
                    {item.emoji} {L(item.title, lang)}
                  </span>
                  <span dir="ltr" className="inline-block text-xs font-bold text-muted">
                    {item.ageRange}
                  </span>
                </div>
                <p className={`text-xs text-muted ${scriptClass(L(item.subtitle, lang))}`}>
                  {L(item.subtitle, lang)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {item.topics.map((topic, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-1 rounded-full bg-surface text-[11px] font-semibold text-text ring-1 ring-text/10"
                    >
                      {L(topic, lang)}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    onSelectTier(item.tier);
                  }}
                  aria-pressed={active}
                  className={`w-full min-h-[36px] rounded-xl text-xs font-bold ${
                    active ? "bg-primary text-white" : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                  }`}
                >
                  {L(item.title, lang)}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
