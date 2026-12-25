"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { speak, stopSpeaking } from "@/lib/audio";
import {
  EXPLORE_LANGS,
  EXPLORE_MODULES,
  EXPLORE_UI,
  L,
  isRtl,
  scriptClass,
  type ExploreLang,
  type ExploreModule,
  type ModuleMeta,
} from "@/lib/exploreData";
import ExploreHub from "@/components/explore/ExploreHub";
import LanguageSelect from "@/components/explore/LanguageSelect";
import QuickQuiz from "@/components/explore/QuickQuiz";

const SolarSystemScene = dynamic(() => import("@/components/explore/SolarSystemScene"), { ssr: false });
const EarthScene = dynamic(() => import("@/components/explore/EarthScene"), { ssr: false });
const MoonPhasesScene = dynamic(() => import("@/components/explore/MoonPhasesScene"), { ssr: false });
const ShapesScene = dynamic(() => import("@/components/explore/ShapesScene"), { ssr: false });
const ChemistryScene = dynamic(() => import("@/components/explore/ChemistryScene"), { ssr: false });
const PhysicsScene = dynamic(() => import("@/components/explore/PhysicsScene"), { ssr: false });
const BiologyScene = dynamic(() => import("@/components/explore/BiologyScene"), { ssr: false });
const MathsScene = dynamic(() => import("@/components/explore/MathsScene"), { ssr: false });
const RocketScene = dynamic(() => import("@/components/explore/RocketScene"), { ssr: false });
const MapsScene = dynamic(() => import("@/components/explore/MapsScene"), { ssr: false });
const GearsScene = dynamic(() => import("@/components/explore/GearsScene"), { ssr: false });
const EngineScene = dynamic(() => import("@/components/explore/EngineScene"), { ssr: false });
const CarBuilderScene = dynamic(() => import("@/components/explore/CarBuilderScene"), { ssr: false });

const VALID_LANGS = new Set(EXPLORE_LANGS.map((l) => l.code));

export default function ExplorePage() {
  const [lang, setLang] = useState<ExploreLang>("en");
  const [activeId, setActiveId] = useState<ExploreModule | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("shishu-explore-lang") as ExploreLang | null;
      if (saved && VALID_LANGS.has(saved)) setLang(saved);
    } catch { /* ignore private mode */ }
  }, []);

  const changeLang = (l: ExploreLang) => {
    stopSpeaking();
    setLang(l);
    try {
      window.localStorage.setItem("shishu-explore-lang", l);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (quizOpen) setQuizOpen(false);
        else if (activeId) setActiveId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quizOpen, activeId]);

  const activeModule: ModuleMeta | undefined = EXPLORE_MODULES.find((m) => m.id === activeId);

  if (!activeModule) {
    return (
      <ExploreHub
        lang={lang}
        setLang={changeLang}
        onSelect={(m) => {
          setActiveId(m.id);
          setQuizOpen(false);
        }}
      />
    );
  }

  return (
    <main
      dir={isRtl(lang) ? "rtl" : "ltr"}
      className="fixed inset-0 bg-[#060918] text-white flex flex-col overflow-hidden"
    >
      <header className="relative z-30 h-14 px-3 sm:px-4 bg-[#0b1029]/92 backdrop-blur-md border-b border-white/15 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => {
              stopSpeaking();
              setActiveId(null);
            }}
            className="rounded-full px-3 h-9 bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold flex items-center gap-1 shrink-0"
          >
            ← <span className="hidden sm:inline">{L(EXPLORE_UI.allTopics, lang)}</span>
          </button>

          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto max-w-[48vw]" aria-label={L(EXPLORE_UI.allTopics, lang)}>
            {EXPLORE_MODULES.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  stopSpeaking();
                  setActiveId(m.id);
                  setQuizOpen(false);
                }}
                title={L(m.title, lang)}
                className={`px-2.5 h-9 rounded-full text-xs font-semibold transition flex items-center gap-1 shrink-0 ${scriptClass(
                  L(m.title, lang),
                )} ${
                  m.id === activeModule.id
                    ? "bg-[#f6c959] text-[#0b1230]"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span aria-hidden>{m.emoji}</span>
                {m.id === activeModule.id && <span>{L(m.title, lang)}</span>}
              </button>
            ))}
          </nav>

          <span className={`lg:hidden text-sm font-bold truncate ${scriptClass(L(activeModule.title, lang))}`}>
            {activeModule.emoji} {L(activeModule.title, lang)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={() => speak(`${L(activeModule.question, lang)} ${L(activeModule.intro, lang)}`, lang, 0.9)}
            className="rounded-full px-3 h-9 bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1"
            title={L(EXPLORE_UI.readToMe, lang)}
          >
            🔊 <span className="hidden sm:inline">{L(EXPLORE_UI.listen, lang)}</span>
          </button>

          <button
            onClick={() => setQuizOpen(true)}
            className="rounded-full px-3 h-9 bg-[#f6c959] text-[#0b1230] text-xs font-bold flex items-center gap-1"
          >
            ✨ <span>{L(EXPLORE_UI.quickQuiz, lang)}</span>
          </button>

          <LanguageSelect lang={lang} setLang={changeLang} />
        </div>
      </header>

      <div className="relative z-20 px-4 py-1.5 bg-gradient-to-b from-[#0b1029]/75 to-transparent pointer-events-none">
        <p className={`text-center text-xs sm:text-sm font-semibold text-white/90 ${scriptClass(L(activeModule.question, lang))}`}>
          {L(activeModule.question, lang)}
        </p>
      </div>

      <div className="relative flex-1 min-h-0 -mt-7">
        {activeModule.id === "solar-system" && <SolarSystemScene lang={lang} />}
        {activeModule.id === "earth" && <EarthScene lang={lang} />}
        {activeModule.id === "moon" && <MoonPhasesScene lang={lang} />}
        {activeModule.id === "shapes" && <ShapesScene lang={lang} />}
        {activeModule.id === "chemistry" && <ChemistryScene lang={lang} />}
        {activeModule.id === "physics" && <PhysicsScene lang={lang} />}
        {activeModule.id === "biology" && <BiologyScene lang={lang} />}
        {activeModule.id === "maths" && <MathsScene lang={lang} />}
        {activeModule.id === "rockets" && <RocketScene lang={lang} />}
        {activeModule.id === "maps" && <MapsScene lang={lang} />}
        {activeModule.id === "gears" && <GearsScene lang={lang} />}
        {activeModule.id === "engine" && <EngineScene lang={lang} />}
        {activeModule.id === "car-builder" && <CarBuilderScene lang={lang} />}
      </div>

      {quizOpen && (
        <QuickQuiz
          questions={activeModule.quiz}
          lang={lang}
          onClose={() => setQuizOpen(false)}
        />
      )}
    </main>
  );
}
