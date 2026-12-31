"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ColoringIllustration } from "@/components/art/OriginalIllustrations";
import {
  playInstrumentNote,
  playSoundChime,
  playSoundPop,
} from "@/lib/artsAudio";
import {
  ARTS_PALETTE,
  ARTS_STAMPS,
  COLORING_TEMPLATES,
  XYLOPHONE_NOTES,
  type ArtsStampId,
  type ArtsTier,
  type ColoringTemplateId,
  type InstrumentId,
  type ScaleMode,
  type SymmetryMode,
} from "@/lib/artsData";
import {
  CANVAS_MUSICAL_STEPS,
  computeSymmetryPoints,
  getScaleNotes,
  strokesToMusicalEvents,
  type CanvasStampPlacement,
  type CanvasStroke,
} from "@/lib/artsEngine";
import type { SaveArtworkInput, SavedArtwork, SavedCanvasArtwork } from "@/lib/artsStore";
import { L, scriptClass, tHub, type HubLang } from "@/lib/hubI18n";
import { useSettings } from "@/store";

export type CanvasSubMode = "coloring" | "canvas" | "gallery";
type CanvasTool = "brush" | "stamp";
type CanvasHistoryAction = "stroke" | "stamp";

const CANVAS_SIZE = 320;
const BRUSH_SIZES = [4, 8, 14] as const;

type ColoringHistory = {
  fills: Record<string, string>;
  past: Record<string, string>[];
  future: Record<string, string>[];
};

