"use client";

import React from "react";
import { seededShuffle, type WorksheetEntry } from "@/lib/worksheetLibrary";

type CutGlueProps = {
  entry: WorksheetEntry;
  showAnswers: boolean;
  font: string;
};

const BORDER_COLORS = [
  "#EF4444", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#06B6D4", "#84CC16",
];

/** Playful colorful square-tile frame inspired by classic preschool cut-and-glue books. */
function PlayfulTileBorder() {
  const tiles: React.ReactNode[] = [];
  const step = 42;
  // Top & bottom
  for (let i = 0; i < 18; i++) {
    const x = 18 + i * step;
    const c1 = BORDER_COLORS[i % BORDER_COLORS.length];
    const c2 = BORDER_COLORS[(i + 3) % BORDER_COLORS.length];
    tiles.push(
      <g key={`t-${i}`} opacity="0.22">
        <rect x={x} y="8" width="24" height="12" rx="3" fill={c1} />
        <rect x={x} y="1103" width="24" height="12" rx="3" fill={c2} />
      </g>,
    );
  }
  // Left & right
  for (let i = 0; i < 25; i++) {
    const y = 32 + i * 43;
    const c1 = BORDER_COLORS[(i + 1) % BORDER_COLORS.length];
    const c2 = BORDER_COLORS[(i + 5) % BORDER_COLORS.length];
    tiles.push(
      <g key={`s-${i}`} opacity="0.22">
        <rect x="8" y={y} width="12" height="24" rx="3" fill={c1} />
        <rect x="774" y={y} width="12" height="24" rx="3" fill={c2} />
      </g>,
    );
  }
  return <g aria-hidden>{tiles}</g>;
}

// ============================================================================
// 1. BUILD-A-CRAFT (Assemble Rocket, Robot, House, Train, Butterfly, Snowman!)
// ============================================================================
type CraftPiece = {
  id: string;
  label: string;
  /** Offset relative to assembly center (cx, cy) */
  dx: number;
  dy: number;
  /** Miniature size for tray display */
  render: (x: number, y: number, scale: number, ghost?: boolean) => React.ReactNode;
};

type CraftSpec = {
  name: string;
  bg: string;
  accent: string;
  pieces: CraftPiece[];
};

