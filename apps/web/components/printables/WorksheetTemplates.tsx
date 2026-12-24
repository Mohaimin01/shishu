"use client";

import type React from "react";
import {
  ARABIC_ALPHABET,
  BANGLA_ALPHABET,
  ENGLISH_ALPHABET,
  NUMBERS_1_TO_20,
  PRESCHOOL_SHAPES,
  WORD_SEARCH_BANKS,
  type ColoringTemplateId,
  type CountingIconType,
  type ScriptLetter,
  type WordSearchThemeId,
} from "@/lib/hubData";
import { L, isRtl, tHub, type HubLang } from "@/lib/hubI18n";

export type AlphabetScriptId = "en" | "bn" | "ar";
export type NumberRangeId = "1-10" | "11-20";
export type CutGlueThemeId = "shapes" | "animals";
export type ScienceTopicId = "plant" | "solar";
export type BusinessCurrencyId = "usd" | "bdt";

export type WorksheetConfig = {
  pack:
    | "alphabet"
    | "numbers"
    | "coloring"
    | "cut-glue"
    | "word-search"
    | "science"
    | "business";
  lang: HubLang;
  alphabetScript: AlphabetScriptId;
  alphabetPage: number;
  numberRange: NumberRangeId;
  coloringId: ColoringTemplateId;
  cutGlueTheme: CutGlueThemeId;
  wordSearchTheme: WordSearchThemeId;
  scienceTopic: ScienceTopicId;
  businessCurrency: BusinessCurrencyId;
  showAnswers: boolean;
};

/**
 * Splits text into user-perceived grapheme clusters so combining marks,
 * matras, and virama conjuncts in bn, hi, ar, ur are never torn apart.
 */
export function segmentGraphemes(text: string): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(clean), (s) => s.segment);
  }
  const chars = Array.from(clean);
  const clusters: string[] = [];
  const combiningRe =
    /[\u0300-\u036F\u064B-\u065F\u0670\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962-\u0963\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7\u09E2-\u09E3\u200D]/u;
  for (const ch of chars) {
    if (combiningRe.test(ch) && clusters.length > 0) {
      clusters[clusters.length - 1] += ch;
    } else {
      clusters.push(ch);
    }
  }
  return clusters;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FILLER_BY_LANG: Record<HubLang, string[]> = {
  en: ["A", "B", "C", "D", "E", "G", "H", "L", "M", "N", "O", "R", "S", "T", "U"],
  es: ["A", "C", "E", "I", "L", "M", "N", "O", "R", "S", "T", "U"],
  fr: ["A", "C", "E", "I", "L", "M", "N", "O", "R", "S", "T", "U"],
  bn: ["ক", "খ", "গ", "চ", "জ", "ত", "ন", "প", "ব", "ম", "র", "ল", "স", "হ"],
  ar: ["أ", "ب", "ت", "ج", "ح", "د", "ر", "س", "ش", "ع", "ف", "ق", "ك", "ل", "م", "ن"],
  hi: ["क", "ख", "ग", "च", "ज", "त", "न", "प", "ब", "म", "र", "ल", "स", "ह"],
  ur: ["ا", "ب", "پ", "ت", "ج", "د", "ر", "س", "ش", "ع", "ف", "ک", "ل", "م", "ن", "ہ"],
};

export type WordSearchPuzzle = {
  size: number;
  grid: string[][];
  words: string[];
  answerCells: Set<string>;
};

export function buildWordSearchPuzzle(
  theme: WordSearchThemeId,
  lang: HubLang,
  size = 9,
): WordSearchPuzzle {
  const words = WORD_SEARCH_BANKS[theme][lang];
  const rand = mulberry32(hashSeed(`ws:${theme}:${lang}:${size}`));
  const grid: (string | null)[][] = Array.from({ length: size }, () =>
    Array<string | null>(size).fill(null),
  );
  const answerCells = new Set<string>();

  const sortedWords = [...words]
    .map((w) => ({ raw: w, graphemes: segmentGraphemes(w) }))
    .sort((a, b) => b.graphemes.length - a.graphemes.length);

  const dirs: [number, number][] = [
    [0, isRtl(lang) ? -1 : 1], // horizontal (RTL for ar/ur, LTR otherwise)
    [1, 0], // vertical top-down
  ];

  for (const item of sortedWords) {
    const g = item.graphemes;
    if (g.length === 0 || g.length > size) continue;

    // Build all valid candidate placements, preferring intersections
    const candidates: { r: number; c: number; dr: number; dc: number; overlap: number }[] = [];
    for (const [dr, dc] of dirs) {
      const minR = dr < 0 ? g.length - 1 : 0;
      const maxR = dr > 0 ? size - g.length : size - 1;
      const minC = dc < 0 ? g.length - 1 : 0;
      const maxC = dc > 0 ? size - g.length : size - 1;
      for (let r = minR; r <= maxR; r += 1) {
        for (let c = minC; c <= maxC; c += 1) {
          let fits = true;
          let overlap = 0;
          for (let k = 0; k < g.length; k += 1) {
            const cell = grid[r + dr * k][c + dc * k];
            if (cell !== null) {
              if (cell === g[k]) {
                overlap += 1;
              } else {
                fits = false;
                break;
              }
            }
          }
          if (fits) {
            candidates.push({ r, c, dr, dc, overlap });
          }
        }
      }
    }

    if (candidates.length > 0) {
      // Deterministic shuffle then bias toward clean or overlapping slots
      for (let i = candidates.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rand() * (i + 1));
        const tmp = candidates[i];
        candidates[i] = candidates[j];
        candidates[j] = tmp;
      }
      candidates.sort((a, b) => b.overlap - a.overlap);
      const chosen = candidates[Math.floor(rand() * Math.min(4, candidates.length))];
      for (let k = 0; k < g.length; k += 1) {
        const rr = chosen.r + chosen.dr * k;
        const cc = chosen.c + chosen.dc * k;
        grid[rr][cc] = g[k];
        answerCells.add(`${rr},${cc}`);
      }
    }
  }

  const fillerPool = [
    ...FILLER_BY_LANG[lang],
    ...sortedWords.flatMap((w) => w.graphemes),
  ];

  const finalGrid: string[][] = grid.map((row) =>
    row.map((cell) => {
      if (cell !== null) return cell;
      return fillerPool[Math.floor(rand() * fillerPool.length)];
    }),
  );

  return { size, grid: finalGrid, words, answerCells };
}

function getSvgFont(lang: HubLang): string {
  if (lang === "bn") return '"Noto Sans Bengali", "Nunito", sans-serif';
  if (lang === "ar" || lang === "ur") return '"Noto Sans Arabic", "Nunito", sans-serif';
  if (lang === "hi") return '"Noto Sans Devanagari", "Nunito", sans-serif';
  return '"Nunito", system-ui, sans-serif';
}

