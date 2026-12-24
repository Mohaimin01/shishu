import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "..", "..", "..", "content-packs");

// the game's real data, served from disk exactly as the static site serves it
const served = (p: string) => {
  const clean = p.replace(/^.*?\/(lexicon|quiz)\//, "$1/");
  return fs.readFileSync(path.join(root, clean), "utf8");
};
vi.stubGlobal("fetch", vi.fn(async (url: string) => {
  try { const text = served(String(url)); return { ok: true, status: 200, text: async () => text, json: async () => JSON.parse(text) }; }
  catch { return { ok: false, status: 404, text: async () => "", json: async () => ({}) }; }
}));

// in-memory stand-in for IndexedDB
const mem = new Map<string, unknown>();
vi.mock("@/lib/db", () => ({
  db: {
    garden: {
      toArray: async () => [...mem.values()],
      put: async (v: { key: string }) => { mem.set(v.key, v); },
    },
    lexicons: { toArray: async () => [] },
  },
}));
vi.mock("@/lib/audio", () => ({
  chime: vi.fn(), pop: vi.fn(), speak: vi.fn(() => true), voicesReady: async () => {}, hasVoice: () => false,
}));

import GardenPage from "@/app/garden/page";
import { useGarden } from "@/lib/gardenStore";

const settle = async (ms = 1500) => { await act(async () => { vi.advanceTimersByTime(ms); }); };
const flush = async () => { for (let i = 0; i < 12; i++) await act(async () => { await Promise.resolve(); vi.advanceTimersByTime(50); }); };

async function playRound(label: string) {
  fireEvent.click(screen.getAllByRole("button", { name: label })[0]);
  await flush();
  let guard = 0;
  while (!screen.queryByText("রাউন্ড শেষ!") && guard++ < 40) {
    await settle();
    const root = screen.getByTestId("round");
    const opts = [...root.querySelectorAll<HTMLButtonElement>(".grid button")];
    expect(opts).toHaveLength(4);
    expect(new Set(opts.map((o) => o.getAttribute("aria-label"))).size).toBe(4);
    // a child's strategy: if the answer is being shown, tap it; otherwise try the first option
    let pick = opts.find((o) => o.className.includes("glow-correct")) ?? opts[0];
    fireEvent.click(pick);
    await settle(80);
    if (screen.queryByText(/প্রায় হয়েছে|Almost/)) {          // the alien helped: tap the glowing right answer
      pick = [...root.querySelectorAll<HTMLButtonElement>(".grid button")].find((o) => o.className.includes("glow-correct"))!;
      expect(pick).toBeTruthy();
      fireEvent.click(pick);
    }
    await settle();
    const next = screen.queryByRole("button", { name: /পরেরটি/ });    // science/arts show a kind explanation
    if (next) fireEvent.click(next);
  }
  expect(screen.getByText("রাউন্ড শেষ!")).toBeTruthy();
}

beforeEach(() => {
  vi.useFakeTimers();
  mem.clear();
  localStorage.clear();
  useGarden.setState({ uiLang: "bn", target: "en", native: "bn", seeds: 0, roundsPerDay: 3, unlimitedPlay: true, day: { day: "1999-01-01", rounds: 0, seeds: 0 } });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("playing Seed Garden end to end with the real content", () => {
  it("opens Bengali-first, plays all three subjects, earns seeds, celebrates daily goal, and keeps play open", async () => {
    render(<GardenPage />);
    await flush();
    expect(screen.getByText(/বীজের বাগান/)).toBeTruthy();                       // Bengali first
    expect(screen.getByRole("button", { name: "English" })).toBeTruthy();       // switcher always visible
    expect(screen.getAllByRole("button", { name: "খেলি" })).toHaveLength(3);

    for (const [n] of [[1], [2], [3]]) {
      await playRound("খেলি");
      fireEvent.click(screen.getByRole("button", { name: "বাগানে ফিরি" }));
      await flush();
      expect(screen.getByText(/বীজের বাগান/)).toBeTruthy();
      expect(useGarden.getState().day.rounds).toBe(n);
    }
    // 3 rounds done: celebratory daily-goal message appears AND Play buttons stay enabled for unlimited learning
    for (const b of screen.getAllByRole("button", { name: "খেলি" })) expect(b.hasAttribute("disabled")).toBe(false);
    expect(screen.getByText(/আজকের লক্ষ্য পূর্ণ হয়েছে/)).toBeTruthy();
    expect(useGarden.getState().seeds).toBeGreaterThan(0);
    expect(mem.size).toBeGreaterThan(5);                                        // progress was saved

    // A 4th round can still be played without any lockout
    await playRound("খেলি");
    fireEvent.click(screen.getByRole("button", { name: "বাগানে ফিরি" }));
    await flush();
    expect(useGarden.getState().day.rounds).toBe(4);
  });

  it("allows a parent to opt in to a daily round cap when unlimitedPlay is false", async () => {
    useGarden.setState({ unlimitedPlay: false });
    render(<GardenPage />);
    await flush();

    for (const [n] of [[1], [2], [3]]) {
      await playRound("খেলি");
      fireEvent.click(screen.getByRole("button", { name: "বাগানে ফিরি" }));
      await flush();
      expect(useGarden.getState().day.rounds).toBe(n);
    }
    for (const b of screen.getAllByRole("button", { name: "খেলি" })) expect(b.hasAttribute("disabled")).toBe(true);
    expect(screen.getByText(/বাগান বিশ্রাম নিচ্ছে/)).toBeTruthy();
  });

  it("switching the app to English works at any time and the game keeps going", async () => {
    render(<GardenPage />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    await flush();
    expect(screen.getByText(/Seed Garden/)).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Play" })).toHaveLength(3);
  });

  it("learning Hindi or Spanish works too (Bengali letters shown for what a child cannot read yet)", async () => {
    for (const target of ["hi", "es", "tr"]) {
      cleanup();
      useGarden.setState({ target, seeds: 0, day: { day: "1999-01-01", rounds: 0, seeds: 0 } });
      render(<GardenPage />);
      await flush();
      fireEvent.click(screen.getAllByRole("button", { name: "খেলি" })[0]);
      await flush();
      await settle();
      const opts = [...screen.getByTestId("round").querySelectorAll<HTMLButtonElement>(".grid button")];
      expect(opts).toHaveLength(4);
      const labels = opts.map((o) => o.getAttribute("aria-label")!);
      // Hindi is written in Devanagari, which a Bengali child cannot read yet: it is shown in Bengali letters.
      // Spanish and Turkish already use letters the child has met (English), so they stay as they are.
      if (target === "hi") expect(labels.every((l) => /[\u0980-\u09FF]/.test(l) && !/[\u0900-\u097F]/.test(l))).toBe(true);
      else expect(labels.every((l) => /^[A-Za-zçğıöşüÇĞİÖŞÜáéíóúñ ]+$/.test(l))).toBe(true);
    }
  });

  it("a second visit the same day remembers the rounds already played", async () => {
    render(<GardenPage />);
    await flush();
    await playRound("খেলি");
    fireEvent.click(screen.getByRole("button", { name: "বাগানে ফিরি" }));
    await flush();
    cleanup();
    render(<GardenPage />);
    await flush();
    expect(useGarden.getState().day.rounds).toBe(1);
    expect(screen.getAllByText("💧").length).toBe(2);
  });
});
