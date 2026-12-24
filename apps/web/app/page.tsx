"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LanguageSelect from "@/components/explore/LanguageSelect";
import { SubjectEmblem } from "@/components/art/OriginalIllustrations";
import BadgeLine from "@/components/words/BadgeLine";
import { assetPath } from "@/lib/paths";
import { useSettings, type LastActivity } from "@/store";
import { useGamify } from "@/lib/gamify";
import { useWords } from "@/lib/wordsStore";
import { useBadges } from "@/lib/badgesStore";
import { isRtl, scriptClass, tHub, useHubLang, type HubUiKey } from "@/lib/hubI18n";
import { useHubStore, type HubSubjectId } from "@/lib/hubStore";

type HubCardSpec = {
  id: HubSubjectId;
  href: string;
  titleKey: HubUiKey;
  descKey: HubUiKey;
  accentBg: string;
  accentRing: string;
};

const HUB_CARDS: HubCardSpec[] = [
  {
    id: "preschool",
    href: "/preschool",
    titleKey: "preschoolTitle",
    descKey: "preschoolDesc",
    accentBg: "bg-[#FFF9EB]",
    accentRing: "ring-[#F4C430]/40",
  },
  {
    id: "languages",
    href: "/languages",
    titleKey: "languagesTitle",
    descKey: "languagesDesc",
    accentBg: "bg-[#EFFAF7]",
    accentRing: "ring-[#2A9D8F]/35",
  },
  {
    id: "science",
    href: "/explore",
    titleKey: "scienceTitle",
    descKey: "scienceDesc",
    accentBg: "bg-[#F0F7FF]",
    accentRing: "ring-[#4DA8DA]/40",
  },
  {
    id: "arts",
    href: "/arts",
    titleKey: "artsTitle",
    descKey: "artsDesc",
    accentBg: "bg-[#FFF3F4]",
    accentRing: "ring-[#EC7D88]/40",
  },
  {
    id: "business",
    href: "/business",
    titleKey: "businessTitle",
    descKey: "businessDesc",
    accentBg: "bg-[#F3FAF6]",
    accentRing: "ring-[#6B9080]/40",
  },
  {
    id: "printables",
    href: "/printables",
    titleKey: "printablesTitle",
    descKey: "printablesDesc",
    accentBg: "bg-[#FAF6F0]",
    accentRing: "ring-[#D4A373]/45",
  },
];

function ContinueChip() {
  const [last, setLast] = useState<LastActivity>(null);
  useEffect(() => {
    const read = () => setLast(useSettings.getState().lastActivity);
    read();
    return useSettings.subscribe(read);
  }, []);
  if (!last) return null;
  return (
    <Link
      href={`/play?lang=${last.lang}&stage=${last.stage}&type=${last.type}&item=${last.itemId}`}
      className="bg-surface text-text ring-1 ring-primary/35 rounded-2xl px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-2 hover:shadow-sm active:scale-[0.98] transition duration-gentle"
    >
      <span aria-hidden>▶</span> Continue
    </Link>
  );
}

function SeedLine() {
  const [g, setG] = useState<{ xp: number; streak: number }>({ xp: 0, streak: 0 });
  useEffect(() => {
    const read = () => {
      const s = useGamify.getState();
      setG({ xp: s.xp, streak: s.streak });
    };
    read();
    return useGamify.subscribe(read);
  }, []);
  if (g.xp === 0) return null;
  return (
    <p className="text-sm text-muted text-center" role="status">
      <span aria-hidden>🌱</span> {g.xp} seeds
      {g.streak > 1 && (
        <>
          <span aria-hidden> · 🔥</span> {g.streak}-day streak
        </>
      )}
    </p>
  );
}

