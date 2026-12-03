"use client";

import { STAGE_EMOJI, type Plant } from "@shishu/core";

const SIZE = [0, 20, 24, 28, 34] as const;
const COLOR = { language: "#8ecae6", science: "#ffd166", arts: "#f4a6c0" } as const;

/** deterministic scatter: the same plant always grows in the same spot */
function spot(key: string, n: number): { x: number; y: number } {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  const x = 22 + ((n * 41 + (h >>> 3)) % 316);
  const y = 74 + ((h >>> 9) % 34);
  return { x, y };
}

/**
 * The child's garden as a picture. Every plant is something they remembered; thirsty plants wear a
 * little water drop (they are due for a gentle review). Stays calm: slow sway, off with reduced motion.
 */
export default function GardenScene({ plants, label }: { plants: Plant[]; label: string }) {
  const thirsty = plants.filter((p) => p.thirsty).length;
  return (
    <svg
      viewBox="0 0 360 120"
      className="w-full h-[112px] shrink-0"
      role="img"
      aria-label={`${label}: ${plants.length}${thirsty ? ` (${thirsty} 💧)` : ""}`}
    >
      <defs>
        <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f7d5a" />
          <stop offset="1" stopColor="#24503a" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="150" rx="210" ry="80" fill="#2f6a4b" opacity="0.75" />
      <ellipse cx="300" cy="150" rx="230" ry="78" fill="url(#hill)" />
      <path d="M0 112 Q90 96 180 108 T360 104 V120 H0Z" fill="#6b4a32" opacity="0.9" />
      {plants.length === 0 && (
        <g aria-hidden>
          {[110, 180, 250].map((x) => <text key={x} x={x} y={104} fontSize="18" textAnchor="middle">🫘</text>)}
        </g>
      )}
      {[...plants].sort((a, b) => spot(a.key, 0).y - spot(b.key, 0).y).map((p, n) => {
        const { x, y } = spot(p.key, n);
        return (
          <g key={p.key} aria-hidden>
            <circle cx={x} cy={y + 2} r={SIZE[p.stage] / 2.4} fill={COLOR[p.subject]} opacity="0.18" />
            <text x={x} y={y} fontSize={SIZE[p.stage]} textAnchor="middle" className="sway" style={{ animationDelay: `${(n % 7) * 0.4}s` }}>
              {STAGE_EMOJI[p.stage]}
            </text>
            {p.thirsty && <text x={x + 9} y={y - SIZE[p.stage] + 2} fontSize="11" textAnchor="middle" className="bob">💧</text>}
          </g>
        );
      })}
    </svg>
  );
}