function WorksheetHeader({
  title,
  subtitle,
  lang,
  badgeText,
}: {
  title: string;
  subtitle: string;
  lang: HubLang;
  badgeText: string;
}) {
  const rtl = isRtl(lang);
  const font = getSvgFont(lang);
  return (
    <g>
      {/* Clean outer A4 border */}
      <rect
        x="24"
        y="24"
        width="746"
        height="1075"
        rx="18"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="2"
      />
      {/* Top header banner */}
      <rect
        x="40"
        y="40"
        width="714"
        height="92"
        rx="14"
        fill="#F0F7F4"
        stroke="#6B9080"
        strokeWidth="2"
      />
      {/* Brand mark */}
      <rect x="56" y="54" width="64" height="64" rx="14" fill="#6B9080" />
      <text
        x="88"
        y="94"
        textAnchor="middle"
        fontSize="24"
        fontWeight="800"
        fill="#FFFFFF"
        fontFamily="Nunito, system-ui, sans-serif"
      >
        শিশু
      </text>

      {/* Title & Subtitle */}
      <text
        x={rtl ? 620 : 138}
        y="78"
        textAnchor={rtl ? "end" : "start"}
        fontSize="24"
        fontWeight="800"
        fill="#1F2937"
        fontFamily={font}
      >
        {title}
      </text>
      <text
        x={rtl ? 620 : 138}
        y="108"
        textAnchor={rtl ? "end" : "start"}
        fontSize="14"
        fontWeight="600"
        fill="#4B5563"
        fontFamily={font}
      >
        {subtitle}
      </text>

      {/* Right badge */}
      <rect
        x="634"
        y="60"
        width="104"
        height="34"
        rx="17"
        fill="#FFFFFF"
        stroke="#6B9080"
        strokeWidth="1.5"
      />
      <text
        x="686"
        y="82"
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        fill="#4F7064"
        fontFamily="Nunito, system-ui, sans-serif"
      >
        {badgeText}
      </text>

      {/* Name and Date lines */}
      <text
        x="48"
        y="162"
        fontSize="14"
        fontWeight="700"
        fill="#374151"
        fontFamily={font}
      >
        {tHub("nameLine", lang)}:
      </text>
      <line
        x1="120"
        y1="164"
        x2="480"
        y2="164"
        stroke="#9CA3AF"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <text
        x="510"
        y="162"
        fontSize="14"
        fontWeight="700"
        fill="#374151"
        fontFamily={font}
      >
        {tHub("dateLine", lang)}:
      </text>
      <line
        x1="572"
        y1="164"
        x2="746"
        y2="164"
        stroke="#9CA3AF"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
    </g>
  );
}

function WorksheetFooter({ lang }: { lang: HubLang }) {
  return (
    <g>
      <line x1="48" y1="1062" x2="746" y2="1062" stroke="#E5E7EB" strokeWidth="1.5" />
      <text
        x="397"
        y="1084"
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill="#6B7280"
        fontFamily={getSvgFont(lang)}
      >
        shishu · {tHub("unlimitedBadge", lang)}
      </text>
    </g>
  );
}

