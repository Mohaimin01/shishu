"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import HubHeader from "@/components/hub/HubHeader";
import LanguageDialogueLab from "@/components/hub/LanguageDialogueLab";
import LanguageDiscoverLab from "@/components/hub/LanguageDiscoverLab";
import LanguageEducatorCard from "@/components/hub/LanguageEducatorCard";
import LanguageGamesLab from "@/components/hub/LanguageGamesLab";
import LanguagePassportLab from "@/components/hub/LanguagePassportLab";
import { chime, pop, speak } from "@/lib/audio";
import {
  EXPLORE_LANGS,
  isRtl,
  L,
  scriptClass,
  tHub,
  useHubLang,
  type FullLocalized,
  type HubLang,
} from "@/lib/hubI18n";
import {
  LANGUAGE_BADGES,
  LANGUAGE_CARDS,
  LANGUAGE_STAMPS,
  LANGUAGE_THEMES,
  type LanguageBadgeId,
  type LanguageStampId,
  type LanguageTab,
  type LanguageThemeId,
  type LanguageTier,
} from "@/lib/languageData";
import {
  cleanSpokenText,
  getCardsForTheme,
  getDailyLanguageSpark,
} from "@/lib/languageEngine";
import { tLang } from "@/lib/languageI18n";
import {
  DEFAULT_SYNCED_LANGUAGE,
  useLanguageStore,
  type LanguageStoreData,
} from "@/lib/languageStore";
import { WORKSHEET_CATEGORY_MAP } from "@/lib/worksheetLibrary";
import { useSettings } from "@/store";

