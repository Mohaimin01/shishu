// Pure TypeScript engine for Shishu Arts & Music Studio.
// Zero React or DOM imports so all logic is deterministic and unit-testable.

import {
  ARTS_STAMPS,
  COLOR_MIX_MATRIX,
  DAILY_PROMPTS,
  DRUM_TRACKS,
  mixPairKey,
  XYLOPHONE_NOTES,
  type ArtsBadgeId,
  type ArtsStampId,
  type ArtsTier,
  type ColorMixOutcome,
  type DailyPromptSpec,
  type DrumTrackId,
  type PaintBaseId,
  type RhythmPattern,
  type ScaleMode,
  type SymmetryMode,
  type XylophoneNote,
} from "@/lib/artsData";

export const PENTATONIC_NOTE_INDICES = [0, 1, 2, 4, 5, 7] as const;
export const DIATONIC_NOTE_INDICES = [0, 1, 2, 3, 4, 5, 6, 7] as const;
export const MIN_BPM = 60;
export const MAX_BPM = 160;
export const DEFAULT_BPM = 100;
export const CANVAS_MUSICAL_STEPS = 16;

export type ScaleNoteItem = XylophoneNote & { noteIdx: number };

export type FollowAlongEvaluation = {
  hit: boolean;
  nextStep: number;
  completed: boolean;
};

export type EarAttemptResult = "progress" | "correct" | "retry";

export type CanvasStroke = {
  color: string;
  brushSize: number;
  points: [number, number][];
};

export type CanvasStampPlacement = {
  stampId: ArtsStampId;
  emoji: string;
  x: number;
  y: number;
  size: number;
};

export type MusicalStrokeEvent = {
  step: number;
  noteIdx: number;
  color: string;
};

export type ArtsProgressSnapshot = {
  mixesDiscovered: string[];
  songsCompletedCount: number;
  bestEarStreak: number;
  completedQuestIds: string[];
  exploredTraditionIds: string[];
  savedCount: number;
  symmetryArtCount: number;
  galleryCount: number;
  unlockedBadges: ArtsBadgeId[];
  unlockedStamps: ArtsStampId[];
};

export type ArtsUnlockEvaluation = {
  unlockedBadges: ArtsBadgeId[];
  newlyUnlockedBadges: ArtsBadgeId[];
  unlockedStamps: ArtsStampId[];
  newlyUnlockedStamps: ArtsStampId[];
};

/**
 * Symmetric 2-paint lookup across all 15 unordered pairs of PAINT_BASES.
 * Order-independent: mixPigments(a, b) === mixPigments(b, a).
 */
export function mixPigments(aId: PaintBaseId, bId: PaintBaseId): ColorMixOutcome {
  const key = mixPairKey(aId, bId);
  return COLOR_MIX_MATRIX[key] ?? COLOR_MIX_MATRIX[mixPairKey("red", "red")];
}

/** Active note indices into XYLOPHONE_NOTES for pentatonic ("No Wrong Notes") vs diatonic. */
export function getScaleIndices(scaleMode: ScaleMode): readonly number[] {
  return scaleMode === "pentatonic" ? PENTATONIC_NOTE_INDICES : DIATONIC_NOTE_INDICES;
}

/** Returns visible xylophone bars annotated with their canonical index in XYLOPHONE_NOTES. */
export function getScaleNotes(scaleMode: ScaleMode): ScaleNoteItem[] {
  const indices = getScaleIndices(scaleMode);
  return indices.map((idx) => ({
    ...XYLOPHONE_NOTES[idx],
    noteIdx: idx,
  }));
}

/** Evaluates one user tap in "Follow Me" guided song play-along. */
export function evaluateFollowAlongStep(
  songNotes: readonly number[],
  stepIndex: number,
  tappedNoteIdx: number,
): FollowAlongEvaluation {
  if (songNotes.length === 0) {
    return { hit: false, nextStep: 0, completed: false };
  }
  const safeIdx = Number.isFinite(stepIndex) ? Math.max(0, Math.floor(stepIndex)) : 0;
  if (safeIdx >= songNotes.length) {
    return { hit: false, nextStep: songNotes.length, completed: true };
  }
  const hit = songNotes[safeIdx] === tappedNoteIdx;
  if (!hit) {
    return { hit: false, nextStep: safeIdx, completed: false };
  }
  const nextStep = safeIdx + 1;
  return {
    hit: true,
    nextStep,
    completed: nextStep >= songNotes.length,
  };
}