const CRAFT_SPECS: CraftSpec[] = [
  // ROCKET
  {
    name: "Rocket",
    bg: "#EFF6FF",
    accent: "#2563EB",
    pieces: [
      {
        id: "nose",
        label: "Nose",
        dx: 0,
        dy: -102,
        render: (x, y, s, g) => (
          <polygon
            points={`${x},${y - 42 * s} ${x + 42 * s},${y + 22 * s} ${x - 42 * s},${y + 22 * s}`}
            fill={g ? "#FFFFFF" : "#EF4444"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
      {
        id: "body",
        label: "Body",
        dx: 0,
        dy: -10,
        render: (x, y, s, g) => (
          <rect
            x={x - 42 * s}
            y={y - 70 * s}
            width={84 * s}
            height={140 * s}
            rx={10 * s}
            fill={g ? "#FFFFFF" : "#F8FAFC"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
      {
        id: "window",
        label: "Window",
        dx: 0,
        dy: -24,
        render: (x, y, s, g) => (
          <g>
            <circle
              cx={x}
              cy={y}
              r={26 * s}
              fill={g ? "#FFFFFF" : "#38BDF8"}
              stroke={g ? "#94A3B8" : "#1F2937"}
              strokeWidth={g ? 2.5 : 3}
              strokeDasharray={g ? "6 4" : undefined}
            />
            {!g && <circle cx={x - 8 * s} cy={y - 8 * s} r={6 * s} fill="#E0F2FE" />}
          </g>
        ),
      },
      {
        id: "lfin",
        label: "Left Fin",
        dx: -62,
        dy: 32,
        render: (x, y, s, g) => (
          <polygon
            points={`${x + 20 * s},${y - 36 * s} ${x + 20 * s},${y + 30 * s} ${x - 26 * s},${y + 42 * s}`}
            fill={g ? "#FFFFFF" : "#F59E0B"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
      {
        id: "rfin",
        label: "Right Fin",
        dx: 62,
        dy: 32,
        render: (x, y, s, g) => (
          <polygon
            points={`${x - 20 * s},${y - 36 * s} ${x - 20 * s},${y + 30 * s} ${x + 26 * s},${y + 42 * s}`}
            fill={g ? "#FFFFFF" : "#F59E0B"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
      {
        id: "flame",
        label: "Flame",
        dx: 0,
        dy: 92,
        render: (x, y, s, g) => (
          <path
            d={`M ${x - 28 * s} ${y - 32 * s} Q ${x} ${y + 52 * s} ${x + 28 * s} ${y - 32 * s} Z`}
            fill={g ? "#FFFFFF" : "#FB923C"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
    ],
  },
  // ROBOT
  {
    name: "Robot",
    bg: "#F5F3FF",
    accent: "#7C3AED",
    pieces: [
      {
        id: "ant",
        label: "Antenna",
        dx: 0,
        dy: -120,
        render: (x, y, s, g) => (
          <g stroke={g ? "#94A3B8" : "#1F2937"} strokeWidth={g ? 2.5 : 3} strokeDasharray={g ? "5 4" : undefined}>
            <line x1={x} y1={y + 20 * s} x2={x} y2={y - 12 * s} />
            <circle cx={x} cy={y - 20 * s} r={14 * s} fill={g ? "#FFFFFF" : "#FACC15"} />
          </g>
        ),
      },
      {
        id: "head",
        label: "Head",
        dx: 0,
        dy: -68,
        render: (x, y, s, g) => (
          <g>
            <rect
              x={x - 52 * s}
              y={y - 38 * s}
              width={104 * s}
              height={76 * s}
              rx={16 * s}
              fill={g ? "#FFFFFF" : "#60A5FA"}
              stroke={g ? "#94A3B8" : "#1F2937"}
              strokeWidth={g ? 2.5 : 3}
              strokeDasharray={g ? "6 4" : undefined}
            />
            {!g && (
              <>
                <circle cx={x - 20 * s} cy={y - 8 * s} r={9 * s} fill="#FEF08A" stroke="#1F2937" strokeWidth="2" />
                <circle cx={x + 20 * s} cy={y - 8 * s} r={9 * s} fill="#FEF08A" stroke="#1F2937" strokeWidth="2" />
                <rect x={x - 22 * s} y={y + 12 * s} width={44 * s} height={10 * s} rx={5 * s} fill="#1F2937" />
              </>
            )}
          </g>
        ),
      },
      {
        id: "body",
        label: "Body",
        dx: 0,
        dy: 28,
        render: (x, y, s, g) => (
          <g>
            <rect
              x={x - 62 * s}
              y={y - 54 * s}
              width={124 * s}
              height={108 * s}
              rx={14 * s}
              fill={g ? "#FFFFFF" : "#A78BFA"}
              stroke={g ? "#94A3B8" : "#1F2937"}
              strokeWidth={g ? 2.5 : 3}
              strokeDasharray={g ? "6 4" : undefined}
            />
            {!g && (
              <>
                <circle cx={x - 26 * s} cy={y - 16 * s} r={10 * s} fill="#EF4444" stroke="#1F2937" strokeWidth="2" />
                <circle cx={x} cy={y - 16 * s} r={10 * s} fill="#22C55E" stroke="#1F2937" strokeWidth="2" />
                <circle cx={x + 26 * s} cy={y - 16 * s} r={10 * s} fill="#FACC15" stroke="#1F2937" strokeWidth="2" />
                <rect x={x - 32 * s} y={y + 10 * s} width={64 * s} height={24 * s} rx={6 * s} fill="#EDE9FE" stroke="#1F2937" strokeWidth="2" />
              </>
            )}
          </g>
        ),
      },
      {
        id: "larm",
        label: "Left Arm",
        dx: -84,
        dy: 20,
        render: (x, y, s, g) => (
          <rect
            x={x - 18 * s}
            y={y - 42 * s}
            width={36 * s}
            height={84 * s}
            rx={12 * s}
            fill={g ? "#FFFFFF" : "#34D399"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
      {
        id: "rarm",
        label: "Right Arm",
        dx: 84,
        dy: 20,
        render: (x, y, s, g) => (
          <rect
            x={x - 18 * s}
            y={y - 42 * s}
            width={36 * s}
            height={84 * s}
            rx={12 * s}
            fill={g ? "#FFFFFF" : "#34D399"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
      {
        id: "legs",
        label: "Feet",
        dx: 0,
        dy: 108,
        render: (x, y, s, g) => (
          <g>
            <rect
              x={x - 48 * s}
              y={y - 24 * s}
              width={36 * s}
              height={48 * s}
              rx={10 * s}
              fill={g ? "#FFFFFF" : "#FB923C"}
              stroke={g ? "#94A3B8" : "#1F2937"}
              strokeWidth={g ? 2.5 : 3}
              strokeDasharray={g ? "6 4" : undefined}
            />
            <rect
              x={x + 12 * s}
              y={y - 24 * s}
              width={36 * s}
              height={48 * s}
              rx={10 * s}
              fill={g ? "#FFFFFF" : "#FB923C"}
              stroke={g ? "#94A3B8" : "#1F2937"}
              strokeWidth={g ? 2.5 : 3}
              strokeDasharray={g ? "6 4" : undefined}
            />
          </g>
        ),
      },
    ],
  },
  // HOUSE
  {
    name: "House",
    bg: "#ECFDF5",
    accent: "#059669",
    pieces: [
      {
        id: "roof",
        label: "Roof",
        dx: 0,
        dy: -54,
        render: (x, y, s, g) => (
          <polygon
            points={`${x},${y - 68 * s} ${x + 112 * s},${y + 34 * s} ${x - 112 * s},${y + 34 * s}`}
            fill={g ? "#FFFFFF" : "#EF4444"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
      {
        id: "walls",
        label: "Walls",
        dx: 0,
        dy: 46,
        render: (x, y, s, g) => (
          <rect
            x={x - 92 * s}
            y={y - 66 * s}
            width={184 * s}
            height={132 * s}
            rx={6 * s}
            fill={g ? "#FFFFFF" : "#FDE68A"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
      {
        id: "door",
        label: "Door",
        dx: 0,
        dy: 74,
        render: (x, y, s, g) => (
          <g>
            <rect
              x={x - 24 * s}
              y={y - 38 * s}
              width={48 * s}
              height={76 * s}
              rx={8 * s}
              fill={g ? "#FFFFFF" : "#92400E"}
              stroke={g ? "#94A3B8" : "#1F2937"}
              strokeWidth={g ? 2.5 : 3}
              strokeDasharray={g ? "6 4" : undefined}
            />
            {!g && <circle cx={x + 12 * s} cy={y} r={4 * s} fill="#FACC15" />}
          </g>
        ),
      },
      {
        id: "win1",
        label: "Window",
        dx: -58,
        dy: 38,
        render: (x, y, s, g) => (
          <g>
            <rect
              x={x - 22 * s}
              y={y - 22 * s}
              width={44 * s}
              height={44 * s}
              rx={4 * s}
              fill={g ? "#FFFFFF" : "#7DD3FC"}
              stroke={g ? "#94A3B8" : "#1F2937"}
              strokeWidth={g ? 2.5 : 3}
              strokeDasharray={g ? "6 4" : undefined}
            />
            {!g && (
              <>
                <line x1={x} y1={y - 22 * s} x2={x} y2={y + 22 * s} stroke="#1F2937" strokeWidth="2" />
                <line x1={x - 22 * s} y1={y} x2={x + 22 * s} y2={y} stroke="#1F2937" strokeWidth="2" />
              </>
            )}
          </g>
        ),
      },
      {
        id: "win2",
        label: "Window",
        dx: 58,
        dy: 38,
        render: (x, y, s, g) => (
          <g>
            <rect
              x={x - 22 * s}
              y={y - 22 * s}
              width={44 * s}
              height={44 * s}
              rx={4 * s}
              fill={g ? "#FFFFFF" : "#7DD3FC"}
              stroke={g ? "#94A3B8" : "#1F2937"}
              strokeWidth={g ? 2.5 : 3}
              strokeDasharray={g ? "6 4" : undefined}
            />
            {!g && (
              <>
                <line x1={x} y1={y - 22 * s} x2={x} y2={y + 22 * s} stroke="#1F2937" strokeWidth="2" />
                <line x1={x - 22 * s} y1={y} x2={x + 22 * s} y2={y} stroke="#1F2937" strokeWidth="2" />
              </>
            )}
          </g>
        ),
      },
      {
        id: "sun",
        label: "Sun",
        dx: 138,
        dy: -108,
        render: (x, y, s, g) => (
          <circle
            cx={x}
            cy={y}
            r={30 * s}
            fill={g ? "#FFFFFF" : "#FACC15"}
            stroke={g ? "#94A3B8" : "#D97706"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
    ],
  },
  // TRAIN
  {
    name: "Train",
    bg: "#FFF7ED",
    accent: "#EA580C",
    pieces: [
      {
        id: "cab",
        label: "Cab",
        dx: -78,
        dy: -20,
        render: (x, y, s, g) => (
          <g>
            <rect
              x={x - 42 * s}
              y={y - 54 * s}
              width={84 * s}
              height={108 * s}
              rx={10 * s}
              fill={g ? "#FFFFFF" : "#EF4444"}
              stroke={g ? "#94A3B8" : "#1F2937"}
              strokeWidth={g ? 2.5 : 3}
              strokeDasharray={g ? "6 4" : undefined}
            />
            {!g && <rect x={x - 24 * s} y={y - 36 * s} width={48 * s} height={36 * s} rx={6 * s} fill="#BAE6FD" stroke="#1F2937" strokeWidth="2" />}
          </g>
        ),
      },
      {
        id: "boiler",
        label: "Engine",
        dx: 28,
        dy: 0,
        render: (x, y, s, g) => (
          <rect
            x={x - 64 * s}
            y={y - 34 * s}
            width={128 * s}
            height={68 * s}
            rx={14 * s}
            fill={g ? "#FFFFFF" : "#3B82F6"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
      {
        id: "chimney",
        label: "Stack",
        dx: 62,
        dy: -62,
        render: (x, y, s, g) => (
          <rect
            x={x - 16 * s}
            y={y - 28 * s}
            width={32 * s}
            height={56 * s}
            rx={6 * s}
            fill={g ? "#FFFFFF" : "#334155"}
            stroke={g ? "#94A3B8" : "#1F2937"}
            strokeWidth={g ? 2.5 : 3}
            strokeDasharray={g ? "6 4" : undefined}
          />
        ),
      },
      {
        id: "w1",
        label: "Wheel",
        dx: -80,
        dy: 56,
        render: (x, y, s, g) => (
          <g>
            <circle cx={x} cy={y} r={28 * s} fill={g ? "#FFFFFF" : "#1F2937"} stroke={g ? "#94A3B8" : "#1F2937"} strokeWidth={g ? 2.5 : 3} strokeDasharray={g ? "6 4" : undefined} />
            {!g && <circle cx={x} cy={y} r={10 * s} fill="#FACC15" />}
          </g>
        ),
      },
      {
        id: "w2",
        label: "Wheel",
        dx: 0,
        dy: 56,
        render: (x, y, s, g) => (
          <g>
            <circle cx={x} cy={y} r={28 * s} fill={g ? "#FFFFFF" : "#1F2937"} stroke={g ? "#94A3B8" : "#1F2937"} strokeWidth={g ? 2.5 : 3} strokeDasharray={g ? "6 4" : undefined} />
            {!g && <circle cx={x} cy={y} r={10 * s} fill="#FACC15" />}
          </g>
        ),
      },
      {
        id: "w3",
        label: "Wheel",
        dx: 70,
        dy: 56,
        render: (x, y, s, g) => (
          <g>
            <circle cx={x} cy={y} r={28 * s} fill={g ? "#FFFFFF" : "#1F2937"} stroke={g ? "#94A3B8" : "#1F2937"} strokeWidth={g ? 2.5 : 3} strokeDasharray={g ? "6 4" : undefined} />
            {!g && <circle cx={x} cy={y} r={10 * s} fill="#FACC15" />}
          </g>
        ),
      },
    ],
  },
];

export function renderCutBuildCraft({ entry, showAnswers, font }: CutGlueProps) {
  const spec = CRAFT_SPECS[(entry.index - 1) % CRAFT_SPECS.length];
  const shuffled = seededShuffle(spec.pieces, entry.seed);

  return (
    <g>
      <PlayfulTileBorder />
      {/* Assembly Canvas Board */}
      <rect x="52" y="192" width="690" height="352" rx="26" fill={spec.bg} stroke={spec.accent} strokeWidth="3" />
      {/* Goal mini-preview in top-right */}
      <rect x="598" y="206" width="128" height="122" rx="18" fill="#FFFFFF" stroke={spec.accent} strokeWidth="2" />
      <text x="662" y="226" textAnchor="middle" fontSize="12" fontWeight="800" fill={spec.accent} fontFamily={font}>
        GOAL ★
      </text>
      <g transform="translate(662, 274) scale(0.32)">
        {spec.pieces.map((p) => (
          <g key={`mini-${p.id}`}>{p.render(p.dx, p.dy, 1, false)}</g>
        ))}
      </g>

      {/* Main target silhouettes (or assembled answer key) */}
      <text x="84" y="224" fontSize="16" fontWeight="800" fill={spec.accent} fontFamily={font}>
        Glue here → {spec.name}
      </text>
      <g transform="translate(348, 376)">
        {spec.pieces.map((p) => (
          <g key={`slot-${p.id}`}>
            {p.render(p.dx, p.dy, 1, !showAnswers)}
            {!showAnswers && (
              <circle cx={p.dx} cy={p.dy} r="5" fill="#94A3B8" opacity="0.55" />
            )}
          </g>
        ))}
      </g>

      {/* Scissors Cut Line */}
      <line x1="44" y1="572" x2="750" y2="572" stroke="#475569" strokeWidth="3" strokeDasharray="12 8" />
      <text x="64" y="564" fontSize="28">✂️</text>
      <text x="108" y="562" fontSize="14" fontWeight="800" fill="#475569" fontFamily={font}>
        CUT ALONG THE DOTTED LINES
      </text>

      {/* Cut-out Pieces Tray (2 rows × 3 cols) */}
      {shuffled.map((p, idx) => {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 62 + col * 228;
        const y = 594 + row * 184;
        return (
          <g key={`tray-${p.id}`}>
            <rect
              x={x}
              y={y}
              width="210"
              height="168"
              rx="22"
              fill="#FFFFFF"
              stroke="#334155"
              strokeWidth="3"
              strokeDasharray="10 7"
            />
            <g transform={`translate(${x + 105}, ${y + 78})`}>
              {p.render(0, 0, 0.72, false)}
            </g>
            <text
              x={x + 105}
              y={y + 152}
              textAnchor="middle"
              fontSize="14"
              fontWeight="800"
              fill="#475569"
              fontFamily={font}
            >
              {p.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ============================================================================
// 2. 4×4 PICTURE SUDOKU (directly inspired by demo/14.png, 15.png, 16.png!)
// ============================================================================
const SUDOKU_THEMES = [
  { name: "Fruit & Jam", accent: "#E11D48", items: ["🍓", "🍊", "🍇", "🍯"] },
  { name: "Vehicles", accent: "#2563EB", items: ["🚑", "🚕", "🚓", "🚒"] },
  { name: "Cute Animals", accent: "#7C3AED", items: ["🐙", "🐱", "🐶", "🐰"] },
  { name: "Ocean Friends", accent: "#0891B2", items: ["🐠", "🦀", "🐳", "🐢"] },
  { name: "Space Trip", accent: "#4F46E5", items: ["🚀", "🪐", "⭐", "🌙"] },
  { name: "Garden Party", accent: "#16A34A", items: ["🦋", "🐝", "🐞", "🌻"] },
];

const BASE_SUDOKU = [
  [0, 1, 2, 3],
  [2, 3, 0, 1],
  [1, 0, 3, 2],
  [3, 2, 1, 0],
];

export function renderCutPictureSudoku({ entry, showAnswers, font }: CutGlueProps) {
  const theme = SUDOKU_THEMES[(entry.index - 1) % SUDOKU_THEMES.length];
  const perm = seededShuffle([0, 1, 2, 3], entry.seed);
  const rowSwap = entry.seed % 2 === 0 ? [0, 1, 2, 3] : [1, 0, 3, 2];
  const grid = rowSwap.map((r) => BASE_SUDOKU[r].map((v) => perm[v]));

  const blankCount = entry.difficulty === "easy" ? 4 : entry.difficulty === "medium" ? 6 : 8;
  const allCells = Array.from({ length: 16 }, (_, i) => i);
  const blankSet = new Set(seededShuffle(allCells, entry.seed + 31).slice(0, blankCount));

  const missingItems = [...blankSet].map((idx) => {
    const r = Math.floor(idx / 4);
    const c = idx % 4;
    return grid[r][c];
  });
  const cutTiles = seededShuffle(missingItems, entry.seed + 97);

  const cellSize = 112;
  const gridX = (794 - cellSize * 4) / 2;
  const gridY = 204;

  return (
    <g>
      <PlayfulTileBorder />
      <text x="397" y="192" textAnchor="middle" fontSize="15" fontWeight="800" fill={theme.accent} fontFamily={font}>
        4×4 Picture Sudoku · {theme.name} (One of each in every row &amp; column!)
      </text>

      {/* Outer Sudoku Frame */}
      <rect
        x={gridX - 4}
        y={gridY - 4}
        width={cellSize * 4 + 8}
        height={cellSize * 4 + 8}
        rx="14"
        fill="#FFFFFF"
        stroke="#1F2937"
        strokeWidth="5"
      />
      {grid.map((row, r) =>
        row.map((val, c) => {
          const idx = r * 4 + c;
          const isBlank = blankSet.has(idx);
          const x = gridX + c * cellSize;
          const y = gridY + r * cellSize;
          return (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill={isBlank ? (showAnswers ? "#DCFCE7" : "#F8FAFC") : "#FFFFFF"}
                stroke="#94A3B8"
                strokeWidth="2"
              />
              {(!isBlank || showAnswers) && (
                <text x={x + cellSize / 2} y={y + cellSize / 2 + 22} textAnchor="middle" fontSize="60">
                  {theme.items[val]}
                </text>
              )}
              {isBlank && !showAnswers && (
                <text x={x + cellSize / 2} y={y + cellSize / 2 + 8} textAnchor="middle" fontSize="26" fontWeight="800" fill="#CBD5E1" fontFamily={font}>
                  ?
                </text>
              )}
            </g>
          );
        }),
      )}
      {/* Thick 2×2 sub-grid dividers */}
      <line x1={gridX + cellSize * 2} y1={gridY} x2={gridX + cellSize * 2} y2={gridY + cellSize * 4} stroke="#1F2937" strokeWidth="5" />
      <line x1={gridX} y1={gridY + cellSize * 2} x2={gridX + cellSize * 4} y2={gridY + cellSize * 2} stroke="#1F2937" strokeWidth="5" />

      {/* Scissors Cut Line */}
      <line x1="48" y1="686" x2="746" y2="686" stroke="#334155" strokeWidth="3" strokeDasharray="12 8" />
      <text x="66" y="678" fontSize="28">✂️</text>
      <text x="108" y="676" fontSize="14" fontWeight="800" fill="#475569" fontFamily={font}>
        CUT OUT &amp; GLUE INTO THE EMPTY SQUARES
      </text>

      {/* Cut-out Tiles */}
      {cutTiles.map((val, i) => {
        const perRow = Math.min(4, cutTiles.length);
        const col = i % perRow;
        const row = Math.floor(i / perRow);
        const tileW = 112;
        const gap = 22;
        const totalW = perRow * tileW + (perRow - 1) * gap;
        const sx = (794 - totalW) / 2;
        const x = sx + col * (tileW + gap);
        const y = 710 + row * 124;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={tileW}
              height={108}
              rx="18"
              fill="#FFFFFF"
              stroke={theme.accent}
              strokeWidth="3"
              strokeDasharray="9 6"
            />
            <text x={x + tileW / 2} y={y + 72} textAnchor="middle" fontSize="58">
              {theme.items[val]}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ============================================================================
// 3. BUILD-A-SCENE (Illustrated Habitat Cut & Glue!)
// ============================================================================
type HabitatSpec = {
  name: string;
  sky: string;
  ground: string;
  accent: string;
  items: { emoji: string; label: string; x: number; y: number }[];
  decor: React.ReactNode;
};

const HABITAT_SPECS: HabitatSpec[] = [
  {
    name: "Ocean Reef",
    sky: "#E0F2FE",
    ground: "#FDE68A",
    accent: "#0284C7",
    items: [
      { emoji: "🐳", label: "Whale", x: 220, y: 310 },
      { emoji: "🐠", label: "Fish", x: 540, y: 340 },
      { emoji: "🐢", label: "Turtle", x: 250, y: 490 },
      { emoji: "🦀", label: "Crab", x: 530, y: 548 },
    ],
    decor: (
      <g>
        <path d="M 52 520 Q 220 480 397 522 T 742 510 L 742 620 L 52 620 Z" fill="#FDE68A" />
        <circle cx="130" cy="250" r="14" fill="none" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="160" cy="285" r="9" fill="none" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="660" cy="260" r="12" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      </g>
    ),
  },
  {
    name: "Sunny Farm",
    sky: "#FEF9C3",
    ground: "#86EFAC",
    accent: "#16A34A",
    items: [
      { emoji: "🐄", label: "Cow", x: 210, y: 506 },
      { emoji: "🐑", label: "Sheep", x: 397, y: 530 },
      { emoji: "🐓", label: "Rooster", x: 585, y: 486 },
      { emoji: "🚜", label: "Tractor", x: 550, y: 326 },
    ],
    decor: (
      <g>
        <circle cx="120" cy="256" r="42" fill="#FACC15" />
        <path d="M 52 460 Q 250 400 450 455 T 742 440 L 742 620 L 52 620 Z" fill="#86EFAC" />
        <rect x="110" y="340" width="90" height="86" fill="#EF4444" stroke="#1F2937" strokeWidth="2.5" />
        <polygon points="100,340 155,296 210,340" fill="#B91C1C" stroke="#1F2937" strokeWidth="2.5" />
      </g>
    ),
  },
  {
    name: "Outer Space",
    sky: "#1E1B4B",
    ground: "#334155",
    accent: "#6366F1",
    items: [
      { emoji: "🚀", label: "Rocket", x: 210, y: 320 },
      { emoji: "🪐", label: "Saturn", x: 560, y: 310 },
      { emoji: "🛸", label: "Spaceship", x: 540, y: 490 },
      { emoji: "⭐", label: "Star", x: 240, y: 510 },
    ],
    decor: (
      <g>
        <circle cx="120" cy="240" r="3" fill="#FFFFFF" />
        <circle cx="380" cy="245" r="4" fill="#FEF08A" />
        <circle cx="670" cy="235" r="3" fill="#FFFFFF" />
        <circle cx="440" cy="390" r="3" fill="#FFFFFF" />
        <path d="M 52 555 Q 397 490 742 560 L 742 620 L 52 620 Z" fill="#64748B" />
      </g>
    ),
  },
];

export function renderCutBuildScene({ entry, showAnswers, font }: CutGlueProps) {
  const scene = HABITAT_SPECS[(entry.index - 1) % HABITAT_SPECS.length];
  const cutOrder = seededShuffle(scene.items, entry.seed);

  return (
    <g>
      <PlayfulTileBorder />
      <text x="397" y="192" textAnchor="middle" fontSize="15" fontWeight="800" fill={scene.accent} fontFamily={font}>
        Build the Scene · {scene.name}
      </text>

      {/* Clipped Scene Background */}
      <clipPath id={`scene-clip-${entry.id}`}>
        <rect x="52" y="206" width="690" height="414" rx="26" />
      </clipPath>
      <g clipPath={`url(#scene-clip-${entry.id})`}>
        <rect x="52" y="206" width="690" height="414" fill={scene.sky} />
        {scene.decor}
      </g>
      <rect x="52" y="206" width="690" height="414" rx="26" fill="none" stroke={scene.accent} strokeWidth="4" />

      {/* Target glue spots inside scene */}
      {scene.items.map((it, i) => (
        <g key={i}>
          <circle
            cx={it.x}
            cy={it.y}
            r="50"
            fill={showAnswers ? "#FFFFFF" : "rgba(255,255,255,0.65)"}
            stroke={showAnswers ? "#16A34A" : scene.accent}
            strokeWidth="3.5"
            strokeDasharray={showAnswers ? undefined : "8 6"}
          />
          {showAnswers ? (
            <text x={it.x} y={it.y + 22} textAnchor="middle" fontSize="62">{it.emoji}</text>
          ) : (
            <text x={it.x} y={it.y + 8} textAnchor="middle" fontSize="16" fontWeight="800" fill={scene.accent} fontFamily={font}>
              {it.label}
            </text>
          )}
        </g>
      ))}

      {/* Scissors line */}
      <line x1="48" y1="664" x2="746" y2="664" stroke="#334155" strokeWidth="3" strokeDasharray="12 8" />
      <text x="66" y="656" fontSize="28">✂️</text>
      <text x="108" y="654" fontSize="14" fontWeight="800" fill="#475569" fontFamily={font}>
        CUT &amp; GLUE EACH FRIEND INTO THE {scene.name.toUpperCase()}
      </text>

      {/* Bottom tray */}
      {cutOrder.map((it, i) => {
        const x = 66 + i * 172;
        const y = 700;
        return (
          <g key={i}>
            <rect x={x} y={y} width="148" height="196" rx="22" fill="#FFFFFF" stroke={scene.accent} strokeWidth="3" strokeDasharray="10 7" />
            <text x={x + 74} y={y + 106} textAnchor="middle" fontSize="78">{it.emoji}</text>
            <text x={x + 74} y={y + 162} textAnchor="middle" fontSize="18" fontWeight="800" fill="#334155" fontFamily={font}>
              {it.label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ============================================================================
// 4. PATTERN TRAIN CUT & GLUE (Complete colorful train/caterpillar strips!)
// ============================================================================
const PATTERN_SETS = [
  ["🍎", "🍌", "🍇", "🍊"],
  ["🦋", "🐞", "🐝", "🌸"],
  ["🚗", "🚌", "🚒", "🚓"],
  ["⭐", "🌙", "🌞", "☁️"],
];

export function renderCutPatternTrain({ entry, showAnswers, font }: CutGlueProps) {
  const set = PATTERN_SETS[(entry.index - 1) % PATTERN_SETS.length];
  const rows = [
    { seq: [set[0], set[1], set[0], set[1], set[0]], ans: set[1] },
    { seq: [set[2], set[2], set[3], set[2], set[2]], ans: set[3] },
    { seq: [set[0], set[1], set[2], set[0], set[1]], ans: set[2] },
  ];
  const shuffledAns = seededShuffle(rows.map((r) => r.ans), entry.seed);

  return (
    <g>
      <PlayfulTileBorder />
      <text x="397" y="196" textAnchor="middle" fontSize="16" fontWeight="800" fill="#9B5DE5" fontFamily={font}>
        Complete each pattern train! Cut and glue the missing car.
      </text>

      {rows.map((row, r) => {
        const y = 236 + r * 144;
        return (
          <g key={r}>
            <line x1="60" y1={y + 84} x2="736" y2={y + 84} stroke="#94A3B8" strokeWidth="5" strokeDasharray="10 6" />
            {row.seq.map((emoji, i) => {
              const x = 58 + i * 108;
              return (
                <g key={i}>
                  <rect x={x} y={y} width="94" height="84" rx="16" fill="#F8FAFC" stroke="#475569" strokeWidth="2.5" />
                  <circle cx={x + 24} cy={y + 92} r="10" fill="#1F2937" />
                  <circle cx={x + 70} cy={y + 92} r="10" fill="#1F2937" />
                  <text x={x + 47} y={y + 58} textAnchor="middle" fontSize="48">{emoji}</text>
                </g>
              );
            })}
            {/* Glue spot for missing car */}
            <rect
              x="604"
              y={y}
              width="124"
              height="84"
              rx="16"
              fill={showAnswers ? "#DCFCE7" : "#FFFBEB"}
              stroke={showAnswers ? "#16A34A" : "#9B5DE5"}
              strokeWidth="3.5"
              strokeDasharray={showAnswers ? undefined : "8 6"}
            />
            <circle cx="634" cy={y + 92} r="10" fill="#1F2937" />
            <circle cx="698" cy={y + 92} r="10" fill="#1F2937" />
            {showAnswers ? (
              <text x="666" y={y + 58} textAnchor="middle" fontSize="48">{row.ans}</text>
            ) : (
              <text x="666" y={y + 52} textAnchor="middle" fontSize="28" fontWeight="800" fill="#9B5DE5" fontFamily={font}>?</text>
            )}
          </g>
        );
      })}

      {/* Scissors Cut Line */}
      <line x1="48" y1="684" x2="746" y2="684" stroke="#334155" strokeWidth="3" strokeDasharray="12 8" />
      <text x="66" y="676" fontSize="28">✂️</text>
      <text x="108" y="674" fontSize="14" fontWeight="800" fill="#475569" fontFamily={font}>
        CUT OUT THE MISSING TRAIN CARS
      </text>

      {shuffledAns.map((emoji, i) => {
        const x = 148 + i * 184;
        return (
          <g key={i}>
            <rect x={x} y="720" width="136" height="136" rx="22" fill="#FFFFFF" stroke="#9B5DE5" strokeWidth="3" strokeDasharray="10 7" />
            <text x={x + 68} y="808" textAnchor="middle" fontSize="66">{emoji}</text>
          </g>
        );
      })}
    </g>
  );
}
