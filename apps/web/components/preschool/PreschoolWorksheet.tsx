"use client";

import React, { useRef } from "react";
import type { CountingIconType } from "@/lib/hubData";
import {
  buildWordHuntGrid,
  CUT_PLACE_BOARDS,
  formatPreschoolSides,
  PRESCHOOL_ARABIC_ALPHABET,
  PRESCHOOL_BANGLA_ALPHABET,
  PRESCHOOL_COLORING_TEMPLATES,
  PRESCHOOL_COLORS_DATA,
  PRESCHOOL_ENGLISH_ALPHABET,
  PRESCHOOL_GUARDIAN_GUIDES,
  PRESCHOOL_MODULES,
  PRESCHOOL_NUMBERS_1_TO_20,
  PRESCHOOL_SHAPES_DATA,
  WORD_HUNT_CARDS,
  type CutPlaceTheme,
  type PreschoolColoringId,
  type PreschoolLetter,
  type PreschoolModuleId,
  type PreschoolScriptId,
  type PreschoolShapeId,
  type PreschoolWordHuntTheme,
} from "@/lib/preschoolData";
import {
  isPreschoolRtl,
  LPreschool,
  preschoolSvgFontStack,
  tPreschool,
  type PreschoolLang,
} from "@/lib/preschoolI18n";

export type PreschoolWorksheetProps = {
  moduleId: PreschoolModuleId;
  lang: PreschoolLang;
  isPreviewOpen?: boolean;
  onSelectModule?: (id: PreschoolModuleId) => void;
  onBackToPlay?: () => void;
  scriptTab?: PreschoolScriptId;
  coloringId?: PreschoolColoringId;
  cutPlaceTheme?: CutPlaceTheme;
  wordHuntTheme?: PreschoolWordHuntTheme;
};