function InlineCountingIcon({
  type,
  x,
  y,
  size = 28,
}: {
  type: CountingIconType;
  x: number;
  y: number;
  size?: number;
}) {
  const s = size / 32;
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      {type === "star" && (
        <polygon
          points="16,3 19.8,11.2 28.8,12.2 22.1,18.4 24,27.2 16,22.8 8,27.2 9.9,18.4 3.2,12.2 12.2,11.2"
          fill="#F4C430"
          stroke="#2B2B2B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {type === "apple" && (
        <g>
          <path
            d="M16 9 C11 7 6 11 6 17 C6 23 11 28 16 27 C21 28 26 23 26 17 C26 11 21 7 16 9 Z"
            fill="#E63946"
            stroke="#2B2B2B"
            strokeWidth="2"
          />
          <path d="M16 9 L17 4" stroke="#2B2B2B" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M17 6 C21 4 23 6 21 9 C19 9 17 8 17 6 Z"
            fill="#3A9D5D"
            stroke="#2B2B2B"
            strokeWidth="1.5"
          />
        </g>
      )}
      {type === "leaf" && (
        <g>
          <path
            d="M7 25 C7 14 14 6 26 6 C26 18 18 25 7 25 Z"
            fill="#3A9D5D"
            stroke="#2B2B2B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M6 26 L20 12" stroke="#2B2B2B" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {type === "fish" && (
        <g>
          <path
            d="M10 16 C14 10 22 10 27 16 C22 22 14 22 10 16 Z"
            fill="#4DA8DA"
            stroke="#2B2B2B"
            strokeWidth="2"
          />
          <polygon
            points="10,16 4,11 4,21"
            fill="#F4A261"
            stroke="#2B2B2B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="15" r="1.5" fill="#2B2B2B" />
        </g>
      )}
      {type === "pencil" && (
        <g>
          <polygon
            points="6,26 11,24 25,10 22,7 8,21"
            fill="#F4C430"
            stroke="#2B2B2B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon
            points="6,26 8,21 11,24"
            fill="#D4A373"
            stroke="#2B2B2B"
            strokeWidth="1.5"
          />
        </g>
      )}
      {type === "flower" && (
        <g>
          <circle cx="16" cy="9" r="4.5" fill="#EC7D88" stroke="#2B2B2B" strokeWidth="1.8" />
          <circle cx="22.5" cy="14" r="4.5" fill="#EC7D88" stroke="#2B2B2B" strokeWidth="1.8" />
          <circle cx="20" cy="21.5" r="4.5" fill="#EC7D88" stroke="#2B2B2B" strokeWidth="1.8" />
          <circle cx="12" cy="21.5" r="4.5" fill="#EC7D88" stroke="#2B2B2B" strokeWidth="1.8" />
          <circle cx="9.5" cy="14" r="4.5" fill="#EC7D88" stroke="#2B2B2B" strokeWidth="1.8" />
          <circle cx="16" cy="16" r="4.5" fill="#F4C430" stroke="#2B2B2B" strokeWidth="1.8" />
        </g>
      )}
    </g>
  );
}

function InlineShape({
  shape,
  x,
  y,
  size,
  fill = "#FFFFFF",
  stroke = "#2B2B2B",
  strokeDasharray,
}: {
  shape: "circle" | "square" | "triangle" | "star" | "heart" | "hexagon";
  x: number;
  y: number;
  size: number;
  fill?: string;
  stroke?: string;
  strokeDasharray?: string;
}) {
  const s = size / 80;
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      {shape === "circle" && (
        <circle
          cx="40"
          cy="40"
          r="28"
          fill={fill}
          stroke={stroke}
          strokeWidth="3.5"
          strokeDasharray={strokeDasharray}
        />
      )}
      {shape === "square" && (
        <rect
          x="14"
          y="14"
          width="52"
          height="52"
          rx="6"
          fill={fill}
          stroke={stroke}
          strokeWidth="3.5"
          strokeDasharray={strokeDasharray}
        />
      )}
      {shape === "triangle" && (
        <polygon
          points="40,12 68,64 12,64"
          fill={fill}
          stroke={stroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeDasharray={strokeDasharray}
        />
      )}
      {shape === "star" && (
        <polygon
          points="40,10 48.5,28 68,30.5 53.8,44 57.5,64 40,54.5 22.5,64 26.2,44 12,30.5 31.5,28"
          fill={fill}
          stroke={stroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeDasharray={strokeDasharray}
        />
      )}
      {shape === "heart" && (
        <path
          d="M40 66 C20 52 10 38 12 24 C14 14 26 10 34 18 C37 21 39 24 40 26 C41 24 43 21 46 18 C54 10 66 14 68 24 C70 38 60 52 40 66 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeDasharray={strokeDasharray}
        />
      )}
      {shape === "hexagon" && (
        <polygon
          points="40,10 65,24 65,54 40,68 15,54 15,24"
          fill={fill}
          stroke={stroke}
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeDasharray={strokeDasharray}
        />
      )}
    </g>
  );
}

function InlineAnimalArt({
  kind,
  x,
  y,
  size = 64,
  ghost = false,
}: {
  kind: "cat" | "fish" | "bird" | "duck";
  x: number;
  y: number;
  size?: number;
  ghost?: boolean;
}) {
  const s = size / 64;
  const stroke = ghost ? "#9CA3AF" : "#2B2B2B";
  const dash = ghost ? "4 3" : undefined;
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      {kind === "cat" && (
        <g>
          <polygon points="14,22 20,8 28,20" fill={ghost ? "#F9FAFB" : "#F4A261"} stroke={stroke} strokeWidth="2.5" strokeDasharray={dash} strokeLinejoin="round" />
          <polygon points="50,22 44,8 36,20" fill={ghost ? "#F9FAFB" : "#F4A261"} stroke={stroke} strokeWidth="2.5" strokeDasharray={dash} strokeLinejoin="round" />
          <circle cx="32" cy="36" r="19" fill={ghost ? "#F9FAFB" : "#F9E5C9"} stroke={stroke} strokeWidth="2.5" strokeDasharray={dash} />
          {!ghost && (
            <>
              <circle cx="25" cy="33" r="2.5" fill="#2B2B2B" />
              <circle cx="39" cy="33" r="2.5" fill="#2B2B2B" />
              <polygon points="32,38 29,41 35,41" fill="#E76F51" />
              <line x1="12" y1="36" x2="21" y2="38" stroke="#2B2B2B" strokeWidth="1.5" />
              <line x1="43" y1="38" x2="52" y2="36" stroke="#2B2B2B" strokeWidth="1.5" />
            </>
          )}
        </g>
      )}
      {kind === "fish" && (
        <g>
          <polygon points="18,32 6,20 6,44" fill={ghost ? "#F9FAFB" : "#F4A261"} stroke={stroke} strokeWidth="2.5" strokeDasharray={dash} strokeLinejoin="round" />
          <path d="M18 32 C26 16 48 16 56 32 C48 48 26 48 18 32 Z" fill={ghost ? "#F9FAFB" : "#4DA8DA"} stroke={stroke} strokeWidth="2.5" strokeDasharray={dash} />
          {!ghost && <circle cx="46" cy="29" r="2.8" fill="#2B2B2B" />}
        </g>
      )}
      {kind === "bird" && (
        <g>
          <circle cx="30" cy="36" r="16" fill={ghost ? "#F9FAFB" : "#7FA99B"} stroke={stroke} strokeWidth="2.5" strokeDasharray={dash} />
          <circle cx="42" cy="22" r="10" fill={ghost ? "#F9FAFB" : "#7FA99B"} stroke={stroke} strokeWidth="2.5" strokeDasharray={dash} />
          <polygon points="51,21 60,24 51,27" fill={ghost ? "#F9FAFB" : "#F4C430"} stroke={stroke} strokeWidth="2" strokeDasharray={dash} strokeLinejoin="round" />
          {!ghost && <circle cx="44" cy="20" r="2" fill="#2B2B2B" />}
        </g>
      )}
      {kind === "duck" && (
        <g>
          <ellipse cx="28" cy="40" rx="18" ry="13" fill={ghost ? "#F9FAFB" : "#F4C430"} stroke={stroke} strokeWidth="2.5" strokeDasharray={dash} />
          <circle cx="42" cy="24" r="10" fill={ghost ? "#F9FAFB" : "#F4C430"} stroke={stroke} strokeWidth="2.5" strokeDasharray={dash} />
          <ellipse cx="53" cy="26" rx="6" ry="3.5" fill={ghost ? "#F9FAFB" : "#F77F00"} stroke={stroke} strokeWidth="2" strokeDasharray={dash} />
          {!ghost && <circle cx="44" cy="21" r="2" fill="#2B2B2B" />}
        </g>
      )}
    </g>
  );
}

// ---------- 1. ALPHABET TRACING ----------

function getAlphabetItems(script: AlphabetScriptId): ScriptLetter[] {
  if (script === "bn") return BANGLA_ALPHABET;
  if (script === "ar") return ARABIC_ALPHABET;
  return ENGLISH_ALPHABET;
}

function AlphabetWorksheet({ config }: { config: WorksheetConfig }) {
  const list = getAlphabetItems(config.alphabetScript);
  const perPage = 4;
  const pageCount = Math.max(1, Math.ceil(list.length / perPage));
  const safePage = Math.min(Math.max(0, config.alphabetPage), pageCount - 1);
  const items = list.slice(safePage * perPage, safePage * perPage + perPage);
  const scriptFont =
    config.alphabetScript === "bn"
      ? '"Noto Sans Bengali", sans-serif'
      : config.alphabetScript === "ar"
        ? '"Noto Sans Arabic", sans-serif'
        : '"Nunito", sans-serif';
  const uiFont = getSvgFont(config.lang);
  const iconCycle: CountingIconType[] = ["apple", "star", "leaf", "fish"];

  return (
    <g>
      <WorksheetHeader
        title={tHub("packAlphabet", config.lang)}
        subtitle={`${config.alphabetScript.toUpperCase()} · ${items[0]?.char ?? ""} – ${items[items.length - 1]?.char ?? ""}`}
        lang={config.lang}
        badgeText={`Page ${safePage + 1}/${pageCount}`}
      />
      {items.map((item, idx) => {
        const topY = 196 + idx * 208;
        const meaning = L(item.meaning, config.lang);
        const iconType = iconCycle[(safePage * perPage + idx) % iconCycle.length];
        return (
          <g key={item.id}>
            <rect
              x="44"
              y={topY}
              width="706"
              height="186"
              rx="16"
              fill="#FAFAFA"
              stroke="#D1D5DB"
              strokeWidth="1.5"
            />
            {/* Reference Glyph Box */}
            <rect
              x="60"
              y={topY + 18}
              width="128"
              height="150"
              rx="14"
              fill="#F0F7F4"
              stroke="#6B9080"
              strokeWidth="2"
            />
            <text
              x="124"
              y={topY + 102}
              textAnchor="middle"
              fontSize="74"
              fontWeight="800"
              fill="#1F2937"
              fontFamily={scriptFont}
            >
              {item.char}
            </text>
            <text
              x="124"
              y={topY + 134}
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fill="#374151"
              fontFamily={scriptFont}
            >
              {item.word}
            </text>
            <text
              x="124"
              y={topY + 154}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#6B7280"
              fontFamily={uiFont}
            >
              {meaning}
            </text>

            {/* Small original SVG illustration badge */}
            <circle cx="232" cy={topY + 46} r="24" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
            <InlineCountingIcon type={iconType} x={216} y={topY + 30} size={32} />
            <text
              x="270"
              y={topY + 44}
              fontSize="13"
              fontWeight="700"
              fill="#4B5563"
              fontFamily="Nunito, sans-serif"
            >
              {item.name} · {item.phonics}
            </text>

            {/* Tracing Guide Lines */}
            <line x1="208" y1={topY + 86} x2="730" y2={topY + 86} stroke="#93C5FD" strokeWidth="1.5" />
            <line
              x1="208"
              y1={topY + 122}
              x2="730"
              y2={topY + 122}
              stroke="#D1D5DB"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <line x1="208" y1={topY + 158} x2="730" y2={topY + 158} stroke="#93C5FD" strokeWidth="1.5" />

            {/* 4 Dashed Traceable Glyphs + 1 Free Write Box */}
            {[0, 1, 2, 3].map((slot) => (
              <text
                key={slot}
                x={252 + slot * 102}
                y={topY + 148}
                textAnchor="middle"
                fontSize="66"
                fontWeight="700"
                fill="none"
                stroke="#9CA3AF"
                strokeWidth="1.6"
                strokeDasharray="3 3"
                fontFamily={scriptFont}
              >
                {item.char}
              </text>
            ))}
            <rect
              x="622"
              y={topY + 88}
              width="98"
              height="70"
              rx="10"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          </g>
        );
      })}
      <WorksheetFooter lang={config.lang} />
    </g>
  );
}

// ---------- 2. NUMBERS & COUNTING ----------

function NumbersWorksheet({ config }: { config: WorksheetConfig }) {
  const isFirstHalf = config.numberRange === "1-10";
  const slice = isFirstHalf ? NUMBERS_1_TO_20.slice(0, 10) : NUMBERS_1_TO_20.slice(10, 20);
  const uiFont = getSvgFont(config.lang);
  const countingRows = isFirstHalf
    ? [
        { count: 3, icon: "star" as CountingIconType },
        { count: 5, icon: "apple" as CountingIconType },
        { count: 7, icon: "fish" as CountingIconType },
        { count: 9, icon: "flower" as CountingIconType },
      ]
    : [
        { count: 11, icon: "leaf" as CountingIconType },
        { count: 13, icon: "star" as CountingIconType },
        { count: 15, icon: "apple" as CountingIconType },
        { count: 18, icon: "pencil" as CountingIconType },
      ];

  return (
    <g>
      <WorksheetHeader
        title={tHub("packNumbers", config.lang)}
        subtitle={`${config.numberRange} · ${tHub("countTogether", config.lang)}`}
        lang={config.lang}
        badgeText={config.numberRange}
      />

      {/* Top Section: 10 Number Tracing Cards (2 cols x 5 rows) */}
      {slice.map((entry, idx) => {
        const col = idx < 5 ? 0 : 1;
        const row = idx % 5;
        const x = 44 + col * 362;
        const y = 190 + row * 88;
        return (
          <g key={entry.value}>
            <rect
              x={x}
              y={y}
              width="344"
              height="76"
              rx="12"
              fill="#FAFAFA"
              stroke="#D1D5DB"
              strokeWidth="1.5"
            />
            <rect
              x={x + 10}
              y={y + 10}
              width="66"
              height="56"
              rx="10"
              fill="#FEF3C7"
              stroke="#D4A373"
              strokeWidth="1.5"
            />
            <text
              x={x + 43}
              y={y + 49}
              textAnchor="middle"
              fontSize="30"
              fontWeight="800"
              fill="#1F2937"
              fontFamily="Nunito, sans-serif"
            >
              {entry.value}
            </text>
            <text
              x={x + 88}
              y={y + 28}
              fontSize="12"
              fontWeight="700"
              fill="#4B5563"
              fontFamily={uiFont}
            >
              {L(entry.words, config.lang)}
            </text>
            <line x1={x + 88} y1={y + 62} x2={x + 330} y2={y + 62} stroke="#93C5FD" strokeWidth="1.2" />
            {[0, 1, 2].map((s) => (
              <text
                key={s}
                x={x + 124 + s * 68}
                y={y + 59}
                textAnchor="middle"
                fontSize="30"
                fontWeight="700"
                fill="none"
                stroke="#9CA3AF"
                strokeWidth="1.4"
                strokeDasharray="3 3"
                fontFamily="Nunito, sans-serif"
              >
                {entry.value}
              </text>
            ))}
          </g>
        );
      })}

      {/* Bottom Section: Count the Original SVG Objects & Write Number */}
      <text
        x="48"
        y="658"
        fontSize="16"
        fontWeight="800"
        fill="#1F2937"
        fontFamily={uiFont}
      >
        {tHub("countTogether", config.lang)}
      </text>

      {countingRows.map((row, idx) => {
        const y = 674 + idx * 92;
        return (
          <g key={idx}>
            <rect
              x="44"
              y={y}
              width="706"
              height="80"
              rx="14"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="1.5"
            />
            {Array.from({ length: row.count }).map((_, i) => {
              const perRow = row.count > 10 ? 9 : row.count;
              const r = Math.floor(i / perRow);
              const c = i % perRow;
              const iconSize = row.count > 10 ? 24 : 30;
              const ix = 64 + c * (row.count > 10 ? 54 : 58);
              const iy = row.count > 10 ? y + 12 + r * 30 : y + 24;
              return <InlineCountingIcon key={i} type={row.icon} x={ix} y={iy} size={iconSize} />;
            })}

            <text x="582" y={y + 49} fontSize="24" fontWeight="800" fill="#6B7280" fontFamily="Nunito, sans-serif">
              =
            </text>
            <rect
              x="622"
              y={y + 12}
              width="112"
              height="56"
              rx="12"
              fill="#F8FAFC"
              stroke="#6B9080"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            {config.showAnswers && (
              <text
                x="678"
                y={y + 50}
                textAnchor="middle"
                fontSize="28"
                fontWeight="800"
                fill="#047857"
                fontFamily="Nunito, sans-serif"
              >
                {row.count}
              </text>
            )}
          </g>
        );
      })}
      <WorksheetFooter lang={config.lang} />
    </g>
  );
}

// ---------- 3. DRAWING & COLORING ----------

function ColoringArtGroup({ id }: { id: ColoringTemplateId }) {
  if (id === "rocket") {
    return (
      <g>
        <path d="M46 58 L50 68 L60 70 L52 77 L54 88 L46 82 L38 88 L40 77 L32 70 L42 68 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M268 74 L271 82 L279 84 L273 89 L275 97 L268 93 L261 97 L263 89 L257 84 L265 82 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="72" cy="236" r="10" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.5" />
        <circle cx="256" cy="212" r="12" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.5" />
        <path d="M138 228 C132 256 146 286 160 296 C174 286 188 256 182 228 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M116 176 C84 188 74 218 82 240 L118 222 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M204 176 C236 188 246 218 238 240 L202 222 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M120 96 C112 138 112 190 124 228 L196 228 C208 190 208 138 200 96 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M160 30 C138 52 124 74 120 96 L200 96 C196 74 182 52 160 30 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="160" cy="152" r="26" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" />
        <circle cx="160" cy="152" r="16" fill="none" stroke="#2B2B2B" strokeWidth="2.5" />
      </g>
    );
  }
  if (id === "elephant") {
    return (
      <g>
        <path d="M72 152 C72 108 116 96 154 98 C190 100 208 122 208 158 L208 258 L174 258 L174 214 L126 214 L126 258 L92 258 L92 204 C78 194 72 174 72 152 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M72 164 C52 172 48 192 56 206" fill="none" stroke="#2B2B2B" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M108 102 C128 98 156 100 170 112 L168 158 C148 164 124 162 108 154 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="216" cy="134" r="44" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" />
        <path d="M250 132 C278 140 286 176 266 196 C254 208 236 198 242 184 C246 176 256 180 258 172 C262 160 252 154 242 152 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M196 104 C162 96 146 130 160 162 C172 186 202 182 206 154 C208 134 206 112 196 104 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="232" cy="124" r="4.5" fill="#2B2B2B" />
        <path d="M228 144 Q238 152 246 144" fill="none" stroke="#2B2B2B" strokeWidth="3" strokeLinecap="round" />
        <line x1="36" y1="260" x2="284" y2="260" stroke="#2B2B2B" strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  if (id === "sun") {
    return (
      <g>
        <g fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round">
          <polygon points="160,26 146,56 174,56" />
          <polygon points="160,278 146,248 174,248" />
          <polygon points="34,152 64,138 64,166" />
          <polygon points="286,152 256,138 256,166" />
          <polygon points="72,64 102,76 82,96" />
          <polygon points="248,64 218,76 238,96" />
          <polygon points="72,240 102,228 82,208" />
          <polygon points="248,240 218,228 238,208" />
        </g>
        <circle cx="160" cy="152" r="76" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" />
        <circle cx="136" cy="140" r="5" fill="#2B2B2B" />
        <circle cx="184" cy="140" r="5" fill="#2B2B2B" />
        <path d="M134 166 Q160 190 186 166" fill="none" stroke="#2B2B2B" strokeWidth="4" strokeLinecap="round" />
        <path d="M32 254 C24 254 20 242 28 236 C26 222 44 212 58 220 C68 208 92 214 94 232 C106 234 108 254 94 254 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M214 246 C206 246 202 234 210 228 C210 216 226 206 240 214 C250 202 272 208 274 226 C286 228 288 246 274 246 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
      </g>
    );
  }
  if (id === "sailboat") {
    return (
      <g>
        <line x1="158" y1="48" x2="158" y2="210" stroke="#2B2B2B" strokeWidth="4.5" strokeLinecap="round" />
        <polygon points="158,48 202,62 158,76" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M154 84 L154 198 L76 198 C98 148 122 112 154 84 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M164 96 L164 198 L234 198 C218 156 194 122 164 96 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M58 210 L262 210 L234 252 L86 252 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M28 262 Q58 248 88 262 T148 262 T208 262 T268 262 L292 262 L292 292 L28 292 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
      </g>
    );
  }
  if (id === "butterfly") {
    return (
      <g>
        <g fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round">
          <path d="M150 132 C108 64 38 66 44 126 C48 164 102 172 150 156 Z" />
          <path d="M170 132 C212 64 282 66 276 126 C272 164 218 172 170 156 Z" />
          <path d="M150 166 C106 168 62 196 76 238 C90 272 140 248 152 196 Z" />
          <path d="M170 166 C214 168 258 196 244 238 C230 272 180 248 168 196 Z" />
        </g>
        <g fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3">
          <circle cx="88" cy="116" r="18" />
          <circle cx="232" cy="116" r="18" />
          <circle cx="106" cy="216" r="12" />
          <circle cx="214" cy="216" r="12" />
        </g>
        <rect x="148" y="108" width="24" height="112" rx="12" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" />
        <circle cx="160" cy="96" r="16" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" />
        <path d="M152 82 C142 56 126 50 116 56" fill="none" stroke="#2B2B2B" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M168 82 C178 56 194 50 204 56" fill="none" stroke="#2B2B2B" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="154" cy="94" r="2.5" fill="#2B2B2B" />
        <circle cx="166" cy="94" r="2.5" fill="#2B2B2B" />
      </g>
    );
  }
  // garden
  return (
    <g>
      <rect x="152" y="138" width="16" height="92" rx="6" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" />
      <path d="M152 186 C116 164 88 182 96 206 C106 226 138 214 152 198 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M168 176 C204 154 232 172 224 196 C214 216 182 204 168 188 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
      <g fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5">
        <circle cx="160" cy="64" r="26" />
        <circle cx="204" cy="90" r="26" />
        <circle cx="192" cy="134" r="26" />
        <circle cx="128" cy="134" r="26" />
        <circle cx="116" cy="90" r="26" />
      </g>
      <circle cx="160" cy="102" r="28" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" />
      <path d="M112 228 L208 228 L196 286 L124 286 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="104" y="218" width="112" height="18" rx="6" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3.5" />
    </g>
  );
}

function ColoringWorksheet({ config }: { config: WorksheetConfig }) {
  return (
    <g>
      <WorksheetHeader
        title={tHub("packColoring", config.lang)}
        subtitle={config.coloringId.toUpperCase()}
        lang={config.lang}
        badgeText="Coloring"
      />
      <rect
        x="48"
        y="194"
        width="698"
        height="710"
        rx="20"
        fill="#FFFFFF"
        stroke="#2B2B2B"
        strokeWidth="2.5"
      />
      <g transform="translate(87, 230) scale(1.94)">
        <ColoringArtGroup id={config.coloringId} />
      </g>

      {/* Bottom crayon test circles */}
      <rect
        x="48"
        y="924"
        width="698"
        height="112"
        rx="16"
        fill="#F8FAFC"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
      <text
        x="397"
        y="952"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="#4B5563"
        fontFamily={getSvgFont(config.lang)}
      >
        {tHub("tabColoring", config.lang)} · Test Your Colors
      </text>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle
          key={i}
          cx={142 + i * 102}
          cy="996"
          r="24"
          fill="#FFFFFF"
          stroke="#2B2B2B"
          strokeWidth="2.5"
          strokeDasharray="4 3"
        />
      ))}
      <WorksheetFooter lang={config.lang} />
    </g>
  );
}

