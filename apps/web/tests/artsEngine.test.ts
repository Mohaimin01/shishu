import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ARTS_BADGES,
  ARTS_PALETTE,
  ARTS_QUESTS,
  ARTS_STAMPS,
  COLOR_ALCHEMIST_TARGETS,
  COLOR_MIXES,
  COLOR_MIX_MATRIX,
  COLORING_TEMPLATES,
  DAILY_PROMPTS,
  DRUM_TRACKS,
  GLOBAL_TRADITIONS,
  GUIDED_SONGS,
  INSTRUMENTS,
  MELODIES,
  PAINT_BASES,
  RHYTHM_PRESETS,
  XYLOPHONE_NOTES,
  type ArtsLang,
  type Localized7,
} from "@/lib/artsData";
import {
  CANVAS_MUSICAL_STEPS,
  clampBpm,
  computeSymmetryPoints,
  createEmptyPattern,
  DEFAULT_BPM,
  evaluateArtsUnlocks,
  evaluateEarAttempt,
  evaluateFollowAlongStep,
  generateEarChallenge,
  getDailyPrompt,
  getScaleIndices,
  getScaleNotes,
  MAX_BPM,
  MIN_BPM,
  mixPigments,
  nextPlayheadStep,
  stepIntervalMs,
  strokesToMusicalEvents,
  togglePatternCell,
} from "@/lib/artsEngine";
import {
  MAX_ARTS_AUDIO_GAIN,
  playDrumHit,
  playInstrumentNote,
  playSoundChime,
  playSoundPop,
  speakIfEnabled,
} from "@/lib/artsAudio";
import { MAX_GALLERY_ITEMS, STARTER_STAMP_IDS, useArtsStore } from "@/lib/artsStore";
import * as hubData from "@/lib/hubData";
import { HUB_LANGS, HUB_UI, tHub, type HubLang, type HubUiKey } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";
import { useGamify } from "@/lib/gamify";
import { useSettings } from "@/store";

const ALL_LANGS: HubLang[] = ["en", "bn", "ar", "hi", "ur", "es", "fr"];

function resetAllStores() {
  localStorage.clear();
  useArtsStore.getState().resetArtsProfile();
  useGamify.setState({ xp: 0, streak: 0, bestStreak: 0, lastDay: null, gapDays: 0 });
  useHubStore.setState({
    completedIds: [],
    starsBySubject: {
      preschool: 0,
      languages: 0,
      science: 0,
      arts: 0,
      business: 0,
      printables: 0,
    },
    bestStreak: 0,
    currentStreak: 0,
  });
  useSettings.setState({ sound: true });
}

beforeEach(() => {
  resetAllStores();
});

afterEach(() => {
  vi.restoreAllMocks();
  resetAllStores();
});

