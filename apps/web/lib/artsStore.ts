"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import {
  ARTS_BADGES,
  ARTS_STAMPS,
  COLORING_TEMPLATES,
  INSTRUMENTS,
  type ArtsBadgeId,
  type ArtsStampId,
  type ArtsTier,
  type ColoringTemplateId,
  type InstrumentId,
  type ScaleMode,
  type SymmetryMode,
} from "@/lib/artsData";
import {
  clampBpm,
  DEFAULT_BPM,
  evaluateArtsUnlocks,
  type CanvasStampPlacement,
  type CanvasStroke,
} from "@/lib/artsEngine";
import { useHubStore } from "@/lib/hubStore";

export const MAX_GALLERY_ITEMS = 12;

export const STARTER_STAMP_IDS: ArtsStampId[] = ARTS_STAMPS.filter((s) => s.starter).map(
  (s) => s.id,
);

export type SavedColoringArtwork = {
  id: string;
  title: string;
  createdAt: string;
  kind: "coloring";
  templateId: ColoringTemplateId;
  regionColors: Record<string, string>;
};

export type SavedCanvasArtwork = {
  id: string;
  title: string;
  createdAt: string;
  kind: "canvas";
  width: number;
  height: number;
  symmetry: SymmetryMode;
  strokes: CanvasStroke[];
  stamps: CanvasStampPlacement[];
};

export type SavedArtwork = SavedColoringArtwork | SavedCanvasArtwork;

export type SaveArtworkInput =
  | Omit<SavedColoringArtwork, "id" | "createdAt">
  | Omit<SavedCanvasArtwork, "id" | "createdAt">;

export type ArtsStoreData = {
  tier: ArtsTier;
  scaleMode: ScaleMode;
  instrument: InstrumentId;
  bpm: number;
  bestCombo: number;
  songsCompletedCount: number;
  mixesDiscovered: string[];
  earStreak: number;
  bestEarStreak: number;
  completedQuestIds: string[];
  exploredTraditionIds: string[];
  unlockedBadges: ArtsBadgeId[];
  unlockedStamps: ArtsStampId[];
  gallery: SavedArtwork[];
  savedCount: number;
  symmetryArtCount: number;
};

export type ArtsStoreState = ArtsStoreData & {
  setTier: (tier: ArtsTier) => void;
  setScaleMode: (scaleMode: ScaleMode) => void;
  setInstrument: (instrument: InstrumentId) => void;
  setBpm: (bpm: number) => void;
  recordColorMix: (resultId: string) => void;
  recordSongComplete: (songId: string, combo: number) => void;
  recordEarCorrect: () => void;
  recordEarMiss: () => void;
  recordQuestSolved: (questId: string) => void;
  recordTraditionExplored: (traditionId: string) => void;
  saveArtwork: (input: SaveArtworkInput) => SavedArtwork;
  deleteArtwork: (id: string) => void;
  resetArtsProfile: () => void;
};

const INITIAL_ARTS_DATA: ArtsStoreData = {
  tier: 1,
  scaleMode: "pentatonic",
  instrument: "xylophone",
  bpm: DEFAULT_BPM,
  bestCombo: 0,
  songsCompletedCount: 0,
  mixesDiscovered: [],
  earStreak: 0,
  bestEarStreak: 0,
  completedQuestIds: [],
  exploredTraditionIds: [],
  unlockedBadges: [],
  unlockedStamps: [...STARTER_STAMP_IDS],
  gallery: [],
  savedCount: 0,
  symmetryArtCount: 0,
};

const memoryFallback = new Map<string, string>();

const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.getItem === "function") {
        return window.localStorage.getItem(name);
      }
    } catch {
      // fall back to in-memory map
    }
    return memoryFallback.get(name) ?? null;
  },
  setItem: (name, value) => {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.setItem === "function") {
        window.localStorage.setItem(name, value);
        return;
      }
    } catch {
      // fall back to in-memory map
    }
    memoryFallback.set(name, value);
  },
  removeItem: (name) => {
    try {
      if (typeof window !== "undefined" && typeof window.localStorage?.removeItem === "function") {
        window.localStorage.removeItem(name);
        return;
      }
    } catch {
      // fall back to in-memory map
    }
    memoryFallback.delete(name);
  },
};