function hashSeed(seed: number): number {
  let x = (Math.floor(Number.isFinite(seed) ? seed : 1) ^ 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

/**
 * Generates a deterministic 1-note (Tier 1), 2-note (Tier 2), or 3-note (Tier 3)
 * ear-echo challenge drawn strictly from the active scale note indices.
 */
export function generateEarChallenge(
  tier: ArtsTier,
  scaleMode: ScaleMode,
  seed: number,
): number[] {
  const pool = getScaleIndices(scaleMode);
  const length = tier === 1 ? 1 : tier === 2 ? 2 : 3;
  const out: number[] = [];
  let h = hashSeed(seed + tier * 31 + (scaleMode === "pentatonic" ? 7 : 13));

  for (let i = 0; i < length; i++) {
    h = hashSeed(h + i * 101 + 17);
    let pick = pool[h % pool.length];
    if (i > 0 && pool.length > 1 && pick === out[i - 1]) {
      pick = pool[(h + 1) % pool.length];
    }
    out.push(pick);
  }
  return out;
}

/** Evaluates a partial or full user ear-echo tap sequence against the target notes. */
export function evaluateEarAttempt(
  target: readonly number[],
  attempt: readonly number[],
): EarAttemptResult {
  if (target.length === 0 || attempt.length > target.length) {
    return "retry";
  }
  for (let i = 0; i < attempt.length; i++) {
    if (attempt[i] !== target[i]) {
      return "retry";
    }
  }
  if (attempt.length === target.length) {
    return "correct";
  }
  return "progress";
}

/** Creates an empty 4-track rhythm pattern of `steps` columns (default 8). */
export function createEmptyPattern(steps = 8): RhythmPattern {
  const safeSteps = Number.isFinite(steps) ? Math.max(1, Math.floor(steps)) : 8;
  const pattern = {} as RhythmPattern;
  for (const track of DRUM_TRACKS) {
    pattern[track.id] = Array.from({ length: safeSteps }, () => false);
  }
  return pattern;
}

/** Pure immutable toggle of a single drum cell in an 8-step grid. */
export function togglePatternCell(
  grid: RhythmPattern,
  track: DrumTrackId,
  step: number,
): RhythmPattern {
  const row = grid[track];
  if (!row || step < 0 || step >= row.length || !Number.isInteger(step)) {
    return grid;
  }
  return {
    ...grid,
    [track]: row.map((cell, idx) => (idx === step ? !cell : cell)),
  };
}

/** Clamps BPM to the safe kid-friendly [60, 160] range. */
export function clampBpm(bpm: number): number {
  if (!Number.isFinite(bpm)) return DEFAULT_BPM;
  return Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)));
}

/** Duration in ms of one 8th-note step at the given BPM. */
export function stepIntervalMs(bpm: number): number {
  const safe = clampBpm(bpm);
  return Math.round(60000 / safe / 2);
}

/** Advances the sequencer playhead step with wrap-around. */
export function nextPlayheadStep(cur: number, total = 8): number {
  const safeTotal = Number.isFinite(total) ? Math.max(1, Math.floor(total)) : 8;
  if (!Number.isFinite(cur) || cur < 0) return 0;
  return (Math.floor(cur) + 1) % safeTotal;
}

function clampCoord(val: number, max: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.min(max, Math.max(0, val));
}

/**
 * Computes 1 (`none`), 2 (`mirror-x`), 4 (`mirror-4`), or 8 (`mandala-8`)
 * `[px, py]` points clamped strictly inside `[0, size]`.
 */
export function computeSymmetryPoints(
  x: number,
  y: number,
  size: number,
  mode: SymmetryMode,
): [number, number][] {
  const s = Number.isFinite(size) && size > 0 ? size : 1;
  const cx = clampCoord(x, s);
  const cy = clampCoord(y, s);

  if (mode === "none") {
    return [[cx, cy]];
  }
  if (mode === "mirror-x") {
    return [
      [cx, cy],
      [s - cx, cy],
    ];
  }
  if (mode === "mirror-4") {
    return [
      [cx, cy],
      [s - cx, cy],
      [cx, s - cy],
      [s - cx, s - cy],
    ];
  }
  // mandala-8: 8-fold dihedral symmetry around (s/2, s/2)
  const half = s / 2;
  const dx = cx - half;
  const dy = cy - half;
  const raw: [number, number][] = [
    [half + dx, half + dy],
    [half - dx, half + dy],
    [half + dx, half - dy],
    [half - dx, half - dy],
    [half + dy, half + dx],
    [half - dy, half + dx],
    [half + dy, half - dx],
    [half - dy, half - dx],
  ];
  return raw.map(([px, py]) => [clampCoord(px, s), clampCoord(py, s)]);
}

/**
 * Converts primary user strokes (pre-symmetry) into left-to-right sorted
 * `{ step, noteIdx, color }` events mapped to active scale pitches
 * (top of canvas = higher pitch, bottom = lower pitch).
 */