export default function Home() {
  const [lang, setLang] = useHubLang();
  const [learner, setLearner] = useState<"child" | "grownup">("child");
  const [hubStats, setHubStats] = useState<{
    starsBySubject: Record<HubSubjectId, number>;
    totalStars: number;
    bestStreak: number;
  }>({
    starsBySubject: { preschool: 0, languages: 0, science: 0, arts: 0, business: 0, printables: 0 },
    totalStars: 0,
    bestStreak: 0,
  });

  useEffect(() => {
    const readSettings = () => {
      const stored = useSettings.getState().learner;
      if (stored) setLearner(stored);
    };
    readSettings();
    const unsubSettings = useSettings.subscribe(readSettings);

    const readHub = () => {
      const st = useHubStore.getState();
      const totalStars = Object.values(st.starsBySubject).reduce((a, b) => a + b, 0);
      setHubStats({
        starsBySubject: st.starsBySubject,
        totalStars,
        bestStreak: st.bestStreak,
      });
    };
    readHub();
    const unsubHub = useHubStore.subscribe(readHub);

    return () => {
      unsubSettings();
      unsubHub();
    };
  }, []);

  useEffect(() => {
    const gm = useGamify.getState();
    const w = useWords.getState();
    useBadges.getState().sync({
      bestStreak: gm.bestStreak,
      gapDays: gm.gapDays,
      rowsLearned: w.known.length,
      widestRowLangs: 0,
      langsSelected: 0,
      langsLearned: 0,
    });
  }, []);

  const chooseLearner = (who: "child" | "grownup") => {
    setLearner(who);
    useSettings.getState().set({ learner: who });
  };

  return (
    <main
      dir={isRtl(lang) ? "rtl" : "ltr"}
      className="min-h-screen px-4 sm:px-6 pt-5 pb-14"
    >
      <div className="max-w-5xl mx-auto flex flex-col gap-7">
        {/* Top Navigation & Language Controls */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export with unoptimized images */}
            <img
              src={assetPath("/icons/icon-192.png")}
              alt=""
              aria-hidden
              width={52}
              height={52}
              className="rounded-2xl shadow-sm"
            />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-text tracking-tight leading-none">
                shishu
              </h1>
              <p className={`text-xs text-muted mt-1 ${scriptClass(tHub("unlimitedBadge", lang))}`}>
                {tHub("unlimitedBadge", lang)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Non-blocking learner preference toggle */}
            <div
              role="group"
              aria-label="Learner mode"
              className="inline-flex rounded-full bg-surface p-1 ring-1 ring-text/10 shadow-sm"
            >
              {(["child", "grownup"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={learner === mode}
                  onClick={() => chooseLearner(mode)}
                  className={`px-3 h-8 rounded-full text-xs font-semibold transition duration-gentle ${
                    learner === mode
                      ? "bg-primary text-white"
                      : "text-muted hover:text-text"
                  } ${scriptClass(tHub(mode === "child" ? "learnerChild" : "learnerGrownup", lang))}`}
                >
                  {tHub(mode === "child" ? "learnerChild" : "learnerGrownup", lang)}
                </button>
              ))}
            </div>

            {hubStats.totalStars > 0 && (
              <span className="inline-flex items-center gap-1 px-3 h-9 rounded-full bg-surface ring-1 ring-text/10 shadow-sm text-xs font-semibold">
                <span aria-hidden>⭐</span> {hubStats.totalStars}
                {hubStats.bestStreak > 1 && (
                  <>
                    <span aria-hidden className="ms-1">🔥</span>
                    {hubStats.bestStreak}
                  </>
                )}
              </span>
            )}

            <LanguageSelect lang={lang} setLang={setLang} variant="light" />
          </div>
        </header>

        {/* Hero Banner */}
        <section className="card bg-gradient-to-br from-surface via-surface to-[#EEF5F1] border border-primary/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className={`text-2xl sm:text-3xl font-bold text-text ${scriptClass(tHub("hubTitle", lang))}`}>
              {tHub("hubTitle", lang)}
            </h2>
            <p className={`text-sm sm:text-base text-muted leading-relaxed ${scriptClass(tHub("hubSubtitle", lang))}`}>
              {tHub("hubSubtitle", lang)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <ContinueChip />
            <Link
              href="/parent"
              className="bg-bg text-text ring-1 ring-text/15 rounded-2xl px-4 py-2.5 text-sm font-semibold hover:bg-surface active:scale-[0.98] transition duration-gentle"
            >
              {tHub("parentCorner", lang)}
            </Link>
          </div>
        </section>

        {/* 6 Interactive Hub Cards (always visible immediately, zero lockout) */}
        <section aria-labelledby="hub-subjects-heading" className="space-y-3">
          <h2
            id="hub-subjects-heading"
            className={`text-lg font-bold text-text ${scriptClass(tHub("subjectsHeading", lang))}`}
          >
            {tHub("subjectsHeading", lang)}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {HUB_CARDS.map((card) => {
              const title = tHub(card.titleKey, lang);
              const desc = tHub(card.descKey, lang);
              const subjectStars = hubStats.starsBySubject[card.id] ?? 0;
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  className={`group rounded-3xl p-5 shadow-sm ring-1 ${card.accentBg} ${card.accentRing} hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99] transition duration-gentle flex flex-col justify-between gap-4`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="p-2 rounded-2xl bg-surface shadow-sm ring-1 ring-text/5">
                      <SubjectEmblem subject={card.id} className="w-12 h-12" />
                    </div>
                    {subjectStars > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface text-xs font-bold text-text ring-1 ring-text/10">
                        <span aria-hidden>⭐</span> {subjectStars}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <h3 className={`text-lg font-bold text-text group-hover:text-primary-dark ${scriptClass(title)}`}>
                      {title}
                    </h3>
                    <p className={`text-sm text-muted leading-snug ${scriptClass(desc)}`}>
                      {desc}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Quick Links to Classic Shishu Paths */}
        <section className="card space-y-3">
          <h2 className={`text-base font-bold text-text ${scriptClass(tHub("quickAccess", lang))}`}>
            {tHub("quickAccess", lang)}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              href="/learn"
              className="rounded-2xl bg-primary text-white px-4 py-3.5 text-sm font-semibold text-center hover:bg-primary-dark transition duration-gentle"
            >
              ✏️ {tHub("letterPlay", lang)}
            </Link>
            <Link
              href="/garden"
              className="rounded-2xl bg-[#1a2150] text-white px-4 py-3.5 text-sm font-semibold text-center hover:opacity-95 transition duration-gentle"
            >
              🌱 {tHub("seedGarden", lang)}
            </Link>
            <Link
              href="/words"
              className="rounded-2xl bg-bg text-text ring-1 ring-text/15 px-4 py-3.5 text-sm font-semibold text-center hover:bg-surface transition duration-gentle"
            >
              🌍 {tHub("wordRows", lang)}
            </Link>
          </div>
        </section>

        <SeedLine />
        <BadgeLine />

        <p className="text-xs sm:text-sm text-muted text-center">
          Free &amp; open source · No ads · Works offline · 14 languages &amp; 300 Word Rows
        </p>
      </div>
    </main>
  );
}
