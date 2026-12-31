"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  playDrumHit,
  playInstrumentNote,
  playSoundChime,
  playSoundPop,
} from "@/lib/artsAudio";
import {
  DRUM_TRACKS,
  GUIDED_SONGS,
  INSTRUMENTS,
  RHYTHM_PRESETS,
  XYLOPHONE_NOTES,
  type ArtsTier,
  type DrumTrackId,
  type InstrumentId,
  type RhythmPattern,
  type ScaleMode,
} from "@/lib/artsData";
import {
  clampBpm,
  createEmptyPattern,
  evaluateEarAttempt,
  evaluateFollowAlongStep,
  generateEarChallenge,
  getScaleNotes,
  MAX_BPM,
  MIN_BPM,
  nextPlayheadStep,
  stepIntervalMs,
  togglePatternCell,
} from "@/lib/artsEngine";
import { isRtl, L, scriptClass, tHub, type HubLang } from "@/lib/hubI18n";
import { useSettings } from "@/store";

function clonePattern(src: RhythmPattern): RhythmPattern {
  return {
    kick: [...src.kick],
    snare: [...src.snare],
    hihat: [...src.hihat],
    clave: [...src.clave],
  };
}

export type ArtsSoundStudioProps = {
  lang: HubLang;
  tier: ArtsTier;
  scaleMode: ScaleMode;
  instrument: InstrumentId;
  bpm: number;
  earStreak: number;
  bestCombo: number;
  onSetScaleMode: (mode: ScaleMode) => void;
  onSetInstrument: (inst: InstrumentId) => void;
  onSetBpm: (bpm: number) => void;
  onSongComplete: (songId: string, combo: number) => void;
  onEarCorrect: () => void;
  onEarMiss: () => void;
  onCompleteActivity: (activityId: string, stars?: number) => void;
};

