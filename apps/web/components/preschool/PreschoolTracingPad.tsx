"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { detectScript } from "@shishu/core";
import { canvasFontFamily, chime, fontsReady, pop, speak } from "@/lib/audio";
import { glyphScriptOf } from "@/lib/script";
import { PRESCHOOL_COLORS_DATA, type PreschoolScriptId, type TraceDrawShapeId } from "@/lib/preschoolData";
import { preschoolScriptClass, tPreschool, type PreschoolLang } from "@/lib/preschoolI18n";
import { useSettings } from "@/store";

const SIZE = 300;
const BRUSH_WIDTH = 14;
const CRAYONS = PRESCHOOL_COLORS_DATA.slice(0, 6);

export type PreschoolTracingPadProps = {
  lang: PreschoolLang;
  mode: "glyph" | "shape";
  glyph?: string;
  scriptTab?: PreschoolScriptId;
  shapeId?: TraceDrawShapeId;
  speakText?: string;
  speakLang?: string;
  prompt?: string;
  onComplete?: () => void;
};

function resolveCanvasScript(glyph: string, scriptTab?: PreschoolScriptId): string {
  if (scriptTab === "bn") return "bengali";
  if (scriptTab === "ar") return "arabic";
  return glyphScriptOf(detectScript(glyph));
}