export default function LanguageStudio() {
  const [lang, setLang] = useHubLang();
  const [tab, setTab] = useState<LanguageTab>("discover");
  const [theme, setTheme] = useState<LanguageThemeId | "all">("all");
  const [selectedCardId, setSelectedCardId] = useState<string>("v-hello");
  const [langState, setLangState] = useState<LanguageStoreData>(
    DEFAULT_SYNCED_LANGUAGE,
  );
  const [dayKey, setDayKey] = useState<string>("2026-01-01");
  const [nowMs, setNowMs] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [unlockToast, setUnlockToast] = useState<{
    emoji: string;
    label: FullLocalized;
  } | null>(null);
  const hydratedRef = useRef(false);
  const prevUnlockedRef = useRef<{
    badges: LanguageBadgeId[];
    stamps: LanguageStampId[];
  } | null>(null);

  // Hydration-safe store, clock, and settings synchronization (zero mount-time writes)
  useEffect(() => {
    setDayKey(new Date().toISOString().slice(0, 10));
    setNowMs(Date.now());

    const syncLanguage = () => {
      const st = useLanguageStore.getState();

      if (!hydratedRef.current) {
        hydratedRef.current = true;
        prevUnlockedRef.current = {
          badges: st.unlockedBadges,
          stamps: st.unlockedStamps,
        };
      } else if (prevUnlockedRef.current) {
        const prev = prevUnlockedRef.current;
        const newBadgeId = st.unlockedBadges.find((id) => !prev.badges.includes(id));
        const newStampId = st.unlockedStamps.find((id) => !prev.stamps.includes(id));

        if (newBadgeId) {
          const spec = LANGUAGE_BADGES.find((b) => b.id === newBadgeId);
          if (spec) {
            setUnlockToast({ emoji: spec.emoji, label: spec.title });
          }
        } else if (newStampId) {
          const spec = LANGUAGE_STAMPS.find((s) => s.id === newStampId);
          if (spec) {
            setUnlockToast({ emoji: spec.emoji, label: spec.label });
          }
        }

        prevUnlockedRef.current = {
          badges: st.unlockedBadges,
          stamps: st.unlockedStamps,
        };
      }

      setLangState({
        tier: st.tier,
        targetLang: st.targetLang,
        quietMode: st.quietMode,
        practicedCardIds: st.practicedCardIds,
        exploredTargetLangs: st.exploredTargetLangs,
        quizSolvedCount: st.quizSolvedCount,
        quizStreak: st.quizStreak,
        bestQuizStreak: st.bestQuizStreak,
        memoryGamesWon: st.memoryGamesWon,
        bestMemoryCombo: st.bestMemoryCombo,
        completedSentenceIds: st.completedSentenceIds,
        completedMissionIds: st.completedMissionIds,
        reviewCount: st.reviewCount,
        wordMastery: st.wordMastery,
        unlockedBadges: st.unlockedBadges,
        unlockedStamps: st.unlockedStamps,
      });
    };

    const syncSound = () => {
      setSoundEnabled(useSettings.getState().sound !== false);
    };

    syncLanguage();
    syncSound();

    const unsubLanguage = useLanguageStore.subscribe(syncLanguage);
    const unsubSettings = useSettings.subscribe(syncSound);
    return () => {
      unsubLanguage();
      unsubSettings();
    };
  }, []);

  const activeTarget: HubLang =
    langState.targetLang === lang
      ? lang === "en"
        ? "bn"
        : "en"
      : langState.targetLang;

  const safeSpeak = useCallback(
    (text: string, target: HubLang = activeTarget, rate = 0.9): boolean => {
      if (useSettings.getState().sound === false || langState.quietMode) {
        return false;
      }
      const cleaned = cleanSpokenText(text);
      if (!cleaned) return false;
      return speak(cleaned, target, rate);
    },
    [activeTarget, langState.quietMode],
  );

  const safeChime = useCallback(
    (success: boolean) => {
      if (useSettings.getState().sound === false || langState.quietMode) return;
      chime(success);
    },
    [langState.quietMode],
  );

  const safePop = useCallback(() => {
    if (useSettings.getState().sound === false || langState.quietMode) return;
    pop();
  }, [langState.quietMode]);

  const cards = useMemo(() => getCardsForTheme(theme), [theme]);
  const dailySpark = getDailyLanguageSpark(dayKey);

  const tierOptions: {
    tier: LanguageTier;
    emoji: string;
    key: "tier1Title" | "tier2Title" | "tier3Title";
  }[] = [
    { tier: 1, emoji: "🌱", key: "tier1Title" },
    { tier: 2, emoji: "🧭", key: "tier2Title" },
    { tier: 3, emoji: "🌍", key: "tier3Title" },
  ];

  const tabOptions: {
    id: LanguageTab;
    key: "tabDiscover" | "tabPlay" | "tabBuild" | "tabPassport";
    emoji: string;
  }[] = [
    { id: "discover", key: "tabDiscover", emoji: "🔍" },
    { id: "play", key: "tabPlay", emoji: "🎮" },
    { id: "build", key: "tabBuild", emoji: "🧩" },
    { id: "passport", key: "tabPassport", emoji: "🛂" },
  ];

  const switchTab = useCallback((nextTab: LanguageTab) => {
    setNowMs(Date.now());
    setTab(nextTab);
  }, []);

  const handleTryDailySpark = () => {
    safePop();
    setTheme("all");
    setSelectedCardId(dailySpark.focusCardId);
    switchTab(dailySpark.suggestedTab);
  };

  const englishPrintLabel = `${L(WORKSHEET_CATEGORY_MAP["english-alphabet"].label, lang)} · 130`;
  const banglaPrintLabel = `${L(WORKSHEET_CATEGORY_MAP["bangla-script"].label, lang)} · 80`;
  const arabicPrintLabel = `${L(WORKSHEET_CATEGORY_MAP["arabic-script"].label, lang)} · 80`;

  return (
    <main dir={isRtl(lang) ? "rtl" : "ltr"} className="min-h-screen px-4 sm:px-6 pb-16">
      <HubHeader
        title={tHub("languagesTitle", lang)}
        subtitle={tHub("languagesDesc", lang)}
        subject="languages"
        lang={lang}
        setLang={setLang}
      />

      <div className="max-w-5xl mx-auto space-y-5">
        {/* Daily Language Spark Banner */}
        <section
          aria-label={tLang("dailySparkLabel", lang)}
          className="rounded-3xl bg-[#FFF9EB] border border-[#F4C430]/45 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span aria-hidden className="text-2xl shrink-0">
              {dailySpark.emoji}
            </span>
            <div className="min-w-0">
              <p className={`text-xs font-bold uppercase tracking-wide text-[#7B5B00] ${scriptClass(tLang("dailySparkLabel", lang))}`}>
                ✨ {tLang("dailySparkLabel", lang)} ·{" "}
                <span className={scriptClass(L(dailySpark.title, lang))}>
                  {L(dailySpark.title, lang)}
                </span>
              </p>
              <p className={`text-sm font-medium text-text ${scriptClass(L(dailySpark.prompt, lang))}`}>
                {L(dailySpark.prompt, lang)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTryDailySpark}
            className={`px-4 min-h-[44px] rounded-2xl bg-[#F4C430] text-[#2B2B2B] text-xs sm:text-sm font-bold hover:brightness-95 transition duration-gentle shrink-0 ${scriptClass(tLang("dailySparkTryBtn", lang))}`}
          >
            {tLang("dailySparkTryBtn", lang)} {isRtl(lang) ? "←" : "→"}
          </button>
        </section>

        {/* Gentle Badge/Stamp Unlock Toast (post-hydration actions only) */}
        {unlockToast && (
          <div
            role="status"
            className="rounded-2xl bg-[#E8F3EE] border border-primary/35 px-4 py-3 flex items-center justify-between gap-3 shadow-sm"
          >
            <p className="text-sm font-bold text-primary-dark flex flex-wrap items-center gap-2">
              <span aria-hidden className="text-xl">
                {unlockToast.emoji}
              </span>
              <span className={scriptClass(L(unlockToast.label, lang))}>
                {`${tHub("unlockedCelebrate", lang)} — ${L(unlockToast.label, lang)}`}
              </span>
            </p>
            <button
              type="button"
              onClick={() => setUnlockToast(null)}
              aria-label={tLang("educatorHide", lang)}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-surface ring-1 ring-text/15 text-sm font-bold text-text hover:bg-bg shrink-0"
            >
              ✕
            </button>
          </div>
        )}

        {/* Controls Bar: Target Language, Tiers, Quiet Mode, Classic Links */}
        <section className="card p-3 sm:p-5 space-y-2.5 sm:space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
                <span className={`text-muted ${scriptClass(tHub("targetLang", lang))}`}>
                  {tHub("targetLang", lang)}:
                </span>
                <select
                  value={activeTarget}
                  onChange={(e) => {
                    safePop();
                    useLanguageStore.getState().setTargetLang(e.target.value as HubLang);
                  }}
                  aria-label={tHub("targetLang", lang)}
                  className="min-h-[44px] rounded-xl bg-bg px-2.5 sm:px-3 ring-1 ring-text/15 font-semibold"
                >
                  {EXPLORE_LANGS.filter((l) => l.code !== lang).map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.native}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                aria-pressed={langState.quietMode}
                onClick={() => {
                  const nextQuiet = !langState.quietMode;
                  useLanguageStore.getState().setQuietMode(nextQuiet);
                }}
                className={`px-3 sm:px-3.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ring-1 transition duration-gentle ${
                  langState.quietMode
                    ? "bg-[#FFF9EB] text-[#7B5B00] ring-[#F4C430]/70"
                    : "bg-bg text-text ring-text/15 hover:bg-surface"
                }`}
              >
                <span aria-hidden>{langState.quietMode ? "🤫" : "🔊"}</span>
                <span className={scriptClass(tLang("quietMode", lang))}>
                  {tLang("quietMode", lang)}
                </span>
              </button>

              {langState.quietMode && (
                <span
                  role="status"
                  className={`px-3 py-1 rounded-full bg-[#FFF9EB] text-[#7B5B00] text-xs font-semibold ${scriptClass(tLang("quietModeHint", lang))}`}
                >
                  {tLang("quietModeHint", lang)}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              <Link
                href="/words"
                className={`px-3 min-h-[44px] rounded-xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/30 text-xs sm:text-sm font-semibold inline-flex items-center ${scriptClass(tHub("openWordRows", lang))}`}
              >
                {tHub("openWordRows", lang)}
              </Link>
              <Link
                href="/learn"
                className={`px-3 min-h-[44px] rounded-xl bg-bg text-text ring-1 ring-text/15 text-xs sm:text-sm font-semibold inline-flex items-center ${scriptClass(tHub("openLetterPlay", lang))}`}
              >
                {tHub("openLetterPlay", lang)}
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pt-2 border-t border-text/10">
            {/* 4 Navigation Tabs */}
            <nav aria-label={tHub("languagesTitle", lang)} className="flex flex-wrap gap-1.5 sm:gap-2">
              {tabOptions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    safePop();
                    switchTab(item.id);
                  }}
                  aria-pressed={tab === item.id}
                  className={`px-3 sm:px-4 min-h-[44px] rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 transition duration-gentle ${
                    tab === item.id
                      ? "bg-primary text-white shadow-sm"
                      : "bg-bg text-text ring-1 ring-text/10 hover:bg-surface"
                  }`}
                >
                  <span aria-hidden>{item.emoji}</span>
                  <span className={scriptClass(tLang(item.key, lang))}>
                    {tLang(item.key, lang)}
                  </span>
                </button>
              ))}
            </nav>

            {/* 3-Tier Curriculum Selector */}
            <div
              role="group"
              aria-label={tHub("tierLabel", lang)}
              className="inline-flex flex-wrap rounded-2xl bg-bg p-1 ring-1 ring-text/10 gap-1"
            >
              {tierOptions.map((opt) => (
                <button
                  key={opt.tier}
                  type="button"
                  onClick={() => {
                    safePop();
                    useLanguageStore.getState().setTier(opt.tier);
                  }}
                  aria-pressed={langState.tier === opt.tier}
                  className={`px-2.5 sm:px-3 min-h-[44px] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition duration-gentle ${
                    langState.tier === opt.tier
                      ? "bg-primary text-white shadow-sm"
                      : "text-muted hover:text-text"
                  }`}
                >
                  <span aria-hidden>{opt.emoji}</span>
                  <span className={scriptClass(tLang(opt.key, lang))}>
                    {tLang(opt.key, lang)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Theme Filter Pills (shared across Discover & Play) */}
        {(tab === "discover" || tab === "play") && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                safePop();
                setTheme("all");
              }}
              aria-pressed={theme === "all"}
              className={`px-3.5 min-h-[44px] rounded-full text-xs sm:text-sm font-semibold ${
                theme === "all"
                  ? "bg-[#2A9D8F] text-white"
                  : "bg-surface text-text ring-1 ring-text/10"
              } ${scriptClass(tHub("all", lang))}`}
            >
              {tHub("all", lang)} ({LANGUAGE_CARDS.length})
            </button>
            {LANGUAGE_THEMES.map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => {
                  safePop();
                  setTheme(th.id);
                }}
                aria-pressed={theme === th.id}
                className={`px-3.5 min-h-[44px] rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 ${
                  theme === th.id
                    ? "bg-[#2A9D8F] text-white"
                    : "bg-surface text-text ring-1 ring-text/10"
                }`}
              >
                <span aria-hidden>{th.emoji}</span>
                <span className={scriptClass(L(th.label, lang))}>
                  {L(th.label, lang)}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Tab 1: Discover & Concept Bridge */}
        {tab === "discover" && (
          <LanguageDiscoverLab
            lang={lang}
            activeTarget={activeTarget}
            tier={langState.tier}
            cards={cards}
            selectedCardId={selectedCardId}
            practicedCardIds={langState.practicedCardIds}
            wordMastery={langState.wordMastery}
            onSelectCard={setSelectedCardId}
            onPracticeCard={(target, cardId) =>
              useLanguageStore.getState().recordCardPracticed(target, cardId)
            }
            onSpeak={safeSpeak}
          />
        )}

        {/* Tab 2: Sound & Memory Games */}
        {tab === "play" && (
          <LanguageGamesLab
            lang={lang}
            activeTarget={activeTarget}
            tier={langState.tier}
            theme={theme}
            cards={cards}
            quietMode={langState.quietMode}
            soundEnabled={soundEnabled}
            onSpeak={safeSpeak}
            onChime={safeChime}
            onPop={safePop}
            onQuizOutcome={(target, cardId, correct, now) => {
              const ts = Number.isFinite(now) && now > 0 ? now : Date.now();
              setNowMs(ts);
              useLanguageStore.getState().recordQuizOutcome(target, cardId, correct, ts);
            }}
            onMemoryWin={(target, moves, pairCount) =>
              useLanguageStore.getState().recordMemoryWin(target, moves, pairCount)
            }
          />
        )}

        {/* Tab 3: Sentence Builder & Global Culture Quests */}
        {tab === "build" && (
          <LanguageDialogueLab
            lang={lang}
            activeTarget={activeTarget}
            tier={langState.tier}
            theme={theme}
            quietMode={langState.quietMode}
            soundEnabled={soundEnabled}
            completedSentenceIds={langState.completedSentenceIds}
            completedMissionIds={langState.completedMissionIds}
            onSpeak={safeSpeak}
            onChime={safeChime}
            onPop={safePop}
            onSentenceSolved={(target, sentenceId) =>
              useLanguageStore.getState().recordSentenceSolved(target, sentenceId)
            }
            onMissionSolved={(missionId) =>
              useLanguageStore.getState().recordMissionSolved(missionId)
            }
          />
        )}

        {/* Tab 4: Language Passport & Gentle Spaced Review */}
        {tab === "passport" && (
          <LanguagePassportLab
            lang={lang}
            activeTarget={activeTarget}
            nowMs={nowMs}
            practicedCardIds={langState.practicedCardIds}
            wordMastery={langState.wordMastery}
            unlockedStamps={langState.unlockedStamps}
            unlockedBadges={langState.unlockedBadges}
            onSpeak={safeSpeak}
            onChime={safeChime}
            onPop={safePop}
            onGentleReview={(target, cardId, remembered, now) => {
              const ts = Number.isFinite(now) && now > 0 ? now : Date.now();
              setNowMs(ts);
              useLanguageStore.getState().recordGentleReview(target, cardId, remembered, ts);
            }}
          />
        )}

        {/* Collapsible School & Family Standards Guide */}
        <LanguageEducatorCard lang={lang} activeTab={tab} />

        {/* Localized Printable Script & Word Search Footer */}
        <section className="rounded-2xl bg-[#EFFAF7] border border-[#2A9D8F]/25 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={`text-sm font-bold text-text ${scriptClass(tLang("printablesTitle", lang))}`}>
              🖨 {tLang("printablesTitle", lang)}
            </p>
            <p className={`text-xs text-muted ${scriptClass(tLang("printablesDesc", lang))}`}>
              {tLang("printablesDesc", lang)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/printables?cat=english-alphabet"
              className={`rounded-full px-3 min-h-[44px] bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg ${scriptClass(englishPrintLabel)}`}
            >
              {englishPrintLabel}
            </Link>
            <Link
              href="/printables?cat=bangla-script"
              className={`rounded-full px-3 min-h-[44px] bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg ${scriptClass(banglaPrintLabel)}`}
            >
              {banglaPrintLabel}
            </Link>
            <Link
              href="/printables?cat=arabic-script"
              className={`rounded-full px-3 min-h-[44px] bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg ${scriptClass(arabicPrintLabel)}`}
            >
              {arabicPrintLabel}
            </Link>
            <Link
              href="/printables?cat=word-search"
              className={`rounded-full px-3 min-h-[44px] bg-primary text-white text-xs font-bold inline-flex items-center hover:bg-primary-dark ${scriptClass(tLang("printablesWordSearch", lang))}`}
            >
              {tLang("printablesWordSearch", lang)}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