export default function ArtsSoundStudio({
  lang,
  tier,
  scaleMode,
  instrument,
  bpm,
  earStreak,
  bestCombo,
  onSetScaleMode,
  onSetInstrument,
  onSetBpm,
  onSongComplete,
  onEarCorrect,
  onEarMiss,
  onCompleteActivity,
}: ArtsSoundStudioProps) {
  const scaleNotes = getScaleNotes(scaleMode);

  // Xylophone pulse
  const [activeNoteIdx, setActiveNoteIdx] = useState<number | null>(null);
  const noteTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Guided Song Play-Along
  const [selectedSongId, setSelectedSongId] = useState<string>(GUIDED_SONGS[0].id);
  const [followActive, setFollowActive] = useState(false);
  const [followStep, setFollowStep] = useState(0);
  const [combo, setCombo] = useState(0);
  const [songCompleted, setSongCompleted] = useState(false);
  const demoTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // 8-Step Rhythm Sequencer
  const [pattern, setPattern] = useState<RhythmPattern>(() => clonePattern(RHYTHM_PRESETS[0].pattern));
  const [activePresetId, setActivePresetId] = useState<string | null>(RHYTHM_PRESETS[0].id);
  const [isBeatPlaying, setIsBeatPlaying] = useState(false);
  const [playheadStep, setPlayheadStep] = useState<number>(-1);
  const patternRef = useRef<RhythmPattern>(pattern);
  const seqIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepCounterRef = useRef<number>(-1);
  const wasBeatPlayingRef = useRef<boolean>(false);

  // Listen & Echo Ear Challenge
  const earSeedRef = useRef<number>(1);
  const [earTarget, setEarTarget] = useState<number[]>(() =>
    generateEarChallenge(tier, scaleMode, 1),
  );
  const [earArmed, setEarArmed] = useState<boolean>(false);
  const [earAttempt, setEarAttempt] = useState<number[]>([]);
  const [earStatus, setEarStatus] = useState<"idle" | "progress" | "correct" | "retry">("idle");
  const earTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  patternRef.current = pattern;

  const selectedSong =
    GUIDED_SONGS.find((s) => s.id === selectedSongId) ?? GUIDED_SONGS[0];

  const clearDemoTimers = useCallback(() => {
    for (const id of demoTimersRef.current) clearTimeout(id);
    demoTimersRef.current = [];
  }, []);

  const clearEarTimers = useCallback(() => {
    for (const id of earTimersRef.current) clearTimeout(id);
    earTimersRef.current = [];
  }, []);

  const clearNoteTimers = useCallback(() => {
    for (const id of noteTimersRef.current) clearTimeout(id);
    noteTimersRef.current = [];
  }, []);

  const stopSequencer = useCallback(() => {
    if (seqIntervalRef.current) {
      clearInterval(seqIntervalRef.current);
      seqIntervalRef.current = null;
    }
    setIsBeatPlaying(false);
    setPlayheadStep(-1);
    stepCounterRef.current = -1;
  }, []);

  const stopAllPlayback = useCallback(() => {
    clearDemoTimers();
    clearEarTimers();
    clearNoteTimers();
    stopSequencer();
    setActiveNoteIdx(null);
  }, [clearDemoTimers, clearEarTimers, clearNoteTimers, stopSequencer]);

  // Clean up all active timers/intervals on unmount
  useEffect(() => {
    return () => {
      stopAllPlayback();
    };
  }, [stopAllPlayback]);

  // Stop active playback immediately if sound is muted
  useEffect(() => {
    return useSettings.subscribe((st) => {
      if (!st.sound) {
        stopAllPlayback();
      }
    });
  }, [stopAllPlayback]);

  // Auto-reset and regenerate Ear Challenge strictly when tier or scaleMode changes
  useEffect(() => {
    clearEarTimers();
    setEarArmed(false);
    setEarAttempt([]);
    setEarStatus("idle");
    setEarTarget(generateEarChallenge(tier, scaleMode, earSeedRef.current));
  }, [tier, scaleMode, clearEarTimers]);

  // Stop Follow Me cleanly if scaleMode switches to pentatonic on a diatonic song
  useEffect(() => {
    if (scaleMode === "pentatonic" && selectedSong.scaleMode === "diatonic") {
      setFollowActive(false);
      setFollowStep(0);
      setCombo(0);
    }
  }, [scaleMode, selectedSong.scaleMode]);

  // Sequencer loop (fires step 0 only on false -> true transition, never on BPM drag)
  useEffect(() => {
    if (!isBeatPlaying) {
      wasBeatPlayingRef.current = false;
      if (seqIntervalRef.current) {
        clearInterval(seqIntervalRef.current);
        seqIntervalRef.current = null;
      }
      return;
    }

    const tick = () => {
      const nextStep = nextPlayheadStep(stepCounterRef.current, 8);
      stepCounterRef.current = nextStep;
      setPlayheadStep(nextStep);
      const grid = patternRef.current;
      for (const track of DRUM_TRACKS) {
        if (grid[track.id]?.[nextStep]) {
          playDrumHit(track.id);
        }
      }
    };

    if (!wasBeatPlayingRef.current) {
      wasBeatPlayingRef.current = true;
      tick();
    }
    const intervalMs = stepIntervalMs(bpm);
    seqIntervalRef.current = setInterval(tick, intervalMs);

    return () => {
      if (seqIntervalRef.current) {
        clearInterval(seqIntervalRef.current);
        seqIntervalRef.current = null;
      }
    };
  }, [isBeatPlaying, bpm]);

  const pulseNoteBar = useCallback((noteIdx: number) => {
    setActiveNoteIdx(noteIdx);
    const id = setTimeout(() => {
      setActiveNoteIdx((cur) => (cur === noteIdx ? null : cur));
    }, 220);
    noteTimersRef.current.push(id);
  }, []);

  const handlePlayBar = useCallback(
    (noteIdx: number) => {
      const note = XYLOPHONE_NOTES[noteIdx];
      if (!note) return;
      const spec = INSTRUMENTS.find((i) => i.id === instrument);
      playInstrumentNote(note.freq, instrument, spec?.decaySec ?? 0.45);
      pulseNoteBar(noteIdx);
      onCompleteActivity(`note-${note.id}`, 1);

      if (followActive) {
        const res = evaluateFollowAlongStep(selectedSong.notes, followStep, noteIdx);
        if (res.hit) {
          const nextCombo = combo + 1;
          setCombo(nextCombo);
          setFollowStep(res.nextStep);
          if (res.completed) {
            setFollowActive(false);
            setSongCompleted(true);
            playSoundChime(true);
            onSongComplete(selectedSong.id, nextCombo);
          }
        } else {
          setCombo(0);
        }
        return;
      }

      if (earArmed) {
        const nextAttempt = [...earAttempt, noteIdx];
        const result = evaluateEarAttempt(earTarget, nextAttempt);
        if (result === "progress") {
          setEarAttempt(nextAttempt);
          setEarStatus("progress");
        } else if (result === "correct") {
          setEarAttempt(nextAttempt);
          setEarStatus("correct");
          setEarArmed(false);
          playSoundChime(true);
          onEarCorrect();
        } else {
          setEarAttempt([]);
          setEarStatus("retry");
          playSoundChime(false);
          onEarMiss();
        }
      }
    },
    [
      combo,
      earArmed,
      earAttempt,
      earTarget,
      followActive,
      followStep,
      instrument,
      onCompleteActivity,
      onEarCorrect,
      onEarMiss,
      onSongComplete,
      pulseNoteBar,
      selectedSong.id,
      selectedSong.notes,
    ],
  );

  // Keyboard shortcuts 1..N mapped to visible scale bars, ignoring inputs/modifiers
  const handlePlayBarRef = useRef(handlePlayBar);
  handlePlayBarRef.current = handlePlayBar;
  const scaleNotesRef = useRef(scaleNotes);
  scaleNotesRef.current = scaleNotes;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "SELECT" ||
          tag === "TEXTAREA" ||
          target.isContentEditable
        ) {
          return;
        }
      }
      const num = Number(e.key);
      if (!Number.isInteger(num) || num < 1 || num > scaleNotesRef.current.length) {
        return;
      }
      const bar = scaleNotesRef.current[num - 1];
      if (bar) {
        handlePlayBarRef.current(bar.noteIdx);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSelectSong = (songId: string) => {
    playSoundPop();
    clearDemoTimers();
    const song = GUIDED_SONGS.find((s) => s.id === songId) ?? GUIDED_SONGS[0];
    setSelectedSongId(song.id);
    setFollowActive(false);
    setFollowStep(0);
    setCombo(0);
    setSongCompleted(false);
    if (song.scaleMode === "diatonic" && scaleMode !== "diatonic") {
      onSetScaleMode("diatonic");
    }
  };

  const handleListenDemo = () => {
    clearDemoTimers();
    clearEarTimers();
    setEarArmed(false);
    setFollowActive(false);
    setSongCompleted(false);
    if (selectedSong.scaleMode === "diatonic" && scaleMode !== "diatonic") {
      onSetScaleMode("diatonic");
    }
    const stepMs = Math.max(220, Math.round((60000 / clampBpm(bpm)) * 0.65));
    const spec = INSTRUMENTS.find((i) => i.id === instrument);
    selectedSong.notes.forEach((nIdx, step) => {
      const id = setTimeout(() => {
        const note = XYLOPHONE_NOTES[nIdx];
        if (!note) return;
        playInstrumentNote(note.freq, instrument, spec?.decaySec ?? 0.45);
        pulseNoteBar(nIdx);
      }, step * stepMs);
      demoTimersRef.current.push(id);
    });
    onCompleteActivity(`demo-${selectedSong.id}`, 1);
  };

  const handleToggleFollowMe = () => {
    clearDemoTimers();
    clearEarTimers();
    if (followActive) {
      playSoundPop();
      setFollowActive(false);
      return;
    }
    playSoundPop();
    if (selectedSong.scaleMode === "diatonic" && scaleMode !== "diatonic") {
      onSetScaleMode("diatonic");
    }
    setEarArmed(false);
    setFollowStep(0);
    setCombo(0);
    setSongCompleted(false);
    setFollowActive(true);
  };

  const playEarSequence = (targetNotes: readonly number[]) => {
    clearDemoTimers();
    clearEarTimers();
    setFollowActive(false);
    setEarArmed(true);
    setEarAttempt([]);
    setEarStatus("idle");

    const spec = INSTRUMENTS.find((i) => i.id === instrument);
    targetNotes.forEach((nIdx, step) => {
      const id = setTimeout(() => {
        const note = XYLOPHONE_NOTES[nIdx];
        if (!note) return;
        playInstrumentNote(note.freq, instrument, spec?.decaySec ?? 0.45);
        pulseNoteBar(nIdx);
      }, step * 420);
      earTimersRef.current.push(id);
    });
  };

  const handleNewEarChallenge = () => {
    const nextSeed = earSeedRef.current + 1;
    earSeedRef.current = nextSeed;
    const nextTarget = generateEarChallenge(tier, scaleMode, nextSeed);
    setEarTarget(nextTarget);
    playEarSequence(nextTarget);
  };

  const handleToggleCell = (track: DrumTrackId, step: number) => {
    playSoundPop();
    setActivePresetId(null);
    setPattern((prev) => togglePatternCell(prev, track, step));
  };

  const handleLoadPreset = (presetId: string) => {
    const preset = RHYTHM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    playSoundPop();
    setActivePresetId(preset.id);
    setPattern(clonePattern(preset.pattern));
    onSetBpm(preset.defaultBpm);
  };

  const followTargetNoteIdx =
    followActive && followStep < selectedSong.notes.length
      ? selectedSong.notes[followStep]
      : null;

  return (
    <section className="space-y-5">
      {/* Studio Controls: Instrument, Scale Mode, BPM */}
      <div className="card space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Instruments */}
          <div className="lg:col-span-5 space-y-1.5">
            <p className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tHub("instrumentLabel", lang))}`}>
              {tHub("instrumentLabel", lang)}
            </p>
            <div role="group" aria-label={tHub("instrumentLabel", lang)} className="flex flex-wrap gap-2">
              {INSTRUMENTS.map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  aria-pressed={instrument === inst.id}
                  onClick={() => {
                    playSoundPop();
                    onSetInstrument(inst.id);
                  }}
                  className={`px-3 min-h-[44px] rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition duration-gentle ${
                    instrument === inst.id
                      ? "bg-primary text-white shadow-sm"
                      : "bg-bg text-text ring-1 ring-text/10 hover:bg-surface"
                  }`}
                >
                  <span aria-hidden>{inst.emoji}</span>
                  <span className={scriptClass(L(inst.label, lang))}>{L(inst.label, lang)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Scale Mode */}
          <div className="lg:col-span-4 space-y-1.5">
            <p className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tHub("scaleModeLabel", lang))}`}>
              {tHub("scaleModeLabel", lang)}
            </p>
            <div role="group" aria-label={tHub("scaleModeLabel", lang)} className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={scaleMode === "pentatonic"}
                onClick={() => {
                  playSoundPop();
                  if (followActive && selectedSong.scaleMode === "diatonic") {
                    setFollowActive(false);
                    setFollowStep(0);
                    setCombo(0);
                  }
                  onSetScaleMode("pentatonic");
                }}
                className={`px-3 min-h-[44px] rounded-2xl text-xs font-semibold transition duration-gentle ${
                  scaleMode === "pentatonic"
                    ? "bg-[#2A9D8F] text-white shadow-sm"
                    : "bg-bg text-text ring-1 ring-text/10 hover:bg-surface"
                } ${scriptClass(tHub("scalePentatonic", lang))}`}
              >
                ✨ {tHub("scalePentatonic", lang)}
              </button>
              <button
                type="button"
                aria-pressed={scaleMode === "diatonic"}
                onClick={() => {
                  playSoundPop();
                  onSetScaleMode("diatonic");
                }}
                className={`px-3 min-h-[44px] rounded-2xl text-xs font-semibold transition duration-gentle ${
                  scaleMode === "diatonic"
                    ? "bg-[#2A9D8F] text-white shadow-sm"
                    : "bg-bg text-text ring-1 ring-text/10 hover:bg-surface"
                } ${scriptClass(tHub("scaleDiatonic", lang))}`}
              >
                🌈 {tHub("scaleDiatonic", lang)}
              </button>
            </div>
          </div>

          {/* BPM Slider */}
          <div className="lg:col-span-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-muted">
              <label htmlFor="arts-bpm-slider" className={scriptClass(tHub("tempoBpmLabel", lang))}>
                {tHub("tempoBpmLabel", lang)}
              </label>
              <span dir="ltr" className="inline-block text-text font-bold">
                {bpm} BPM
              </span>
            </div>
            <div dir="ltr" className="flex items-center">
              <input
                id="arts-bpm-slider"
                type="range"
                min={MIN_BPM}
                max={MAX_BPM}
                value={bpm}
                onChange={(e) => onSetBpm(Number(e.target.value))}
                className="w-full h-11 accent-primary cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Guided Song Play-Along + Rainbow Xylophone / Solfege Bars */}
      <div className="card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("guidedSongsTitle", lang))}`}>
              🎶 {tHub("guidedSongsTitle", lang)}
            </h2>
            <p className={`text-xs sm:text-sm text-muted ${scriptClass(tHub("playNotes", lang))}`}>
              {tHub("playNotes", lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFF9EB] ring-1 ring-[#F4C430]/50 text-xs font-bold text-[#7B5B00] ${scriptClass(tHub("comboLabel", lang))}`}
            >
              <span aria-hidden>🔥</span>
              <span>{tHub("comboLabel", lang)}:</span>
              <span dir="ltr" className="inline-block">
                {combo}
              </span>
              <span>·</span>
              <span>{tHub("bestLabel", lang)}:</span>
              <span dir="ltr" className="inline-block">
                {bestCombo}
              </span>
            </span>
          </div>
        </div>

        {/* Song Picker */}
        <div className="flex flex-wrap gap-2">
          {GUIDED_SONGS.map((song) => (
            <button
              key={song.id}
              type="button"
              aria-pressed={selectedSong.id === song.id}
              onClick={() => handleSelectSong(song.id)}
              className={`px-3.5 min-h-[44px] rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition duration-gentle ${
                selectedSong.id === song.id
                  ? "bg-primary text-white shadow-sm"
                  : "bg-[#FFF3F4] text-[#9E3945] ring-1 ring-[#EC7D88]/40 hover:bg-[#FFE6E9]"
              }`}
            >
              <span aria-hidden>{song.emoji}</span>
              <span className={scriptClass(L(song.title, lang))}>{L(song.title, lang)}</span>
            </button>
          ))}
        </div>

        {/* Selected Song Controls */}
        <div className="rounded-2xl bg-bg p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className={`text-xs font-bold text-muted ${scriptClass(L(selectedSong.origin, lang))}`}>
              {selectedSong.emoji} {L(selectedSong.origin, lang)}
            </p>
            <p className={`text-sm font-medium text-text ${scriptClass(L(selectedSong.hint, lang))}`}>
              {L(selectedSong.hint, lang)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleListenDemo}
              className={`px-4 min-h-[44px] rounded-xl bg-surface ring-1 ring-text/15 text-sm font-semibold hover:bg-bg ${scriptClass(tHub("listenDemoBtn", lang))}`}
            >
              🔊 {tHub("listenDemoBtn", lang)}
            </button>
            <button
              type="button"
              aria-pressed={followActive}
              onClick={handleToggleFollowMe}
              className={`px-4 min-h-[44px] rounded-xl text-sm font-semibold ${
                followActive
                  ? "bg-[#E63946] text-white"
                  : "bg-primary text-white"
              } ${scriptClass(followActive ? tHub("stopFollowBtn", lang) : tHub("followMeBtn", lang))}`}
            >
              {followActive
                ? `⏹ ${tHub("stopFollowBtn", lang)}`
                : `⭐ ${tHub("followMeBtn", lang)}`}
            </button>
          </div>
        </div>

        {followActive && (
          <div
            role="status"
            dir="ltr"
            className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#FFF9EB] ring-1 ring-[#F4C430]/50 text-xs font-bold text-[#7B5B00]"
          >
            {selectedSong.notes.map((nIdx, idx) => {
              const done = idx < followStep;
              const current = idx === followStep;
              return (
                <span
                  key={idx}
                  className={`px-2 py-0.5 rounded-lg ${
                    done
                      ? "bg-[#3A9D5D] text-white"
                      : current
                        ? "bg-[#F4C430] text-[#2B2B2B] ring-2 ring-[#2B2B2B]/40"
                        : "bg-white text-muted"
                  }`}
                >
                  {XYLOPHONE_NOTES[nIdx]?.note}
                </span>
              );
            })}
          </div>
        )}

        {songCompleted && (
          <div
            role="status"
            className="rounded-2xl bg-[#E8F3EE] p-3.5 text-sm font-bold text-primary-dark"
          >
            🎉 {tHub("songCompletedMsg", lang)}
          </div>
        )}

        {/* Rainbow Xylophone / Solfege Bars */}
        <div
          dir="ltr"
          className={`grid gap-2.5 items-end pt-2 ${
            scaleNotes.length <= 6
              ? "grid-cols-3 sm:grid-cols-6"
              : "grid-cols-4 sm:grid-cols-8"
          }`}
        >
          {scaleNotes.map((n, visibleIdx) => {
            const isPulsing = activeNoteIdx === n.noteIdx;
            const isFollowTarget = followTargetNoteIdx === n.noteIdx;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => handlePlayBar(n.noteIdx)}
                style={{
                  backgroundColor: n.color,
                  height: `${188 - n.noteIdx * 10}px`,
                }}
                aria-label={`${n.note} ${n.solfege}`}
                className={`rounded-2xl text-white font-bold flex flex-col items-center justify-between py-3 px-2 shadow-sm transition duration-gentle active:scale-95 ${
                  isPulsing
                    ? "ring-4 ring-text/50 scale-105"
                    : isFollowTarget
                      ? "ring-4 ring-[#F4C430] scale-105 animate-pulse"
                      : ""
                }`}
              >
                <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-black/20">
                  {visibleIdx + 1}
                </span>
                <span className="text-lg">{n.note}</span>
                <span className="text-[11px] opacity-95 text-center leading-tight">
                  {n.solfege}
                </span>
              </button>
            );
          })}
        </div>

        <p className={`text-xs text-muted ${scriptClass(tHub("keyboardShortcutHint", lang))}`}>
          ⌨️ {tHub("keyboardShortcutHint", lang)}
        </p>
      </div>

      {/* Bottom Row: 8-Step Rhythm & Ostinato Sequencer + Listen & Echo Ear Challenge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 8-Step Rhythm & Ostinato Sequencer */}
        <div className="lg:col-span-7 card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("rhythmSequencerTitle", lang))}`}>
              🥁 {tHub("rhythmSequencerTitle", lang)}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={isBeatPlaying}
                onClick={() => {
                  if (isBeatPlaying) {
                    stopSequencer();
                  } else {
                    setIsBeatPlaying(true);
                    onCompleteActivity("rhythm-sequencer", 2);
                  }
                }}
                className={`px-4 min-h-[44px] rounded-xl text-sm font-semibold ${
                  isBeatPlaying ? "bg-[#E63946] text-white" : "bg-primary text-white"
                } ${scriptClass(isBeatPlaying ? tHub("stopBeatBtn", lang) : tHub("playBeatBtn", lang))}`}
              >
                {isBeatPlaying
                  ? `⏹ ${tHub("stopBeatBtn", lang)}`
                  : `▶ ${tHub("playBeatBtn", lang)}`}
              </button>
              <button
                type="button"
                onClick={() => {
                  playSoundPop();
                  setActivePresetId(null);
                  setPattern(createEmptyPattern(8));
                }}
                className={`px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-sm font-semibold ${scriptClass(tHub("clearBeatBtn", lang))}`}
              >
                {tHub("clearBeatBtn", lang)}
              </button>
            </div>
          </div>

          {/* Cultural Presets */}
          <div className="space-y-1.5">
            <p className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tHub("presetsLabel", lang))}`}>
              {tHub("presetsLabel", lang)}
            </p>
            <div className="flex flex-wrap gap-2">
              {RHYTHM_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={activePresetId === preset.id}
                  onClick={() => handleLoadPreset(preset.id)}
                  className={`px-3 min-h-[44px] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition duration-gentle ${
                    activePresetId === preset.id
                      ? "bg-[#2A9D8F] text-white"
                      : "bg-bg text-text ring-1 ring-text/10 hover:bg-surface"
                  }`}
                >
                  <span aria-hidden>{preset.emoji}</span>
                  <span className={scriptClass(L(preset.title, lang))}>{L(preset.title, lang)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sequencer Grid (always dir="ltr" so musical time flows left-to-right) */}
          <div dir="ltr" className="space-y-2 overflow-x-auto pb-1">
            <div className="min-w-[440px] space-y-2">
              {/* Step numbers */}
              <div className="grid grid-cols-[100px_repeat(8,minmax(0,1fr))] gap-1.5 items-center text-[11px] font-bold text-muted text-center">
                <span />
                {Array.from({ length: 8 }, (_, step) => (
                  <span
                    key={step}
                    className={`py-0.5 rounded-md ${
                      playheadStep === step ? "bg-[#E63946] text-white" : ""
                    }`}
                  >
                    {step + 1}
                  </span>
                ))}
              </div>

              {DRUM_TRACKS.map((track) => (
                <div
                  key={track.id}
                  className="grid grid-cols-[100px_repeat(8,minmax(0,1fr))] gap-1.5 items-center"
                >
                  <button
                    type="button"
                    onClick={() => playDrumHit(track.id)}
                    className="min-h-[44px] px-2 rounded-xl bg-bg ring-1 ring-text/10 text-xs font-bold text-text flex items-center gap-1.5 truncate hover:bg-surface"
                  >
                    <span aria-hidden>{track.emoji}</span>
                    <span className={`truncate ${scriptClass(L(track.label, lang))}`}>
                      {L(track.label, lang)}
                    </span>
                  </button>

                  {pattern[track.id].map((active, step) => {
                    const isCurrent = playheadStep === step;
                    return (
                      <button
                        key={step}
                        type="button"
                        aria-label={`${L(track.label, lang)} step ${step + 1}`}
                        aria-pressed={active}
                        onClick={() => handleToggleCell(track.id, step)}
                        style={active ? { backgroundColor: track.color } : undefined}
                        className={`min-h-[44px] rounded-xl transition duration-gentle ${
                          active
                            ? "text-white shadow-sm"
                            : "bg-bg ring-1 ring-text/15 hover:bg-surface"
                        } ${isCurrent ? "ring-2 ring-text/60 scale-105" : ""}`}
                      >
                        <span className="sr-only">{active ? "on" : "off"}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Listen & Echo Ear Challenge */}
        <div className="lg:col-span-5 card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("earChallengeTitle", lang))}`}>
              👂 {tHub("earChallengeTitle", lang)}
            </h2>
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E8F3EE] text-primary-dark text-xs font-bold ${scriptClass(tHub("earStreakLabel", lang))}`}
            >
              <span aria-hidden>🔥</span>
              <span>{tHub("earStreakLabel", lang)}:</span>
              <span dir="ltr" className="inline-block">
                {earStreak}
              </span>
            </span>
          </div>

          <p className={`text-sm text-muted ${scriptClass(tHub("earPrompt", lang))}`}>
            {tHub("earPrompt", lang)}
          </p>

          {/* Visual Pitch Contour Clue (always LTR) */}
          <div className="rounded-2xl bg-bg p-4 space-y-2">
            <p className={`text-xs font-bold text-muted ${scriptClass(tHub("earContourLabel", lang))}`}>
              {tHub("earContourLabel", lang)} ({earTarget.length})
            </p>
            <div dir="ltr" className="flex items-end gap-4 h-16 px-2">
              {earTarget.map((nIdx, idx) => {
                const answered = idx < earAttempt.length || earStatus === "correct";
                const bottomOffset = Math.round((nIdx / 7) * 40);
                return (
                  <div key={idx} className="flex flex-col items-center justify-end h-full">
                    <span
                      style={{ marginBottom: `${bottomOffset}px` }}
                      className={`w-5 h-5 rounded-full transition-colors ${
                        answered
                          ? "bg-primary ring-2 ring-primary/40"
                          : "bg-surface ring-2 ring-text/30"
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => playEarSequence(earTarget)}
              className={`btn-primary min-h-[44px] px-4 py-2 text-sm ${scriptClass(tHub("earPlayClueBtn", lang))}`}
            >
              🔊 {tHub("earPlayClueBtn", lang)}
            </button>
            <button
              type="button"
              onClick={handleNewEarChallenge}
              className={`px-4 min-h-[44px] rounded-2xl bg-bg ring-1 ring-text/15 text-sm font-semibold ${scriptClass(tHub("earNewBtn", lang))}`}
            >
              🎲 {tHub("earNewBtn", lang)}
            </button>
          </div>

          {earArmed && earStatus === "idle" && (
            <p role="status" className="text-xs font-semibold text-primary-dark">
              🎵 {tHub("earPrompt", lang)}
            </p>
          )}

          {earStatus === "progress" && (
            <p role="status" className="text-xs font-bold text-primary-dark">
              ✨ {earAttempt.length}/{earTarget.length}
            </p>
          )}

          {earStatus === "correct" && (
            <div role="status" className="rounded-2xl bg-[#E8F3EE] p-3 text-sm font-bold text-primary-dark flex flex-wrap items-center justify-between gap-2">
              <span>🎉 {tHub("greatJob", lang)}</span>
              <button
                type="button"
                onClick={handleNewEarChallenge}
                className={`px-3 min-h-[36px] rounded-xl bg-primary text-white text-xs font-semibold ${scriptClass(tHub("earNewBtn", lang))}`}
              >
                {tHub("earNewBtn", lang)} {isRtl(lang) ? "←" : "→"}
              </button>
            </div>
          )}

          {earStatus === "retry" && (
            <p role="status" className="rounded-2xl bg-[#FFF5E8] p-3 text-xs font-semibold text-[#9E4B16]">
              {tHub("tryAgain", lang)}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
