"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  playDrumHit,
  playInstrumentNote,
  playSoundChime,
  playSoundPop,
  speakIfEnabled,
} from "@/lib/artsAudio";
import {
  ARTS_BADGES,
  ARTS_QUESTS,
  ARTS_STAMPS,
  DRUM_TRACKS,
  GLOBAL_TRADITIONS,
  GUIDED_SONGS,
  RHYTHM_PRESETS,
  XYLOPHONE_NOTES,
  type ArtsBadgeId,
  type ArtsStampId,
  type ArtsTier,
  type GlobalTraditionSpec,
} from "@/lib/artsData";
import { isRtl, L, scriptClass, tHub, type HubLang } from "@/lib/hubI18n";
import { useSettings } from "@/store";

export type ArtsMissionsProps = {
  lang: HubLang;
  tier: ArtsTier;
  exploredTraditionIds: string[];
  completedQuestIds: string[];
  unlockedBadges: ArtsBadgeId[];
  unlockedStamps: ArtsStampId[];
  onExploreTradition: (traditionId: string) => void;
  onQuestSolved: (questId: string) => void;
  onQuestMiss: () => void;
};

export default function ArtsMissions({
  lang,
  tier,
  exploredTraditionIds,
  completedQuestIds,
  unlockedBadges,
  unlockedStamps,
  onExploreTradition,
  onQuestSolved,
  onQuestMiss,
}: ArtsMissionsProps) {
  const [tierFilter, setTierFilter] = useState<"all" | ArtsTier>("all");
  const [questIdx, setQuestIdx] = useState(0);
  const [pickedChoiceIdx, setPickedChoiceIdx] = useState<number | null>(null);
  const [playingTraditionId, setPlayingTraditionId] = useState<string | null>(null);
  const previewTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearPreviewTimers = useCallback(() => {
    for (const id of previewTimersRef.current) clearTimeout(id);
    previewTimersRef.current = [];
    setPlayingTraditionId(null);
  }, []);

  useEffect(() => {
    return () => {
      for (const id of previewTimersRef.current) clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    return useSettings.subscribe((st) => {
      if (!st.sound) {
        clearPreviewTimers();
      }
    });
  }, [clearPreviewTimers]);

  const filteredQuests = useMemo(() => {
    if (tierFilter === "all") return ARTS_QUESTS;
    return ARTS_QUESTS.filter((q) => q.tier === tierFilter);
  }, [tierFilter]);

  const activeQuest = filteredQuests[questIdx % filteredQuests.length] ?? ARTS_QUESTS[0];
  const solvedArtsQuestsCount = ARTS_QUESTS.filter((q) =>
    completedQuestIds.includes(q.id),
  ).length;

  const handleHearTradition = (trad: GlobalTraditionSpec) => {
    clearPreviewTimers();
    setPlayingTraditionId(trad.id);

    const song = GUIDED_SONGS.find((s) => s.id === trad.previewSongId) ?? GUIDED_SONGS[0];
    const preset = RHYTHM_PRESETS.find((p) => p.id === trad.previewPresetId) ?? RHYTHM_PRESETS[0];

    const motifNotes = song.notes.slice(0, 6);
    motifNotes.forEach((nIdx, step) => {
      const id = setTimeout(() => {
        const note = XYLOPHONE_NOTES[nIdx];
        if (note) playInstrumentNote(note.freq, "kalimba", 0.42);
      }, step * 280);
      previewTimersRef.current.push(id);
    });

    for (let step = 0; step < 8; step++) {
      const id = setTimeout(() => {
        for (const track of DRUM_TRACKS) {
          if (preset.pattern[track.id]?.[step]) {
            playDrumHit(track.id);
          }
        }
      }, step * 240);
      previewTimersRef.current.push(id);
    }

    const doneId = setTimeout(() => {
      setPlayingTraditionId((cur) => (cur === trad.id ? null : cur));
    }, 2100);
    previewTimersRef.current.push(doneId);
  };

  return (
    <section className="space-y-6">
      {/* 1. Global Arts & Music Traditions */}
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("globalTraditionsTitle", lang))}`}>
            🌍 {tHub("globalTraditionsTitle", lang)}
          </h2>
          <span dir="ltr" className="inline-block text-xs font-bold text-muted">
            {exploredTraditionIds.length}/{GLOBAL_TRADITIONS.length} {tHub("exploredBadge", lang)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GLOBAL_TRADITIONS.map((trad) => {
            const explored = exploredTraditionIds.includes(trad.id);
            const isPlaying = playingTraditionId === trad.id;
            return (
              <article
                key={trad.id}
                className={`rounded-3xl p-4 ring-1 flex flex-col justify-between gap-3 transition duration-gentle ${
                  explored
                    ? "bg-[#EFFAF7] ring-[#2A9D8F]/45"
                    : "bg-bg ring-text/10"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface text-[11px] font-bold text-muted ring-1 ring-text/10">
                      {L(trad.region, lang)}
                    </span>
                    {explored && (
                      <span className="px-2.5 py-0.5 rounded-full bg-primary text-white text-[11px] font-bold">
                        ✓ {tHub("exploredBadge", lang)}
                      </span>
                    )}
                  </div>

                  <h3 className={`text-base font-bold text-text flex items-center gap-2 ${scriptClass(L(trad.title, lang))}`}>
                    <span aria-hidden className="text-2xl">
                      {trad.emoji}
                    </span>
                    <span>{L(trad.title, lang)}</span>
                  </h3>

                  <div className="space-y-1.5 text-xs">
                    <p className={`text-text ${scriptClass(L(trad.artConnection, lang))}`}>
                      <strong className="text-primary-dark">{tHub("traditionArtLabel", lang)}:</strong>{" "}
                      {L(trad.artConnection, lang)}
                    </p>
                    <p className={`text-text ${scriptClass(L(trad.musicConnection, lang))}`}>
                      <strong className="text-[#9E3945]">{tHub("traditionMusicLabel", lang)}:</strong>{" "}
                      {L(trad.musicConnection, lang)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleHearTradition(trad)}
                    className={`px-3 min-h-[44px] rounded-xl text-xs font-semibold ring-1 transition duration-gentle ${
                      isPlaying
                        ? "bg-[#8338EC] text-white ring-[#8338EC]"
                        : "bg-surface text-text ring-text/15 hover:bg-white"
                    } ${scriptClass(tHub("hearGrooveBtn", lang))}`}
                  >
                    🔊 {tHub("hearGrooveBtn", lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playSoundChime(true);
                      onExploreTradition(trad.id);
                    }}
                    className={`px-3 min-h-[44px] rounded-xl text-xs font-semibold ${
                      explored
                        ? "bg-primary/15 text-primary-dark ring-1 ring-primary/30"
                        : "bg-primary text-white"
                    } ${scriptClass(explored ? tHub("exploredBadge", lang) : tHub("markExploredBtn", lang))}`}
                  >
                    ⭐ {explored ? tHub("exploredBadge", lang) : tHub("markExploredBtn", lang)}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* 2. NCAS Arts & Music Quests */}
      <div className="card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("artsQuestsTitle", lang))}`}>
              🎯 {tHub("artsQuestsTitle", lang)}
            </h2>
            <span dir="ltr" className="inline-block px-2.5 py-0.5 rounded-full bg-bg text-xs font-bold text-muted ring-1 ring-text/10">
              {solvedArtsQuestsCount}/{ARTS_QUESTS.length}
            </span>
          </div>

          <div role="group" aria-label={tHub("tierLabel", lang)} className="flex flex-wrap gap-1.5">
            {(["all", 1, 2, 3] as const).map((filterVal) => {
              const label =
                filterVal === "all"
                  ? tHub("filterAllTiers", lang)
                  : filterVal === 1
                    ? tHub("artsTier1Title", lang)
                    : filterVal === 2
                      ? tHub("artsTier2Title", lang)
                      : tHub("artsTier3Title", lang);
              return (
                <button
                  key={String(filterVal)}
                  type="button"
                  aria-pressed={tierFilter === filterVal}
                  onClick={() => {
                    playSoundPop();
                    setTierFilter(filterVal);
                    setQuestIdx(0);
                    setPickedChoiceIdx(null);
                  }}
                  className={`px-3 min-h-[40px] rounded-xl text-xs font-semibold transition duration-gentle ${
                    tierFilter === filterVal
                      ? "bg-primary text-white"
                      : filterVal === tier
                        ? "bg-[#E8F3EE] text-primary-dark ring-1 ring-primary/30"
                        : "bg-bg text-text ring-1 ring-text/10"
                  } ${scriptClass(label)}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl bg-bg p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className={`text-base font-bold text-text flex items-center gap-2 ${scriptClass(L(activeQuest.question, lang))}`}>
              <span aria-hidden className="text-2xl">
                {activeQuest.emoji}
              </span>
              <span>{L(activeQuest.question, lang)}</span>
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => speakIfEnabled(L(activeQuest.question, lang), lang)}
                className={`px-3 min-h-[40px] rounded-xl bg-[#EFFAF7] text-[#1E6F63] text-xs font-semibold ring-1 ring-[#2A9D8F]/30 ${scriptClass(tHub("hear", lang))}`}
              >
                🔊 {tHub("hear", lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  playSoundPop();
                  setQuestIdx((i) => (i + 1) % filteredQuests.length);
                  setPickedChoiceIdx(null);
                }}
                className={`px-3 min-h-[40px] rounded-xl bg-surface ring-1 ring-text/15 text-xs font-semibold text-primary ${scriptClass(tHub("next", lang))}`}
              >
                {tHub("next", lang)} {isRtl(lang) ? "←" : "→"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {activeQuest.choices.map((choice, cIdx) => {
              const label = L(choice, lang);
              const isPicked = pickedChoiceIdx === cIdx;
              const isRight = cIdx === activeQuest.answerIndex;
              const alreadySolved = pickedChoiceIdx === activeQuest.answerIndex;
              return (
                <button
                  key={cIdx}
                  type="button"
                  disabled={alreadySolved}
                  onClick={() => {
                    if (pickedChoiceIdx === activeQuest.answerIndex) return;
                    setPickedChoiceIdx(cIdx);
                    if (isRight) {
                      playSoundChime(true);
                      onQuestSolved(activeQuest.id);
                    } else {
                      playSoundChime(false);
                      onQuestMiss();
                    }
                  }}
                  className={`min-h-[48px] rounded-2xl p-3 text-start text-sm font-semibold ring-1 transition duration-gentle ${
                    isPicked
                      ? isRight
                        ? "bg-[#E8F3EE] ring-primary text-primary-dark"
                        : "bg-[#FFF5E8] ring-[#D4A373] text-[#9E4B16]"
                      : "bg-surface ring-text/10 hover:bg-white text-text"
                  } ${alreadySolved && !isPicked ? "opacity-60" : ""} ${scriptClass(label)}`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {pickedChoiceIdx !== null && (
            <div
              role="status"
              className={`rounded-2xl p-3.5 text-sm space-y-1 ${
                pickedChoiceIdx === activeQuest.answerIndex
                  ? "bg-[#E8F3EE]"
                  : "bg-[#FFF5E8]"
              }`}
            >
              <p className="font-bold text-text">
                {pickedChoiceIdx === activeQuest.answerIndex
                  ? tHub("greatJob", lang)
                  : tHub("tryAgain", lang)}
              </p>
              <p className={`text-xs text-muted ${scriptClass(L(activeQuest.why, lang))}`}>
                {L(activeQuest.why, lang)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 3. Studio Badges & Canvas Stamps Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("artsBadgesTitle", lang))}`}>
              🏅 {tHub("artsBadgesTitle", lang)}
            </h2>
            <span dir="ltr" className="inline-block text-xs font-bold text-muted">
              {unlockedBadges.length}/{ARTS_BADGES.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ARTS_BADGES.map((badge) => {
              const earned = unlockedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl p-3.5 space-y-1.5 ring-1 ${
                    earned
                      ? "bg-[#FFF9EB] ring-[#F4C430]/70"
                      : "bg-bg ring-text/10 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span aria-hidden className="text-2xl">
                      {earned ? badge.emoji : "🔒"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        earned
                          ? "bg-primary text-white"
                          : "bg-surface text-muted ring-1 ring-text/10"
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

        <div className="lg:col-span-5 card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("artsStampsShowcaseTitle", lang))}`}>
              ✨ {tHub("artsStampsShowcaseTitle", lang)}
            </h2>
            <span dir="ltr" className="inline-block text-xs font-bold text-muted">
              {unlockedStamps.length}/{ARTS_STAMPS.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {ARTS_STAMPS.map((st) => {
              const unlocked = unlockedStamps.includes(st.id);
              return (
                <div
                  key={st.id}
                  className={`rounded-2xl p-3 ring-1 flex items-center gap-2.5 ${
                    unlocked
                      ? "bg-[#EFFAF7] ring-[#2A9D8F]/40"
                      : "bg-bg ring-text/10 opacity-75"
                  }`}
                >
                  <span aria-hidden className="text-2xl">
                    {unlocked ? st.emoji : "🔒"}
                  </span>
                  <div className="min-w-0">
                    <p className={`text-xs font-bold text-text truncate ${scriptClass(L(st.label, lang))}`}>
                      {L(st.label, lang)}
                    </p>
                    <p className="text-[10px] font-semibold text-muted">
                      {unlocked ? tHub("unlockedStatus", lang) : tHub("lockedStatus", lang)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