// ---------- 4. CUT & GLUE MATCHING ----------

function CutGlueWorksheet({ config }: { config: WorksheetConfig }) {
  const uiFont = getSvgFont(config.lang);
  const isShapes = config.cutGlueTheme === "shapes";

  const shapeItems = PRESCHOOL_SHAPES.slice(0, 4);
  const shuffledShapes = [shapeItems[2], shapeItems[0], shapeItems[3], shapeItems[1]];

  const animalItems: { id: "cat" | "fish" | "bird" | "duck"; labels: Record<HubLang, string> }[] = [
    { id: "cat", labels: { en: "Cat", bn: "বিড়াল", ar: "قطة", hi: "बिल्ली", ur: "بلی", es: "Gato", fr: "Chat" } },
    { id: "fish", labels: { en: "Fish", bn: "মাছ", ar: "سمكة", hi: "मछली", ur: "مچھلی", es: "Pez", fr: "Poisson" } },
    { id: "bird", labels: { en: "Bird", bn: "পাখি", ar: "طائر", hi: "पक्षी", ur: "پرندہ", es: "Pájaro", fr: "Oiseau" } },
    { id: "duck", labels: { en: "Duck", bn: "হাঁস", ar: "بطة", hi: "बत्तख", ur: "بطخ", es: "Pato", fr: "Canard" } },
  ];
  const shuffledAnimals = [animalItems[1], animalItems[3], animalItems[0], animalItems[2]];

  return (
    <g>
      <WorksheetHeader
        title={tHub("packCutGlue", config.lang)}
        subtitle={tHub("glueHere", config.lang)}
        lang={config.lang}
        badgeText="✂ Cut & Glue"
      />

      {/* Top Target Glue Boxes (2x2) */}
      {(isShapes ? shapeItems : animalItems).map((item, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 52 + col * 354;
        const y = 198 + row * 212;
        const label = isShapes
          ? L((item as (typeof shapeItems)[number]).name, config.lang)
          : (item as (typeof animalItems)[number]).labels[config.lang];
        return (
          <g key={item.id}>
            <rect
              x={x}
              y={y}
              width="336"
              height="192"
              rx="16"
              fill="#F8FAFC"
              stroke="#6B9080"
              strokeWidth="2"
              strokeDasharray="8 6"
            />
            <text
              x={x + 168}
              y={y + 34}
              textAnchor="middle"
              fontSize="20"
              fontWeight="800"
              fill="#1F2937"
              fontFamily={uiFont}
            >
              {label}
            </text>
            {isShapes ? (
              <InlineShape
                shape={(item as (typeof shapeItems)[number]).id}
                x={x + 120}
                y={y + 48}
                size={96}
                fill="#F9FAFB"
                stroke="#CBD5E1"
                strokeDasharray="4 4"
              />
            ) : (
              <InlineAnimalArt
                kind={(item as (typeof animalItems)[number]).id}
                x={x + 124}
                y={y + 52}
                size={88}
                ghost
              />
            )}
            <text
              x={x + 168}
              y={y + 174}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#6B7280"
              fontFamily={uiFont}
            >
              {tHub("glueHere", config.lang)}
            </text>
          </g>
        );
      })}

      {/* Scissor Cut Separator Line */}
      <line
        x1="44"
        y1="658"
        x2="750"
        y2="658"
        stroke="#2B2B2B"
        strokeWidth="2"
        strokeDasharray="10 6"
      />
      <rect x="260" y="641" width="274" height="34" rx="17" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <text
        x="397"
        y="663"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="#1F2937"
        fontFamily={uiFont}
      >
        ✂ {tHub("cutHere", config.lang)}
      </text>

      {/* Bottom Shuffled Scissor-Cut Cards */}
      {(isShapes ? shuffledShapes : shuffledAnimals).map((item, idx) => {
        const x = 52 + idx * 176;
        const y = 700;
        return (
          <g key={item.id}>
            <rect
              x={x}
              y={y}
              width="160"
              height="260"
              rx="14"
              fill="#FFFFFF"
              stroke="#374151"
              strokeWidth="2"
              strokeDasharray="6 5"
            />
            <text x={x + 14} y={y + 26} fontSize="16" fill="#4B5563" fontFamily="Nunito, sans-serif">
              ✂
            </text>
            {isShapes ? (
              <InlineShape
                shape={(item as (typeof shapeItems)[number]).id}
                x={x + 30}
                y={y + 72}
                size={100}
                fill={(item as (typeof shapeItems)[number]).color}
              />
            ) : (
              <InlineAnimalArt
                kind={(item as (typeof animalItems)[number]).id}
                x={x + 32}
                y={y + 74}
                size={96}
              />
            )}
          </g>
        );
      })}
      <WorksheetFooter lang={config.lang} />
    </g>
  );
}

