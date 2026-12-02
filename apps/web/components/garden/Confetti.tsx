"use client";

const COLORS = ["#7fe3a8", "#ffd166", "#8ecae6", "#f4a6c0", "#c3b1ff"];
const calm = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** A short, small burst — a pat on the back, not a slot machine. Not shown when motion is reduced. */
export default function Confetti({ burst }: { burst: number }) {
  if (burst === 0 || calm()) return null;
  return (
    <div key={burst} aria-hidden className="pointer-events-none absolute inset-x-0 top-24 h-40 overflow-hidden">
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={i}
          className="confetti-bit"
          style={{
            left: `${10 + ((i * 53) % 80)}%`,
            background: COLORS[i % COLORS.length],
            animationDelay: `${(i % 6) * 40}ms`,
            ["--dx" as string]: `${((i % 7) - 3) * 14}px`,
            ["--rot" as string]: `${(i % 2 ? 1 : -1) * (180 + i * 20)}deg`,
          }}
        />
      ))}
    </div>
  );
}