function makeArtworkId(prefix: string): string {
  return `art_${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

const VALID_INSTRUMENTS = new Set<string>(INSTRUMENTS.map((i) => i.id));
const VALID_BADGES = new Set<string>(ARTS_BADGES.map((b) => b.id));
const VALID_STAMPS = new Set<string>(ARTS_STAMPS.map((s) => s.id));
const VALID_TEMPLATES = new Set<string>(COLORING_TEMPLATES.map((t) => t.id));
const VALID_SYMMETRIES = new Set<string>(["none", "mirror-x", "mirror-4", "mandala-8"]);

function nonNegInt(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : [];
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeGalleryEntry(item: unknown): SavedArtwork | null {
  if (!isPlainRecord(item)) return null;
  if (typeof item.id !== "string" || typeof item.title !== "string") return null;
  const createdAt =
    typeof item.createdAt === "string" ? item.createdAt : new Date(0).toISOString();

  if (item.kind === "coloring") {
    if (typeof item.templateId !== "string" || !VALID_TEMPLATES.has(item.templateId)) {
      return null;
    }
    const regionColors: Record<string, string> = {};
    if (isPlainRecord(item.regionColors)) {
      for (const [k, v] of Object.entries(item.regionColors)) {
        if (typeof v === "string") regionColors[k] = v;
      }
    }
    return {
      id: item.id,
      title: item.title,
      createdAt,
      kind: "coloring",
      templateId: item.templateId as ColoringTemplateId,
      regionColors,
    };
  }

  if (item.kind === "canvas") {
    const width =
      typeof item.width === "number" && Number.isFinite(item.width) && item.width > 0
        ? item.width
        : 320;
    const height =
      typeof item.height === "number" && Number.isFinite(item.height) && item.height > 0
        ? item.height
        : 320;
    const symmetry: SymmetryMode =
      typeof item.symmetry === "string" && VALID_SYMMETRIES.has(item.symmetry)
        ? (item.symmetry as SymmetryMode)
        : "none";

    const strokes: CanvasStroke[] = Array.isArray(item.strokes)
      ? item.strokes
          .filter(
            (s): s is CanvasStroke =>
              isPlainRecord(s) &&
              typeof s.color === "string" &&
              typeof s.brushSize === "number" &&
              Number.isFinite(s.brushSize) &&
              Array.isArray(s.points),
          )
          .map((s) => ({
            color: s.color,
            brushSize: s.brushSize,
            points: s.points.filter(
              (pt): pt is [number, number] =>
                Array.isArray(pt) &&
                pt.length >= 2 &&
                typeof pt[0] === "number" &&
                Number.isFinite(pt[0]) &&
                typeof pt[1] === "number" &&
                Number.isFinite(pt[1]),
            ),
          }))
      : [];

    const stamps: CanvasStampPlacement[] = Array.isArray(item.stamps)
      ? item.stamps.filter(
          (st): st is CanvasStampPlacement =>
            isPlainRecord(st) &&
            typeof st.stampId === "string" &&
            typeof st.emoji === "string" &&
            typeof st.x === "number" &&
            Number.isFinite(st.x) &&
            typeof st.y === "number" &&
            Number.isFinite(st.y) &&
            typeof st.size === "number" &&
            Number.isFinite(st.size),
        )
      : [];

    return {
      id: item.id,
      title: item.title,
      createdAt,
      kind: "canvas",
      width,
      height,
      symmetry,
      strokes,
      stamps,
    };
  }

  return null;
}

function sanitizePersistedArtsData(persisted: unknown): Partial<ArtsStoreData> {
  if (!isPlainRecord(persisted)) return {};

  const tier: ArtsTier =
    persisted.tier === 1 || persisted.tier === 2 || persisted.tier === 3
      ? persisted.tier
      : INITIAL_ARTS_DATA.tier;

  const scaleMode: ScaleMode =
    persisted.scaleMode === "pentatonic" || persisted.scaleMode === "diatonic"
      ? persisted.scaleMode
      : INITIAL_ARTS_DATA.scaleMode;

  const instrument: InstrumentId =
    typeof persisted.instrument === "string" && VALID_INSTRUMENTS.has(persisted.instrument)
      ? (persisted.instrument as InstrumentId)
      : INITIAL_ARTS_DATA.instrument;

  const bpm =
    typeof persisted.bpm === "number" && Number.isFinite(persisted.bpm)
      ? clampBpm(persisted.bpm)
      : INITIAL_ARTS_DATA.bpm;

  const unlockedBadges = stringList(persisted.unlockedBadges).filter((id): id is ArtsBadgeId =>
    VALID_BADGES.has(id),
  );

  const validPersistedStamps = stringList(persisted.unlockedStamps).filter(
    (id): id is ArtsStampId => VALID_STAMPS.has(id),
  );
  const unlockedStamps = Array.from(new Set<ArtsStampId>([...STARTER_STAMP_IDS, ...validPersistedStamps]));

  const gallery = Array.isArray(persisted.gallery)
    ? persisted.gallery
        .map(sanitizeGalleryEntry)
        .filter((x): x is SavedArtwork => x !== null)
        .slice(0, MAX_GALLERY_ITEMS)
    : [];

  return {
    tier,
    scaleMode,
    instrument,
    bpm,
    bestCombo: nonNegInt(persisted.bestCombo, INITIAL_ARTS_DATA.bestCombo),
    songsCompletedCount: nonNegInt(
      persisted.songsCompletedCount,
      INITIAL_ARTS_DATA.songsCompletedCount,
    ),
    mixesDiscovered: stringList(persisted.mixesDiscovered),
    earStreak: nonNegInt(persisted.earStreak, INITIAL_ARTS_DATA.earStreak),
    bestEarStreak: nonNegInt(persisted.bestEarStreak, INITIAL_ARTS_DATA.bestEarStreak),
    completedQuestIds: stringList(persisted.completedQuestIds),
    exploredTraditionIds: stringList(persisted.exploredTraditionIds),
    unlockedBadges,
    unlockedStamps,
    gallery,
    savedCount: nonNegInt(persisted.savedCount, INITIAL_ARTS_DATA.savedCount),
    symmetryArtCount: nonNegInt(persisted.symmetryArtCount, INITIAL_ARTS_DATA.symmetryArtCount),
  };
}

export const useArtsStore = create<ArtsStoreState>()(
  persist(
    (set, get) => ({
      ...INITIAL_ARTS_DATA,

      setTier: (tier) => set({ tier }),

      setScaleMode: (scaleMode) => set({ scaleMode }),

      setInstrument: (instrument) => set({ instrument }),

      setBpm: (bpm) => set({ bpm: clampBpm(bpm) }),

      recordColorMix: (resultId) => {
        const state = get();
        const isNew = !state.mixesDiscovered.includes(resultId);
        const nextMixes = isNew
          ? [...state.mixesDiscovered, resultId]
          : state.mixesDiscovered;

        const unlocks = evaluateArtsUnlocks({
          mixesDiscovered: nextMixes,
          songsCompletedCount: state.songsCompletedCount,
          bestEarStreak: state.bestEarStreak,
          completedQuestIds: state.completedQuestIds,
          exploredTraditionIds: state.exploredTraditionIds,
          savedCount: state.savedCount,
          symmetryArtCount: state.symmetryArtCount,
          galleryCount: state.gallery.length,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          mixesDiscovered: nextMixes,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        if (isNew) {
          useHubStore.getState().completeActivity("arts", `mix-${resultId}`, 2);
        }
      },

      recordSongComplete: (songId, combo) => {
        const state = get();
        const nextSongsCount = state.songsCompletedCount + 1;
        const safeCombo = Number.isFinite(combo) ? Math.max(0, Math.floor(combo)) : 0;
        const nextBestCombo = Math.max(state.bestCombo, safeCombo);

        const unlocks = evaluateArtsUnlocks({
          mixesDiscovered: state.mixesDiscovered,
          songsCompletedCount: nextSongsCount,
          bestEarStreak: state.bestEarStreak,
          completedQuestIds: state.completedQuestIds,
          exploredTraditionIds: state.exploredTraditionIds,
          savedCount: state.savedCount,
          symmetryArtCount: state.symmetryArtCount,
          galleryCount: state.gallery.length,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          songsCompletedCount: nextSongsCount,
          bestCombo: nextBestCombo,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        useHubStore.getState().completeActivity("arts", `song-${songId}`, 3);
      },

      recordEarCorrect: () => {
        const state = get();
        const nextEarStreak = state.earStreak + 1;
        const nextBestEarStreak = Math.max(state.bestEarStreak, nextEarStreak);

        const unlocks = evaluateArtsUnlocks({
          mixesDiscovered: state.mixesDiscovered,
          songsCompletedCount: state.songsCompletedCount,
          bestEarStreak: nextBestEarStreak,
          completedQuestIds: state.completedQuestIds,
          exploredTraditionIds: state.exploredTraditionIds,
          savedCount: state.savedCount,
          symmetryArtCount: state.symmetryArtCount,
          galleryCount: state.gallery.length,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          earStreak: nextEarStreak,
          bestEarStreak: nextBestEarStreak,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        useHubStore.getState().recordQuizCorrect("arts");
      },

      recordEarMiss: () => {
        set({ earStreak: 0 });
        useHubStore.getState().resetStreak();
      },

      recordQuestSolved: (questId) => {
        const state = get();
        const isNew = !state.completedQuestIds.includes(questId);
        const nextQuests = isNew
          ? [...state.completedQuestIds, questId]
          : state.completedQuestIds;

        const unlocks = evaluateArtsUnlocks({
          mixesDiscovered: state.mixesDiscovered,
          songsCompletedCount: state.songsCompletedCount,
          bestEarStreak: state.bestEarStreak,
          completedQuestIds: nextQuests,
          exploredTraditionIds: state.exploredTraditionIds,
          savedCount: state.savedCount,
          symmetryArtCount: state.symmetryArtCount,
          galleryCount: state.gallery.length,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          completedQuestIds: nextQuests,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        const hub = useHubStore.getState();
        hub.recordQuizCorrect("arts");
        hub.completeActivity("arts", `quest-${questId}`, 2);
      },

      recordTraditionExplored: (traditionId) => {
        const state = get();
        const isNew = !state.exploredTraditionIds.includes(traditionId);
        const nextTraditions = isNew
          ? [...state.exploredTraditionIds, traditionId]
          : state.exploredTraditionIds;

        const unlocks = evaluateArtsUnlocks({
          mixesDiscovered: state.mixesDiscovered,
          songsCompletedCount: state.songsCompletedCount,
          bestEarStreak: state.bestEarStreak,
          completedQuestIds: state.completedQuestIds,
          exploredTraditionIds: nextTraditions,
          savedCount: state.savedCount,
          symmetryArtCount: state.symmetryArtCount,
          galleryCount: state.gallery.length,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          exploredTraditionIds: nextTraditions,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        if (isNew) {
          useHubStore.getState().completeActivity("arts", `tradition-${traditionId}`, 2);
        }
      },

      saveArtwork: (input) => {
        const state = get();
        const id = makeArtworkId(input.kind);
        const createdAt = new Date().toISOString();
        const item: SavedArtwork =
          input.kind === "coloring"
            ? {
                id,
                title: input.title,
                createdAt,
                kind: "coloring",
                templateId: input.templateId,
                regionColors: { ...input.regionColors },
              }
            : {
                id,
                title: input.title,
                createdAt,
                kind: "canvas",
                width: input.width,
                height: input.height,
                symmetry: input.symmetry,
                strokes: input.strokes.map((s) => ({
                  color: s.color,
                  brushSize: s.brushSize,
                  points: s.points.map(([px, py]) => [Math.round(px), Math.round(py)]),
                })),
                stamps: input.stamps.map((st) => ({ ...st })),
              };

        const nextGallery = [item, ...state.gallery].slice(0, MAX_GALLERY_ITEMS);
        const nextSavedCount = state.savedCount + 1;
        const nextSymmetryArtCount =
          state.symmetryArtCount + (item.kind === "canvas" ? 1 : 0);

        const unlocks = evaluateArtsUnlocks({
          mixesDiscovered: state.mixesDiscovered,
          songsCompletedCount: state.songsCompletedCount,
          bestEarStreak: state.bestEarStreak,
          completedQuestIds: state.completedQuestIds,
          exploredTraditionIds: state.exploredTraditionIds,
          savedCount: nextSavedCount,
          symmetryArtCount: nextSymmetryArtCount,
          galleryCount: nextGallery.length,
          unlockedBadges: state.unlockedBadges,
          unlockedStamps: state.unlockedStamps,
        });

        set({
          gallery: nextGallery,
          savedCount: nextSavedCount,
          symmetryArtCount: nextSymmetryArtCount,
          unlockedBadges: unlocks.unlockedBadges,
          unlockedStamps: unlocks.unlockedStamps,
        });

        useHubStore.getState().completeActivity("arts", `save-${item.kind}-${nextSavedCount}`, 2);
        return item;
      },

      deleteArtwork: (id) => {
        const state = get();
        set({
          gallery: state.gallery.filter((item) => item.id !== id),
        });
      },

      resetArtsProfile: () =>
        set({
          ...INITIAL_ARTS_DATA,
          mixesDiscovered: [],
          completedQuestIds: [],
          exploredTraditionIds: [],
          unlockedBadges: [],
          unlockedStamps: [...STARTER_STAMP_IDS],
          gallery: [],
        }),
    }),
    {
      name: "shishu-arts",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...sanitizePersistedArtsData(persistedState),
      }),
    },
  ),
);
