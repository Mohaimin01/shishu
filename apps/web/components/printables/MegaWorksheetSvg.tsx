"use client";

import React from "react";
import {
  PRESCHOOL_ARABIC_ALPHABET,
  PRESCHOOL_ENGLISH_ALPHABET,
  PRESCHOOL_SHAPES_DATA,
  type PreschoolShapeId,
} from "@/lib/preschoolData";
import {
  isPreschoolRtl,
  LPreschool,
  preschoolSvgFontStack,
  tPreschool,
  type PreschoolLang,
} from "@/lib/preschoolI18n";
import {
  buildSeededMaze,
  buildSeededWordSearch,
  COLOR_POOL,
  COLOR_SCENE_EMOJIS,
  FULL_BANGLA_ALPHABET,
  seededShuffle,
  WORKSHEET_CATEGORY_MAP,
  type MegaWordSearchTheme,
  type WorksheetEntry,
} from "@/lib/worksheetLibrary";

export type MegaWorksheetSvgProps = {
  entry: WorksheetEntry;
  lang: PreschoolLang;
  showAnswers?: boolean;
  svgRef?: React.Ref<SVGSVGElement>;
  className?: string;
};

function wrapLines(text: string, maxChars = 72, maxLines = 2): string[] {
  const clean = text.trim();
  if (clean.length <= maxChars) return [clean];
  if (!clean.includes(" ")) {
    const out: string[] = [];
    for (let i = 0; i < clean.length && out.length < maxLines; i += maxChars) {
      out.push(clean.slice(i, i + maxChars));
    }
    return out;
  }
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur = `${cur} ${w}`;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

/** Crisp simple geometric shape glyph for SVG worksheets. */
function ShapeGlyph({
  shape,
  cx,
  cy,
  r = 24,
  fill = "#FFFFFF",
  stroke = "#374151",
  strokeWidth = 2.5,
  dash,
}: {
  shape: PreschoolShapeId | string;
  cx: number;
  cy: number;
  r?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number | string;
  dash?: string;
}) {
  const common = { fill, stroke, strokeWidth, strokeDasharray: dash };
  switch (shape) {
    case "circle":
      return <circle cx={cx} cy={cy} r={r} {...common} />;
    case "square":
      return <rect x={cx - r * 0.85} y={cy - r * 0.85} width={r * 1.7} height={r * 1.7} rx={4} {...common} />;
    case "triangle":
      return <polygon points={`${cx},${cy - r} ${cx + r * 0.95},${cy + r * 0.85} ${cx - r * 0.95},${cy + r * 0.85}`} {...common} />;
    case "rectangle":
      return <rect x={cx - r * 1.15} y={cy - r * 0.65} width={r * 2.3} height={r * 1.3} rx={4} {...common} />;
    case "oval":
      return <ellipse cx={cx} cy={cy} rx={r * 1.15} ry={r * 0.72} {...common} />;
    case "diamond":
      return <polygon points={`${cx},${cy - r} ${cx + r * 0.82},${cy} ${cx},${cy + r} ${cx - r * 0.82},${cy}`} {...common} />;
    case "pentagon": {
      const pts = Array.from({ length: 5 }, (_, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
      }).join(" ");
      return <polygon points={pts} {...common} />;
    }
    case "hexagon": {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (i * 2 * Math.PI) / 6;
        return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
      }).join(" ");
      return <polygon points={pts} {...common} />;
    }
    case "heart":
      return (
        <path
          d={`M ${cx} ${cy + r * 0.82} C ${cx - r * 1.25} ${cy + r * 0.1}, ${cx - r * 1.1} ${cy - r * 0.95}, ${cx} ${cy - r * 0.28} C ${cx + r * 1.1} ${cy - r * 0.95}, ${cx + r * 1.25} ${cy + r * 0.1}, ${cx} ${cy + r * 0.82} Z`}
          {...common}
        />
      );
    case "star":
    default: {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        return `${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`;
      }).join(" ");
      return <polygon points={pts} {...common} />;
    }
  }
}