describe("1. Color Mixing & Quest Reachability", () => {
  it("produces valid, symmetric outcomes for all 25 ordered pairs (a, b) from PAINT_BASES", () => {
    expect(PAINT_BASES).toHaveLength(5);

    const uniqueResultIds = new Set<string>();
    for (const baseA of PAINT_BASES) {
      for (const baseB of PAINT_BASES) {
        const ab = mixPigments(baseA.id, baseB.id);
        const ba = mixPigments(baseB.id, baseA.id);

        expect(ab.resultId).toBe(ba.resultId);
        expect(ab.hex).toBe(ba.hex);
        expect(ab.temp).toBe(ba.temp);
        expect(["warm", "cool", "neutral"]).toContain(ab.temp);
        expect(ab.hex).toMatch(/^#[0-9A-Fa-f]{6}$/);
        expect(ab.name.en.trim().length).toBeGreaterThan(0);
        expect(ab.fact.en.trim().length).toBeGreaterThan(0);
        uniqueResultIds.add(ab.resultId);
      }
    }

    // 5 pure bases + 10 mixed combinations = 15 distinct outcomes
    expect(uniqueResultIds.size).toBe(15);
  });

  it("ensures every target in COLOR_ALCHEMIST_TARGETS is strictly reachable by at least one (baseA, baseB) pair in PAINT_BASES", () => {
    expect(COLOR_ALCHEMIST_TARGETS).toHaveLength(10);
    const baseIds = new Set<string>(PAINT_BASES.map((b) => b.id));

    for (const target of COLOR_ALCHEMIST_TARGETS) {
      expect(baseIds.has(target.targetId)).toBe(false);

      const matchingPairs: Array<[string, string]> = [];
      for (const baseA of PAINT_BASES) {
        for (const baseB of PAINT_BASES) {
          if (mixPigments(baseA.id, baseB.id).resultId === target.targetId) {
            matchingPairs.push([baseA.id, baseB.id]);
          }
        }
      }

      expect(
        matchingPairs.length,
        `Target '${target.targetId}' must be reachable from PAINT_BASES`,
      ).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("2. Scale, Guided Song & Ear Challenge", () => {
  it("returns 6 pentatonic notes [0, 1, 2, 4, 5, 7] and 8 diatonic notes, with C4 always at index 0", () => {
    const penta = getScaleNotes("pentatonic");
    const dia = getScaleNotes("diatonic");

    expect(penta).toHaveLength(6);
    expect(penta.map((n) => n.noteIdx)).toEqual([0, 1, 2, 4, 5, 7]);
    expect(penta[0].id).toBe("C4");
    expect(penta[0].noteIdx).toBe(0);

    expect(dia).toHaveLength(8);
    expect(dia.map((n) => n.noteIdx)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(dia[0].id).toBe("C4");
    expect(dia[0].noteIdx).toBe(0);
  });

  it("evaluates Guided Song Follow-Along hits, misses (without advancing), and completion", () => {
    const song = [0, 4, 5, 4];

    const miss0 = evaluateFollowAlongStep(song, 0, 2);
    expect(miss0).toEqual({ hit: false, nextStep: 0, completed: false });

    const hit0 = evaluateFollowAlongStep(song, 0, 0);
    expect(hit0).toEqual({ hit: true, nextStep: 1, completed: false });

    const miss1 = evaluateFollowAlongStep(song, hit0.nextStep, 0);
    expect(miss1).toEqual({ hit: false, nextStep: 1, completed: false });

    const hit1 = evaluateFollowAlongStep(song, 1, 4);
    expect(hit1).toEqual({ hit: true, nextStep: 2, completed: false });

    const hit2 = evaluateFollowAlongStep(song, 2, 5);
    expect(hit2).toEqual({ hit: true, nextStep: 3, completed: false });

    const finalHit = evaluateFollowAlongStep(song, 3, 4);
    expect(finalHit).toEqual({ hit: true, nextStep: 4, completed: true });

    // Empty or already past end safety
    expect(evaluateFollowAlongStep([], 0, 0)).toEqual({
      hit: false,
      nextStep: 0,
      completed: false,
    });
    expect(evaluateFollowAlongStep(song, 4, 4)).toEqual({
      hit: false,
      nextStep: 4,
      completed: true,
    });
  });

  it.each([
    { tier: 1 as const, expectedLen: 1 },
    { tier: 2 as const, expectedLen: 2 },
    { tier: 3 as const, expectedLen: 3 },
  ])(
    "generates deterministic Ear Challenges of length $expectedLen for Tier $tier in both scale modes",
    ({ tier, expectedLen }) => {
      for (const scaleMode of ["pentatonic", "diatonic"] as const) {
        const allowed = new Set(getScaleIndices(scaleMode));
        const a = generateEarChallenge(tier, scaleMode, 42);
        const b = generateEarChallenge(tier, scaleMode, 42);

        expect(a).toEqual(b);
        expect(a).toHaveLength(expectedLen);
        for (const noteIdx of a) {
          expect(allowed.has(noteIdx)).toBe(true);
        }
      }
    },
  );

  it("evaluates Ear Echo attempts across 'progress', 'correct', and 'retry'", () => {
    const target = [0, 4, 5];

    expect(evaluateEarAttempt(target, [0])).toBe("progress");
    expect(evaluateEarAttempt(target, [0, 4])).toBe("progress");
    expect(evaluateEarAttempt(target, [0, 4, 5])).toBe("correct");

    expect(evaluateEarAttempt(target, [2])).toBe("retry");
    expect(evaluateEarAttempt(target, [0, 2])).toBe("retry");
    expect(evaluateEarAttempt(target, [0, 4, 5, 7])).toBe("retry");
    expect(evaluateEarAttempt([], [0])).toBe("retry");
  });
});

describe("3. Rhythm Sequencer, Symmetry & Paint-to-Sound", () => {
  it("handles rhythm pattern creation, immutable cell toggling, BPM clamping, step interval, and wrap-around", () => {
    const empty = createEmptyPattern(8);
    expect(Object.keys(empty).sort()).toEqual(["clave", "hihat", "kick", "snare"]);
    for (const track of DRUM_TRACKS) {
      expect(empty[track.id]).toHaveLength(8);
      expect(empty[track.id].every((v) => v === false)).toBe(true);
    }

    const toggled = togglePatternCell(empty, "kick", 3);
    expect(toggled).not.toBe(empty);
    expect(toggled.kick[3]).toBe(true);
    expect(empty.kick[3]).toBe(false);
    expect(toggled.snare).toBe(empty.snare);

    // Out-of-bounds step leaves grid unchanged
    expect(togglePatternCell(toggled, "kick", 99)).toBe(toggled);
    expect(togglePatternCell(toggled, "kick", -1)).toBe(toggled);

    expect(MIN_BPM).toBe(60);
    expect(MAX_BPM).toBe(160);
    expect(clampBpm(20)).toBe(60);
    expect(clampBpm(60)).toBe(60);
    expect(clampBpm(120)).toBe(120);
    expect(clampBpm(250)).toBe(160);
    expect(clampBpm(Number.NaN)).toBe(DEFAULT_BPM);

    expect(stepIntervalMs(120)).toBe(250);
    expect(stepIntervalMs(60)).toBe(500);

    expect(nextPlayheadStep(0, 8)).toBe(1);
    expect(nextPlayheadStep(7, 8)).toBe(0);
    expect(nextPlayheadStep(-1, 8)).toBe(0);
  });

  it("computes 1, 2, 4, and 8 symmetry points clamped strictly within [0, size]", () => {
    const size = 320;
    const cases = [
      { mode: "none" as const, count: 1 },
      { mode: "mirror-x" as const, count: 2 },
      { mode: "mirror-4" as const, count: 4 },
      { mode: "mandala-8" as const, count: 8 },
    ];

    for (const { mode, count } of cases) {
      const pts = computeSymmetryPoints(60, 100, size, mode);
      expect(pts).toHaveLength(count);
      for (const [px, py] of pts) {
        expect(px).toBeGreaterThanOrEqual(0);
        expect(px).toBeLessThanOrEqual(size);
        expect(py).toBeGreaterThanOrEqual(0);
        expect(py).toBeLessThanOrEqual(size);
      }

      // Out-of-bounds inputs clamp safely into [0, size]
      const clamped = computeSymmetryPoints(-50, 999, size, mode);
      expect(clamped).toHaveLength(count);
      for (const [px, py] of clamped) {
        expect(px).toBeGreaterThanOrEqual(0);
        expect(px).toBeLessThanOrEqual(size);
        expect(py).toBeGreaterThanOrEqual(0);
        expect(py).toBeLessThanOrEqual(size);
      }
    }

    expect(computeSymmetryPoints(60, 100, size, "mirror-x")).toEqual([
      [60, 100],
      [260, 100],
    ]);
  });

  it("maps upper Y to higher pitch, lower Y to lower pitch, steps in [0, CANVAS_MUSICAL_STEPS - 1], and notes inside active scale", () => {
    const width = 320;
    const height = 320;
    const strokes = [
      {
        color: "#E63946",
        points: [
          [10, 10], // left, near top -> high pitch
          [280, 310], // right, near bottom -> low pitch
        ] as [number, number][],
      },
    ];

    for (const scaleMode of ["pentatonic", "diatonic"] as const) {
      const allowed = new Set(getScaleIndices(scaleMode));
      const events = strokesToMusicalEvents(strokes, width, height, scaleMode);

      expect(events.length).toBe(2);
      expect(events[0].step).toBeLessThan(events[1].step);
      expect(events[0].noteIdx).toBeGreaterThan(events[1].noteIdx);

      for (const ev of events) {
        expect(ev.step).toBeGreaterThanOrEqual(0);
        expect(ev.step).toBeLessThanOrEqual(CANVAS_MUSICAL_STEPS - 1);
        expect(allowed.has(ev.noteIdx)).toBe(true);
      }
    }
  });
});

describe("4. Unlocks & Daily Spark", () => {
  it("unlocks all 8 badges and all 4 unlockable stamps deterministically at milestone thresholds", () => {
    const emptyEval = evaluateArtsUnlocks({
      mixesDiscovered: [],
      songsCompletedCount: 0,
      bestEarStreak: 0,
      completedQuestIds: [],
      exploredTraditionIds: [],
      savedCount: 0,
      symmetryArtCount: 0,
      galleryCount: 0,
      unlockedBadges: [],
      unlockedStamps: [...STARTER_STAMP_IDS],
    });
    expect(emptyEval.unlockedBadges).toEqual([]);
    expect(emptyEval.unlockedStamps.sort()).toEqual([...STARTER_STAMP_IDS].sort());

    const fullEval = evaluateArtsUnlocks({
      mixesDiscovered: ["orange", "green", "purple", "pink", "sky", "cream"],
      songsCompletedCount: 2,
      bestEarStreak: 3,
      completedQuestIds: ["q-t1-orange"],
      exploredTraditionIds: ["bengal-alpana", "japan-taiko", "west-africa-djembe"],
      savedCount: 4,
      symmetryArtCount: 1,
      galleryCount: 4,
      unlockedBadges: [],
      unlockedStamps: [...STARTER_STAMP_IDS],
    });

    expect(fullEval.unlockedBadges.sort()).toEqual(ARTS_BADGES.map((b) => b.id).sort());
    expect(fullEval.newlyUnlockedBadges).toHaveLength(8);
    expect(fullEval.unlockedStamps.sort()).toEqual(ARTS_STAMPS.map((s) => s.id).sort());
    expect(fullEval.newlyUnlockedStamps.sort()).toEqual([
      "butterfly-gem",
      "djembe",
      "lantern",
      "lotus",
    ]);
  });

  it("wraps deterministically across all 7 DAILY_PROMPTS", () => {
    expect(DAILY_PROMPTS).toHaveLength(7);

    const seenIds = new Set<string>();
    for (let day = 0; day < 7; day++) {
      const p1 = getDailyPrompt(day);
      const p2 = getDailyPrompt(day + 7);
      expect(p1.id).toBe(p2.id);
      seenIds.add(p1.id);
    }
    expect(seenIds.size).toBe(7);

    // Date string determinism
    expect(getDailyPrompt("2026-12-31").id).toBe(getDailyPrompt("2026-12-31").id);
  });
});

describe("5. Store (useArtsStore) & Hub Sync", () => {
  it("deduplicates color mixes, tracks song bestCombo & count, ear streaks, and awards Hub stars", () => {
    const store = useArtsStore.getState();

    store.recordColorMix("orange");
    store.recordColorMix("orange");
    expect(useArtsStore.getState().mixesDiscovered).toEqual(["orange"]);
    expect(useHubStore.getState().starsBySubject.arts).toBe(2);

    store.recordSongComplete("twinkle", 5);
    store.recordSongComplete("sakura", 3);
    expect(useArtsStore.getState().songsCompletedCount).toBe(2);
    expect(useArtsStore.getState().bestCombo).toBe(5);
    expect(useArtsStore.getState().unlockedBadges).toContain("melody-maker");

    store.recordEarCorrect();
    store.recordEarCorrect();
    store.recordEarCorrect();
    expect(useArtsStore.getState().earStreak).toBe(3);
    expect(useArtsStore.getState().bestEarStreak).toBe(3);
    expect(useArtsStore.getState().unlockedBadges).toContain("ear-star");

    store.recordEarMiss();
    expect(useArtsStore.getState().earStreak).toBe(0);
    expect(useArtsStore.getState().bestEarStreak).toBe(3);

    const starsBeforeQuest = useHubStore.getState().starsBySubject.arts;
    store.recordQuestSolved("q-t1-orange");
    expect(useArtsStore.getState().completedQuestIds).toEqual(["q-t1-orange"]);
    expect(useHubStore.getState().starsBySubject.arts).toBe(starsBeforeQuest + 3);

    const starsBeforeTrad = useHubStore.getState().starsBySubject.arts;
    store.recordTraditionExplored("bengal-alpana");
    store.recordTraditionExplored("bengal-alpana"); // duplicate should not re-award
    expect(useArtsStore.getState().exploredTraditionIds).toEqual(["bengal-alpana"]);
    expect(useHubStore.getState().starsBySubject.arts).toBe(starsBeforeTrad + 2);
  });

  it("enforces MAX_GALLERY_ITEMS (12) FIFO cap with compact JSON (no data:image/ URLs), deleteArtwork, and resetArtsProfile", () => {
    expect(MAX_GALLERY_ITEMS).toBe(12);
    const store = useArtsStore.getState();

    const firstSaved = store.saveArtwork({
      title: "First Coloring",
      kind: "coloring",
      templateId: "rocket",
      regionColors: { nose: "#E63946" },
    });
    expect(firstSaved.kind).toBe("coloring");

    for (let i = 1; i <= 13; i++) {
      useArtsStore.getState().saveArtwork({
        title: `Canvas ${i}`,
        kind: "canvas",
        width: 320,
        height: 320,
        symmetry: "mandala-8",
        strokes: [{ color: "#2A6F97", brushSize: 6, points: [[10.4, 20.8]] }],
        stamps: [{ stampId: "star", emoji: "⭐", x: 160, y: 160, size: 28 }],
      });
    }

    const afterCap = useArtsStore.getState();
    expect(afterCap.gallery).toHaveLength(MAX_GALLERY_ITEMS);
    expect(afterCap.gallery[0].title).toBe("Canvas 13");
    expect(afterCap.gallery.some((item) => item.id === firstSaved.id)).toBe(false);
    expect(afterCap.unlockedBadges).toContain("first-canvas");
    expect(afterCap.unlockedBadges).toContain("symmetry-artist");
    expect(afterCap.unlockedBadges).toContain("gallery-curator");

    // Compact JSON check: zero data:image/ URLs stored anywhere
    const serialized = JSON.stringify(afterCap.gallery);
    expect(serialized).not.toContain("data:image/");
    for (const item of afterCap.gallery) {
      expect(["coloring", "canvas"]).toContain(item.kind);
    }

    const targetId = afterCap.gallery[0].id;
    afterCap.deleteArtwork(targetId);
    expect(useArtsStore.getState().gallery).toHaveLength(MAX_GALLERY_ITEMS - 1);
    expect(useArtsStore.getState().gallery.some((item) => item.id === targetId)).toBe(false);

    useArtsStore.getState().resetArtsProfile();
    const resetState = useArtsStore.getState();
    expect(resetState.tier).toBe(1);
    expect(resetState.scaleMode).toBe("pentatonic");
    expect(resetState.gallery).toEqual([]);
    expect(resetState.unlockedBadges).toEqual([]);
    expect(resetState.unlockedStamps).toEqual(STARTER_STAMP_IDS);
    expect(resetState.savedCount).toBe(0);
    expect(resetState.mixesDiscovered).toEqual([]);
  });

  it("safely rehydrates and recovers from corrupt/partial localStorage JSON with null arrays and malformed gallery items", async () => {
    localStorage.setItem(
      "shishu-arts",
      JSON.stringify({
        state: {
          tier: 99,
          scaleMode: "invalid-scale",
          instrument: "banjo",
          bpm: 999,
          bestCombo: -5,
          songsCompletedCount: "bad",
          mixesDiscovered: null,
          earStreak: null,
          bestEarStreak: -2,
          completedQuestIds: null,
          exploredTraditionIds: null,
          unlockedBadges: null,
          unlockedStamps: null,
          gallery: null,
          savedCount: null,
          symmetryArtCount: null,
        },
        version: 1,
      }),
    );

    await useArtsStore.persist.rehydrate();
    const recovered = useArtsStore.getState();
    expect(recovered.tier).toBe(1);
    expect(recovered.scaleMode).toBe("pentatonic");
    expect(recovered.instrument).toBe("xylophone");
    expect(recovered.bpm).toBe(MAX_BPM);
    expect(recovered.bestCombo).toBe(0);
    expect(recovered.mixesDiscovered).toEqual([]);
    expect(recovered.completedQuestIds).toEqual([]);
    expect(recovered.exploredTraditionIds).toEqual([]);
    expect(recovered.unlockedBadges).toEqual([]);
    expect(recovered.unlockedStamps).toEqual(STARTER_STAMP_IDS);
    expect(recovered.gallery).toEqual([]);

    // Also test malformed gallery entries inside a gallery array
    localStorage.setItem(
      "shishu-arts",
      JSON.stringify({
        state: {
          gallery: [
            null,
            { id: "bad-coloring", title: "Bad", kind: "coloring", templateId: "nonexistent" },
            {
              id: "ok-canvas",
              title: "Recovered Canvas",
              kind: "canvas",
              width: -10,
              height: 320,
              symmetry: "invalid-sym",
              strokes: [
                { color: "#E63946", brushSize: 6, points: [[10, 20], ["bad", 30]] },
                { bad: true },
              ],
              stamps: [null, { stampId: "star", emoji: "⭐", x: 50, y: 60, size: 24 }],
            },
          ],
        },
        version: 1,
      }),
    );

    await useArtsStore.persist.rehydrate();
    const recoveredGallery = useArtsStore.getState().gallery;
    expect(recoveredGallery).toHaveLength(1);
    expect(recoveredGallery[0].id).toBe("ok-canvas");
    if (recoveredGallery[0].kind === "canvas") {
      expect(recoveredGallery[0].width).toBe(320);
      expect(recoveredGallery[0].symmetry).toBe("none");
      expect(recoveredGallery[0].strokes).toHaveLength(1);
      expect(recoveredGallery[0].strokes[0].points).toEqual([[10, 20]]);
      expect(recoveredGallery[0].stamps).toHaveLength(1);
    }

    // Mutating actions continue working cleanly post-recovery
    expect(() => {
      useArtsStore.getState().recordColorMix("orange");
      useArtsStore.getState().recordQuestSolved("q-t1-orange");
    }).not.toThrow();
    expect(useArtsStore.getState().mixesDiscovered).toContain("orange");
  });
});

describe("6. Audio Safety (artsAudio.ts)", () => {
  it("safely no-ops in jsdom when AudioContext is absent", () => {
    const win = window as unknown as {
      AudioContext?: unknown;
      webkitAudioContext?: unknown;
    };
    const origAC = win.AudioContext;
    const origWebkit = win.webkitAudioContext;
    delete win.AudioContext;
    delete win.webkitAudioContext;

    try {
      expect(() => {
        playInstrumentNote(261.63, "xylophone");
        playDrumHit("kick");
        playDrumHit("snare");
        playDrumHit("hihat");
        playDrumHit("clave");
        playSoundPop();
        playSoundChime(true);
        speakIfEnabled("Do", "en");
      }).not.toThrow();
    } finally {
      win.AudioContext = origAC;
      win.webkitAudioContext = origWebkit;
    }
  });

  it("no-ops when useSettings.getState().sound === false even if AudioContext exists", () => {
    const created = vi.fn();
    class SpyAudioContext {
      constructor() {
        created();
      }
    }
    const win = window as unknown as { AudioContext?: unknown };
    const origAC = win.AudioContext;
    win.AudioContext = SpyAudioContext;
    useSettings.setState({ sound: false });

    try {
      playInstrumentNote(261.63, "kalimba");
      playDrumHit("snare");
      playSoundPop();
      playSoundChime(true);
      expect(speakIfEnabled("Hello", "en")).toBe(false);
      expect(created).not.toHaveBeenCalled();
    } finally {
      win.AudioContext = origAC;
      useSettings.setState({ sound: true });
    }
  });

  it("caps gain at <= MAX_ARTS_AUDIO_GAIN (0.18) and caches/reuses a single white-noise AudioBuffer across drum hits", () => {
    expect(MAX_ARTS_AUDIO_GAIN).toBe(0.18);

    const observedPeakGains: number[] = [];
    let createBufferCalls = 0;
    const createdBuffers: unknown[] = [];

    class MockAudioContext {
      state = "running";
      sampleRate = 44100;
      currentTime = 0;
      destination = {};

      resume = vi.fn(async () => {});

      createBuffer = vi.fn((channels: number, length: number, sampleRate: number) => {
        createBufferCalls++;
        const buf = {
          channels,
          length,
          sampleRate,
          getChannelData: () => new Float32Array(length),
        };
        createdBuffers.push(buf);
        return buf;
      });

      createBufferSource = vi.fn(() => ({
        buffer: null as unknown,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      }));

      createBiquadFilter = vi.fn(() => ({
        type: "lowpass",
        frequency: { value: 0 },
        connect: vi.fn(),
      }));

      createOscillator = vi.fn(() => ({
        type: "sine",
        frequency: {
          value: 0,
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      }));

      createGain = vi.fn(() => ({
        gain: {
          value: 0,
          setValueAtTime: vi.fn((val: number) => {
            observedPeakGains.push(val);
          }),
          exponentialRampToValueAtTime: vi.fn((val: number) => {
            observedPeakGains.push(val);
          }),
        },
        connect: vi.fn(),
      }));
    }

    const win = window as unknown as { AudioContext?: unknown };
    const origAC = win.AudioContext;
    win.AudioContext = MockAudioContext;
    useSettings.setState({ sound: true });

    try {
      for (const inst of INSTRUMENTS) {
        playInstrumentNote(329.63, inst.id);
      }
      playDrumHit("kick");
      playDrumHit("clave");
      playDrumHit("snare");
      playDrumHit("hihat");
      playDrumHit("snare");
      playDrumHit("hihat");

      expect(observedPeakGains.length).toBeGreaterThan(0);
      for (const g of observedPeakGains) {
        expect(g).toBeLessThanOrEqual(MAX_ARTS_AUDIO_GAIN);
      }
      expect(createBufferCalls).toBe(1);
      expect(createdBuffers).toHaveLength(1);
    } finally {
      win.AudioContext = origAC;
    }
  });
});

describe("7. 7-Language & Global Curriculum Completeness", () => {
  const PLACEHOLDER_RE = /\b(TODO|TBD|undefined|NaN|null)\b/;

  function assertLocalized7Clean(entry: Localized7, context: string) {
    for (const lang of ALL_LANGS) {
      const value = entry[lang as ArtsLang];
      expect(typeof value, `${context}.${lang} must be string`).toBe("string");
      expect(value.trim().length, `${context}.${lang} must be non-empty`).toBeGreaterThan(0);
      expect(PLACEHOLDER_RE.test(value), `${context}.${lang} has placeholder: ${value}`).toBe(false);
    }
  }

  it("matches the canonical 7 HUB_LANGS", () => {
    expect(HUB_LANGS.map((l) => l.code)).toEqual(ALL_LANGS);
  });

  it("validates every Localized7 field across all 15 artsData datasets", () => {
    expect(COLORING_TEMPLATES.length).toBeGreaterThanOrEqual(6);
    for (const tpl of COLORING_TEMPLATES) {
      assertLocalized7Clean(tpl.title, `COLORING_TEMPLATES[${tpl.id}].title`);
    }

    expect(ARTS_PALETTE.length).toBeGreaterThanOrEqual(8);
    for (const hex of ARTS_PALETTE) {
      expect(hex).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }

    for (const recipe of COLOR_MIXES) {
      assertLocalized7Clean(recipe.a.name, `COLOR_MIXES[${recipe.id}].a.name`);
      assertLocalized7Clean(recipe.b.name, `COLOR_MIXES[${recipe.id}].b.name`);
      assertLocalized7Clean(recipe.result.name, `COLOR_MIXES[${recipe.id}].result.name`);
      assertLocalized7Clean(recipe.fact, `COLOR_MIXES[${recipe.id}].fact`);
    }

    for (const base of PAINT_BASES) {
      assertLocalized7Clean(base.name, `PAINT_BASES[${base.id}].name`);
    }

    for (const [key, outcome] of Object.entries(COLOR_MIX_MATRIX)) {
      assertLocalized7Clean(outcome.name, `COLOR_MIX_MATRIX[${key}].name`);
      assertLocalized7Clean(outcome.fact, `COLOR_MIX_MATRIX[${key}].fact`);
    }

    for (const target of COLOR_ALCHEMIST_TARGETS) {
      assertLocalized7Clean(target.hint, `COLOR_ALCHEMIST_TARGETS[${target.targetId}].hint`);
    }

    for (const inst of INSTRUMENTS) {
      assertLocalized7Clean(inst.label, `INSTRUMENTS[${inst.id}].label`);
    }

    for (const song of GUIDED_SONGS) {
      assertLocalized7Clean(song.title, `GUIDED_SONGS[${song.id}].title`);
      assertLocalized7Clean(song.origin, `GUIDED_SONGS[${song.id}].origin`);
      assertLocalized7Clean(song.hint, `GUIDED_SONGS[${song.id}].hint`);
    }

    for (const track of DRUM_TRACKS) {
      assertLocalized7Clean(track.label, `DRUM_TRACKS[${track.id}].label`);
    }

    for (const preset of RHYTHM_PRESETS) {
      assertLocalized7Clean(preset.title, `RHYTHM_PRESETS[${preset.id}].title`);
      assertLocalized7Clean(preset.origin, `RHYTHM_PRESETS[${preset.id}].origin`);
    }

    for (const trad of GLOBAL_TRADITIONS) {
      assertLocalized7Clean(trad.region, `GLOBAL_TRADITIONS[${trad.id}].region`);
      assertLocalized7Clean(trad.title, `GLOBAL_TRADITIONS[${trad.id}].title`);
      assertLocalized7Clean(trad.artConnection, `GLOBAL_TRADITIONS[${trad.id}].artConnection`);
      assertLocalized7Clean(trad.musicConnection, `GLOBAL_TRADITIONS[${trad.id}].musicConnection`);
    }

    for (const quest of ARTS_QUESTS) {
      assertLocalized7Clean(quest.question, `ARTS_QUESTS[${quest.id}].question`);
      assertLocalized7Clean(quest.why, `ARTS_QUESTS[${quest.id}].why`);
      quest.choices.forEach((choice, idx) => {
        assertLocalized7Clean(choice, `ARTS_QUESTS[${quest.id}].choices[${idx}]`);
      });
    }

    for (const stamp of ARTS_STAMPS) {
      assertLocalized7Clean(stamp.label, `ARTS_STAMPS[${stamp.id}].label`);
    }

    for (const badge of ARTS_BADGES) {
      assertLocalized7Clean(badge.title, `ARTS_BADGES[${badge.id}].title`);
      assertLocalized7Clean(badge.desc, `ARTS_BADGES[${badge.id}].desc`);
    }

    for (const prompt of DAILY_PROMPTS) {
      assertLocalized7Clean(prompt.title, `DAILY_PROMPTS[${prompt.id}].title`);
      assertLocalized7Clean(prompt.prompt, `DAILY_PROMPTS[${prompt.id}].prompt`);
    }
  });

  it("ensures HUB_UI has non-empty strings across all 7 languages for all Arts keys", () => {
    const artsKeys: HubUiKey[] = [
      "artsTitle",
      "artsDesc",
      "tabColoring",
      "tabMixing",
      "tabMusic",
      "tabArtsMissions",
      "tapRegion",
      "clearCanvas",
      "mixColors",
      "playNotes",
      "artsTier1Title",
      "artsTier2Title",
      "artsTier3Title",
      "dailySparkLabel",
      "dailySparkTryBtn",
      "printablesFooterTitle",
      "printablesFooterDesc",
      "printablesColoringBtn",
      "printablesCutGlueBtn",
      "printablesLinesBtn",
      "modeVectorColoring",
      "modeSymmetryCanvas",
      "modeMyGallery",
      "undoBtn",
      "redoBtn",
      "saveToGallery",
      "savedToGalleryMsg",
      "downloadPng",
      "symmetryLabel",
      "symNone",
      "symMirrorX",
      "symMirror4",
      "symMandala8",
      "brushSizeLabel",
      "toolBrush",
      "toolStamp",
      "stampsLabel",
      "stampLockedHint",
      "musicalBrushLabel",
      "musicalBrushHint",
      "playPaintingBtn",
      "stopPlayingBtn",
      "galleryEmpty",
      "loadToEditor",
      "deleteArtwork",
      "canvasFallbackNote",
      "cauldronTitle",
      "paintALabel",
      "paintBLabel",
      "tempWarm",
      "tempCool",
      "tempNeutral",
      "classicRecipesTitle",
      "colorAlchemistTitle",
      "alchemistPromptPrefix",
      "alchemistHintBtn",
      "alchemistNewQuest",
      "mixesDiscoveredLabel",
      "instrumentLabel",
      "scaleModeLabel",
      "scalePentatonic",
      "scaleDiatonic",
      "tempoBpmLabel",
      "guidedSongsTitle",
      "listenDemoBtn",
      "followMeBtn",
      "stopFollowBtn",
      "comboLabel",
      "songCompletedMsg",
      "keyboardShortcutHint",
      "rhythmSequencerTitle",
      "playBeatBtn",
      "stopBeatBtn",
      "clearBeatBtn",
      "presetsLabel",
      "earChallengeTitle",
      "earPlayClueBtn",
      "earPrompt",
      "earNewBtn",
      "earStreakLabel",
      "earContourLabel",
      "globalTraditionsTitle",
      "traditionArtLabel",
      "traditionMusicLabel",
      "hearGrooveBtn",
      "markExploredBtn",
      "exploredBadge",
      "artsQuestsTitle",
      "filterAllTiers",
      "artsBadgesTitle",
      "artsStampsShowcaseTitle",
      "bestLabel",
      "artsSectionsAria",
      "canvasModesAria",
    ];

    for (const key of artsKeys) {
      expect(HUB_UI[key], `Missing HUB_UI.${key}`).toBeDefined();
      for (const lang of ALL_LANGS) {
        const val = tHub(key, lang);
        expect(typeof val).toBe("string");
        expect(val.trim().length, `Empty HUB_UI.${key}.${lang}`).toBeGreaterThan(0);
        expect(PLACEHOLDER_RE.test(val), `Placeholder in HUB_UI.${key}.${lang}`).toBe(false);
      }
    }
  });

  it("spans multiple global regions (non-US-centric) in GUIDED_SONGS and GLOBAL_TRADITIONS and keeps hubData re-exports intact", () => {
    const songOrigins = GUIDED_SONGS.map((s) => s.origin.en.toLowerCase());
    expect(songOrigins.some((o) => o.includes("japan"))).toBe(true);
    expect(songOrigins.some((o) => o.includes("bengal"))).toBe(true);
    expect(songOrigins.some((o) => o.includes("latin"))).toBe(true);

    const regions = new Set(GLOBAL_TRADITIONS.map((t) => t.region.en));
    expect(regions.size).toBeGreaterThanOrEqual(6);
    expect([...regions].some((r) => r.includes("Bengal"))).toBe(true);
    expect([...regions].some((r) => r.includes("Japan"))).toBe(true);
    expect([...regions].some((r) => r.includes("Africa"))).toBe(true);
    expect([...regions].some((r) => r.includes("Latin"))).toBe(true);

    // Backward-compatible re-exports in hubData.ts
    expect(hubData.COLORING_TEMPLATES).toBe(COLORING_TEMPLATES);
    expect(hubData.ARTS_PALETTE).toBe(ARTS_PALETTE);
    expect(hubData.COLOR_MIXES).toBe(COLOR_MIXES);
    expect(hubData.XYLOPHONE_NOTES).toBe(XYLOPHONE_NOTES);
    expect(hubData.MELODIES).toBe(MELODIES);
  });
});
