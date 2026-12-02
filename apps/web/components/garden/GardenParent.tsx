"use client";

import { dayKey, todayLog } from "@shishu/core";
import { useGarden } from "@/lib/gardenStore";

/** Grown-up controls for Seed Garden: how long a day of play lasts, and what happened today. */
export default function GardenParent() {
  const g = useGarden();
  const today = todayLog(g.day, dayKey());
  return (
    <section className="card" aria-label="seed garden">
      <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-3">
        Seed Garden <span className="font-bengali font-normal">· বীজের বাগান</span>
      </h2>
      <p className="text-sm text-muted mb-3">
        Rounds are 8 short questions. After the daily limit the garden rests — short, spaced practice
        works better than a long session. <span className="font-bengali">দিনে কয়েকটি ছোট রাউন্ডই যথেষ্ট।</span>
      </p>
      <label className="flex items-center justify-between gap-3">
        <span>Rounds per day <span className="font-bengali text-muted">· দিনে কয়টি রাউন্ড</span></span>
        <select
          value={g.roundsPerDay}
          onChange={(e) => g.set({ roundsPerDay: Number(e.target.value) })}
          className="min-h-[44px] rounded-xl bg-bg px-3 ring-1 ring-text/10"
        >
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <p className="text-xs text-muted mt-3">
        Today: {today.rounds} round{today.rounds === 1 ? "" : "s"} · {today.seeds} seeds · {g.seeds} seeds in total
      </p>
    </section>
  );
}