// ---------- 5. WORD SEARCH PUZZLE ----------

function WordSearchWorksheet({ config }: { config: WorksheetConfig }) {
  const puzzle = buildWordSearchPuzzle(config.wordSearchTheme, config.lang, 9);
  const uiFont = getSvgFont(config.lang);
  const cellSize = 58;
  const gridWidth = puzzle.size * cellSize;
  const startX = Math.round((794 - gridWidth) / 2);
  const startY = 204;

  return (
    <g>
      <WorksheetHeader
        title={tHub("packWordSearch", config.lang)}
        subtitle={`${config.wordSearchTheme.toUpperCase()} · ${tHub("wordBank", config.lang)}`}
        lang={config.lang}
        badgeText={config.showAnswers ? "Answer Key" : "Puzzle"}
      />

      {/* Puzzle Grid */}
      <rect
        x={startX - 8}
        y={startY - 8}
        width={gridWidth + 16}
        height={gridWidth + 16}
        rx="14"
        fill="#FFFFFF"
        stroke="#6B9080"
        strokeWidth="2.5"
      />
      {puzzle.grid.map((row, r) =>
        row.map((grapheme, c) => {
          const cx = startX + c * cellSize;
          const cy = startY + r * cellSize;
          const isHit = config.showAnswers && puzzle.answerCells.has(`${r},${c}`);
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={cx}
                y={cy}
                width={cellSize}
                height={cellSize}
                fill={isHit ? "#D1FAE5" : "#FFFFFF"}
                stroke="#CBD5E1"
                strokeWidth="1.2"
              />
              <text
                x={cx + cellSize / 2}
                y={cy + cellSize / 2 + 8}
                textAnchor="middle"
                fontSize="22"
                fontWeight="700"
                fill={isHit ? "#065F46" : "#1F2937"}
                fontFamily={uiFont}
              >
                {grapheme}
              </text>
            </g>
          );
        }),
      )}

      {/* Word Bank */}
      <rect
        x="48"
        y="760"
        width="698"
        height="268"
        rx="16"
        fill="#F8FAFC"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
      <text
        x="397"
        y="798"
        textAnchor="middle"
        fontSize="18"
        fontWeight="800"
        fill="#1F2937"
        fontFamily={uiFont}
      >
        {tHub("wordBank", config.lang)}
      </text>

      {puzzle.words.map((word, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const bx = 84 + col * 214;
        const by = 824 + row * 82;
        return (
          <g key={word}>
            <rect
              x={bx}
              y={by}
              width="196"
              height="60"
              rx="12"
              fill="#FFFFFF"
              stroke="#6B9080"
              strokeWidth="1.5"
            />
            <rect
              x={bx + 14}
              y={by + 18}
              width="22"
              height="22"
              rx="5"
              fill={config.showAnswers ? "#D1FAE5" : "#FFFFFF"}
              stroke="#6B9080"
              strokeWidth="1.8"
            />
            {config.showAnswers && (
              <path
                d={`M${bx + 19} ${by + 29} L${bx + 24} ${by + 34} L${bx + 32} ${by + 23}`}
                fill="none"
                stroke="#065F46"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
            <text
              x={bx + 116}
              y={by + 38}
              textAnchor="middle"
              fontSize="20"
              fontWeight="700"
              fill="#1F2937"
              fontFamily={uiFont}
            >
              {word}
            </text>
          </g>
        );
      })}
      <WorksheetFooter lang={config.lang} />
    </g>
  );
}

// ---------- 6. SCIENCE MINI-SHEET ----------

function ScienceWorksheet({ config }: { config: WorksheetConfig }) {
  const uiFont = getSvgFont(config.lang);
  const isPlant = config.scienceTopic === "plant";

  const plantLabels: { num: number; name: Record<HubLang, string>; yLine: number }[] = [
    { num: 1, name: { en: "Flower", bn: "ফুল", ar: "زهرة", hi: "फूल", ur: "پھول", es: "Flor", fr: "Fleur" }, yLine: 270 },
    { num: 2, name: { en: "Leaf", bn: "পাতা", ar: "ورقة", hi: "पत्ता", ur: "پتا", es: "Hoja", fr: "Feuille" }, yLine: 410 },
    { num: 3, name: { en: "Stem", bn: "কাণ্ড", ar: "ساق", hi: "तना", ur: "تنا", es: "Tallo", fr: "Tige" }, yLine: 550 },
    { num: 4, name: { en: "Roots", bn: "মূল", ar: "جذور", hi: "जड़ें", ur: "جڑیں", es: "Raíces", fr: "Racines" }, yLine: 690 },
  ];

  const solarLabels: { num: number; name: Record<HubLang, string> }[] = [
    { num: 1, name: { en: "Sun", bn: "সূর্য", ar: "الشمس", hi: "सूर्य", ur: "سورج", es: "Sol", fr: "Soleil" } },
    { num: 2, name: { en: "Earth", bn: "পৃথিবী", ar: "الأرض", hi: "पृथ्वी", ur: "زمین", es: "Tierra", fr: "Terre" } },
    { num: 3, name: { en: "Mars", bn: "মঙ্গল", ar: "المريخ", hi: "मंगल", ur: "مریخ", es: "Marte", fr: "Mars" } },
    { num: 4, name: { en: "Saturn", bn: "শনি", ar: "زحل", hi: "शनि", ur: "زحل", es: "Saturno", fr: "Saturne" } },
  ];

  if (isPlant) {
    return (
      <g>
        <WorksheetHeader
          title={tHub("packScience", config.lang)}
          subtitle="Plant Parts Diagram · Label 1–4"
          lang={config.lang}
          badgeText="Biology"
        />

        {/* Original Plant Diagram */}
        <rect x="48" y="196" width="400" height="580" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
        {/* Sun top-left */}
        <circle cx="110" cy="252" r="30" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
        {/* Soil */}
        <path d="M68 608 L428 608 L428 748 L68 748 Z" fill="#F3E8D8" stroke="#92400E" strokeWidth="2" />
        {/* Roots */}
        <path d="M248 608 C236 648 202 668 180 704 M248 608 C252 652 248 696 244 726 M248 608 C268 650 294 676 320 706" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
        {/* Stem */}
        <rect x="238" y="340" width="20" height="270" rx="8" fill="#6B9080" stroke="#2B2B2B" strokeWidth="2.5" />
        {/* Leaves */}
        <path d="M238 446 C188 418 148 442 164 476 C180 506 218 486 238 464 Z" fill="#7FA99B" stroke="#2B2B2B" strokeWidth="2.5" />
        <path d="M258 430 C308 402 348 426 332 460 C316 490 278 470 258 448 Z" fill="#7FA99B" stroke="#2B2B2B" strokeWidth="2.5" />
        {/* Flower */}
        <circle cx="248" cy="258" r="24" fill="#F9A8D4" stroke="#2B2B2B" strokeWidth="2.5" />
        <circle cx="290" cy="282" r="24" fill="#F9A8D4" stroke="#2B2B2B" strokeWidth="2.5" />
        <circle cx="276" cy="324" r="24" fill="#F9A8D4" stroke="#2B2B2B" strokeWidth="2.5" />
        <circle cx="220" cy="324" r="24" fill="#F9A8D4" stroke="#2B2B2B" strokeWidth="2.5" />
        <circle cx="206" cy="282" r="24" fill="#F9A8D4" stroke="#2B2B2B" strokeWidth="2.5" />
        <circle cx="248" cy="294" r="24" fill="#F4C430" stroke="#2B2B2B" strokeWidth="2.5" />

        {/* Numbered Callout Circles */}
        {[
          { num: 1, x: 354, y: 270 },
          { num: 2, x: 374, y: 432 },
          { num: 3, x: 354, y: 540 },
          { num: 4, x: 354, y: 690 },
        ].map((c) => (
          <g key={c.num}>
            <circle cx={c.x} cy={c.y} r="18" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.2" />
            <text x={c.x} y={c.y + 6} textAnchor="middle" fontSize="16" fontWeight="800" fill="#1F2937" fontFamily="Nunito, sans-serif">
              {c.num}
            </text>
          </g>
        ))}

        {/* Right Side: Fill-in Label Lines */}
        {plantLabels.map((item) => (
          <g key={item.num}>
            <circle cx="496" cy={item.yLine} r="18" fill="#F0F7F4" stroke="#6B9080" strokeWidth="2" />
            <text x="496" y={item.yLine + 6} textAnchor="middle" fontSize="16" fontWeight="800" fill="#4F7064" fontFamily="Nunito, sans-serif">
              {item.num}
            </text>
            <line x1="528" y1={item.yLine + 14} x2="736" y2={item.yLine + 14} stroke="#6B7280" strokeWidth="2" strokeDasharray="5 4" />
            {config.showAnswers && (
              <text x="536" y={item.yLine + 6} fontSize="20" fontWeight="700" fill="#047857" fontFamily={uiFont}>
                {item.name[config.lang]}
              </text>
            )}
          </g>
        ))}

        {/* Word Bank at Bottom */}
        <rect x="48" y="802" width="698" height="224" rx="16" fill="#F0F7F4" stroke="#6B9080" strokeWidth="1.5" />
        <text x="397" y="842" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1F2937" fontFamily={uiFont}>
          {tHub("wordBank", config.lang)}
        </text>
        {[plantLabels[2], plantLabels[0], plantLabels[3], plantLabels[1]].map((item, idx) => (
          <g key={item.num}>
            <rect x={80 + idx * 164} y="874" width="144" height="54" rx="12" fill="#FFFFFF" stroke="#6B9080" strokeWidth="1.5" />
            <text x={152 + idx * 164} y="908" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1F2937" fontFamily={uiFont}>
              {item.name[config.lang]}
            </text>
          </g>
        ))}
        <text x="397" y="976" textAnchor="middle" fontSize="14" fontWeight="600" fill="#4B5563" fontFamily={uiFont}>
          Sunlight + Water + Air → Healthy Green Plants
        </text>
        <WorksheetFooter lang={config.lang} />
      </g>
    );
  }

  // Solar System worksheet
  return (
    <g>
      <WorksheetHeader
        title={tHub("packScience", config.lang)}
        subtitle="Solar System Orbits · Match 1–4"
        lang={config.lang}
        badgeText="Space"
      />
      <rect x="48" y="196" width="698" height="440" rx="18" fill="#0F172A" stroke="#334155" strokeWidth="2" />
      {/* Orbits */}
      <ellipse cx="140" cy="416" rx="120" ry="62" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="4 4" />
      <ellipse cx="140" cy="416" rx="220" ry="110" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="4 4" />
      <ellipse cx="140" cy="416" rx="340" ry="160" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="4 4" />
      <ellipse cx="140" cy="416" rx="480" ry="198" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="4 4" />

      {/* 1. Sun */}
      <circle cx="136" cy="416" r="46" fill="#FBBF24" stroke="#F59E0B" strokeWidth="4" />
      <circle cx="136" cy="348" r="15" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <text x="136" y="354" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0F172A" fontFamily="Nunito, sans-serif">1</text>

      {/* 2. Earth */}
      <circle cx="352" cy="382" r="22" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="352" cy="340" r="15" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <text x="352" y="346" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0F172A" fontFamily="Nunito, sans-serif">2</text>

      {/* 3. Mars */}
      <circle cx="468" cy="462" r="18" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="468" cy="500" r="15" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <text x="468" y="506" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0F172A" fontFamily="Nunito, sans-serif">3</text>

      {/* 4. Saturn */}
      <ellipse cx="606" cy="356" rx="48" ry="14" transform="rotate(-18 606 356)" fill="none" stroke="#FDE68A" strokeWidth="6" />
      <circle cx="606" cy="356" r="24" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
      <circle cx="606" cy="306" r="15" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <text x="606" y="312" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0F172A" fontFamily="Nunito, sans-serif">4</text>

      {/* Answer Lines & Word Bank */}
      {solarLabels.map((item, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 60 + col * 346;
        const y = 674 + row * 92;
        return (
          <g key={item.num}>
            <circle cx={x + 24} cy={y + 32} r="18" fill="#F0F7F4" stroke="#6B9080" strokeWidth="2" />
            <text x={x + 24} y={y + 38} textAnchor="middle" fontSize="16" fontWeight="800" fill="#4F7064" fontFamily="Nunito, sans-serif">
              {item.num}
            </text>
            <line x1={x + 56} y1={y + 44} x2={x + 310} y2={y + 44} stroke="#6B7280" strokeWidth="2" strokeDasharray="5 4" />
            {config.showAnswers && (
              <text x={x + 68} y={y + 36} fontSize="20" fontWeight="700" fill="#047857" fontFamily={uiFont}>
                {item.name[config.lang]}
              </text>
            )}
          </g>
        );
      })}

      <rect x="48" y="868" width="698" height="160" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text x="397" y="904" textAnchor="middle" fontSize="17" fontWeight="800" fill="#1F2937" fontFamily={uiFont}>
        {tHub("wordBank", config.lang)}
      </text>
      {[solarLabels[2], solarLabels[0], solarLabels[3], solarLabels[1]].map((item, idx) => (
        <g key={item.num}>
          <rect x={80 + idx * 164} y="932" width="144" height="54" rx="12" fill="#FFFFFF" stroke="#6B9080" strokeWidth="1.5" />
          <text x={152 + idx * 164} y="966" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1F2937" fontFamily={uiFont}>
            {item.name[config.lang]}
          </text>
        </g>
      ))}
      <WorksheetFooter lang={config.lang} />
    </g>
  );
}

// ---------- 7. BUSINESS & MONEY SHEET ----------

function BusinessWorksheet({ config }: { config: WorksheetConfig }) {
  const uiFont = getSvgFont(config.lang);
  const sym = config.businessCurrency === "bdt" ? "৳" : "$";
  const coinGroups = [
    { coins: [1, 2, 2], total: 5 },
    { coins: [5, 2, 1], total: 8 },
    { coins: [10, 5, 2], total: 17 },
  ];

  return (
    <g>
      <WorksheetHeader
        title={tHub("packBusiness", config.lang)}
        subtitle={`${tHub("tabCoins", config.lang)} · ${tHub("tabShop", config.lang)}`}
        lang={config.lang}
        badgeText={`${sym} Money`}
      />

      {/* Section 1: Coin Counting Boxes */}
      <text x="48" y="206" fontSize="16" fontWeight="800" fill="#1F2937" fontFamily={uiFont}>
        1. {tHub("tabCoins", config.lang)}
      </text>
      {coinGroups.map((group, idx) => {
        const y = 222 + idx * 78;
        return (
          <g key={idx}>
            <rect x="48" y={y} width="698" height="66" rx="12" fill="#FAFAFA" stroke="#D1D5DB" strokeWidth="1.5" />
            {group.coins.map((val, cIdx) => (
              <g key={cIdx}>
                <circle
                  cx={104 + cIdx * 94}
                  cy={y + 33}
                  r="24"
                  fill="#FEF3C7"
                  stroke="#D97706"
                  strokeWidth="2.5"
                />
                <text
                  x={104 + cIdx * 94}
                  y={y + 39}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="800"
                  fill="#78350F"
                  fontFamily="Nunito, sans-serif"
                >
                  {sym}
                  {val}
                </text>
                {cIdx < group.coins.length - 1 && (
                  <text x={151 + cIdx * 94} y={y + 40} textAnchor="middle" fontSize="20" fontWeight="700" fill="#6B7280" fontFamily="Nunito, sans-serif">
                    +
                  </text>
                )}
              </g>
            ))}
            <text x="424" y={y + 40} fontSize="22" fontWeight="800" fill="#374151" fontFamily="Nunito, sans-serif">
              = {sym}
            </text>
            <rect x="476" y={y + 11} width="144" height="44" rx="10" fill="#FFFFFF" stroke="#6B9080" strokeWidth="2" strokeDasharray="5 4" />
            {config.showAnswers && (
              <text x="548" y={y + 41} textAnchor="middle" fontSize="22" fontWeight="800" fill="#047857" fontFamily="Nunito, sans-serif">
                {sym}
                {group.total}
              </text>
            )}
          </g>
        );
      })}

      {/* Section 2: Lemonade Stand Profit Table */}
      <text x="48" y="486" fontSize="16" fontWeight="800" fill="#1F2937" fontFamily={uiFont}>
        2. {tHub("tabShop", config.lang)}
      </text>
      <rect x="48" y="502" width="698" height="176" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="48" y="502" width="698" height="44" rx="12" fill="#F0F7F4" stroke="#6B9080" strokeWidth="1.5" />
      {[
        { x: 130, label: tHub("cupsSupply", config.lang) },
        { x: 300, label: tHub("revenue", config.lang) },
        { x: 472, label: tHub("cost", config.lang) },
        { x: 644, label: tHub("profit", config.lang) },
      ].map((col, idx) => (
        <text key={idx} x={col.x} y="529" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1F2937" fontFamily={uiFont}>
          {col.label}
        </text>
      ))}
      <line x1="216" y1="502" x2="216" y2="678" stroke="#CBD5E1" strokeWidth="1.2" />
      <line x1="388" y1="502" x2="388" y2="678" stroke="#CBD5E1" strokeWidth="1.2" />
      <line x1="560" y1="502" x2="560" y2="678" stroke="#CBD5E1" strokeWidth="1.2" />
      <line x1="48" y1="612" x2="746" y2="612" stroke="#CBD5E1" strokeWidth="1.2" />

      {/* Example Row 1 */}
      <text x="130" y="584" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1F2937" fontFamily="Nunito, sans-serif">5</text>
      <text x="300" y="584" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1F2937" fontFamily="Nunito, sans-serif">{sym}20</text>
      <text x="472" y="584" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1F2937" fontFamily="Nunito, sans-serif">{sym}10</text>
      <text x="644" y="584" textAnchor="middle" fontSize="18" fontWeight="800" fill="#047857" fontFamily="Nunito, sans-serif">{sym}10</text>

      {/* Practice Row 2 */}
      <text x="130" y="652" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1F2937" fontFamily="Nunito, sans-serif">8</text>
      <text x="300" y="652" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1F2937" fontFamily="Nunito, sans-serif">{sym}32</text>
      <text x="472" y="652" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1F2937" fontFamily="Nunito, sans-serif">{sym}16</text>
      {config.showAnswers ? (
        <text x="644" y="652" textAnchor="middle" fontSize="18" fontWeight="800" fill="#047857" fontFamily="Nunito, sans-serif">{sym}16</text>
      ) : (
        <line x1="600" y1="656" x2="688" y2="656" stroke="#6B9080" strokeWidth="2" strokeDasharray="4 3" />
      )}

      {/* Section 3: Saving Goal Jar */}
      <text x="48" y="720" fontSize="16" fontWeight="800" fill="#1F2937" fontFamily={uiFont}>
        3. {tHub("tabSaving", config.lang)}
      </text>
      <rect x="48" y="736" width="698" height="296" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      {/* Jar Lid & Body */}
      <rect x="148" y="760" width="136" height="24" rx="6" fill="#D4A373" stroke="#2B2B2B" strokeWidth="2.5" />
      <rect x="124" y="784" width="184" height="224" rx="28" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="3" />
      {/* Graduated fill lines */}
      {[1, 2, 3, 4, 5].map((step) => {
        const ly = 1008 - step * 38;
        return (
          <g key={step}>
            <line x1="140" y1={ly} x2="292" y2={ly} stroke="#93C5FD" strokeWidth="1.8" strokeDasharray="6 4" />
            <text x="322" y={ly + 5} fontSize="12" fontWeight="700" fill="#6B7280" fontFamily="Nunito, sans-serif">
              {sym}
              {step * 5}
            </text>
          </g>
        );
      })}
      {/* Goal Writing Prompt */}
      <text x="392" y="818" fontSize="16" fontWeight="700" fill="#1F2937" fontFamily={uiFont}>
        My Saving Goal:
      </text>
      <line x1="392" y1="862" x2="710" y2="862" stroke="#6B7280" strokeWidth="2" strokeDasharray="5 4" />
      <text x="392" y="914" fontSize="16" fontWeight="700" fill="#1F2937" fontFamily={uiFont}>
        Target Amount ({sym}):
      </text>
      <line x1="392" y1="958" x2="600" y2="958" stroke="#6B7280" strokeWidth="2" strokeDasharray="5 4" />
      <WorksheetFooter lang={config.lang} />
    </g>
  );
}

export default function WorksheetSheet({
  config,
  svgRef,
}: {
  config: WorksheetConfig;
  svgRef?: React.Ref<SVGSVGElement>;
}) {
  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 794 1123"
      width="100%"
      style={{ display: "block", width: "100%", height: "auto", backgroundColor: "#FFFFFF" }}
      role="img"
      aria-label={`Printable worksheet: ${config.pack}`}
    >
      <rect x="0" y="0" width="794" height="1123" fill="#FFFFFF" />
      {config.pack === "alphabet" && <AlphabetWorksheet config={config} />}
      {config.pack === "numbers" && <NumbersWorksheet config={config} />}
      {config.pack === "coloring" && <ColoringWorksheet config={config} />}
      {config.pack === "cut-glue" && <CutGlueWorksheet config={config} />}
      {config.pack === "word-search" && <WordSearchWorksheet config={config} />}
      {config.pack === "science" && <ScienceWorksheet config={config} />}
      {config.pack === "business" && <BusinessWorksheet config={config} />}
    </svg>
  );
}
