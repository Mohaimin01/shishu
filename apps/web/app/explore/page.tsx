"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { speak, stopSpeaking } from "@/lib/audio";
import {
  EXPLORE_MODULES,
  EXPLORE_UI,
  type ExploreLang,
  type ExploreModule,
  type ModuleMeta,
} from "@/lib/exploreData";
import ExploreHub from "@/components/explore/ExploreHub";
import QuickQuiz from "@/components/explore/QuickQuiz";

const SolarSystemScene = dynamic(() => import("@/components/explore/SolarSystemScene"), { ssr: false });
const EarthScene = dynamic(() => import("@/components/explore/EarthScene"), { ssr: false });
const MoonPhasesScene = dynamic(() => import("@/components/explore/MoonPhasesScene"), { ssr: false });
const ShapesScene = dynamic(() => import("@/components/explore/ShapesScene"), { ssr: false });
const ChemistryScene = dynamic(() => import("@/components/explore/ChemistryScene"), { ssr: false });
const PhysicsScene = dynamic(() => import("@/components/explore/PhysicsScene"), { ssr: false });
const BiologyScene = dynamic(() => import("@/components/explore/BiologyScene"), { ssr: false });
const MathsScene = dynamic(() => import("@/components/explore/MathsScene"), { ssr: false });

const BN = /[\u0980-\u09FF]/;

export default function ExplorePage() {
  const [lang, setLang] = useState<ExploreLang>("en");
  const [activeId, setActiveId] = useState<ExploreModule | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);

  // Restore last language preference (client-only to stay static-export safe)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("shishu-explore-lang");
      if (saved === "bn" || saved === "en") setLang(saved);
    } catch { /* ignore private mode */ }
  }, []);

  const changeLang = (l: ExploreLang) => {
    setLang(l);
    try {
      window.localStorage.setItem("shishu-explore-lang", l);
    } catch { /* ignore */ }
  };

  // Keyboard Escape returns from quiz or active module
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

  const cls = (s: string) => (BN.test(s) ? "font-bengali" : "");

  return (
    <main className="fixed inset-0 bg-[#060918] text-white flex flex-col overflow-hidden">
      {/* Persistent non-overlapping top HUD bar */}
      <header className="relative z-30 h-14 px-3 sm:px-4 bg-[#0b1029]/92 backdrop-blur-md border-b border-white/15 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => {
              stopSpeaking();
              setActiveId(null);
            }}
            className="rounded-full px-3 h-9 bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold flex items-center gap-1 shrink-0"
          >
            ← <span className="hidden sm:inline">{EXPLORE_UI.allTopics[lang]}</span>
          </button>

          {/* Compact horizontal topic switcher */}
          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto max-w-[54vw]" aria-label={EXPLORE_UI.allTopics[lang]}>
            {EXPLORE_MODULES.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  stopSpeaking();
                  setActiveId(m.id);
                  setQuizOpen(false);
                }}
                title={m.title[lang]}
                className={`px-2.5 h-9 rounded-full text-xs font-semibold transition flex items-center gap-1 shrink-0 ${cls(
                  m.title[lang],
                )} ${
                  m.id === activeModule.id
                    ? "bg-[#f6c959] text-[#0b1230]"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span aria-hidden>{m.emoji}</span>
                {m.id === activeModule.id && <span>{m.title[lang]}</span>}
              </button>
            ))}
          </nav>

          <span className={`lg:hidden text-sm font-bold truncate ${cls(activeModule.title[lang])}`}>
            {activeModule.emoji} {activeModule.title[lang]}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={() => speak(`${activeModule.question[lang]} ${activeModule.intro[lang]}`, lang, 0.9)}
            className="rounded-full px-3 h-9 bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1"
            title={EXPLORE_UI.readToMe[lang]}
          >
            🔊 <span className="hidden sm:inline">{EXPLORE_UI.listen[lang]}</span>
          </button>

          <button
            onClick={() => setQuizOpen(true)}
            className="rounded-full px-3 h-9 bg-[#f6c959] text-[#0b1230] text-xs font-bold flex items-center gap-1"
          >
            ✨ <span>{EXPLORE_UI.quickQuiz[lang]}</span>
          </button>

          <div className="rounded-full p-0.5 bg-white/10 flex" role="group" aria-label="Language">
            {(["en", "bn"] as ExploreLang[]).map((l) => (
              <button
                key={l}
                onClick={() => changeLang(l)}
                aria-pressed={lang === l}
                className={`px-2.5 h-8 rounded-full text-xs font-semibold ${
                  l === "bn" ? "font-bengali" : ""
                } ${lang === l ? "bg-white/25 text-white" : "text-white/65"}`}
              >
                {l === "bn" ? "বাং" : "EN"}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Subtle curious question ribbon */}
      <div className="relative z-20 px-4 py-1.5 bg-gradient-to-b from-[#0b1029]/75 to-transparent pointer-events-none">
        <p className={`text-center text-xs sm:text-sm font-semibold text-white/90 ${cls(activeModule.question[lang])}`}>
          {activeModule.question[lang]}
        </p>
      </div>

      {/* Full remaining viewport 3D stage */}
      <div className="relative flex-1 min-h-0 -mt-7">
        {activeModule.id === "solar-system" && <SolarSystemScene lang={lang} />}
        {activeModule.id === "earth" && <EarthScene lang={lang} />}
        {activeModule.id === "moon" && <MoonPhasesScene lang={lang} />}
        {activeModule.id === "shapes" && <ShapesScene lang={lang} />}
        {activeModule.id === "chemistry" && <ChemistryScene lang={lang} />}
        {activeModule.id === "physics" && <PhysicsScene lang={lang} />}
        {activeModule.id === "biology" && <BiologyScene lang={lang} />}
        {activeModule.id === "maths" && <MathsScene lang={lang} />}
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
