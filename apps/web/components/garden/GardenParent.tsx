"use client";

import { useEffect, useState } from "react";
import { dayKey, learningEvidence, todayLog, type Evidence } from "@shishu/core";
import { loadStates } from "@/lib/gardenData";
import { useGarden } from "@/lib/gardenStore";

/** Grown-up controls for Seed Garden: how long a day of play lasts, and what happened today. */
export default function GardenParent() {
  const g = useGarden();
  const today = todayLog(g.day, dayKey());
  const [ev, setEv] = useState<Evidence | null>(null);
  useEffect(() => { void loadStates().then((s) => setEv(learningEvidence(s))); }, []);
  return (
    <section className="card" aria-label="seed garden">
      <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-3">
        Seed Garden <span className="font-bengali font-normal">· বীজের বাগান</span>
      </h2>
      <p className="text-sm text-muted mb-3">
        Rounds are 8 short questions. Celebrate reaching the daily round goal while keeping unlimited
        exploration open. <span className="font-bengali">দিনে ছোট ছোট রাউন্ডে শেখা আনন্দের হয়।</span>
      </p>
      <label className="flex items-center justify-between gap-3 mb-2">
        <span>Daily goal rounds <span className="font-bengali text-muted">· দৈনিক লক্ষ্য</span></span>
        <select
          value={g.roundsPerDay}
          onChange={(e) => g.set({ roundsPerDay: Number(e.target.value) })}
          className="min-h-[44px] rounded-xl bg-bg px-3 ring-1 ring-text/10"
        >
          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <label className="flex items-center justify-between gap-3">
        <span>Unlimited play after goal <span className="font-bengali text-muted">· সীমাহীন খেলা</span></span>
        <input
          type="checkbox"
          checked={g.unlimitedPlay}
          onChange={(e) => g.set({ unlimitedPlay: e.target.checked })}
          className="w-5 h-5 accent-primary"
        />
      </label>
      {ev && (
        <div className="mt-3 rounded-2xl bg-bg px-3 py-2 text-sm" aria-label="what has been learned">
          <p className="font-semibold mb-1">What has really been learned <span className="font-bengali font-normal text-muted">· সত্যিকারের শেখা</span></p>
          <ul className="grid gap-0.5 text-muted">
            <li>🫘 Met: <b className="text-text">{ev.met}</b></li>
            <li>🌿 Remembered on a later day: <b className="text-text">{ev.remembered}</b></li>
            <li>🌼 Remembered after several days: <b className="text-text">{ev.strong}</b></li>
            <li>🌳 Remembered after more than a week: <b className="text-text">{ev.trees}</b></li>
          </ul>
          <p className="text-xs text-muted mt-1">Numbers that rise over weeks mean real learning, not just playing.</p>
        </div>
      )}
      <p className="text-xs text-muted mt-3">
        Today: {today.rounds} round{today.rounds === 1 ? "" : "s"} · {today.seeds} seeds · {g.seeds} seeds in total
      </p>
    </section>
  );
}