export function strokesToMusicalEvents(
  strokes: readonly Pick<CanvasStroke, "color" | "points">[],
  width: number,
  height: number,
  scaleMode: ScaleMode,
): MusicalStrokeEvent[] {
  const safeW = Number.isFinite(width) && width > 0 ? width : 320;
  const safeH = Number.isFinite(height) && height > 0 ? height : 320;
  const scale = getScaleIndices(scaleMode);
  const collected: Array<MusicalStrokeEvent & { rawX: number; order: number }> = [];
  let order = 0;

  for (const stroke of strokes) {
    if (!stroke.points || stroke.points.length === 0) continue;
    const seenStepsInStroke = new Set<number>();

    for (const pt of stroke.points) {
      const px = clampCoord(pt[0], safeW);
      const py = clampCoord(pt[1], safeH);
      const step = Math.min(
        CANVAS_MUSICAL_STEPS - 1,
        Math.max(0, Math.floor((px / safeW) * CANVAS_MUSICAL_STEPS)),
      );
      if (seenStepsInStroke.has(step)) continue;
      seenStepsInStroke.add(step);

      // Invert Y: 0 (top) -> 1.0 (highest note), safeH (bottom) -> 0.0 (lowest note)
      const normalizedHeight = 1 - py / safeH;
      const scalePos = Math.min(
        scale.length - 1,
        Math.max(0, Math.round(normalizedHeight * (scale.length - 1))),
      );
      collected.push({
        step,
        noteIdx: scale[scalePos],
        color: stroke.color,
        rawX: px,
        order: order++,
      });
    }
  }

  collected.sort((a, b) => a.step - b.step || a.rawX - b.rawX || a.order - b.order);
  return collected.map(({ step, noteIdx, color }) => ({ step, noteIdx, color }));
}

/** Evaluates all 8 badges & 8 stamps (4 starter + 4 unlockable) deterministically. */
export function evaluateArtsUnlocks(snapshot: ArtsProgressSnapshot): ArtsUnlockEvaluation {
  const badgeConditions: Record<ArtsBadgeId, boolean> = {
    "first-canvas": snapshot.savedCount >= 1 || snapshot.galleryCount >= 1,
    "color-alchemist": snapshot.mixesDiscovered.length >= 6,
    "melody-maker": snapshot.songsCompletedCount >= 2,
    "rhythm-keeper":
      snapshot.exploredTraditionIds.length >= 1 || snapshot.completedQuestIds.length >= 1,
    "ear-star": snapshot.bestEarStreak >= 3,
    "symmetry-artist": snapshot.symmetryArtCount >= 1,
    "global-explorer": snapshot.exploredTraditionIds.length >= 3,
    "gallery-curator": snapshot.galleryCount >= 4 || snapshot.savedCount >= 4,
  };

  const existingBadges = new Set<ArtsBadgeId>(snapshot.unlockedBadges);
  const newlyUnlockedBadges: ArtsBadgeId[] = [];
  for (const [badgeId, earned] of Object.entries(badgeConditions) as [ArtsBadgeId, boolean][]) {
    if (earned && !existingBadges.has(badgeId)) {
      existingBadges.add(badgeId);
      newlyUnlockedBadges.push(badgeId);
    }
  }

  const starterStamps = ARTS_STAMPS.filter((s) => s.starter).map((s) => s.id);
  const existingStamps = new Set<ArtsStampId>([...starterStamps, ...snapshot.unlockedStamps]);

  const stampConditions: Record<Exclude<ArtsStampId, "star" | "flower" | "heart" | "music-note">, boolean> = {
    lotus: snapshot.exploredTraditionIds.length >= 1 || existingBadges.has("global-explorer"),
    djembe: snapshot.songsCompletedCount >= 1 || snapshot.completedQuestIds.length >= 1,
    lantern: snapshot.mixesDiscovered.length >= 3,
    "butterfly-gem": snapshot.symmetryArtCount >= 1 || snapshot.savedCount >= 1,
  };

  const newlyUnlockedStamps: ArtsStampId[] = [];
  for (const [stampId, earned] of Object.entries(stampConditions) as [
    keyof typeof stampConditions,
    boolean,
  ][]) {
    if (earned && !existingStamps.has(stampId)) {
      existingStamps.add(stampId);
      newlyUnlockedStamps.push(stampId);
    }
  }

  return {
    unlockedBadges: Array.from(existingBadges),
    newlyUnlockedBadges,
    unlockedStamps: Array.from(existingStamps),
    newlyUnlockedStamps,
  };
}

/** Deterministic Daily Creative Spark selector from a date string or day index. */
export function getDailyPrompt(dayKey: string | number = "2026-01-01"): DailyPromptSpec {
  let idx = 0;
  if (typeof dayKey === "number" && Number.isFinite(dayKey)) {
    idx = Math.abs(Math.floor(dayKey));
  } else {
    const str = String(dayKey || "2026-01-01");
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    idx = hash;
  }
  return DAILY_PROMPTS[idx % DAILY_PROMPTS.length];
}