function wrapTipLines(text: string, maxChars = 76): string[] {
  const clean = text.trim();
  if (clean.length <= maxChars) return [clean];
  if (!clean.includes(" ")) {
    // CJK / spaceless scripts
    const mid = Math.min(maxChars, Math.ceil(clean.length / 2));
    return [clean.slice(0, mid), clean.slice(mid)].filter(Boolean);
  }
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current = `${current} ${w}`;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function WorksheetHeaderSvg({
  title,
  instruction,
  lang,
  badgeText,
}: {
  title: string;
  instruction: string;
  lang: PreschoolLang;
  badgeText: string;
}) {
  const rtl = isPreschoolRtl(lang);
  const font = preschoolSvgFontStack(lang);
  const instrLines = wrapTipLines(instruction, 68);

  return (
    <g direction={rtl ? "rtl" : "ltr"}>
      {/* A4 Outer Frame */}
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
      {/* Top Banner */}
      <rect
        x="40"
        y="38"
        width="714"
        height="96"
        rx="14"
        fill="#F0F7F4"
        stroke="#6B9080"
        strokeWidth="2"
      />
      {/* Brand Mark */}
      <rect x={rtl ? 674 : 56} y="54" width="64" height="64" rx="14" fill="#6B9080" />
      <text
        x={rtl ? 706 : 88}
        y="94"
        textAnchor="middle"
        fontSize="22"
        fontWeight="800"
        fill="#FFFFFF"
        fontFamily="var(--font-noto-bengali), var(--font-nunito), sans-serif"
      >
        শিশু
      </text>

      {/* Title & Instruction */}
      <text
        x={rtl ? 658 : 136}
        y="74"
        textAnchor={rtl ? "end" : "start"}
        direction={rtl ? "rtl" : "ltr"}
        fontSize="23"
        fontWeight="800"
        fill="#1F2937"
        fontFamily={font}
      >
        {title}
      </text>
      {instrLines.map((line, idx) => (
        <text
          key={idx}
          x={rtl ? 658 : 136}
          y={98 + idx * 17}
          textAnchor={rtl ? "end" : "start"}
          direction={rtl ? "rtl" : "ltr"}
          fontSize="13"
          fontWeight="600"
          fill="#4B5563"
          fontFamily={font}
        >
          {line}
        </text>
      ))}

      {/* Corner Badge */}
      <rect
        x={rtl ? 56 : 624}
        y="52"
        width="114"
        height="30"
        rx="15"
        fill="#FFFFFF"
        stroke="#6B9080"
        strokeWidth="1.5"
      />
      <text
        x={rtl ? 113 : 681}
        y="72"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill="#4F7064"
        fontFamily={font}
      >
        {badgeText}
      </text>

      {/* Name & Date Header */}
      {rtl ? (
        <g>
          <text
            x="742"
            y="162"
            textAnchor="end"
            direction="rtl"
            fontSize="14"
            fontWeight="700"
            fill="#374151"
            fontFamily={font}
          >
            {tPreschool("nameLabel", lang)}:
          </text>
          <line
            x1="360"
            y1="164"
            x2="682"
            y2="164"
            stroke="#9CA3AF"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <text
            x="332"
            y="162"
            textAnchor="end"
            direction="rtl"
            fontSize="14"
            fontWeight="700"
            fill="#374151"
            fontFamily={font}
          >
            {tPreschool("dateLabel", lang)}:
          </text>
          <line
            x1="48"
            y1="164"
            x2="270"
            y2="164"
            stroke="#9CA3AF"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        </g>
      ) : (
        <g>
          <text
            x="48"
            y="162"
            textAnchor="start"
            fontSize="14"
            fontWeight="700"
            fill="#374151"
            fontFamily={font}
          >
            {tPreschool("nameLabel", lang)}:
          </text>
          <line
            x1="118"
            y1="164"
            x2="478"
            y2="164"
            stroke="#9CA3AF"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <text
            x="506"
            y="162"
            textAnchor="start"
            fontSize="14"
            fontWeight="700"
            fill="#374151"
            fontFamily={font}
          >
            {tPreschool("dateLabel", lang)}:
          </text>
          <line
            x1="570"
            y1="164"
            x2="746"
            y2="164"
            stroke="#9CA3AF"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        </g>
      )}
    </g>
  );
}

function GuardianQuickTipFooter({
  moduleId,
  lang,
}: {
  moduleId: PreschoolModuleId;
  lang: PreschoolLang;
}) {
  const rtl = isPreschoolRtl(lang);
  const font = preschoolSvgFontStack(lang);
  const guide = PRESCHOOL_GUARDIAN_GUIDES[moduleId];
  const tipTitle = tPreschool("guardianQuickTip", lang);
  const tipText = LPreschool(guide.offlineIdea, lang);
  const lines = wrapTipLines(tipText, 78);

  return (
    <g direction={rtl ? "rtl" : "ltr"}>
      <rect
        x="44"
        y="1014"
        width="706"
        height="72"
        rx="12"
        fill="#FFFBEB"
        stroke="#D4A373"
        strokeWidth="1.5"
      />
      <text
        x={rtl ? 732 : 62}
        y="1036"
        textAnchor={rtl ? "end" : "start"}
        direction={rtl ? "rtl" : "ltr"}
        fontSize="12.5"
        fontWeight="800"
        fill="#92400E"
        fontFamily={font}
      >
        💡 {tipTitle}
      </text>
      {lines.map((line, idx) => (
        <text
          key={idx}
          x={rtl ? 732 : 62}
          y={1056 + idx * 17}
          textAnchor={rtl ? "end" : "start"}
          direction={rtl ? "rtl" : "ltr"}
          fontSize="12"
          fontWeight="600"
          fill="#4B5563"
          fontFamily={font}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function InlineCountSvg({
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

function InlineShapeSvg({
  shape,
  x,
  y,
  size,
  fill = "#FFFFFF",
  stroke = "#2B2B2B",
  strokeDasharray,
}: {
  shape: PreschoolShapeId;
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
        <circle cx="40" cy="40" r="28" fill={fill} stroke={stroke} strokeWidth="3.5" strokeDasharray={strokeDasharray} />
      )}
      {shape === "square" && (
        <rect x="14" y="14" width="52" height="52" rx="6" fill={fill} stroke={stroke} strokeWidth="3.5" strokeDasharray={strokeDasharray} />
      )}
      {shape === "triangle" && (
        <polygon points="40,12 68,64 12,64" fill={fill} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" strokeDasharray={strokeDasharray} />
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
      {shape === "oval" && (
        <ellipse cx="40" cy="40" rx="30" ry="20" fill={fill} stroke={stroke} strokeWidth="3.5" strokeDasharray={strokeDasharray} />
      )}
      {shape === "rectangle" && (
        <rect x="10" y="20" width="60" height="40" rx="5" fill={fill} stroke={stroke} strokeWidth="3.5" strokeDasharray={strokeDasharray} />
      )}
      {shape === "diamond" && (
        <polygon points="40,10 66,40 40,70 14,40" fill={fill} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" strokeDasharray={strokeDasharray} />
      )}
    </g>
  );
}

function InlineAnimalSvg({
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

// ---------- 1. LETTERS TRACING SHEET ----------

function LettersWorksheetContent({
  lang,
  scriptTab,
}: {
  lang: PreschoolLang;
  scriptTab: PreschoolScriptId;
}) {
  const list: PreschoolLetter[] =
    scriptTab === "bn"
      ? PRESCHOOL_BANGLA_ALPHABET
      : scriptTab === "ar"
        ? PRESCHOOL_ARABIC_ALPHABET
        : PRESCHOOL_ENGLISH_ALPHABET;
  const items = list.slice(0, 4);
  const uiFont = preschoolSvgFontStack(lang);
  const scriptFont = preschoolSvgFontStack(scriptTab);
  const rtl = isPreschoolRtl(lang);
  const iconCycle: CountingIconType[] = ["apple", "star", "leaf", "fish"];

  return (
    <g>
      <WorksheetHeaderSvg
        title={tPreschool("tabLetters", lang)}
        instruction={tPreschool("letterSheetInstr", lang)}
        lang={lang}
        badgeText={tPreschool("worksheetBadge", lang)}
      />

      {items.map((item, idx) => {
        const topY = 186 + idx * 202;
        const meaning = LPreschool(item.meaning, lang);
        const cue = LPreschool(item.phonicsCue, lang);
        return (
          <g key={item.id}>
            <rect
              x="44"
              y={topY}
              width="706"
              height="182"
              rx="16"
              fill="#FAFAFA"
              stroke="#D1D5DB"
              strokeWidth="1.5"
            />
            {/* Reference Glyph Box */}
            <rect
              x="60"
              y={topY + 16}
              width="126"
              height="150"
              rx="14"
              fill="#F0F7F4"
              stroke="#6B9080"
              strokeWidth="2"
            />
            <text
              x="123"
              y={topY + 94}
              textAnchor="middle"
              fontSize="68"
              fontWeight="800"
              fill="#1F2937"
              fontFamily={scriptFont}
            >
              {item.char}
            </text>
            <text
              x="123"
              y={topY + 126}
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="700"
              fill="#374151"
              fontFamily={scriptFont}
            >
              {item.word}
            </text>
            <text
              x="123"
              y={topY + 148}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#6B7280"
              fontFamily={uiFont}
            >
              {meaning}
            </text>

            {/* Icon + Cue */}
            <circle cx="228" cy={topY + 42} r="22" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
            <InlineCountSvg type={iconCycle[idx % iconCycle.length]} x={212} y={topY + 26} size={32} />
            <text
              x={rtl ? 726 : 264}
              y={topY + 46}
              textAnchor={rtl ? "end" : "start"}
              direction={rtl ? "rtl" : "ltr"}
              fontSize="12.5"
              fontWeight="700"
              fill="#4B5563"
              fontFamily={uiFont}
            >
              {item.name} · {cue}
            </text>

            {/* Ruled Lines */}
            <line x1="206" y1={topY + 80} x2="730" y2={topY + 80} stroke="#93C5FD" strokeWidth="1.5" />
            <line
              x1="206"
              y1={topY + 116}
              x2="730"
              y2={topY + 116}
              stroke="#D1D5DB"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
            <line x1="206" y1={topY + 152} x2="730" y2={topY + 152} stroke="#93C5FD" strokeWidth="1.5" />

            {/* 4 Traceable Dotted Glyphs + 1 Free Write Box */}
            {[0, 1, 2, 3].map((slot) => (
              <text
                key={slot}
                x={252 + slot * 102}
                y={topY + 142}
                textAnchor="middle"
                fontSize="62"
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
              y={topY + 82}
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

      <GuardianQuickTipFooter moduleId="letters" lang={lang} />
    </g>
  );
}

// ---------- 2. NUMBERS & COUNTING SHEET ----------

function NumbersWorksheetContent({ lang }: { lang: PreschoolLang }) {
  const uiFont = preschoolSvgFontStack(lang);
  const rtl = isPreschoolRtl(lang);
  const slice = PRESCHOOL_NUMBERS_1_TO_20.slice(0, 10);
  const countingRows: { count: number; icon: CountingIconType }[] = [
    { count: 3, icon: "star" },
    { count: 5, icon: "apple" },
    { count: 4, icon: "fish" },
    { count: 7, icon: "flower" },
  ];

  return (
    <g>
      <WorksheetHeaderSvg
        title={tPreschool("tabNumbers", lang)}
        instruction={tPreschool("numberSheetInstr", lang)}
        lang={lang}
        badgeText="1–10"
      />

      {slice.map((entry, idx) => {
        const col = idx < 5 ? 0 : 1;
        const row = idx % 5;
        const x = 44 + col * 362;
        const y = 186 + row * 84;
        return (
          <g key={entry.value}>
            <rect x={x} y={y} width="344" height="72" rx="12" fill="#FAFAFA" stroke="#D1D5DB" strokeWidth="1.5" />
            <rect x={x + 10} y={y + 10} width="60" height="52" rx="10" fill="#FEF3C7" stroke="#D4A373" strokeWidth="1.5" />
            <text
              x={x + 40}
              y={y + 46}
              textAnchor="middle"
              fontSize="28"
              fontWeight="800"
              fill="#1F2937"
              fontFamily="var(--font-nunito), sans-serif"
            >
              {entry.value}
            </text>
            <text
              x={rtl ? x + 332 : x + 84}
              y={y + 26}
              textAnchor={rtl ? "end" : "start"}
              direction={rtl ? "rtl" : "ltr"}
              fontSize="12"
              fontWeight="700"
              fill="#4B5563"
              fontFamily={uiFont}
            >
              {LPreschool(entry.words, lang)}
            </text>
            <line x1={x + 84} y1={y + 58} x2={x + 330} y2={y + 58} stroke="#93C5FD" strokeWidth="1.2" />
            {[0, 1, 2].map((s) => (
              <text
                key={s}
                x={x + 120 + s * 68}
                y={y + 56}
                textAnchor="middle"
                fontSize="28"
                fontWeight="700"
                fill="none"
                stroke="#9CA3AF"
                strokeWidth="1.4"
                strokeDasharray="3 3"
                fontFamily="var(--font-nunito), sans-serif"
              >
                {entry.value}
              </text>
            ))}
          </g>
        );
      })}

      <text
        x={rtl ? 746 : 48}
        y="632"
        textAnchor={rtl ? "end" : "start"}
        direction={rtl ? "rtl" : "ltr"}
        fontSize="15"
        fontWeight="800"
        fill="#1F2937"
        fontFamily={uiFont}
      >
        {tPreschool("countTogether", lang)}
      </text>

      {countingRows.map((row, idx) => {
        const y = 648 + idx * 86;
        return (
          <g key={idx}>
            <rect x="44" y={y} width="706" height="74" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            {Array.from({ length: row.count }).map((_, i) => (
              <InlineCountSvg key={i} type={row.icon} x={68 + i * 62} y={y + 21} size={30} />
            ))}
            <text x="582" y={y + 46} fontSize="24" fontWeight="800" fill="#6B7280" fontFamily="var(--font-nunito), sans-serif">
              =
            </text>
            <rect
              x="622"
              y={y + 11}
              width="110"
              height="52"
              rx="12"
              fill="#F8FAFC"
              stroke="#6B9080"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          </g>
        );
      })}

      <GuardianQuickTipFooter moduleId="numbers" lang={lang} />
    </g>
  );
}

// ---------- 3. SHAPES & COLORS SHEET ----------

function ShapesWorksheetContent({ lang }: { lang: PreschoolLang }) {
  const uiFont = preschoolSvgFontStack(lang);
  const rtl = isPreschoolRtl(lang);
  const shapes = PRESCHOOL_SHAPES_DATA.slice(0, 6);
  const colors = PRESCHOOL_COLORS_DATA.slice(0, 6);

  return (
    <g>
      <WorksheetHeaderSvg
        title={tPreschool("tabShapesColors", lang)}
        instruction={tPreschool("shapeSheetInstr", lang)}
        lang={lang}
        badgeText={tPreschool("shapesHeading", lang)}
      />

      {/* 2x3 Shape Tracing Grid */}
      {shapes.map((sh, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 44 + col * 240;
        const y = 188 + row * 212;
        return (
          <g key={sh.id}>
            <rect x={x} y={y} width="226" height="196" rx="14" fill="#FAFAFA" stroke="#D1D5DB" strokeWidth="1.5" />
            <text
              x={x + 113}
              y={y + 28}
              textAnchor="middle"
              direction={rtl ? "rtl" : "ltr"}
              fontSize="16"
              fontWeight="800"
              fill="#1F2937"
              fontFamily={uiFont}
            >
              {LPreschool(sh.name, lang)}
            </text>
            <text
              x={x + 113}
              y={y + 46}
              textAnchor="middle"
              direction={rtl ? "rtl" : "ltr"}
              fontSize="11.5"
              fontWeight="600"
              fill="#6B7280"
              fontFamily={uiFont}
            >
              {formatPreschoolSides(sh.sides, lang)}
            </text>
            <InlineShapeSvg
              shape={sh.id}
              x={x + 61}
              y={y + 62}
              size={104}
              fill="#FFFFFF"
              stroke={sh.color}
              strokeDasharray="6 4"
            />
          </g>
        );
      })}

      {/* Color Match Section */}
      <text
        x={rtl ? 746 : 48}
        y="634"
        textAnchor={rtl ? "end" : "start"}
        direction={rtl ? "rtl" : "ltr"}
        fontSize="15"
        fontWeight="800"
        fill="#1F2937"
        fontFamily={uiFont}
      >
        {tPreschool("colorsHeading", lang)}
      </text>

      {colors.map((col, idx) => {
        const c = idx % 2;
        const r = Math.floor(idx / 2);
        const x = 44 + c * 362;
        const y = 650 + r * 112;
        return (
          <g key={col.id}>
            <rect x={x} y={y} width="344" height="96" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <circle cx={x + 48} cy={y + 48} r="24" fill={col.hex} stroke="#2B2B2B" strokeWidth="2" />
            <text
              x={rtl ? x + 220 : x + 88}
              y={y + 42}
              textAnchor={rtl ? "end" : "start"}
              direction={rtl ? "rtl" : "ltr"}
              fontSize="16"
              fontWeight="800"
              fill="#1F2937"
              fontFamily={uiFont}
            >
              {LPreschool(col.name, lang)}
            </text>
            <text
              x={rtl ? x + 220 : x + 88}
              y={y + 64}
              textAnchor={rtl ? "end" : "start"}
              direction={rtl ? "rtl" : "ltr"}
              fontSize="11.5"
              fontWeight="600"
              fill="#6B7280"
              fontFamily={uiFont}
            >
              {LPreschool(col.example, lang)}
            </text>
            <rect
              x={x + 256}
              y={y + 18}
              width="66"
              height="60"
              rx="12"
              fill="#F8FAFC"
              stroke={col.hex}
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
          </g>
        );
      })}

      <GuardianQuickTipFooter moduleId="shapes" lang={lang} />
    </g>
  );
}

// ---------- 4. DRAWING & COLORING SHEET ----------

function ColoringSceneArt({ id }: { id: PreschoolColoringId }) {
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

function ColoringWorksheetContent({
  lang,
  coloringId,
}: {
  lang: PreschoolLang;
  coloringId: PreschoolColoringId;
}) {
  const uiFont = preschoolSvgFontStack(lang);
  const meta =
    PRESCHOOL_COLORING_TEMPLATES.find((t) => t.id === coloringId) ??
    PRESCHOOL_COLORING_TEMPLATES[0];

  return (
    <g>
      <WorksheetHeaderSvg
        title={tPreschool("tabColoring", lang)}
        instruction={tPreschool("coloringSheetInstr", lang)}
        lang={lang}
        badgeText={LPreschool(meta.title, lang)}
      />

      <rect x="48" y="188" width="698" height="674" rx="20" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.5" />
      <g transform="translate(96, 224) scale(1.88)">
        <ColoringSceneArt id={coloringId} />
      </g>

      <rect x="48" y="882" width="698" height="114" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text
        x="397"
        y="910"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="#4B5563"
        fontFamily={uiFont}
      >
        {tPreschool("crayonTestLabel", lang)}
      </text>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle
          key={i}
          cx={142 + i * 102}
          cy="954"
          r="24"
          fill="#FFFFFF"
          stroke="#2B2B2B"
          strokeWidth="2.5"
          strokeDasharray="4 3"
        />
      ))}

      <GuardianQuickTipFooter moduleId="coloring" lang={lang} />
    </g>
  );
}

// ---------- 5. PATTERNS / CUT & GLUE SHEET ----------

function PatternsWorksheetContent({
  lang,
  cutPlaceTheme,
}: {
  lang: PreschoolLang;
  cutPlaceTheme: CutPlaceTheme;
}) {
  const uiFont = preschoolSvgFontStack(lang);
  const rtl = isPreschoolRtl(lang);
  const board =
    CUT_PLACE_BOARDS.find((b) => b.id === cutPlaceTheme) ?? CUT_PLACE_BOARDS[0];
  const shuffled = board.trayOrder.map((i) => board.pieces[i]);

  return (
    <g>
      <WorksheetHeaderSvg
        title={tPreschool("tabPatterns", lang)}
        instruction={tPreschool("patternSheetInstr", lang)}
        lang={lang}
        badgeText={LPreschool(board.title, lang)}
      />

      {/* 2x2 Target Matching Board */}
      {board.pieces.map((piece, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 52 + col * 354;
        const y = 192 + row * 198;
        const isAnimal =
          piece.visualKey === "cat" ||
          piece.visualKey === "fish" ||
          piece.visualKey === "bird" ||
          piece.visualKey === "duck";

        return (
          <g key={piece.id}>
            <rect
              x={x}
              y={y}
              width="336"
              height="182"
              rx="16"
              fill="#F8FAFC"
              stroke="#6B9080"
              strokeWidth="2"
              strokeDasharray="8 6"
            />
            <text
              x={x + 168}
              y={y + 32}
              textAnchor="middle"
              direction={rtl ? "rtl" : "ltr"}
              fontSize="18"
              fontWeight="800"
              fill="#1F2937"
              fontFamily={uiFont}
            >
              {LPreschool(piece.label, lang)}
            </text>
            {isAnimal ? (
              <InlineAnimalSvg
                kind={piece.visualKey as "cat" | "fish" | "bird" | "duck"}
                x={x + 124}
                y={y + 46}
                size={88}
                ghost
              />
            ) : (
              <InlineShapeSvg
                shape={piece.visualKey as PreschoolShapeId}
                x={x + 120}
                y={y + 44}
                size={96}
                fill="#F9FAFB"
                stroke="#CBD5E1"
                strokeDasharray="4 4"
              />
            )}
            <text
              x={x + 168}
              y={y + 164}
              textAnchor="middle"
              direction={rtl ? "rtl" : "ltr"}
              fontSize="12"
              fontWeight="600"
              fill="#6B7280"
              fontFamily={uiFont}
            >
              {tPreschool("glueHere", lang)}
            </text>
          </g>
        );
      })}

      {/* Dashed Scissor Separator */}
      <line
        x1="44"
        y1="622"
        x2="750"
        y2="622"
        stroke="#2B2B2B"
        strokeWidth="2"
        strokeDasharray="10 6"
      />
      <rect x="240" y="605" width="314" height="34" rx="17" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <text
        x="397"
        y="627"
        textAnchor="middle"
        direction={rtl ? "rtl" : "ltr"}
        fontSize="13.5"
        fontWeight="700"
        fill="#1F2937"
        fontFamily={uiFont}
      >
        ✂ {tPreschool("cutHere", lang)}
      </text>

      {/* Bottom Scissor Cut Tray */}
      {shuffled.map((piece, idx) => {
        const x = 52 + idx * 176;
        const y = 664;
        const isAnimal =
          piece.visualKey === "cat" ||
          piece.visualKey === "fish" ||
          piece.visualKey === "bird" ||
          piece.visualKey === "duck";

        return (
          <g key={piece.id}>
            <rect
              x={x}
              y={y}
              width="160"
              height="268"
              rx="14"
              fill="#FFFFFF"
              stroke="#374151"
              strokeWidth="2"
              strokeDasharray="6 5"
            />
            <text x={x + 14} y={y + 26} fontSize="16" fill="#4B5563" fontFamily="var(--font-nunito), sans-serif">
              ✂
            </text>
            {isAnimal ? (
              <InlineAnimalSvg
                kind={piece.visualKey as "cat" | "fish" | "bird" | "duck"}
                x={x + 32}
                y={y + 76}
                size={96}
              />
            ) : (
              <InlineShapeSvg
                shape={piece.visualKey as PreschoolShapeId}
                x={x + 30}
                y={y + 74}
                size={100}
                fill={piece.color}
              />
            )}
          </g>
        );
      })}

      <GuardianQuickTipFooter moduleId="patterns" lang={lang} />
    </g>
  );
}

// ---------- 6. WORD HUNT 6x6 SHEET ----------

function WordHuntWorksheetContent({
  lang,
  wordHuntTheme,
}: {
  lang: PreschoolLang;
  wordHuntTheme: PreschoolWordHuntTheme;
}) {
  const uiFont = preschoolSvgFontStack(lang);
  const rtl = isPreschoolRtl(lang);
  const cards = WORD_HUNT_CARDS[wordHuntTheme][lang];
  const puzzle = buildWordHuntGrid(
    cards.map((c) => c.word),
    lang,
    6,
  );

  const cellSize = 76;
  const gridWidth = puzzle.size * cellSize;
  const startX = Math.round((794 - gridWidth) / 2);
  const startY = 200;

  return (
    <g>
      <WorksheetHeaderSvg
        title={tPreschool("tabWordHunt", lang)}
        instruction={tPreschool("wordHuntSheetInstr", lang)}
        lang={lang}
        badgeText="6×6"
      />

      {/* 6x6 Grapheme-Safe Grid */}
      <rect
        x={startX - 10}
        y={startY - 10}
        width={gridWidth + 20}
        height={gridWidth + 20}
        rx="16"
        fill="#FFFFFF"
        stroke="#6B9080"
        strokeWidth="2.5"
      />
      {puzzle.grid.map((row, r) =>
        row.map((grapheme, c) => {
          const cx = startX + c * cellSize;
          const cy = startY + r * cellSize;
          return (
            <g key={`${r}-${c}`}>
              <rect x={cx} y={cy} width={cellSize} height={cellSize} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.4" />
              <text
                x={cx + cellSize / 2}
                y={cy + cellSize / 2 + 10}
                textAnchor="middle"
                fontSize="28"
                fontWeight="700"
                fill="#1F2937"
                fontFamily={uiFont}
              >
                {grapheme}
              </text>
            </g>
          );
        }),
      )}

      {/* Word Bank */}
      <rect x="48" y="692" width="698" height="292" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <text
        x="397"
        y="732"
        textAnchor="middle"
        direction={rtl ? "rtl" : "ltr"}
        fontSize="18"
        fontWeight="800"
        fill="#1F2937"
        fontFamily={uiFont}
      >
        {tPreschool("wordBank", lang)}
      </text>

      {cards.map((card, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = 82 + col * 324;
        const by = 762 + row * 98;
        return (
          <g key={`${card.word}-${idx}`}>
            <rect x={bx} y={by} width="306" height="72" rx="14" fill="#FFFFFF" stroke="#6B9080" strokeWidth="1.5" />
            <rect x={bx + 16} y={by + 23} width="26" height="26" rx="6" fill="#FFFFFF" stroke="#6B9080" strokeWidth="2" />
            <text
              x={bx + 70}
              y={by + 46}
              textAnchor="middle"
              fontSize="26"
              fontFamily="var(--font-nunito), sans-serif"
            >
              {card.emoji}
            </text>
            <text
              x={rtl ? bx + 286 : bx + 114}
              y={by + 45}
              textAnchor={rtl ? "end" : "start"}
              direction={rtl ? "rtl" : "ltr"}
              fontSize="22"
              fontWeight="700"
              fill="#1F2937"
              fontFamily={uiFont}
            >
              {card.word}
            </text>
          </g>
        );
      })}

      <GuardianQuickTipFooter moduleId="wordhunt" lang={lang} />
    </g>
  );
}

export default function PreschoolWorksheet({
  moduleId,
  lang,
  isPreviewOpen = false,
  onSelectModule,
  onBackToPlay,
  scriptTab = "en",
  coloringId = "rocket",
  cutPlaceTheme = "shapes",
  wordHuntTheme = "animals",
}: PreschoolWorksheetProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const rtl = isPreschoolRtl(lang);

  const handlePrint = () => {
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
    }
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current || typeof XMLSerializer === "undefined") return;
    const serializer = new XMLSerializer();
    const raw = serializer.serializeToString(svgRef.current);
    const blob = new Blob([raw], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shishu-preschool-${moduleId}-${lang}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-label={tPreschool("previewWorksheet", lang)} className="print:block">
      {isPreviewOpen && (
        <div className="print:hidden mb-4 rounded-3xl bg-surface p-4 shadow-sm ring-1 ring-text/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {onBackToPlay ? (
              <button
                type="button"
                onClick={onBackToPlay}
                className="min-h-[44px] px-4 rounded-2xl bg-bg text-text font-semibold text-sm ring-1 ring-text/10 hover:bg-text/5"
              >
                ← {tPreschool("backToPlay", lang)}
              </button>
            ) : (
              <span className="text-sm font-bold text-text">
                🖨️ {tPreschool("previewWorksheet", lang)}
              </span>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="btn-primary min-h-[44px] px-5 text-sm inline-flex items-center gap-2"
              >
                <span aria-hidden>🖨️</span>
                {tPreschool("printNow", lang)}
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="min-h-[44px] px-4 rounded-2xl bg-bg text-text font-semibold text-sm ring-1 ring-text/15 hover:bg-text/5 inline-flex items-center gap-2"
              >
                <span aria-hidden>⬇️</span>
                {tPreschool("downloadSvg", lang)}
              </button>
            </div>
          </div>

          {onSelectModule && (
            <div className="flex flex-wrap gap-2">
              {PRESCHOOL_MODULES.map((m) => {
                const active = m.id === moduleId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelectModule(m.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-3.5 rounded-2xl text-xs sm:text-sm font-semibold transition duration-gentle inline-flex items-center gap-1.5 ${
                      active
                        ? "bg-primary text-white shadow-sm"
                        : "bg-bg text-text ring-1 ring-text/10 hover:bg-text/5"
                    }`}
                  >
                    <span aria-hidden>{m.emoji}</span>
                    <span>{tPreschool(m.tabKey, lang)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Always in DOM (hidden in Play mode, always visible on print) so Ctrl+P never prints blank */}
      <div
        className={`preschool-print-sheet ${
          isPreviewOpen
            ? "block max-w-[794px] mx-auto rounded-3xl overflow-hidden shadow-md ring-1 ring-text/10 bg-white"
            : "hidden print:block"
        }`}
      >
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 794 1123"
          direction={rtl ? "rtl" : "ltr"}
          className="w-full h-auto block bg-white"
          role="img"
          aria-label={`${tPreschool("worksheetBadge", lang)}: ${tPreschool(
            PRESCHOOL_MODULES.find((m) => m.id === moduleId)?.tabKey ?? "tabLetters",
            lang,
          )}`}
        >
          <rect x="0" y="0" width="794" height="1123" fill="#FFFFFF" />
          {moduleId === "letters" && (
            <LettersWorksheetContent lang={lang} scriptTab={scriptTab} />
          )}
          {moduleId === "numbers" && <NumbersWorksheetContent lang={lang} />}
          {moduleId === "shapes" && <ShapesWorksheetContent lang={lang} />}
          {moduleId === "coloring" && (
            <ColoringWorksheetContent lang={lang} coloringId={coloringId} />
          )}
          {moduleId === "patterns" && (
            <PatternsWorksheetContent lang={lang} cutPlaceTheme={cutPlaceTheme} />
          )}
          {moduleId === "wordhunt" && (
            <WordHuntWorksheetContent lang={lang} wordHuntTheme={wordHuntTheme} />
          )}
        </svg>
      </div>
    </section>
  );
}