function renderCanvasArtwork(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  symmetry: SymmetryMode,
  strokes: readonly CanvasStroke[],
  stamps: readonly CanvasStampPlacement[],
  options?: { showGuides?: boolean; playheadStep?: number | null },
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);

  if (options?.showGuides && symmetry !== "none") {
    ctx.save();
    ctx.strokeStyle = "rgba(107, 144, 128, 0.22)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    const midX = width / 2;
    const midY = height / 2;

    ctx.beginPath();
    ctx.moveTo(midX, 0);
    ctx.lineTo(midX, height);
    ctx.stroke();

    if (symmetry === "mirror-4" || symmetry === "mandala-8") {
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();
    }
    if (symmetry === "mandala-8") {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, height);
      ctx.moveTo(width, 0);
      ctx.lineTo(0, height);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineWidth = stroke.brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const firstSet = computeSymmetryPoints(
      stroke.points[0][0],
      stroke.points[0][1],
      width,
      symmetry,
    );

    if (stroke.points.length === 1) {
      for (const [px, py] of firstSet) {
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.5, stroke.brushSize / 2), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      continue;
    }

    const branchCount = firstSet.length;
    const transformedBranches: [number, number][][] = Array.from(
      { length: branchCount },
      () => [],
    );

    for (const [x, y] of stroke.points) {
      const symPts = computeSymmetryPoints(x, y, width, symmetry);
      for (let b = 0; b < branchCount; b++) {
        if (symPts[b]) transformedBranches[b].push(symPts[b]);
      }
    }

    for (const branch of transformedBranches) {
      if (branch.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(branch[0][0], branch[0][1]);
      for (let i = 1; i < branch.length; i++) {
        ctx.lineTo(branch[i][0], branch[i][1]);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const st of stamps) {
    ctx.save();
    ctx.font = `${st.size}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const symPts = computeSymmetryPoints(st.x, st.y, width, symmetry);
    for (const [sx, sy] of symPts) {
      ctx.fillText(st.emoji, sx, sy);
    }
    ctx.restore();
  }

  if (options?.playheadStep !== null && options?.playheadStep !== undefined) {
    const stepX = ((options.playheadStep + 0.5) / CANVAS_MUSICAL_STEPS) * width;
    ctx.save();
    ctx.strokeStyle = "rgba(230, 57, 70, 0.75)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(stepX, 0);
    ctx.lineTo(stepX, height);
    ctx.stroke();
    ctx.restore();
  }
}

function GalleryCanvasPreview({
  item,
  fallbackNote,
  canvasRefOut,
}: {
  item: SavedCanvasArtwork;
  fallbackNote: string;
  canvasRefOut?: (el: HTMLCanvasElement | null) => void;
}) {
  const localRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = localRef.current;
    if (!el) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = el.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) {
      setFallback(true);
      return;
    }
    setFallback(false);
    renderCanvasArtwork(ctx, item.width, item.height, item.symmetry, item.strokes, item.stamps);
  }, [item]);

  return (
    <div className="relative w-full aspect-square rounded-2xl overflow-hidden border border-text/15 bg-white">
      <canvas
        ref={(el) => {
          localRef.current = el;
          canvasRefOut?.(el);
        }}
        width={item.width}
        height={item.height}
        aria-label={item.title}
        className="w-full h-full block"
      />
      {fallback && (
        <p className="absolute inset-x-2 bottom-2 text-[11px] text-center text-muted bg-white/90 rounded-lg px-2 py-1">
          {fallbackNote}
        </p>
      )}
    </div>
  );
}

export type ArtsCanvasStudioProps = {
  lang: HubLang;
  tier: ArtsTier;
  scaleMode: ScaleMode;
  instrument: InstrumentId;
  unlockedStamps: ArtsStampId[];
  gallery: SavedArtwork[];
  requestedSubMode?: CanvasSubMode | null;
  onClearRequestedSubMode?: () => void;
  onSaveArtwork: (input: SaveArtworkInput) => SavedArtwork;
  onDeleteArtwork: (id: string) => void;
  onCompleteActivity: (activityId: string, stars?: number) => void;
};

export default function ArtsCanvasStudio({
  lang,
  tier,
  scaleMode,
  instrument,
  unlockedStamps,
  gallery,
  requestedSubMode,
  onClearRequestedSubMode,
  onSaveArtwork,
  onDeleteArtwork,
  onCompleteActivity,
}: ArtsCanvasStudioProps) {
  const [subMode, setSubMode] = useState<CanvasSubMode>("coloring");
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Vector Coloring state
  const [templateId, setTemplateId] = useState<ColoringTemplateId>("rocket");
  const [activeColor, setActiveColor] = useState<string>(ARTS_PALETTE[0]);
  const [coloringHistory, setColoringHistory] = useState<Record<string, ColoringHistory>>({});
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Symmetry & Paint-to-Sound Canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvasSupported, setCanvasSupported] = useState(true);
  const [symmetry, setSymmetry] = useState<SymmetryMode>(tier >= 2 ? "mirror-4" : "none");
  const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES[1]);
  const [tool, setTool] = useState<CanvasTool>("brush");
  const [selectedStampId, setSelectedStampId] = useState<ArtsStampId>("star");
  const [musicalBrush, setMusicalBrush] = useState<boolean>(tier >= 3);
  const [strokes, setStrokes] = useState<CanvasStroke[]>([]);
  const [stamps, setStamps] = useState<CanvasStampPlacement[]>([]);
  const [canvasActionHistory, setCanvasActionHistory] = useState<CanvasHistoryAction[]>([]);
  const [playheadStep, setPlayheadStep] = useState<number | null>(null);
  const [isPlayingPainting, setIsPlayingPainting] = useState(false);
  const [playingGalleryId, setPlayingGalleryId] = useState<string | null>(null);

  const prevTierRef = useRef<ArtsTier>(tier);
  const isDrawingRef = useRef(false);
  const lastBrushSoundRef = useRef<number>(0);
  const playTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const gallerySvgRefs = useRef<Record<string, SVGSVGElement | null>>({});
  const galleryCanvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({});

  // Sync tier defaults when tier hydrates or changes without wiping strokes
  useEffect(() => {
    if (prevTierRef.current === tier) return;
    prevTierRef.current = tier;
    if (tier >= 2) {
      setSymmetry((cur) => (cur === "none" ? "mirror-4" : cur));
    }
    if (tier >= 3) {
      setMusicalBrush(true);
    }
  }, [tier]);

  // Sync requested sub-mode from Daily Creative Spark
  useEffect(() => {
    if (requestedSubMode) {
      setSubMode(requestedSubMode);
      onClearRequestedSubMode?.();
    }
  }, [requestedSubMode, onClearRequestedSubMode]);

  const stopPaintingPlayback = useCallback(() => {
    if (playTimerRef.current) {
      clearInterval(playTimerRef.current);
      playTimerRef.current = null;
    }
    setIsPlayingPainting(false);
    setPlayingGalleryId(null);
    setPlayheadStep(null);
  }, []);

  // Stop playback on any subMode change or unmount
  useEffect(() => {
    return () => {
      stopPaintingPlayback();
    };
  }, [subMode, stopPaintingPlayback]);

  useEffect(() => {
    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Subscribe to sound mute setting to halt playback immediately if muted
  useEffect(() => {
    return useSettings.subscribe((state) => {
      if (!state.sound) {
        stopPaintingPlayback();
      }
    });
  }, [stopPaintingPlayback]);

  // Render interactive symmetry canvas whenever strokes/stamps/symmetry/playhead update
  useEffect(() => {
    if (subMode !== "canvas") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) {
      setCanvasSupported(false);
      return;
    }
    setCanvasSupported(true);
    renderCanvasArtwork(ctx, CANVAS_SIZE, CANVAS_SIZE, symmetry, strokes, stamps, {
      showGuides: true,
      playheadStep,
    });
  }, [subMode, symmetry, strokes, stamps, playheadStep]);

  const showSavedFeedback = () => {
    setSaveToast(tHub("savedToGalleryMsg", lang));
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setSaveToast(null), 2600);
  };

  // --- Vector Coloring Handlers ---
  const tplHistory = coloringHistory[templateId] ?? { fills: {}, past: [], future: [] };
  const currentFills = tplHistory.fills;
  const activeTemplate =
    COLORING_TEMPLATES.find((t) => t.id === templateId) ?? COLORING_TEMPLATES[0];

  const handleRegionClick = (regionId: string) => {
    playSoundPop();
    const updatedFills = { ...currentFills, [regionId]: activeColor };
    setColoringHistory((prev) => {
      const cur = prev[templateId] ?? { fills: {}, past: [], future: [] };
      return {
        ...prev,
        [templateId]: {
          fills: updatedFills,
          past: [...cur.past.slice(-24), cur.fills],
          future: [],
        },
      };
    });
    if (Object.keys(updatedFills).length >= 2) {
      onCompleteActivity(`color-${templateId}`, 2);
    }
  };

  const undoColoring = () => {
    if (tplHistory.past.length === 0) return;
    playSoundPop();
    setColoringHistory((prev) => {
      const cur = prev[templateId];
      if (!cur || cur.past.length === 0) return prev;
      const previous = cur.past[cur.past.length - 1];
      return {
        ...prev,
        [templateId]: {
          fills: previous,
          past: cur.past.slice(0, -1),
          future: [cur.fills, ...cur.future.slice(0, 24)],
        },
      };
    });
  };

  const redoColoring = () => {
    if (tplHistory.future.length === 0) return;
    playSoundPop();
    setColoringHistory((prev) => {
      const cur = prev[templateId];
      if (!cur || cur.future.length === 0) return prev;
      const next = cur.future[0];
      return {
        ...prev,
        [templateId]: {
          fills: next,
          past: [...cur.past.slice(-24), cur.fills],
          future: cur.future.slice(1),
        },
      };
    });
  };

  const clearColoring = () => {
    playSoundPop();
    if (Object.keys(currentFills).length === 0) return;
    setColoringHistory((prev) => {
      const cur = prev[templateId] ?? { fills: {}, past: [], future: [] };
      return {
        ...prev,
        [templateId]: {
          fills: {},
          past: [...cur.past.slice(-24), cur.fills],
          future: [],
        },
      };
    });
  };

  const downloadSvgElement = (svgEl: SVGSVGElement | null, filename: string) => {
    if (!svgEl || typeof XMLSerializer === "undefined") return;
    const raw = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([raw], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const handleDownloadColoringSvg = () => {
    downloadSvgElement(svgRef.current, `shishu-${templateId}.svg`);
    onCompleteActivity(`svg-${templateId}`, 1);
  };

  const handleSaveColoring = () => {
    playSoundChime(true);
    onSaveArtwork({
      kind: "coloring",
      title: L(activeTemplate.title, lang),
      templateId,
      regionColors: currentFills,
    });
    showSavedFeedback();
  };

  // --- Symmetry Canvas Handlers ---
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / (rect.width || canvas.width);
    const scaleY = canvas.height / (rect.height || canvas.height);
    const x = Math.min(canvas.width, Math.max(0, (e.clientX - rect.left) * scaleX));
    const y = Math.min(canvas.height, Math.max(0, (e.clientY - rect.top) * scaleY));
    return [x, y];
  };

  const playMusicalBrushNote = (y: number) => {
    if (!musicalBrush) return;
    const now = Date.now();
    if (now - lastBrushSoundRef.current < 85) return;
    lastBrushSoundRef.current = now;
    const scaleNotes = getScaleNotes(scaleMode);
    const normalizedHeight = 1 - Math.min(1, Math.max(0, y / CANVAS_SIZE));
    const idx = Math.min(
      scaleNotes.length - 1,
      Math.max(0, Math.round(normalizedHeight * (scaleNotes.length - 1))),
    );
    const note = scaleNotes[idx];
    if (note) playInstrumentNote(note.freq, instrument, 0.25);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const [x, y] = getCanvasPoint(e);
    if (tool === "stamp") {
      const stampSpec = ARTS_STAMPS.find((s) => s.id === selectedStampId);
      if (!stampSpec || !unlockedStamps.includes(stampSpec.id)) return;
      playSoundPop();
      setStamps((prev) => [
        ...prev,
        {
          stampId: stampSpec.id,
          emoji: stampSpec.emoji,
          x: Math.round(x),
          y: Math.round(y),
          size: brushSize <= 4 ? 22 : brushSize <= 8 ? 28 : 34,
        },
      ]);
      setCanvasActionHistory((prev) => [...prev, "stamp"]);
      onCompleteActivity("canvas-stamp", 1);
      return;
    }

    isDrawingRef.current = true;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // ignore synthetic event capture gaps
    }
    const drawColor = activeColor === "#FFFFFF" ? "#2B2B2B" : activeColor;
    setStrokes((prev) => [
      ...prev,
      { color: drawColor, brushSize, points: [[x, y]] },
    ]);
    setCanvasActionHistory((prev) => [...prev, "stroke"]);
    playMusicalBrushNote(y);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || tool !== "brush") return;
    const [x, y] = getCanvasPoint(e);
    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const lastPt = last.points[last.points.length - 1];
      if (lastPt && Math.hypot(x - lastPt[0], y - lastPt[1]) < 2.5) {
        return prev;
      }
      const nextLast: CanvasStroke = {
        ...last,
        points: [...last.points, [x, y]],
      };
      return [...prev.slice(0, -1), nextLast];
    });
    playMusicalBrushNote(y);
  };

  const handleCanvasPointerUp = () => {
    isDrawingRef.current = false;
  };

  const undoCanvas = () => {
    if (canvasActionHistory.length === 0) return;
    playSoundPop();
    const lastAction = canvasActionHistory[canvasActionHistory.length - 1];
    setCanvasActionHistory((prev) => prev.slice(0, -1));
    if (lastAction === "stroke") {
      setStrokes((prev) => prev.slice(0, -1));
    } else {
      setStamps((prev) => prev.slice(0, -1));
    }
  };

  const clearSymmetryCanvas = () => {
    playSoundPop();
    stopPaintingPlayback();
    setStrokes([]);
    setStamps([]);
    setCanvasActionHistory([]);
  };

  const handleSaveCanvas = () => {
    playSoundChime(true);
    const symLabels: Record<SymmetryMode, string> = {
      none: tHub("symNone", lang),
      "mirror-x": tHub("symMirrorX", lang),
      "mirror-4": tHub("symMirror4", lang),
      "mandala-8": tHub("symMandala8", lang),
    };
    onSaveArtwork({
      kind: "canvas",
      title: `${tHub("modeSymmetryCanvas", lang)} (${symLabels[symmetry]})`,
      width: CANVAS_SIZE,
      height: CANVAS_SIZE,
      symmetry,
      strokes,
      stamps,
    });
    showSavedFeedback();
  };

  const downloadCanvasElementPng = (el: HTMLCanvasElement | null, filename: string) => {
    if (!el || typeof el.toDataURL !== "function") return;
    try {
      const url = el.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
    } catch {
      // ignore in headless test environments without canvas implementation
    }
  };

  const playStrokesMelody = (
    sourceStrokes: readonly CanvasStroke[],
    galleryItemId?: string,
  ) => {
    stopPaintingPlayback();
    const events = strokesToMusicalEvents(sourceStrokes, CANVAS_SIZE, CANVAS_SIZE, scaleMode);
    if (events.length === 0) {
      playSoundPop();
      return;
    }

    const triggerStep = (step: number) => {
      const stepEvents = events.filter((ev) => ev.step === step);
      for (const ev of stepEvents) {
        const note = XYLOPHONE_NOTES[ev.noteIdx];
        if (note) playInstrumentNote(note.freq, instrument, 0.35);
      }
    };

    let currentStep = 0;
    setIsPlayingPainting(true);
    setPlayingGalleryId(galleryItemId ?? null);
    setPlayheadStep(0);
    triggerStep(0);
    onCompleteActivity("paint-to-sound", 2);

    playTimerRef.current = setInterval(() => {
      currentStep += 1;
      if (currentStep >= CANVAS_MUSICAL_STEPS) {
        stopPaintingPlayback();
        return;
      }
      setPlayheadStep(currentStep);
      triggerStep(currentStep);
    }, 180);
  };

  const handleLoadFromGallery = (item: SavedArtwork) => {
    playSoundPop();
    stopPaintingPlayback();
    if (item.kind === "coloring") {
      setTemplateId(item.templateId);
      setColoringHistory((prev) => ({
        ...prev,
        [item.templateId]: {
          fills: { ...item.regionColors },
          past: [],
          future: [],
        },
      }));
      setSubMode("coloring");
    } else {
      setSymmetry(item.symmetry);
      setStrokes(item.strokes.map((s) => ({ ...s, points: [...s.points] })));
      setStamps(item.stamps.map((st) => ({ ...st })));
      setCanvasActionHistory([
        ...item.strokes.map((): CanvasHistoryAction => "stroke"),
        ...item.stamps.map((): CanvasHistoryAction => "stamp"),
      ]);
      setSubMode("canvas");
    }
  };

  const subModes: { id: CanvasSubMode; key: "modeVectorColoring" | "modeSymmetryCanvas" | "modeMyGallery"; emoji: string }[] = [
    { id: "coloring", key: "modeVectorColoring", emoji: "🖍️" },
    { id: "canvas", key: "modeSymmetryCanvas", emoji: "💠" },
    { id: "gallery", key: "modeMyGallery", emoji: "🖼️" },
  ];

  const symmetryOptions: { id: SymmetryMode; key: "symNone" | "symMirrorX" | "symMirror4" | "symMandala8"; emoji: string }[] = [
    { id: "none", key: "symNone", emoji: "✏️" },
    { id: "mirror-x", key: "symMirrorX", emoji: "🦋" },
    { id: "mirror-4", key: "symMirror4", emoji: "💠" },
    { id: "mandala-8", key: "symMandala8", emoji: "🪷" },
  ];

  return (
    <div className="space-y-4">
      {/* Sub-mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div role="group" aria-label={tHub("canvasModesAria", lang)} className="flex flex-wrap gap-2">
          {subModes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                playSoundPop();
                setSubMode(m.id);
              }}
              aria-pressed={subMode === m.id}
              className={`px-4 min-h-[44px] rounded-2xl text-sm font-semibold flex items-center gap-2 transition duration-gentle ${
                subMode === m.id
                  ? "bg-[#2A9D8F] text-white shadow-sm"
                  : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
              }`}
            >
              <span aria-hidden>{m.emoji}</span>
              <span className={scriptClass(tHub(m.key, lang))}>{tHub(m.key, lang)}</span>
              {m.id === "gallery" && (
                <span
                  dir="ltr"
                  className="inline-block px-2 py-0.5 rounded-full bg-black/10 text-xs font-bold"
                >
                  {gallery.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {saveToast && (
          <div
            role="status"
            className="px-3.5 py-2 rounded-2xl bg-[#E8F3EE] text-primary-dark text-xs font-bold ring-1 ring-primary/30"
          >
            ✅ {saveToast}
          </div>
        )}
      </div>

      {/* Sub-mode 1: Vector Coloring */}
      {subMode === "coloring" && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4 print:hidden">
            <div className="card space-y-3">
              <h2 className="text-sm font-bold text-muted uppercase tracking-wide">
                {L(activeTemplate.title, lang)}
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {COLORING_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    aria-pressed={templateId === tpl.id}
                    onClick={() => {
                      playSoundPop();
                      setTemplateId(tpl.id);
                    }}
                    className={`rounded-2xl p-3 min-h-[48px] text-start flex items-center gap-2 text-sm font-semibold transition duration-gentle ${
                      templateId === tpl.id
                        ? "bg-primary text-white"
                        : "bg-bg text-text ring-1 ring-text/10 hover:bg-surface"
                    }`}
                  >
                    <span aria-hidden className="text-xl">
                      {tpl.emoji}
                    </span>
                    <span className={`truncate ${scriptClass(L(tpl.title, lang))}`}>
                      {L(tpl.title, lang)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="card space-y-3">
              <p className={`text-sm text-muted ${scriptClass(tHub("tapRegion", lang))}`}>
                {tHub("tapRegion", lang)}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {ARTS_PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`paint color ${hex}`}
                    aria-pressed={activeColor === hex}
                    onClick={() => {
                      playSoundPop();
                      setActiveColor(hex);
                    }}
                    className={`w-11 h-11 rounded-2xl transition duration-gentle ${
                      activeColor === hex
                        ? "ring-4 ring-text/45 scale-110"
                        : "ring-1 ring-text/20"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={undoColoring}
                  disabled={tplHistory.past.length === 0}
                  className={`px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-sm font-semibold disabled:opacity-45 ${scriptClass(tHub("undoBtn", lang))}`}
                >
                  ↩ {tHub("undoBtn", lang)}
                </button>
                <button
                  type="button"
                  onClick={redoColoring}
                  disabled={tplHistory.future.length === 0}
                  className={`px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-sm font-semibold disabled:opacity-45 ${scriptClass(tHub("redoBtn", lang))}`}
                >
                  ↪ {tHub("redoBtn", lang)}
                </button>
                <button
                  type="button"
                  onClick={clearColoring}
                  className={`px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-sm font-semibold ${scriptClass(tHub("clearCanvas", lang))}`}
                >
                  {tHub("clearCanvas", lang)}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSaveColoring}
                  className={`px-4 min-h-[44px] rounded-xl bg-[#2A9D8F] text-white text-sm font-semibold shadow-sm ${scriptClass(tHub("saveToGallery", lang))}`}
                >
                  💾 {tHub("saveToGallery", lang)}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadColoringSvg}
                  className={`px-4 min-h-[44px] rounded-xl bg-primary text-white text-sm font-semibold ${scriptClass(tHub("downloadSvg", lang))}`}
                >
                  ⬇ {tHub("downloadSvg", lang)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") window.print();
                  }}
                  className={`px-4 min-h-[44px] rounded-xl bg-surface ring-1 ring-text/15 text-sm font-semibold ${scriptClass(tHub("printPdf", lang))}`}
                >
                  🖨️ {tHub("printPdf", lang)}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 card flex flex-col items-center justify-center p-4 sm:p-6">
            <div className="w-full max-w-[380px] rounded-3xl overflow-hidden border border-text/15 bg-white">
              <ColoringIllustration
                id={templateId}
                regionColors={currentFills}
                onRegionClick={handleRegionClick}
                svgRef={svgRef}
              />
            </div>
          </div>
        </section>
      )}

      {/* Sub-mode 2: Symmetry & Paint-to-Sound Canvas */}
      {subMode === "canvas" && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-4 print:hidden">
            {/* Symmetry Mode & Brush Size */}
            <div className="card space-y-3">
              <h2 className={`text-sm font-bold text-muted uppercase tracking-wide ${scriptClass(tHub("symmetryLabel", lang))}`}>
                {tHub("symmetryLabel", lang)}
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {symmetryOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={symmetry === opt.id}
                    onClick={() => {
                      playSoundPop();
                      setSymmetry(opt.id);
                    }}
                    className={`rounded-2xl px-3 min-h-[44px] text-xs sm:text-sm font-semibold flex items-center gap-2 transition duration-gentle ${
                      symmetry === opt.id
                        ? "bg-primary text-white"
                        : "bg-bg text-text ring-1 ring-text/10 hover:bg-surface"
                    }`}
                  >
                    <span aria-hidden>{opt.emoji}</span>
                    <span className={scriptClass(tHub(opt.key, lang))}>{tHub(opt.key, lang)}</span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className={`text-xs font-bold text-muted ${scriptClass(tHub("brushSizeLabel", lang))}`}>
                  {tHub("brushSizeLabel", lang)}
                </span>
                <div className="flex items-center gap-2">
                  {BRUSH_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      aria-label={`${tHub("brushSizeLabel", lang)} ${sz}`}
                      aria-pressed={brushSize === sz}
                      onClick={() => {
                        playSoundPop();
                        setBrushSize(sz);
                      }}
                      className={`w-11 h-11 rounded-xl flex items-center justify-center ring-1 transition duration-gentle ${
                        brushSize === sz
                          ? "bg-primary text-white ring-primary"
                          : "bg-bg text-text ring-text/15"
                      }`}
                    >
                      <span
                        className="rounded-full bg-current"
                        style={{ width: `${Math.min(20, sz + 4)}px`, height: `${Math.min(20, sz + 4)}px` }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tool, Palette & Stamps */}
            <div className="card space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={tool === "brush"}
                  onClick={() => {
                    playSoundPop();
                    setTool("brush");
                  }}
                  className={`px-4 min-h-[44px] rounded-xl text-sm font-semibold ${
                    tool === "brush"
                      ? "bg-primary text-white"
                      : "bg-bg text-text ring-1 ring-text/15"
                  } ${scriptClass(tHub("toolBrush", lang))}`}
                >
                  🖌️ {tHub("toolBrush", lang)}
                </button>
                <button
                  type="button"
                  aria-pressed={tool === "stamp"}
                  onClick={() => {
                    playSoundPop();
                    setTool("stamp");
                  }}
                  className={`px-4 min-h-[44px] rounded-xl text-sm font-semibold ${
                    tool === "stamp"
                      ? "bg-primary text-white"
                      : "bg-bg text-text ring-1 ring-text/15"
                  } ${scriptClass(tHub("toolStamp", lang))}`}
                >
                  ✨ {tHub("toolStamp", lang)}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {ARTS_PALETTE.filter((hex) => hex !== "#FFFFFF").map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`paint color ${hex}`}
                    aria-pressed={activeColor === hex}
                    onClick={() => {
                      playSoundPop();
                      setActiveColor(hex);
                      setTool("brush");
                    }}
                    className={`w-11 h-11 rounded-2xl transition duration-gentle ${
                      activeColor === hex && tool === "brush"
                        ? "ring-4 ring-text/45 scale-105"
                        : "ring-1 ring-text/20"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>

              <div className="space-y-2 pt-1">
                <p className={`text-xs font-bold text-muted ${scriptClass(tHub("stampsLabel", lang))}`}>
                  {tHub("stampsLabel", lang)}
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {ARTS_STAMPS.map((st) => {
                    const unlocked = unlockedStamps.includes(st.id);
                    const active = tool === "stamp" && selectedStampId === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        disabled={!unlocked}
                        aria-label={L(st.label, lang)}
                        aria-pressed={active}
                        onClick={() => {
                          playSoundPop();
                          setSelectedStampId(st.id);
                          setTool("stamp");
                        }}
                        className={`min-h-[44px] rounded-xl flex items-center justify-center text-lg ring-1 transition duration-gentle ${
                          !unlocked
                            ? "bg-bg/60 text-muted ring-text/10 opacity-55 cursor-not-allowed"
                            : active
                              ? "bg-[#FFF9EB] ring-2 ring-[#F4C430] scale-105"
                              : "bg-bg ring-text/15 hover:bg-surface"
                        }`}
                      >
                        <span>{unlocked ? st.emoji : "🔒"}</span>
                      </button>
                    );
                  })}
                </div>
                {unlockedStamps.length < ARTS_STAMPS.length && (
                  <p className={`text-[11px] text-muted ${scriptClass(tHub("stampLockedHint", lang))}`}>
                    {tHub("stampLockedHint", lang)}
                  </p>
                )}
              </div>
            </div>

            {/* Musical Brush & Export Controls */}
            <div className="card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  aria-pressed={musicalBrush}
                  onClick={() => {
                    playSoundPop();
                    setMusicalBrush((v) => !v);
                  }}
                  className={`px-4 min-h-[44px] rounded-xl text-sm font-semibold flex items-center gap-2 ${
                    musicalBrush
                      ? "bg-[#8338EC] text-white shadow-sm"
                      : "bg-bg text-text ring-1 ring-text/15"
                  }`}
                >
                  <span aria-hidden>🎼</span>
                  <span className={scriptClass(tHub("musicalBrushLabel", lang))}>
                    {tHub("musicalBrushLabel", lang)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (isPlayingPainting) {
                      stopPaintingPlayback();
                    } else {
                      playStrokesMelody(strokes);
                    }
                  }}
                  className={`px-4 min-h-[44px] rounded-xl bg-[#FFF3F4] text-[#9E3945] ring-1 ring-[#EC7D88]/50 text-sm font-bold ${scriptClass(isPlayingPainting ? tHub("stopPlayingBtn", lang) : tHub("playPaintingBtn", lang))}`}
                >
                  {isPlayingPainting
                    ? `⏹ ${tHub("stopPlayingBtn", lang)}`
                    : `▶ ${tHub("playPaintingBtn", lang)}`}
                </button>
              </div>
              <p className={`text-xs text-muted ${scriptClass(tHub("musicalBrushHint", lang))}`}>
                {tHub("musicalBrushHint", lang)}
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={undoCanvas}
                  disabled={canvasActionHistory.length === 0}
                  className={`px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-sm font-semibold disabled:opacity-45 ${scriptClass(tHub("undoBtn", lang))}`}
                >
                  ↩ {tHub("undoBtn", lang)}
                </button>
                <button
                  type="button"
                  onClick={clearSymmetryCanvas}
                  className={`px-3.5 min-h-[44px] rounded-xl bg-bg ring-1 ring-text/15 text-sm font-semibold ${scriptClass(tHub("clearCanvas", lang))}`}
                >
                  {tHub("clearCanvas", lang)}
                </button>
                <button
                  type="button"
                  onClick={handleSaveCanvas}
                  className={`px-4 min-h-[44px] rounded-xl bg-[#2A9D8F] text-white text-sm font-semibold ${scriptClass(tHub("saveToGallery", lang))}`}
                >
                  💾 {tHub("saveToGallery", lang)}
                </button>
                <button
                  type="button"
                  onClick={() => downloadCanvasElementPng(canvasRef.current, "shishu-mandala.png")}
                  className={`px-4 min-h-[44px] rounded-xl bg-primary text-white text-sm font-semibold ${scriptClass(tHub("downloadPng", lang))}`}
                >
                  ⬇ {tHub("downloadPng", lang)}
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 card flex flex-col items-center justify-center p-4 sm:p-6 gap-3">
            <div dir="ltr" className="w-full max-w-[360px] space-y-2">
              <div className="relative w-full aspect-square rounded-3xl overflow-hidden border border-text/15 bg-white">
                <canvas
                  ref={canvasRef}
                  width={CANVAS_SIZE}
                  height={CANVAS_SIZE}
                  aria-label={tHub("modeSymmetryCanvas", lang)}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  className="w-full h-full block touch-none select-none cursor-crosshair"
                />
              </div>

              {!canvasSupported && (
                <p className="text-xs text-center text-muted">{tHub("canvasFallbackNote", lang)}</p>
              )}

              {/* LTR Paint-to-Sound playhead indicator */}
              <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-0.5 h-2 rounded-full overflow-hidden bg-bg ring-1 ring-text/10">
                {Array.from({ length: CANVAS_MUSICAL_STEPS }, (_, idx) => (
                  <span
                    key={idx}
                    className={`h-full transition-colors ${
                      playheadStep === idx ? "bg-[#E63946]" : "bg-transparent"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Sub-mode 3: My Gallery */}
      {subMode === "gallery" && (
        <section className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className={`text-lg font-bold text-text ${scriptClass(tHub("modeMyGallery", lang))}`}>
              🖼️ {tHub("modeMyGallery", lang)}
            </h2>
            <span dir="ltr" className="inline-block text-xs font-bold text-muted">
              {gallery.length}/12
            </span>
          </div>

          {gallery.length === 0 ? (
            <div className="rounded-3xl bg-bg p-8 text-center space-y-3">
              <span aria-hidden className="text-4xl block">
                🎨
              </span>
              <p className={`text-sm font-semibold text-muted max-w-md mx-auto ${scriptClass(tHub("galleryEmpty", lang))}`}>
                {tHub("galleryEmpty", lang)}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gallery.map((item) => (
                <article
                  key={item.id}
                  className="rounded-3xl bg-bg p-4 ring-1 ring-text/10 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    {item.kind === "coloring" ? (
                      <div className="w-full rounded-2xl overflow-hidden border border-text/15 bg-white">
                        <ColoringIllustration
                          id={item.templateId}
                          regionColors={item.regionColors}
                          svgRef={(el) => {
                            gallerySvgRefs.current[item.id] = el;
                          }}
                        />
                      </div>
                    ) : (
                      <GalleryCanvasPreview
                        item={item}
                        fallbackNote={tHub("canvasFallbackNote", lang)}
                        canvasRefOut={(el) => {
                          galleryCanvasRefs.current[item.id] = el;
                        }}
                      />
                    )}
                    <h3 className={`text-sm font-bold text-text truncate ${scriptClass(item.title)}`}>
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleLoadFromGallery(item)}
                      className={`px-3 min-h-[40px] rounded-xl bg-primary text-white text-xs font-semibold ${scriptClass(tHub("loadToEditor", lang))}`}
                    >
                      ✏️ {tHub("loadToEditor", lang)}
                    </button>

                    {item.kind === "canvas" && item.strokes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (isPlayingPainting && playingGalleryId === item.id) {
                            stopPaintingPlayback();
                          } else {
                            playStrokesMelody(item.strokes, item.id);
                          }
                        }}
                        className={`px-3 min-h-[40px] rounded-xl bg-[#FFF3F4] text-[#9E3945] ring-1 ring-[#EC7D88]/40 text-xs font-semibold ${scriptClass(
                          isPlayingPainting && playingGalleryId === item.id
                            ? tHub("stopPlayingBtn", lang)
                            : tHub("playPaintingBtn", lang),
                        )}`}
                      >
                        {isPlayingPainting && playingGalleryId === item.id
                          ? `⏹ ${tHub("stopPlayingBtn", lang)}`
                          : `▶ ${tHub("playPaintingBtn", lang)}`}
                      </button>
                    )}

                    {item.kind === "coloring" ? (
                      <button
                        type="button"
                        onClick={() =>
                          downloadSvgElement(
                            gallerySvgRefs.current[item.id] ?? null,
                            `shishu-${item.templateId}.svg`,
                          )
                        }
                        className={`px-3 min-h-[40px] rounded-xl bg-surface ring-1 ring-text/15 text-xs font-semibold ${scriptClass(tHub("downloadSvg", lang))}`}
                      >
                        ⬇ {tHub("downloadSvg", lang)}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          downloadCanvasElementPng(
                            galleryCanvasRefs.current[item.id] ?? null,
                            `shishu-${item.id}.png`,
                          )
                        }
                        className={`px-3 min-h-[40px] rounded-xl bg-surface ring-1 ring-text/15 text-xs font-semibold ${scriptClass(tHub("downloadPng", lang))}`}
                      >
                        ⬇ {tHub("downloadPng", lang)}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        playSoundPop();
                        onDeleteArtwork(item.id);
                      }}
                      className={`px-3 min-h-[40px] rounded-xl bg-surface ring-1 ring-text/15 text-xs font-semibold text-[#9E3945] ${scriptClass(tHub("deleteArtwork", lang))}`}
                    >
                      🗑️ {tHub("deleteArtwork", lang)}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