function drawDottedShapeGuide(ctx: CanvasRenderingContext2D, shapeId: TraceDrawShapeId) {
  ctx.save();
  ctx.strokeStyle = "rgba(43, 43, 43, 0.42)";
  ctx.fillStyle = "rgba(107, 144, 128, 0.06)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash([8, 10]);

  if (shapeId === "star") {
    const cx = SIZE / 2;
    const cy = SIZE / 2 + 4;
    const outer = 108;
    const inner = 48;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? outer : inner;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shapeId === "heart") {
    ctx.beginPath();
    ctx.moveTo(150, 246);
    ctx.bezierCurveTo(60, 186, 40, 120, 62, 82);
    ctx.bezierCurveTo(84, 48, 130, 56, 150, 94);
    ctx.bezierCurveTo(170, 56, 216, 48, 238, 82);
    ctx.bezierCurveTo(260, 120, 240, 186, 150, 246);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shapeId === "house") {
    // Roof triangle
    ctx.beginPath();
    ctx.moveTo(150, 44);
    ctx.lineTo(250, 130);
    ctx.lineTo(50, 130);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Square walls
    ctx.beginPath();
    ctx.rect(72, 130, 156, 122);
    ctx.fill();
    ctx.stroke();

    // Door
    ctx.beginPath();
    ctx.rect(128, 184, 44, 68);
    ctx.stroke();
  } else {
    // Flower petals + center
    const cx = SIZE / 2;
    const cy = SIZE / 2;
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const px = cx + Math.cos(a) * 68;
      const py = cy + Math.sin(a) * 68;
      ctx.beginPath();
      ctx.arc(px, py, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(244, 196, 48, 0.14)";
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export default function PreschoolTracingPad({
  lang,
  mode,
  glyph = "A",
  scriptTab,
  shapeId = "star",
  speakText,
  speakLang,
  prompt,
  onComplete,
}: PreschoolTracingPadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const strokeDistRef = useRef(0);
  const celebratedRef = useRef(false);

  const [crayon, setCrayon] = useState(CRAYONS[0].hex);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [celebrated, setCelebrated] = useState(false);

  const sound = useSettings((s) => s.sound);

  const drawGuide = useCallback(
    (fam?: string) => {
      const cvs = canvasRef.current;
      if (!cvs) return;
      let ctx: CanvasRenderingContext2D | null = null;
      try {
        ctx = cvs.getContext("2d");
      } catch {
        ctx = null;
      }
      if (!ctx) return;

      const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
      cvs.width = SIZE * dpr;
      cvs.height = SIZE * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, SIZE, SIZE);

      // Gentle preschool ruled baselines in glyph mode
      if (mode === "glyph") {
        ctx.save();
        ctx.strokeStyle = "rgba(147, 197, 253, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(20, 62);
        ctx.lineTo(SIZE - 20, 62);
        ctx.moveTo(20, SIZE - 62);
        ctx.lineTo(SIZE - 20, SIZE - 62);
        ctx.stroke();

        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = "rgba(156, 163, 175, 0.5)";
        ctx.beginPath();
        ctx.moveTo(20, SIZE / 2);
        ctx.lineTo(SIZE - 20, SIZE / 2);
        ctx.stroke();
        ctx.restore();

        const fontFamily = fam ?? canvasFontFamily(resolveCanvasScript(glyph, scriptTab));
        ctx.save();
        ctx.font = `700 ${Math.round(SIZE * 0.56)}px ${fontFamily}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(43, 43, 43, 0.07)";
        ctx.fillText(glyph, SIZE / 2, SIZE / 2 + 4);

        ctx.setLineDash([7, 10]);
        ctx.strokeStyle = "rgba(43, 43, 43, 0.38)";
        ctx.lineWidth = 2.5;
        ctx.lineJoin = "round";
        ctx.strokeText(glyph, SIZE / 2, SIZE / 2 + 4);
        ctx.restore();
      } else {
        drawDottedShapeGuide(ctx, shapeId);
      }
    },
    [glyph, mode, scriptTab, shapeId],
  );

  useEffect(() => {
    strokeDistRef.current = 0;
    celebratedRef.current = false;
    setHasStrokes(false);
    setCelebrated(false);

    let alive = true;
    (async () => {
      if (mode === "glyph") {
        const scriptKey = resolveCanvasScript(glyph, scriptTab);
        const fam = canvasFontFamily(scriptKey);
        const spec = `700 ${Math.round(SIZE * 0.56)}px ${fam}`;
        await fontsReady(spec, glyph);
        if (alive) drawGuide(fam);
      } else {
        if (alive) drawGuide();
      }
    })();

    return () => {
      alive = false;
    };
  }, [drawGuide, glyph, mode, scriptTab, shapeId]);

  const toCanvas = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const w = rect.width || SIZE;
    const h = rect.height || SIZE;
    const cx = Number.isFinite(e.clientX) ? e.clientX : 0;
    const cy = Number.isFinite(e.clientY) ? e.clientY : 0;
    return {
      x: ((cx - rect.left) / w) * SIZE,
      y: ((cy - rect.top) / h) * SIZE,
    };
  };

  const paintDot = (x: number, y: number, from: { x: number; y: number } | null) => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = cvs.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    ctx.save();
    ctx.strokeStyle = crayon;
    ctx.fillStyle = crayon;
    ctx.lineWidth = BRUSH_WIDTH;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (from) {
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, BRUSH_WIDTH / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // jsdom / unsupported pointer capture
    }
    const pt = toCanvas(e);
    lastPtRef.current = pt;
    paintDot(pt.x, pt.y, null);
    strokeDistRef.current += 8;
    if (!hasStrokes) setHasStrokes(true);
    if (sound) pop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const pt = toCanvas(e);
    const prev = lastPtRef.current;
    if (prev) {
      strokeDistRef.current += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    }
    paintDot(pt.x, pt.y, prev);
    lastPtRef.current = pt;
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (!celebratedRef.current && strokeDistRef.current >= 24) {
      celebratedRef.current = true;
      setCelebrated(true);
      if (sound) chime(true);
      onComplete?.();
    }
  };

  const handleClear = () => {
    strokeDistRef.current = 0;
    celebratedRef.current = false;
    setHasStrokes(false);
    setCelebrated(false);
    drawGuide();
  };

  const activePrompt =
    prompt ?? (mode === "glyph" ? tPreschool("tracePrompt", lang) : tPreschool("traceDrawPrompt", lang));

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-[340px] mx-auto">
      <p className={`text-sm font-semibold text-muted text-center ${preschoolScriptClass(activePrompt)}`}>
        {activePrompt}
      </p>

      <div className="w-[280px] sm:w-[320px] h-[280px] sm:h-[320px] rounded-3xl bg-surface p-2.5 shadow-sm ring-1 ring-text/10">
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          aria-label={mode === "glyph" ? `Trace ${glyph}` : `Trace ${shapeId}`}
          className="w-full h-full rounded-2xl touch-none select-none cursor-crosshair block bg-white"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        />
      </div>

      {/* Big Crayon Palette */}
      <div className="space-y-1.5 w-full flex flex-col items-center">
        <span className={`text-xs font-semibold text-muted ${preschoolScriptClass(tPreschool("penColor", lang))}`}>
          {tPreschool("penColor", lang)}
        </span>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {CRAYONS.map((col) => {
            const label = col.name[lang];
            const selected = crayon === col.hex;
            return (
              <button
                key={col.id}
                type="button"
                aria-label={label}
                aria-pressed={selected}
                onClick={() => setCrayon(col.hex)}
                className={`w-12 h-12 rounded-2xl transition duration-gentle active:scale-95 ${
                  selected ? "ring-4 ring-text/40 scale-105" : "ring-1 ring-text/15 hover:scale-105"
                }`}
                style={{ backgroundColor: col.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Controls: Clear & Hear */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleClear}
          className="min-h-[48px] px-5 rounded-2xl bg-surface text-text text-sm font-bold ring-1 ring-text/15 hover:bg-bg active:scale-95 transition duration-gentle"
        >
          🧼 {tPreschool("clear", lang)}
        </button>

        {speakText && (
          <button
            type="button"
            onClick={() => {
              speak(speakText, speakLang ?? lang);
            }}
            className="btn-primary min-h-[48px] px-5 text-sm inline-flex items-center gap-2"
          >
            <span aria-hidden>🔊</span>
            <span className={preschoolScriptClass(tPreschool("hear", lang))}>
              {tPreschool("hear", lang)}
            </span>
          </button>
        )}
      </div>

      {celebrated && (
        <p
          role="status"
          className={`w-full text-center text-sm font-bold text-primary-dark bg-[#E8F3EE] rounded-2xl px-4 py-2.5 ${preschoolScriptClass(tPreschool("greatJob", lang))}`}
        >
          🌟 {tPreschool("greatJob", lang)} · {tPreschool("traceDone", lang)}
        </p>
      )}
    </div>
  );
}