/** 4-line ruled letter tracing rows for English, Bangla, or Arabic scripts. */
function TraceRows({
  char,
  lowerChar,
  x,
  y,
  width,
  rows = 4,
  count = 6,
  font,
  rtl = false,
}: {
  char: string;
  lowerChar?: string;
  x: number;
  y: number;
  width: number;
  rows?: number;
  count?: number;
  font: string;
  rtl?: boolean;
}) {
  const rowH = 92;
  const colW = width / count;
  return (
    <g>
      {Array.from({ length: rows }, (_, r) => {
        const ry = y + r * rowH;
        const display = lowerChar && r % 2 === 1 ? lowerChar : char;
        return (
          <g key={r}>
            <line x1={x} y1={ry + 12} x2={x + width} y2={ry + 12} stroke="#CBD5E1" strokeWidth="1.5" />
            <line x1={x} y1={ry + 44} x2={x + width} y2={ry + 44} stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="6 5" />
            <line x1={x} y1={ry + 74} x2={x + width} y2={ry + 74} stroke="#64748B" strokeWidth="1.8" />
            {Array.from({ length: count }, (_, c) => {
              const cx = rtl ? x + width - c * colW - colW / 2 : x + c * colW + colW / 2;
              const isModel = c === 0;
              const isBlank = r >= 2 && c >= count - 2;
              if (isBlank) return null;
              return (
                <text
                  key={c}
                  x={cx}
                  y={ry + 62}
                  textAnchor="middle"
                  fontSize="50"
                  fontWeight="700"
                  fontFamily={font}
                  fill={isModel ? "#334155" : "#CBD5E1"}
                  stroke={isModel ? "none" : "#94A3B8"}
                  strokeWidth={isModel ? 0 : 1.2}
                  strokeDasharray={isModel ? undefined : "3 3"}
                >
                  {display}
                </text>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

/** Draw a simple multi-icon counting box. */
function CountGroup({
  emoji,
  count,
  x,
  y,
  w,
  h,
}: {
  emoji: string;
  count: number;
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  const cols = count <= 4 ? count : count <= 9 ? 3 : 5;
  const rows = Math.ceil(count / Math.max(1, cols));
  const cellW = w / Math.max(1, cols);
  const cellH = h / Math.max(1, rows);
  const fSize = Math.min(34, Math.max(18, Math.min(cellW, cellH) * 0.62));
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const rr = Math.floor(i / cols);
        const cc = i % cols;
        return (
          <text
            key={i}
            x={x + cc * cellW + cellW / 2}
            y={y + rr * cellH + cellH / 2 + fSize * 0.34}
            textAnchor="middle"
            fontSize={fSize}
          >
            {emoji}
          </text>
        );
      })}
    </g>
  );
}

const COUNT_EMOJIS = ["🍎", "⭐", "🐟", "🌼", "🎈", "🦋", "🍓", "🦆", "🍪", "🚗"];
const ANIMAL_EMOJIS = ["🐶", "🐱", "🐸", "🦁", "🐼", "🐰", "🦊", "🐘", "🐢", "🦉", "🐝", "🦆"];
const NATURE_EMOJIS = ["🌞", "🌙", "☁️", "🌈", "🌳", "🌸", "🍃", "🌊", "⭐", "🍄", "🌻", "🔥"];
const FOOD_EMOJIS = ["🍎", "🍌", "🍇", "🍓", "🍉", "🥕", "🍕", "🍪", "🧁", "🍊", "🍒", "🍞"];

function renderSceneArt(scene: string, cx: number, cy: number): React.ReactNode {
  const stroke = "#1F2937";
  const sw = 3.2;
  switch (scene) {
    case "rocket":
      return (
        <g stroke={stroke} strokeWidth={sw} fill="#FFFFFF" strokeLinejoin="round">
          <path d={`M ${cx} ${cy - 170} C ${cx + 65} ${cy - 90}, ${cx + 65} ${cy + 50}, ${cx + 45} ${cy + 120} L ${cx - 45} ${cy + 120} C ${cx - 65} ${cy + 50}, ${cx - 65} ${cy - 90}, ${cx} ${cy - 170} Z`} />
          <circle cx={cx} cy={cy - 30} r={30} />
          <path d={`M ${cx - 48} ${cy + 45} L ${cx - 105} ${cy + 135} L ${cx - 42} ${cy + 115} Z`} />
          <path d={`M ${cx + 48} ${cy + 45} L ${cx + 105} ${cy + 135} L ${cx + 42} ${cy + 115} Z`} />
          <path d={`M ${cx - 28} ${cy + 122} Q ${cx} ${cy + 205} ${cx + 28} ${cy + 122} Z`} strokeDasharray="8 6" />
        </g>
      );
    case "house":
    case "castle":
      return (
        <g stroke={stroke} strokeWidth={sw} fill="#FFFFFF" strokeLinejoin="round">
          <rect x={cx - 125} y={cy - 20} width={250} height={180} rx={8} />
          <polygon points={`${cx},${cy - 165} ${cx + 150},${cy - 18} ${cx - 150},${cy - 18}`} />
          <rect x={cx - 32} y={cy + 65} width={64} height={95} rx={6} />
          <rect x={cx - 98} y={cy + 18} width={50} height={50} rx={4} />
          <rect x={cx + 48} y={cy + 18} width={50} height={50} rx={4} />
          <circle cx={cx + 18} cy={cy + 115} r={5} />
          {scene === "castle" && (
            <>
              <rect x={cx - 165} y={cy - 100} width={45} height={260} />
              <rect x={cx + 120} y={cy - 100} width={45} height={260} />
              <polygon points={`${cx - 142},${cy - 150} ${cx - 115},${cy - 100} ${cx - 170},${cy - 100}`} />
              <polygon points={`${cx + 142},${cy - 150} ${cx + 170},${cy - 100} ${cx + 115},${cy - 100}`} />
            </>
          )}
        </g>
      );
    case "flower":
    case "garden":
      return (
        <g stroke={stroke} strokeWidth={sw} fill="#FFFFFF">
          <line x1={cx} y1={cy + 20} x2={cx} y2={cy + 185} strokeWidth="7" strokeLinecap="round" />
          <ellipse cx={cx - 45} cy={cy + 115} rx={36} ry={18} transform={`rotate(-25 ${cx - 45} ${cy + 115})`} />
          <ellipse cx={cx + 45} cy={cy + 125} rx={36} ry={18} transform={`rotate(25 ${cx + 45} ${cy + 125})`} />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return <circle key={deg} cx={cx + Math.cos(rad) * 68} cy={cy - 45 + Math.sin(rad) * 68} r={42} />;
          })}
          <circle cx={cx} cy={cy - 45} r={40} />
        </g>
      );
    case "butterfly":
      return (
        <g stroke={stroke} strokeWidth={sw} fill="#FFFFFF">
          <ellipse cx={cx - 88} cy={cy - 48} rx={78} ry={58} transform={`rotate(-20 ${cx - 88} ${cy - 48})`} />
          <ellipse cx={cx + 88} cy={cy - 48} rx={78} ry={58} transform={`rotate(20 ${cx + 88} ${cy - 48})`} />
          <ellipse cx={cx - 70} cy={cy + 58} rx={58} ry={46} transform={`rotate(15 ${cx - 70} ${cy + 58})`} />
          <ellipse cx={cx + 70} cy={cy + 58} rx={58} ry={46} transform={`rotate(-15 ${cx + 70} ${cy + 58})`} />
          <ellipse cx={cx} cy={cy + 8} rx={20} ry={95} />
          <circle cx={cx - 76} cy={cy - 46} r={20} />
          <circle cx={cx + 76} cy={cy - 46} r={20} />
          <path d={`M ${cx - 8} ${cy - 82} Q ${cx - 45} ${cy - 140} ${cx - 62} ${cy - 125}`} fill="none" />
          <path d={`M ${cx + 8} ${cy - 82} Q ${cx + 45} ${cy - 140} ${cx + 62} ${cy - 125}`} fill="none" />
        </g>
      );
    case "sailboat":
      return (
        <g stroke={stroke} strokeWidth={sw} fill="#FFFFFF" strokeLinejoin="round">
          <path d={`M ${cx - 140} ${cy + 55} L ${cx + 140} ${cy + 55} L ${cx + 98} ${cy + 135} L ${cx - 98} ${cy + 135} Z`} />
          <line x1={cx} y1={cy + 55} x2={cx} y2={cy - 165} strokeWidth="6" />
          <polygon points={`${cx + 8},${cy - 155} ${cx + 125},${cy + 32} ${cx + 8},${cy + 32}`} />
          <polygon points={`${cx - 8},${cy - 115} ${cx - 98},${cy + 32} ${cx - 8},${cy + 32}`} />
          <path d={`M ${cx - 170} ${cy + 165} Q ${cx - 85} ${cy + 140} ${cx} ${cy + 165} T ${cx + 170} ${cy + 165}`} fill="none" strokeDasharray="8 6" />
        </g>
      );
    case "rainbow":
      return (
        <g stroke={stroke} strokeWidth={sw} fill="none">
          {[165, 138, 111, 84, 57].map((r) => (
            <path key={r} d={`M ${cx - r} ${cy + 85} A ${r} ${r} 0 0 1 ${cx + r} ${cy + 85}`} />
          ))}
          <circle cx={cx - 145} cy={cy + 95} r={42} fill="#FFFFFF" />
          <circle cx={cx - 105} cy={cy + 98} r={34} fill="#FFFFFF" />
          <circle cx={cx + 145} cy={cy + 95} r={42} fill="#FFFFFF" />
          <circle cx={cx + 105} cy={cy + 98} r={34} fill="#FFFFFF" />
        </g>
      );
    case "fish":
      return (
        <g stroke={stroke} strokeWidth={sw} fill="#FFFFFF" strokeLinejoin="round">
          <polygon points={`${cx + 95},${cy} ${cx + 175},${cy - 65} ${cx + 175},${cy + 65}`} />
          <ellipse cx={cx - 10} cy={cy} rx={125} ry={78} />
          <circle cx={cx - 78} cy={cy - 18} r={16} />
          <circle cx={cx - 80} cy={cy - 18} r={6} fill={stroke} />
          <path d={`M ${cx - 25} ${cy - 70} Q ${cx - 55} ${cy} ${cx - 25} ${cy + 70}`} fill="none" />
          <circle cx={cx - 155} cy={cy - 55} r={14} strokeDasharray="5 5" />
          <circle cx={cx - 172} cy={cy - 98} r={10} strokeDasharray="5 5" />
        </g>
      );
    case "sun":
    case "star":
    case "moon":
      return (
        <g stroke={stroke} strokeWidth={sw} fill="#FFFFFF">
          {scene === "star" ? (
            <ShapeGlyph shape="star" cx={cx} cy={cy} r={145} stroke={stroke} strokeWidth={sw} />
          ) : (
            <>
              <circle cx={cx} cy={cy} r={96} />
              {scene === "sun" &&
                Array.from({ length: 12 }, (_, i) => {
                  const a = (i * Math.PI) / 6;
                  return (
                    <line
                      key={i}
                      x1={cx + Math.cos(a) * 114}
                      y1={cy + Math.sin(a) * 114}
                      x2={cx + Math.cos(a) * 158}
                      y2={cy + Math.sin(a) * 158}
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  );
                })}
              <circle cx={cx - 32} cy={cy - 16} r={9} fill={stroke} />
              <circle cx={cx + 32} cy={cy - 16} r={9} fill={stroke} />
              <path d={`M ${cx - 36} ${cy + 22} Q ${cx} ${cy + 58} ${cx + 36} ${cy + 22}`} fill="none" strokeWidth="4" strokeLinecap="round" />
            </>
          )}
        </g>
      );
    default: {
      // Crisp large outline card + big emblem so all 25 scenes look rich & print-sharp
      const emoji = COLOR_SCENE_EMOJIS[scene as keyof typeof COLOR_SCENE_EMOJIS] ?? "🎨";
      return (
        <g>
          <rect x={cx - 175} y={cy - 175} width={350} height={350} rx={36} fill="#FFFFFF" stroke="#94A3B8" strokeWidth="3" strokeDasharray="10 8" />
          <circle cx={cx} cy={cy} r={120} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <text x={cx} y={cy + 46} textAnchor="middle" fontSize="132">{emoji}</text>
          <circle cx={cx - 135} cy={cy - 135} r={18} fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <circle cx={cx + 135} cy={cy - 135} r={18} fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <circle cx={cx - 135} cy={cy + 135} r={18} fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
          <circle cx={cx + 135} cy={cy + 135} r={18} fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
        </g>
      );
    }
  }
}

export default function MegaWorksheetSvg({
  entry,
  lang,
  showAnswers = false,
  svgRef,
  className = "w-full h-auto",
}: MegaWorksheetSvgProps) {
  const rtl = isPreschoolRtl(lang);
  const font = preschoolSvgFontStack(lang);
  const cat = WORKSHEET_CATEGORY_MAP[entry.category];
  const title = LPreschool(entry.title, lang);
  const instr = LPreschool(entry.instruction, lang);
  const tip = LPreschool(entry.guardianTip, lang);
  const instrLines = wrapLines(instr, 68, 2);
  const tipLines = wrapLines(tip, 76, 2);

  // Content area: x=48..746 (w=698), y=184..968 (h=784)
  const renderBody = (): React.ReactNode => {
    switch (entry.subtype) {
      case "en-trace": {
        const ch = String(entry.paramA ?? "A");
        const word = String(entry.paramB ?? "Apple");
        const emoji = String(entry.paramC ?? "🍎");
        return (
          <g>
            <rect x="48" y="186" width="698" height="220" rx="20" fill="#F8FAFC" stroke={entry.accent} strokeWidth="2.5" />
            <text x="155" y="346" textAnchor="middle" fontSize="148" fontWeight="800" fill="none" stroke={entry.accent} strokeWidth="4" fontFamily={font}>
              {ch}
            </text>
            <text x="315" y="346" textAnchor="middle" fontSize="128" fontWeight="800" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.5" strokeDasharray="6 5" fontFamily={font}>
              {ch.toLowerCase()}
            </text>
            <text x="580" y="298" textAnchor="middle" fontSize="92">{emoji}</text>
            <text x="580" y="366" textAnchor="middle" fontSize="34" fontWeight="800" fill="#1F2937" fontFamily={font}>{word}</text>
            <TraceRows char={ch} lowerChar={ch.toLowerCase()} x={56} y={440} width={682} rows={5} count={6} font={font} />
          </g>
        );
      }
      case "bn-trace":
      case "ar-trace": {
        const isAr = entry.subtype === "ar-trace";
        const idx = Number(entry.paramA ?? 0);
        const item = isAr
          ? PRESCHOOL_ARABIC_ALPHABET[idx % PRESCHOOL_ARABIC_ALPHABET.length]
          : FULL_BANGLA_ALPHABET[idx % FULL_BANGLA_ALPHABET.length];
        const scriptFont = isAr
          ? "var(--font-noto-arabic), var(--font-nunito), sans-serif"
          : "var(--font-noto-bengali), var(--font-nunito), sans-serif";
        return (
          <g>
            <rect x="48" y="186" width="698" height="226" rx="20" fill="#F8FAFC" stroke={entry.accent} strokeWidth="2.5" />
            <text x={isAr ? 565 : 220} y="342" textAnchor="middle" fontSize="144" fontWeight="800" fill={entry.accent} opacity="0.22" fontFamily={scriptFont}>
              {item.char}
            </text>
            <text x={isAr ? 565 : 220} y="342" textAnchor="middle" fontSize="144" fontWeight="800" fill="none" stroke={entry.accent} strokeWidth="3" strokeDasharray="7 5" fontFamily={scriptFont}>
              {item.char}
            </text>
            <text x={isAr ? 240 : 540} y="294" textAnchor="middle" fontSize="92">{item.emoji}</text>
            <text x={isAr ? 240 : 540} y="366" textAnchor="middle" fontSize="34" fontWeight="800" fill="#1F2937" fontFamily={scriptFont}>{item.word}</text>
            <TraceRows char={item.char} x={56} y={442} width={682} rows={5} count={6} font={scriptFont} rtl={isAr} />
          </g>
        );
      }
      case "bn-group":
      case "ar-pair":
      case "ar-harakat": {
        const isBn = entry.subtype === "bn-group";
        const g = Number(entry.paramA ?? 0);
        const scriptFont = isBn
          ? "var(--font-noto-bengali), var(--font-nunito), sans-serif"
          : "var(--font-noto-arabic), var(--font-nunito), sans-serif";
        const items = isBn
          ? FULL_BANGLA_ALPHABET.slice((g * 5) % 45, ((g * 5) % 45) + 4)
          : entry.subtype === "ar-harakat"
            ? (() => {
                const l = PRESCHOOL_ARABIC_ALPHABET[g % PRESCHOOL_ARABIC_ALPHABET.length];
                return [
                  { char: `${l.char}\u064E`, word: "Fatha", emoji: "َ" },
                  { char: `${l.char}\u0650`, word: "Kasra", emoji: "ِ" },
                  { char: `${l.char}\u064F`, word: "Damma", emoji: "ُ" },
                  { char: `${l.char}\u0652`, word: "Sukun", emoji: "ْ" },
                ];
              })()
            : [
                PRESCHOOL_ARABIC_ALPHABET[(g * 2) % 28],
                PRESCHOOL_ARABIC_ALPHABET[(g * 2 + 1) % 28],
                PRESCHOOL_ARABIC_ALPHABET[(g * 2 + 2) % 28],
                PRESCHOOL_ARABIC_ALPHABET[(g * 2 + 3) % 28],
              ];
        return (
          <g>
            {items.map((it, r) => (
              <g key={r} transform={`translate(0, ${r * 190})`}>
                <rect x="48" y="192" width="128" height="148" rx="16" fill="#F0F7F4" stroke={entry.accent} strokeWidth="2" />
                <text x="112" y="274" textAnchor="middle" fontSize="64" fontWeight="800" fill={entry.accent} fontFamily={scriptFont}>{it.char}</text>
                <text x="112" y="318" textAnchor="middle" fontSize="18" fontWeight="700" fill="#374151" fontFamily={scriptFont}>{it.word}</text>
                <TraceRows char={it.char} x={196} y={222} width={546} rows={1} count={5} font={scriptFont} rtl={!isBn} />
              </g>
            ))}
          </g>
        );
      }
      case "en-find":
      case "bn-find":
      case "ar-find": {
        const isBn = entry.subtype === "bn-find";
        const isAr = entry.subtype === "ar-find";
        const pool = isBn
          ? FULL_BANGLA_ALPHABET.map((l) => l.char)
          : isAr
            ? PRESCHOOL_ARABIC_ALPHABET.map((l) => l.char)
            : PRESCHOOL_ENGLISH_ALPHABET.map((l) => l.char);
        const target = isBn || isAr
          ? pool[Number(entry.paramA ?? 0) % pool.length]
          : String(entry.paramA ?? "A");
        const scriptFont = isBn
          ? "var(--font-noto-bengali), var(--font-nunito), sans-serif"
          : isAr
            ? "var(--font-noto-arabic), var(--font-nunito), sans-serif"
            : font;
        const size = 6;
        const total = size * size;
        const gridChars = seededShuffle(
          Array.from({ length: total }, (_, i) => (i < 9 ? target : pool[(i + entry.seed) % pool.length])),
          entry.seed,
        );
        return (
          <g>
            <rect x="262" y="188" width="270" height="92" rx="18" fill="#F0F7F4" stroke={entry.accent} strokeWidth="3" />
            <text x="397" y="252" textAnchor="middle" fontSize="58" fontWeight="800" fill={entry.accent} fontFamily={scriptFont}>
              {target}
            </text>
            {gridChars.map((ch, i) => {
              const r = Math.floor(i / size);
              const c = i % size;
              const x = 112 + c * 96;
              const y = 324 + r * 96;
              const isMatch = ch === target;
              return (
                <g key={i}>
                  <circle
                    cx={x + 44}
                    cy={y + 44}
                    r={38}
                    fill={showAnswers && isMatch ? "#DCFCE7" : "#FFFFFF"}
                    stroke={showAnswers && isMatch ? "#16A34A" : "#CBD5E1"}
                    strokeWidth={showAnswers && isMatch ? "4" : "2"}
                  />
                  <text x={x + 44} y={y + 58} textAnchor="middle" fontSize="38" fontWeight="800" fill="#1F2937" fontFamily={scriptFont}>
                    {ch}
                  </text>
                </g>
              );
            })}
          </g>
        );
      }
      case "en-match-case": {
        const start = Number(entry.paramA ?? 0);
        const picks = Array.from({ length: 5 }, (_, i) => PRESCHOOL_ENGLISH_ALPHABET[(start + i * 3) % 26]);
        const lowers = seededShuffle(picks.map((p) => p.char.toLowerCase()), entry.seed);
        return (
          <g>
            {picks.map((p, i) => {
              const y = 240 + i * 140;
              const matchIdx = lowers.indexOf(p.char.toLowerCase());
              return (
                <g key={p.char}>
                  <rect x="110" y={y - 44} width="110" height="92" rx="18" fill="#EFFAF7" stroke={entry.accent} strokeWidth="2.5" />
                  <text x="165" y={y + 20} textAnchor="middle" fontSize="54" fontWeight="800" fill="#1F2937" fontFamily={font}>{p.char}</text>
                  <circle cx="242" cy={y + 2} r="8" fill={entry.accent} />
                  {showAnswers && (
                    <line x1="250" y1={y + 2} x2="544" y2={242 + matchIdx * 140} stroke="#16A34A" strokeWidth="4" strokeDasharray="8 5" />
                  )}
                  <circle cx="552" cy={y + 2} r="8" fill={entry.accent} />
                  <rect x="574" y={y - 44} width="110" height="92" rx="18" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.5" />
                  <text x="629" y={y + 20} textAnchor="middle" fontSize="54" fontWeight="800" fill="#1F2937" fontFamily={font}>{lowers[i]}</text>
                </g>
              );
            })}
          </g>
        );
      }
      case "en-missing":
      case "bn-missing":
      case "ar-missing": {
        const isBn = entry.subtype === "bn-missing";
        const isAr = entry.subtype === "ar-missing";
        const pool = isBn
          ? FULL_BANGLA_ALPHABET.map((l) => l.char)
          : isAr
            ? PRESCHOOL_ARABIC_ALPHABET.map((l) => l.char)
            : PRESCHOOL_ENGLISH_ALPHABET.map((l) => l.char);
        const scriptFont = isBn
          ? "var(--font-noto-bengali), var(--font-nunito), sans-serif"
          : isAr
            ? "var(--font-noto-arabic), var(--font-nunito), sans-serif"
            : font;
        const base = Number(entry.paramA ?? 0);
        return (
          <g>
            {[0, 1, 2, 3].map((row) => {
              const start = (base * 2 + row * 5) % Math.max(1, pool.length - 5);
              return (
                <g key={row} transform={`translate(0, ${row * 184})`}>
                  {[0, 1, 2, 3, 4].map((col) => {
                    const idx = isAr ? 4 - col : col;
                    const ch = pool[start + idx];
                    const blank = (col + row + base) % 3 === 1;
                    const x = 66 + col * 136;
                    const y = 236;
                    return (
                      <g key={col}>
                        <rect
                          x={x}
                          y={y}
                          width="116"
                          height="116"
                          rx="20"
                          fill={blank ? (showAnswers ? "#DCFCE7" : "#FFFFFF") : "#F0F7F4"}
                          stroke={blank ? entry.accent : "#CBD5E1"}
                          strokeWidth={blank ? "3.5" : "2"}
                          strokeDasharray={blank && !showAnswers ? "8 6" : undefined}
                        />
                        {(!blank || showAnswers) && (
                          <text x={x + 58} y={y + 76} textAnchor="middle" fontSize="54" fontWeight="800" fill={blank ? "#16A34A" : "#1F2937"} fontFamily={scriptFont}>
                            {ch}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        );
      }
      case "en-sound": {
        const start = Number(entry.paramA ?? 0);
        return (
          <g>
            {[0, 1, 2, 3].map((row) => {
              const target = PRESCHOOL_ENGLISH_ALPHABET[(start + row * 4) % 26];
              const d1 = PRESCHOOL_ENGLISH_ALPHABET[(start + row * 4 + 3) % 26].char;
              const d2 = PRESCHOOL_ENGLISH_ALPHABET[(start + row * 4 + 7) % 26].char;
              const opts = seededShuffle([target.char, d1, d2], entry.seed + row * 17);
              const y = 216 + row * 184;
              return (
                <g key={row}>
                  <rect x="64" y={y} width="248" height="140" rx="20" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
                  <text x="130" y={y + 92} textAnchor="middle" fontSize="64">{target.emoji}</text>
                  <text x="234" y={y + 82} textAnchor="middle" fontSize="24" fontWeight="800" fill="#374151" fontFamily={font}>{target.word}</text>
                  {opts.map((o, oi) => {
                    const cx = 420 + oi * 124;
                    const hit = o === target.char;
                    return (
                      <g key={o}>
                        <circle
                          cx={cx}
                          cy={y + 70}
                          r={46}
                          fill={showAnswers && hit ? "#DCFCE7" : "#FFFFFF"}
                          stroke={showAnswers && hit ? "#16A34A" : entry.accent}
                          strokeWidth={showAnswers && hit ? "4.5" : "2.5"}
                        />
                        <text x={cx} y={y + 88} textAnchor="middle" fontSize="48" fontWeight="800" fill="#1F2937" fontFamily={font}>{o}</text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        );
      }
      case "num-trace": {
        const n = Math.min(20, Math.max(1, Number(entry.paramA ?? 1)));
        const emoji = COUNT_EMOJIS[(n - 1) % COUNT_EMOJIS.length];
        return (
          <g>
            <rect x="48" y="186" width="698" height="230" rx="20" fill="#FFF5F0" stroke={entry.accent} strokeWidth="2.5" />
            <text x="180" y="352" textAnchor="middle" fontSize="152" fontWeight="800" fill="none" stroke={entry.accent} strokeWidth="4.5" fontFamily={font}>
              {n}
            </text>
            <CountGroup emoji={emoji} count={n} x={320} y={208} w={400} h={186} />
            <TraceRows char={String(n)} x={56} y={452} width={682} rows={5} count={n >= 10 ? 5 : 6} font={font} />
          </g>
        );
      }
      case "num-count-circle":
      case "num-count-match": {
        const base = Number(entry.paramA ?? 1);
        const counts = [0, 1, 2, 3].map((r) => ((base + r * 3) % 10) + 1);
        return (
          <g>
            {counts.map((cnt, r) => {
              const y = 200 + r * 186;
              const emoji = COUNT_EMOJIS[(base + r) % COUNT_EMOJIS.length];
              const opts = seededShuffle([cnt, Math.max(1, cnt - 1), Math.min(12, cnt + 1)], entry.seed + r * 19);
              return (
                <g key={r}>
                  <rect x="56" y={y} width="352" height="150" rx="20" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
                  <CountGroup emoji={emoji} count={cnt} x={72} y={y + 14} w={320} h={122} />
                  {opts.map((o, oi) => {
                    const cx = 486 + oi * 102;
                    const hit = o === cnt;
                    return (
                      <g key={oi}>
                        <circle
                          cx={cx}
                          cy={y + 75}
                          r={38}
                          fill={showAnswers && hit ? "#DCFCE7" : "#FFF5F0"}
                          stroke={showAnswers && hit ? "#16A34A" : entry.accent}
                          strokeWidth={showAnswers && hit ? "4.5" : "2.5"}
                        />
                        <text x={cx} y={y + 89} textAnchor="middle" fontSize="34" fontWeight="800" fill="#1F2937" fontFamily={font}>{o}</text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        );
      }
      case "num-missing": {
        const base = Number(entry.paramA ?? 1);
        const step = base > 14 ? 2 : 1;
        return (
          <g>
            {[0, 1, 2, 3].map((row) => {
              const start = (base + row * 3) % 15 + 1;
              return (
                <g key={row} transform={`translate(0, ${row * 180})`}>
                  {[0, 1, 2, 3, 4].map((col) => {
                    const val = start + col * step;
                    const blank = (col + row + base) % 2 === 1;
                    const x = 66 + col * 136;
                    return (
                      <g key={col}>
                        <rect
                          x={x}
                          y={236}
                          width="116"
                          height="116"
                          rx="22"
                          fill={blank ? (showAnswers ? "#DCFCE7" : "#FFFFFF") : "#FFF5F0"}
                          stroke={blank ? entry.accent : "#CBD5E1"}
                          strokeWidth={blank ? "3.5" : "2"}
                          strokeDasharray={blank && !showAnswers ? "8 6" : undefined}
                        />
                        {(!blank || showAnswers) && (
                          <text x={x + 58} y={310} textAnchor="middle" fontSize="48" fontWeight="800" fill={blank ? "#16A34A" : "#1F2937"} fontFamily={font}>
                            {val}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        );
      }
      case "num-add":
      case "num-sub": {
        const isAdd = entry.subtype === "num-add";
        const base = Number(entry.paramA ?? 1);
        return (
          <g>
            {[0, 1, 2, 3].map((row) => {
              const a = ((base + row * 2) % 6) + (isAdd ? 1 : 3);
              const b = isAdd ? ((base + row) % 5) + 1 : ((base + row) % (a - 1)) + 1;
              const ans = isAdd ? a + b : a - b;
              const emoji = COUNT_EMOJIS[(base + row) % COUNT_EMOJIS.length];
              const y = 204 + row * 184;
              return (
                <g key={row}>
                  <rect x="52" y={y} width="690" height="148" rx="18" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
                  <CountGroup emoji={emoji} count={a} x={68} y={y + 18} w={210} h={84} />
                  <text x="173" y={y + 132} textAnchor="middle" fontSize="26" fontWeight="800" fill="#1F2937" fontFamily={font}>{a}</text>
                  <text x="304" y={y + 84} textAnchor="middle" fontSize="46" fontWeight="800" fill={entry.accent}>{isAdd ? "+" : "−"}</text>
                  <CountGroup emoji={emoji} count={b} x={330} y={y + 18} w={196} h={84} />
                  <text x="428" y={y + 132} textAnchor="middle" fontSize="26" fontWeight="800" fill="#1F2937" fontFamily={font}>{b}</text>
                  <text x="556" y={y + 84} textAnchor="middle" fontSize="44" fontWeight="800" fill="#374151">=</text>
                  <rect x="598" y={y + 28} width="114" height="92" rx="18" fill={showAnswers ? "#DCFCE7" : "#FFFFFF"} stroke={showAnswers ? "#16A34A" : entry.accent} strokeWidth="3.5" strokeDasharray={showAnswers ? undefined : "6 5"} />
                  {showAnswers && (
                    <text x="655" y={y + 92} textAnchor="middle" fontSize="48" fontWeight="800" fill="#16A34A" fontFamily={font}>{ans}</text>
                  )}
                </g>
              );
            })}
          </g>
        );
      }
      case "num-compare": {
        const base = Number(entry.paramA ?? 1);
        return (
          <g>
            {[0, 1, 2, 3].map((row) => {
              const a = ((base + row * 3) % 9) + 1;
              const b = ((base + row * 2 + 2) % 9) + 1;
              const sym = a > b ? ">" : a < b ? "<" : "=";
              const emoji = COUNT_EMOJIS[(base + row) % COUNT_EMOJIS.length];
              const y = 204 + row * 184;
              return (
                <g key={row}>
                  <rect x="56" y={y} width="268" height="146" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
                  <CountGroup emoji={emoji} count={a} x={72} y={y + 16} w={236} h={114} />
                  <circle cx="397" cy={y + 73} r="44" fill={showAnswers ? "#DCFCE7" : "#FFF5F0"} stroke={showAnswers ? "#16A34A" : entry.accent} strokeWidth="3.5" />
                  {showAnswers && <text x="397" y={y + 90} textAnchor="middle" fontSize="48" fontWeight="800" fill="#16A34A">{sym}</text>}
                  <rect x="470" y={y} width="268" height="146" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
                  <CountGroup emoji={emoji} count={b} x={486} y={y + 16} w={236} h={114} />
                </g>
              );
            })}
          </g>
        );
      }
      case "num-tenframe": {
        const base = Number(entry.paramA ?? 1);
        return (
          <g>
            {[0, 1, 2].map((row) => {
              const filled = ((base + row * 3) % 10) + 1;
              const y = 212 + row * 240;
              return (
                <g key={row}>
                  <text x="86" y={y + 84} textAnchor="middle" fontSize="56" fontWeight="800" fill={entry.accent} fontFamily={font}>{filled}</text>
                  {Array.from({ length: 10 }, (_, idx) => {
                    const rr = Math.floor(idx / 5);
                    const cc = idx % 5;
                    const x = 166 + cc * 92;
                    const yy = y + rr * 84;
                    return (
                      <g key={idx}>
                        <rect x={x} y={yy} width="86" height="78" rx="10" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
                        {idx < filled && <circle cx={x + 43} cy={yy + 39} r={24} fill={entry.accent} opacity="0.88" />}
                      </g>
                    );
                  })}
                  <text x="678" y={y + 62} textAnchor="middle" fontSize="20" fontWeight="700" fill="#64748B" fontFamily={font}>+ ?</text>
                  <rect x="640" y={y + 76} width="76" height="70" rx="14" fill={showAnswers ? "#DCFCE7" : "#FFFFFF"} stroke={showAnswers ? "#16A34A" : "#94A3B8"} strokeWidth="3" strokeDasharray={showAnswers ? undefined : "6 4"} />
                  {showAnswers && (
                    <text x="678" y={y + 126} textAnchor="middle" fontSize="42" fontWeight="800" fill="#16A34A" fontFamily={font}>{10 - filled}</text>
                  )}
                </g>
              );
            })}
          </g>
        );
      }
      case "word-search": {
        const theme = (String(entry.paramA ?? "animals") as MegaWordSearchTheme);
        const grid = buildSeededWordSearch(theme, lang, entry.seed, entry.difficulty);
        const cellSize = Math.min(82, Math.floor(560 / grid.size));
        const gridW = cellSize * grid.size;
        const startX = (794 - gridW) / 2;
        const startY = 208;
        const answerKeys = new Set<string>();
        if (showAnswers) {
          for (const p of grid.placements) {
            for (const c of p.cells) answerKeys.add(`${c.r},${c.c}`);
          }
        }
        return (
          <g>
            {grid.cells.map((row, r) =>
              row.map((ch, c) => {
                const isAns = answerKeys.has(`${r},${c}`);
                return (
                  <g key={`${r}-${c}`}>
                    <rect
                      x={startX + c * cellSize}
                      y={startY + r * cellSize}
                      width={cellSize}
                      height={cellSize}
                      rx={8}
                      fill={isAns ? "#DCFCE7" : "#FFFFFF"}
                      stroke={isAns ? "#16A34A" : "#94A3B8"}
                      strokeWidth={isAns ? "3" : "2"}
                    />
                    <text
                      x={startX + c * cellSize + cellSize / 2}
                      y={startY + r * cellSize + cellSize / 2 + 12}
                      textAnchor="middle"
                      fontSize={Math.round(cellSize * 0.44)}
                      fontWeight="800"
                      fill={isAns ? "#166534" : "#1F2937"}
                      fontFamily={font}
                    >
                      {ch}
                    </text>
                  </g>
                );
              }),
            )}
            <rect x="64" y="810" width="666" height="132" rx="18" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
            {grid.placements.map((p, idx) => {
              const cols = Math.min(3, Math.max(1, grid.placements.length));
              const rr = Math.floor(idx / cols);
              const cc = idx % cols;
              const colW = 630 / cols;
              return (
                <text
                  key={p.word}
                  x={86 + cc * colW + colW / 2}
                  y={858 + rr * 50}
                  textAnchor="middle"
                  fontSize="26"
                  fontWeight="800"
                  fill="#1F2937"
                  fontFamily={font}
                >
                  ☐ {p.word}
                </text>
              );
            })}
          </g>
        );
      }
      case "cut-shapes":
      case "cut-animals":
      case "cut-size":
      case "cut-pattern": {
        const base = Number(entry.paramA ?? 1);
        const shapePool = seededShuffle(PRESCHOOL_SHAPES_DATA, entry.seed).slice(0, 4);
        const emojiPool = seededShuffle([...ANIMAL_EMOJIS, ...NATURE_EMOJIS], entry.seed).slice(0, 4);
        const sizes = [26, 40, 56];
        return (
          <g>
            {/* Top target glue board */}
            {Array.from({ length: entry.subtype === "cut-size" ? 3 : 4 }, (_, i) => {
              const isSize = entry.subtype === "cut-size";
              const slotW = isSize ? 210 : 162;
              const x = (isSize ? 68 : 56) + i * (slotW + 14);
              const y = 224;
              return (
                <g key={i}>
                  <rect x={x} y={y} width={slotW} height={240} rx="22" fill="#F8FAFC" stroke={entry.accent} strokeWidth="2.5" />
                  <text x={x + slotW / 2} y={y + 38} textAnchor="middle" fontSize="20" fontWeight="800" fill={entry.accent} fontFamily={font}>
                    {isSize ? ["S", "M", "L"][i] : `#${i + 1}`}
                  </text>
                  {entry.subtype === "cut-shapes" && (
                    <ShapeGlyph shape={shapePool[i].id} cx={x + slotW / 2} cy={y + 136} r={46} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" dash="6 5" />
                  )}
                  {entry.subtype === "cut-animals" && (
                    <text x={x + slotW / 2} y={y + 158} textAnchor="middle" fontSize="72" opacity={showAnswers ? 1 : 0.25}>{emojiPool[i]}</text>
                  )}
                  {isSize && (
                    <ShapeGlyph shape={shapePool[0].id} cx={x + slotW / 2} cy={y + 140} r={sizes[i]} fill={showAnswers ? "#EDE9FE" : "#FFFFFF"} stroke="#CBD5E1" strokeWidth="2.5" dash="6 4" />
                  )}
                  {entry.subtype === "cut-pattern" && (
                    <ShapeGlyph
                      shape={shapePool[i % 2].id}
                      cx={x + slotW / 2}
                      cy={y + 136}
                      r={44}
                      fill={i < 3 || showAnswers ? shapePool[i % 2].color : "#FFFFFF"}
                      stroke={i < 3 ? "#334155" : entry.accent}
                      strokeWidth="2.5"
                      dash={i === 3 && !showAnswers ? "6 4" : undefined}
                    />
                  )}
                </g>
              );
            })}
            {/* Cut separator line */}
            <line x1="48" y1="540" x2="746" y2="540" stroke="#64748B" strokeWidth="2.5" strokeDasharray="10 8" />
            <text x="82" y="532" fontSize="26">✂️</text>
            {/* Bottom cut-out pieces tray (shuffled) */}
            {seededShuffle(Array.from({ length: entry.subtype === "cut-size" ? 3 : 4 }, (_, i) => i), entry.seed + 55).map((origIdx, pos) => {
              const isSize = entry.subtype === "cut-size";
              const w = isSize ? 190 : 150;
              const x = (isSize ? 92 : 64) + pos * (w + 18);
              const y = 602;
              return (
                <g key={pos}>
                  <rect x={x} y={y} width={w} height={220} rx="22" fill="#FFFFFF" stroke="#475569" strokeWidth="3" strokeDasharray="10 7" />
                  {entry.subtype === "cut-shapes" && (
                    <ShapeGlyph shape={shapePool[origIdx].id} cx={x + w / 2} cy={y + 112} r={46} fill={shapePool[origIdx].color} stroke="#1F2937" strokeWidth={2.5} />
                  )}
                  {entry.subtype === "cut-animals" && (
                    <text x={x + w / 2} y={y + 136} textAnchor="middle" fontSize="78">{emojiPool[origIdx]}</text>
                  )}
                  {isSize && (
                    <ShapeGlyph shape={shapePool[0].id} cx={x + w / 2} cy={y + 114} r={sizes[origIdx]} fill={COLOR_POOL[base % COLOR_POOL.length].hex} stroke="#1F2937" strokeWidth="2.5" />
                  )}
                  {entry.subtype === "cut-pattern" && (
                    <ShapeGlyph shape={shapePool[origIdx % 2].id} cx={x + w / 2} cy={y + 112} r={44} fill={shapePool[origIdx % 2].color} stroke="#1F2937" strokeWidth={2.5} />
                  )}
                </g>
              );
            })}
          </g>
        );
      }
      case "color-scene":
        return (
          <g>
            <rect x="64" y="200" width="666" height="690" rx="28" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5" />
            {renderSceneArt(String(entry.paramA ?? "rocket"), 397, 540)}
          </g>
        );
      case "trace-draw": {
        const shape = PRESCHOOL_SHAPES_DATA[Number(entry.paramA ?? 0) % PRESCHOOL_SHAPES_DATA.length];
        return (
          <g>
            <rect x="64" y="204" width="666" height="330" rx="24" fill="#FFF3F4" stroke="#FBCFE8" strokeWidth="2" />
            <ShapeGlyph shape={shape.id} cx={397} cy={368} r={118} fill="#FFFFFF" stroke="#94A3B8" strokeWidth="5" dash="14 10" />
            <rect x="64" y="566" width="666" height="336" rx="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="8 6" />
          </g>
        );
      }
      case "color-by-num": {
        const legend = seededShuffle(COLOR_POOL, entry.seed).slice(0, 4);
        const cells = Array.from({ length: 24 }, (_, i) => ((i * 3 + entry.seed) % 4) + 1);
        return (
          <g>
            <rect x="64" y="196" width="666" height="94" rx="18" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
            {legend.map((c, i) => (
              <g key={c.id} transform={`translate(${108 + i * 160}, 243)`}>
                <circle cx="0" cy="0" r="24" fill={c.hex} stroke="#1F2937" strokeWidth="2" />
                <text x="40" y="9" fontSize="28" fontWeight="800" fill="#1F2937" fontFamily={font}>= {i + 1}</text>
              </g>
            ))}
            {cells.map((num, i) => {
              const r = Math.floor(i / 6);
              const c = i % 6;
              const x = 97 + c * 100;
              const y = 330 + r * 126;
              return (
                <g key={i}>
                  <rect x={x} y={y} width="96" height="122" rx="10" fill={showAnswers ? legend[num - 1].hex : "#FFFFFF"} stroke="#334155" strokeWidth="2.5" />
                  <text x={x + 48} y={y + 72} textAnchor="middle" fontSize="34" fontWeight="800" fill={showAnswers ? "#FFFFFF" : "#475569"} fontFamily={font}>{num}</text>
                </g>
              );
            })}
          </g>
        );
      }
      case "symmetry-draw": {
        const base = Number(entry.paramA ?? 0);
        const shape = PRESCHOOL_SHAPES_DATA[base % PRESCHOOL_SHAPES_DATA.length];
        return (
          <g>
            <rect x="64" y="210" width="666" height="660" rx="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
            {/* Center mirror line */}
            <line x1="397" y1="210" x2="397" y2="870" stroke={entry.accent} strokeWidth="4" strokeDasharray="10 8" />
            {/* Left solid half */}
            <clipPath id={`sym-left-${entry.id}`}>
              <rect x="64" y="210" width="333" height="660" />
            </clipPath>
            <g clipPath={`url(#sym-left-${entry.id})`}>
              <ShapeGlyph shape={shape.id} cx={397} cy={540} r={220} fill="#FCE7F3" stroke="#1F2937" strokeWidth="5" />
            </g>
            {/* Right dot grid */}
            {Array.from({ length: 11 }, (_, r) =>
              Array.from({ length: 6 }, (_, c) => (
                <circle key={`${r}-${c}`} cx={434 + c * 52} cy={262 + r * 55} r="3" fill="#CBD5E1" />
              )),
            )}
          </g>
        );
      }
      case "pattern-complete": {
        const base = Number(entry.paramA ?? 1);
        return (
          <g>
            {[0, 1, 2, 3].map((row) => {
              const sA = PRESCHOOL_SHAPES_DATA[(base + row * 2) % PRESCHOOL_SHAPES_DATA.length];
              const sB = PRESCHOOL_SHAPES_DATA[(base + row * 2 + 3) % PRESCHOOL_SHAPES_DATA.length];
              const sC = PRESCHOOL_SHAPES_DATA[(base + row * 2 + 5) % PRESCHOOL_SHAPES_DATA.length];
              const seq = row % 2 === 0 ? [sA, sB, sA, sB, sA] : [sA, sA, sB, sA, sA];
              const next = row % 2 === 0 ? sB : row === 3 ? sC : sB;
              const y = 266 + row * 180;
              return (
                <g key={row}>
                  <rect x="52" y={y - 68} width="690" height="136" rx="22" fill="#FFF9EB" stroke="#FDE68A" strokeWidth="2" />
                  {seq.map((item, i) => (
                    <ShapeGlyph key={i} shape={item.id} cx={114 + i * 112} cy={y} r={34} fill={item.color} stroke="#1F2937" strokeWidth={2.5} />
                  ))}
                  <rect x="626" y={y - 44} width="92" height="88" rx="18" fill={showAnswers ? "#DCFCE7" : "#FFFFFF"} stroke={showAnswers ? "#16A34A" : entry.accent} strokeWidth="3.5" strokeDasharray={showAnswers ? undefined : "7 5"} />
                  {showAnswers ? (
                    <ShapeGlyph shape={next.id} cx={672} cy={y} r={32} fill={next.color} stroke="#16A34A" strokeWidth={2.5} />
                  ) : (
                    <text x="672" y={y + 14} textAnchor="middle" fontSize="42" fontWeight="800" fill={entry.accent} fontFamily={font}>?</text>
                  )}
                </g>
              );
            })}
          </g>
        );
      }
      case "odd-one-out":
      case "category-sort": {
        const base = Number(entry.paramA ?? 1);
        const pools = [ANIMAL_EMOJIS, FOOD_EMOJIS, NATURE_EMOJIS];
        return (
          <g>
            {[0, 1, 2, 3].map((row) => {
              const pMain = pools[(base + row) % pools.length];
              const pOdd = pools[(base + row + 1) % pools.length];
              const mainEmoji = pMain[(base + row * 2) % pMain.length];
              const oddEmoji = pOdd[(base + row * 3) % pOdd.length];
              const oddPos = (base + row) % 4;
              const y = 210 + row * 184;
              return (
                <g key={row}>
                  {Array.from({ length: 4 }, (_, c) => {
                    const isOdd = c === oddPos;
                    const x = 66 + c * 172;
                    return (
                      <g key={c}>
                        <rect
                          x={x}
                          y={y}
                          width="148"
                          height="148"
                          rx="24"
                          fill={showAnswers && isOdd ? "#DCFCE7" : "#FFFFFF"}
                          stroke={showAnswers && isOdd ? "#16A34A" : "#CBD5E1"}
                          strokeWidth={showAnswers && isOdd ? "4.5" : "2.5"}
                        />
                        <text x={x + 74} y={y + 98} textAnchor="middle" fontSize="72">
                          {isOdd ? oddEmoji : entry.subtype === "category-sort" ? pMain[(base + c + row) % pMain.length] : mainEmoji}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        );
      }
      case "shadow-match": {
        const picks = seededShuffle(PRESCHOOL_SHAPES_DATA, entry.seed).slice(0, 4);
        const rightOrder = seededShuffle(picks, entry.seed + 77);
        return (
          <g>
            {picks.map((s, i) => {
              const y = 286 + i * 180;
              const rightIdx = rightOrder.findIndex((x) => x.id === s.id);
              return (
                <g key={s.id}>
                  <ShapeGlyph shape={s.id} cx={166} cy={y} r={48} fill={s.color} stroke="#1F2937" strokeWidth={2.5} />
                  <circle cx="242" cy={y} r="8" fill={entry.accent} />
                  {showAnswers && (
                    <line x1="250" y1={y} x2="544" y2={286 + rightIdx * 180} stroke="#16A34A" strokeWidth="4" strokeDasharray="8 5" />
                  )}
                  <circle cx="552" cy={y} r="8" fill="#1F2937" />
                  <ShapeGlyph shape={rightOrder[i].id} cx={630} cy={y} r={48} fill="#1F2937" stroke="#1F2937" strokeWidth="2" />
                </g>
              );
            })}
          </g>
        );
      }
      case "line-trace":
      case "toddler-road": {
        const isRoad = entry.subtype === "toddler-road";
        const pat = String(entry.paramA ?? "wave");
        const buildPath = (y: number) => {
          switch (pat) {
            case "straight":
              return `M 110 ${y} L 684 ${y}`;
            case "zigzag":
              return `M 110 ${y + 20} L 205 ${y - 24} L 300 ${y + 20} L 395 ${y - 24} L 490 ${y + 20} L 585 ${y - 24} L 684 ${y + 20}`;
            case "bumps":
              return `M 110 ${y + 18} Q 182 ${y - 46} 254 ${y + 18} Q 326 ${y - 46} 398 ${y + 18} Q 470 ${y - 46} 542 ${y + 18} Q 613 ${y - 46} 684 ${y + 18}`;
            case "castle":
              return `M 110 ${y + 18} L 180 ${y + 18} L 180 ${y - 22} L 270 ${y - 22} L 270 ${y + 18} L 360 ${y + 18} L 360 ${y - 22} L 450 ${y - 22} L 450 ${y + 18} L 540 ${y + 18} L 540 ${y - 22} L 684 ${y - 22}`;
            default:
              return `M 110 ${y} C 180 ${y - 42}, 250 ${y + 42}, 320 ${y} C 390 ${y - 42}, 460 ${y + 42}, 530 ${y} C 600 ${y - 42}, 640 ${y + 32}, 684 ${y}`;
          }
        };
        return (
          <g>
            {[0, 1, 2, 3, 4].map((row) => {
              const y = 264 + row * 150;
              return (
                <g key={row}>
                  <text x="72" y={y + 12} textAnchor="middle" fontSize="34">{isRoad ? "🚗" : "🐝"}</text>
                  {isRoad && <path d={buildPath(y)} fill="none" stroke="#E2E8F0" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" />}
                  <path d={buildPath(y)} fill="none" stroke={entry.accent} strokeWidth={isRoad ? "4" : "5"} strokeDasharray="12 10" strokeLinecap="round" strokeLinejoin="round" />
                  <text x="720" y={y + 12} textAnchor="middle" fontSize="34">{isRoad ? "🏠" : "🌸"}</text>
                </g>
              );
            })}
          </g>
        );
      }
      case "maze": {
        const diff = entry.difficulty;
        const size = diff === "easy" ? 5 : diff === "medium" ? 6 : 8;
        const maze = buildSeededMaze(entry.seed, size, size);
        const cell = Math.floor(620 / size);
        const sx = (794 - cell * size) / 2;
        const sy = 240;
        const solPoints = maze.solution.map(([r, c]) => `${sx + c * cell + cell / 2},${sy + r * cell + cell / 2}`).join(" ");
        return (
          <g>
            <rect x={sx - 6} y={sy - 6} width={cell * size + 12} height={cell * size + 12} rx="14" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
            {maze.walls.map((row, r) =>
              row.map((w, c) => {
                const x1 = sx + c * cell;
                const y1 = sy + r * cell;
                const x2 = x1 + cell;
                const y2 = y1 + cell;
                return (
                  <g key={`${r}-${c}`} stroke="#1F2937" strokeWidth="4.5" strokeLinecap="round">
                    {(w & 1) !== 0 && !(r === 0 && c === 0) && <line x1={x1} y1={y1} x2={x2} y2={y1} />}
                    {(w & 2) !== 0 && <line x1={x2} y1={y1} x2={x2} y2={y2} />}
                    {(w & 4) !== 0 && !(r === size - 1 && c === size - 1) && <line x1={x1} y1={y2} x2={x2} y2={y2} />}
                    {(w & 8) !== 0 && <line x1={x1} y1={y1} x2={x1} y2={y2} />}
                  </g>
                );
              }),
            )}
            {showAnswers && <polyline points={solPoints} fill="none" stroke="#16A34A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />}
            <text x={sx + cell / 2} y={sy - 18} textAnchor="middle" fontSize="34">⭐</text>
            <text x={sx + (size - 0.5) * cell} y={sy + size * cell + 44} textAnchor="middle" fontSize="34">🏁</text>
          </g>
        );
      }
      case "dot-to-dot": {
        const count = entry.difficulty === "easy" ? 8 : entry.difficulty === "medium" ? 12 : 16;
        const pts = Array.from({ length: count }, (_, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / count;
          const r = i % 2 === 0 ? 250 : entry.index % 2 === 0 ? 145 : 220;
          return { x: 397 + Math.cos(a) * r, y: 560 + Math.sin(a) * r, n: i + 1 };
        });
        const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
        return (
          <g>
            {showAnswers && <polygon points={poly} fill="#EFF6FF" stroke="#16A34A" strokeWidth="4" />}
            {pts.map((p) => (
              <g key={p.n}>
                <circle cx={p.x} cy={p.y} r="10" fill={entry.accent} />
                <text x={p.x + (p.x >= 397 ? 16 : -16)} y={p.y + (p.y >= 560 ? 24 : -14)} textAnchor="middle" fontSize="22" fontWeight="800" fill="#1F2937" fontFamily={font}>
                  {p.n}
                </text>
              </g>
            ))}
          </g>
        );
      }
      case "stem-cycle": {
        const cycles = [
          ["🌰", "🌱", "🌿", "🌳"],
          ["🥚", "🐛", "🫘", "🦋"],
          ["🥚", "🐸", "💧", "🐸"],
          ["☁️", "🌧️", "💧", "☀️"],
        ];
        const steps = cycles[Number(entry.paramA ?? 1) % cycles.length];
        const order = seededShuffle([0, 1, 2, 3], entry.seed);
        return (
          <g>
            {order.map((stepIdx, pos) => {
              const x = 68 + pos * 170;
              const y = 300;
              return (
                <g key={pos}>
                  <rect x={x} y={y} width="144" height="220" rx="22" fill="#F1F9F3" stroke={entry.accent} strokeWidth="2.5" />
                  <text x={x + 72} y={y + 114} textAnchor="middle" fontSize="74">{steps[stepIdx]}</text>
                  <circle cx={x + 72} cy={y + 180} r="28" fill={showAnswers ? "#DCFCE7" : "#FFFFFF"} stroke={showAnswers ? "#16A34A" : entry.accent} strokeWidth="3" />
                  {showAnswers && (
                    <text x={x + 72} y={y + 190} textAnchor="middle" fontSize="30" fontWeight="800" fill="#16A34A" fontFamily={font}>{stepIdx + 1}</text>
                  )}
                </g>
              );
            })}
            <rect x="76" y="610" width="642" height="220" rx="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="8 6" />
          </g>
        );
      }
      case "stem-money": {
        const base = Number(entry.paramA ?? 1);
        return (
          <g>
            {[0, 1, 2, 3].map((row) => {
              const coins = [1, 2, 5, 10];
              const pickCount = 3;
              const chosen = Array.from({ length: pickCount }, (_, i) => coins[(base + row + i) % coins.length]);
              const sum = chosen.reduce((a, b) => a + b, 0);
              const y = 210 + row * 184;
              return (
                <g key={row}>
                  <rect x="56" y={y} width="682" height="146" rx="20" fill="#F1F9F3" stroke="#CBD5E1" strokeWidth="2" />
                  {chosen.map((val, ci) => (
                    <g key={ci} transform={`translate(${146 + ci * 136}, ${y + 73})`}>
                      <circle cx="0" cy="0" r="44" fill="#FEF3C7" stroke="#D97706" strokeWidth="3.5" />
                      <text x="0" y="12" textAnchor="middle" fontSize="30" fontWeight="800" fill="#92400E" fontFamily={font}>{val}</text>
                    </g>
                  ))}
                  <text x="536" y={y + 84} textAnchor="middle" fontSize="42" fontWeight="800" fill="#374151">=</text>
                  <rect x="580" y={y + 30} width="126" height="86" rx="18" fill={showAnswers ? "#DCFCE7" : "#FFFFFF"} stroke={showAnswers ? "#16A34A" : entry.accent} strokeWidth="3.5" />
                  {showAnswers && (
                    <text x="643" y={y + 88} textAnchor="middle" fontSize="38" fontWeight="800" fill="#16A34A" fontFamily={font}>{sum}</text>
                  )}
                </g>
              );
            })}
          </g>
        );
      }
      case "stem-time": {
        const base = Number(entry.paramA ?? 1);
        return (
          <g>
            {[0, 1, 2, 3].map((idx) => {
              const hour = ((base + idx * 3) % 12) + 1;
              const cx = idx % 2 === 0 ? 228 : 566;
              const cy = idx < 2 ? 356 : 716;
              const ang = -Math.PI / 2 + (hour * Math.PI) / 6;
              return (
                <g key={idx}>
                  <circle cx={cx} cy={cy} r="108" fill="#FFFFFF" stroke={entry.accent} strokeWidth="5" />
                  {[12, 3, 6, 9].map((h, hi) => {
                    const a = -Math.PI / 2 + (hi * Math.PI) / 2;
                    return <text key={h} x={cx + Math.cos(a) * 82} y={cy + Math.sin(a) * 82 + 8} textAnchor="middle" fontSize="22" fontWeight="800" fill="#374151" fontFamily={font}>{h}</text>;
                  })}
                  <line x1={cx} y1={cy} x2={cx} y2={cy - 68} stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
                  <line x1={cx} y1={cy} x2={cx + Math.cos(ang) * 50} y2={cy + Math.sin(ang) * 50} stroke="#1F2937" strokeWidth="6" strokeLinecap="round" />
                  <circle cx={cx} cy={cy} r="7" fill={entry.accent} />
                  <rect x={cx - 64} y={cy + 122} width="128" height="44" rx="12" fill={showAnswers ? "#DCFCE7" : "#FFFFFF"} stroke={showAnswers ? "#16A34A" : "#94A3B8"} strokeWidth="2.5" />
                  {showAnswers && (
                    <text x={cx} y={cy + 153} textAnchor="middle" fontSize="26" fontWeight="800" fill="#16A34A" fontFamily={font}>{hour}:00</text>
                  )}
                </g>
              );
            })}
          </g>
        );
      }
      case "stem-habits":
      default: {
        const habits = ["🦷", "🧼", "🍎", "💧", "📖", "😴", "🧸", "🏃"];
        const start = Number(entry.paramA ?? 0);
        return (
          <g>
            {[0, 1, 2, 3, 4].map((row) => {
              const y = 212 + row * 144;
              return (
                <g key={row}>
                  <rect x="58" y={y} width="678" height="118" rx="22" fill="#F1F9F3" stroke="#CBD5E1" strokeWidth="2" />
                  <text x="128" y={y + 78} textAnchor="middle" fontSize="62">{habits[(start + row) % habits.length]}</text>
                  {[0, 1, 2, 3, 4].map((day) => (
                    <circle key={day} cx={280 + day * 88} cy={y + 59} r="28" fill="#FFFFFF" stroke={entry.accent} strokeWidth="3" />
                  ))}
                </g>
              );
            })}
          </g>
        );
      }
    }
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 794 1123"
      className={className}
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* A4 Frame */}
      <rect x="24" y="24" width="746" height="1075" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />

      {/* Header Banner */}
      <g direction={rtl ? "rtl" : "ltr"}>
        <rect x="40" y="38" width="714" height="96" rx="14" fill="#F0F7F4" stroke={entry.accent} strokeWidth="2.5" />
        <rect x={rtl ? 674 : 56} y="54" width="64" height="64" rx="14" fill={entry.accent} />
        <text x={rtl ? 706 : 88} y="94" textAnchor="middle" fontSize="22" fontWeight="800" fill="#FFFFFF" fontFamily="var(--font-noto-bengali), var(--font-nunito), sans-serif">
          শিশু
        </text>
        <text x={rtl ? 658 : 136} y="74" textAnchor={rtl ? "end" : "start"} fontSize="22" fontWeight="800" fill="#1F2937" fontFamily={font}>
          {title}
        </text>
        {instrLines.map((ln, idx) => (
          <text key={idx} x={rtl ? 658 : 136} y={98 + idx * 17} textAnchor={rtl ? "end" : "start"} fontSize="13" fontWeight="600" fill="#4B5563" fontFamily={font}>
            {ln}
          </text>
        ))}
        <rect x={rtl ? 56 : 604} y="50" width="134" height="28" rx="14" fill="#FFFFFF" stroke={entry.accent} strokeWidth="1.5" />
        <text x={rtl ? 123 : 671} y="69" textAnchor="middle" fontSize="11" fontWeight="700" fill={entry.accent} fontFamily={font}>
          {LPreschool(cat.label, lang)}
        </text>
        <text x={rtl ? 123 : 671} y="102" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748B" fontFamily={font}>
          #{entry.id} · {entry.ageRange}
        </text>
      </g>

      {/* Name & Date */}
      <g direction={rtl ? "rtl" : "ltr"}>
        {rtl ? (
          <>
            <text x="742" y="162" textAnchor="end" fontSize="14" fontWeight="700" fill="#374151" fontFamily={font}>{tPreschool("nameLabel", lang)}:</text>
            <line x1="360" y1="164" x2="682" y2="164" stroke="#9CA3AF" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="332" y="162" textAnchor="end" fontSize="14" fontWeight="700" fill="#374151" fontFamily={font}>{tPreschool("dateLabel", lang)}:</text>
            <line x1="48" y1="164" x2="270" y2="164" stroke="#9CA3AF" strokeWidth="1.5" strokeDasharray="4 3" />
          </>
        ) : (
          <>
            <text x="48" y="162" textAnchor="start" fontSize="14" fontWeight="700" fill="#374151" fontFamily={font}>{tPreschool("nameLabel", lang)}:</text>
            <line x1="118" y1="164" x2="478" y2="164" stroke="#9CA3AF" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="506" y="162" textAnchor="start" fontSize="14" fontWeight="700" fill="#374151" fontFamily={font}>{tPreschool("dateLabel", lang)}:</text>
            <line x1="564" y1="164" x2="742" y2="164" stroke="#9CA3AF" strokeWidth="1.5" strokeDasharray="4 3" />
          </>
        )}
      </g>

      {/* Body */}
      {renderBody()}

      {/* Guardian Quick Tip Footer */}
      <g direction={rtl ? "rtl" : "ltr"}>
        <rect x="40" y="986" width="714" height="90" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x={rtl ? 734 : 60} y="1014" textAnchor={rtl ? "end" : "start"} fontSize="13" fontWeight="800" fill={entry.accent} fontFamily={font}>
          {tPreschool("guardianQuickTip", lang)}
        </text>
        {tipLines.map((ln, idx) => (
          <text key={idx} x={rtl ? 734 : 60} y={1038 + idx * 19} textAnchor={rtl ? "end" : "start"} fontSize="13" fontWeight="600" fill="#374151" fontFamily={font}>
            {ln}
          </text>
        ))}
        <text x={rtl ? 56 : 738} y="1068" textAnchor={rtl ? "start" : "end"} fontSize="10" fontWeight="700" fill="#94A3B8" fontFamily={font}>
          shishu · #{entry.id}
        </text>
      </g>
    </svg>
  );
}
