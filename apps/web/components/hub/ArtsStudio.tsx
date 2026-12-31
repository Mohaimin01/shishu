"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ArtsCanvasStudio, { type CanvasSubMode } from "@/components/hub/ArtsCanvasStudio";
import ArtsColorLab from "@/components/hub/ArtsColorLab";
import ArtsMissions from "@/components/hub/ArtsMissions";
import ArtsSoundStudio from "@/components/hub/ArtsSoundStudio";
import HubHeader from "@/components/hub/HubHeader";
import { playSoundPop } from "@/lib/artsAudio";
import type {
  ArtsBadgeId,
  ArtsStampId,
  ArtsTier,
  InstrumentId,
  ScaleMode,
} from "@/lib/artsData";
import { DEFAULT_BPM, getDailyPrompt } from "@/lib/artsEngine";
import {
  STARTER_STAMP_IDS,
  useArtsStore,
  type SavedArtwork,
} from "@/lib/artsStore";
import { isRtl, L, scriptClass, tHub, useHubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";

type ArtsTab = "coloring" | "mixing" | "music" | "missions";

type SyncedArtsState = {
  tier: ArtsTier;
  scaleMode: ScaleMode;
  instrument: InstrumentId;
  bpm: number;
  bestCombo: number;
  mixesDiscovered: string[];
  earStreak: number;
  completedQuestIds: string[];
  exploredTraditionIds: string[];
  unlockedBadges: ArtsBadgeId[];
  unlockedStamps: ArtsStampId[];
  gallery: SavedArtwork[];
};

const DEFAULT_SYNCED_ARTS: SyncedArtsState = {
  tier: 1,
  scaleMode: "pentatonic",
  instrument: "xylophone",
  bpm: DEFAULT_BPM,
  bestCombo: 0,
  mixesDiscovered: [],
  earStreak: 0,
  completedQuestIds: [],
  exploredTraditionIds: [],
  unlockedBadges: [],
  unlockedStamps: [...STARTER_STAMP_IDS],
  gallery: [],
};

export default function ArtsStudio() {
  const [lang, setLang] = useHubLang();
  const [tab, setTab] = useState<ArtsTab>("coloring");
  const [arts, setArts] = useState<SyncedArtsState>(DEFAULT_SYNCED_ARTS);
  const [dayKey, setDayKey] = useState<string>("2026-01-01");
  const [requestedSubMode, setRequestedSubMode] = useState<CanvasSubMode | null>(null);

  // Hydration-safe store sync & daily spark date sync
  useEffect(() => {
    setDayKey(new Date().toISOString().slice(0, 10));

    const sync = () => {
      const st = useArtsStore.getState();
      setArts({
        tier: st.tier,
        scaleMode: st.scaleMode,
        instrument: st.instrument,
        bpm: st.bpm,
        bestCombo: st.bestCombo,
        mixesDiscovered: st.mixesDiscovered,
        earStreak: st.earStreak,
        completedQuestIds: st.completedQuestIds,
        exploredTraditionIds: st.exploredTraditionIds,
        unlockedBadges: st.unlockedBadges,
        unlockedStamps: st.unlockedStamps,
        gallery: st.gallery,
      });
    };
    sync();
    return useArtsStore.subscribe(sync);
  }, []);

  const dailySpark = getDailyPrompt(dayKey);

  const tierOptions: {
    tier: ArtsTier;
    emoji: string;
    key: "artsTier1Title" | "artsTier2Title" | "artsTier3Title";
  }[] = [
    { tier: 1, emoji: "🌱", key: "artsTier1Title" },
    { tier: 2, emoji: "🎨", key: "artsTier2Title" },
    { tier: 3, emoji: "🎼", key: "artsTier3Title" },
  ];

  const tabOptions: {
    id: ArtsTab;
    key: "tabColoring" | "tabMixing" | "tabMusic" | "tabArtsMissions";
    emoji: string;
  }[] = [
    { id: "coloring", key: "tabColoring", emoji: "🖌️" },
    { id: "mixing", key: "tabMixing", emoji: "🎨" },
    { id: "music", key: "tabMusic", emoji: "🎵" },
    { id: "missions", key: "tabArtsMissions", emoji: "🌍" },
  ];

  const handleTryDailySpark = () => {
    playSoundPop();
    setTab(dailySpark.suggestedTab);
    if (dailySpark.id === "dp-mandala" || dailySpark.id === "dp-synesthesia") {
      setRequestedSubMode("canvas");
    } else if (dailySpark.suggestedTab === "coloring") {
      setRequestedSubMode("coloring");
    }
  };

  return (
    <main dir={isRtl(lang) ? "rtl" : "ltr"} className="min-h-screen px-4 sm:px-6 pb-16">
      <div className="print:hidden">
        <HubHeader
          title={tHub("artsTitle", lang)}
          subtitle={tHub("artsDesc", lang)}
          subject="arts"
          lang={lang}
          setLang={setLang}
        />
      </div>

      <div className="max-w-5xl mx-auto space-y-5">
        {/* Daily Creative Spark Banner */}
        <section
          aria-label={tHub("dailySparkLabel", lang)}
          className="print:hidden rounded-3xl bg-[#FFF9EB] border border-[#F4C430]/45 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span aria-hidden className="text-2xl shrink-0">
              {dailySpark.emoji}
            </span>
            <div className="min-w-0">
              <p className={`text-xs font-bold uppercase tracking-wide text-[#7B5B00] ${scriptClass(tHub("dailySparkLabel", lang))}`}>
                ✨ {tHub("dailySparkLabel", lang)} · {L(dailySpark.title, lang)}
              </p>
              <p className={`text-sm font-medium text-text ${scriptClass(L(dailySpark.prompt, lang))}`}>
                {L(dailySpark.prompt, lang)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleTryDailySpark}
            className={`px-4 min-h-[42px] rounded-2xl bg-[#F4C430] text-[#2B2B2B] text-xs sm:text-sm font-bold hover:brightness-95 transition duration-gentle shrink-0 ${scriptClass(tHub("dailySparkTryBtn", lang))}`}
          >
            {tHub("dailySparkTryBtn", lang)} {isRtl(lang) ? "←" : "→"}
          </button>
        </section>

        {/* Navigation Tabs & Curriculum Tier Selector */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
          <nav aria-label={tHub("artsSectionsAria", lang)} className="flex flex-wrap gap-2">
            {tabOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playSoundPop();
                  setTab(item.id);
                }}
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
                onClick={() => {
                  playSoundPop();
                  useArtsStore.getState().setTier(opt.tier);
                }}
                aria-pressed={arts.tier === opt.tier}
                className={`px-3 min-h-[40px] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition duration-gentle ${
                  arts.tier === opt.tier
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

        {/* Tab 1: Vector Coloring, Symmetry & Paint-to-Sound Canvas, My Gallery */}
        {tab === "coloring" && (
          <ArtsCanvasStudio
            lang={lang}
            tier={arts.tier}
            scaleMode={arts.scaleMode}
            instrument={arts.instrument}
            unlockedStamps={arts.unlockedStamps}
            gallery={arts.gallery}
            requestedSubMode={requestedSubMode}
            onClearRequestedSubMode={() => setRequestedSubMode(null)}
            onSaveArtwork={(input) => useArtsStore.getState().saveArtwork(input)}
            onDeleteArtwork={(id) => useArtsStore.getState().deleteArtwork(id)}
            onCompleteActivity={(id, stars) =>
              useHubStore.getState().completeActivity("arts", id, stars)
            }
          />
        )}

        {/* Tab 2: Color Mixing Cauldron & Color Alchemist Quest */}
        {tab === "mixing" && (
          <ArtsColorLab
            lang={lang}
            mixesDiscovered={arts.mixesDiscovered}
            completedQuestIds={arts.completedQuestIds}
            onRecordColorMix={(resultId) =>
              useArtsStore.getState().recordColorMix(resultId)
            }
            onRecordQuestSolved={(questId) =>
              useArtsStore.getState().recordQuestSolved(questId)
            }
            onCompleteActivity={(id, stars) =>
              useHubStore.getState().completeActivity("arts", id, stars)
            }
          />
        )}

        {/* Tab 3: Music, Guided Songs, Rhythm Sequencer & Ear Challenge */}
        {tab === "music" && (
          <ArtsSoundStudio
            lang={lang}
            tier={arts.tier}
            scaleMode={arts.scaleMode}
            instrument={arts.instrument}
            bpm={arts.bpm}
            earStreak={arts.earStreak}
            bestCombo={arts.bestCombo}
            onSetScaleMode={(mode) => useArtsStore.getState().setScaleMode(mode)}
            onSetInstrument={(inst) => useArtsStore.getState().setInstrument(inst)}
            onSetBpm={(bpm) => useArtsStore.getState().setBpm(bpm)}
            onSongComplete={(songId, combo) =>
              useArtsStore.getState().recordSongComplete(songId, combo)
            }
            onEarCorrect={() => useArtsStore.getState().recordEarCorrect()}
            onEarMiss={() => useArtsStore.getState().recordEarMiss()}
            onCompleteActivity={(id, stars) =>
              useHubStore.getState().completeActivity("arts", id, stars)
            }
          />
        )}

        {/* Tab 4: Global Arts & Music Traditions, NCAS Quests, Badges & Stamps */}
        {tab === "missions" && (
          <ArtsMissions
            lang={lang}
            tier={arts.tier}
            exploredTraditionIds={arts.exploredTraditionIds}
            completedQuestIds={arts.completedQuestIds}
            unlockedBadges={arts.unlockedBadges}
            unlockedStamps={arts.unlockedStamps}
            onExploreTradition={(id) =>
              useArtsStore.getState().recordTraditionExplored(id)
            }
            onQuestSolved={(id) =>
              useArtsStore.getState().recordQuestSolved(id)
            }
            onQuestMiss={() => useHubStore.getState().resetStreak()}
          />
        )}

        {/* Printable Art, Coloring & Craft Packs Footer */}
        <section className="print:hidden rounded-2xl bg-[#FFF3F4] border border-[#EC7D88]/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={`text-sm font-bold text-text ${scriptClass(tHub("printablesFooterTitle", lang))}`}>
              🎨 {tHub("printablesFooterTitle", lang)}
            </p>
            <p className={`text-xs text-muted ${scriptClass(tHub("printablesFooterDesc", lang))}`}>
              {tHub("printablesFooterDesc", lang)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/printables?cat=drawing-coloring"
              className="rounded-full px-3 h-9 bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg"
            >
              {tHub("printablesColoringBtn", lang)}
            </Link>
            <Link
              href="/printables?cat=cut-and-glue"
              className="rounded-full px-3 h-9 bg-surface border border-text/15 text-xs font-bold inline-flex items-center hover:bg-bg"
            >
              {tHub("printablesCutGlueBtn", lang)}
            </Link>
            <Link
              href="/printables?cat=fine-motor"
              className="rounded-full px-3 h-9 bg-primary text-white text-xs font-bold inline-flex items-center hover:bg-primary-dark"
            >
              {tHub("printablesLinesBtn", lang)}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
