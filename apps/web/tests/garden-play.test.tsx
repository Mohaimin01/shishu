import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import type { CardState, Item } from "@shishu/core";

const speakMock = vi.fn(() => true);
vi.mock("@/lib/audio", () => ({ chime: vi.fn(), pop: vi.fn(), speak: (...a: unknown[]) => (speakMock as (...x: unknown[]) => boolean)(...a) }));
vi.mock("@/lib/gardenData", () => ({ saveState: vi.fn(async () => {}) }));

import Round from "@/components/garden/Round";

const words = ["water", "sun", "moon", "tree", "book", "home", "fish", "bird", "rice", "milk", "star", "rain"];
const items: Item[] = words.map((w, n) => ({
  key: `language:t${n}`, subject: "language", pool: "noun", prompt: `bn-${w}`, emoji: "🙂",
  answer: { id: "a", label: w },
}));
const correctFor = (prompt: string) => items.find((i) => i.prompt === prompt)!.answer.label;

function setup(states: Record<string, CardState> = {}) {
  const onFinish = vi.fn();
  const onExit = vi.fn();
  render(<Round subject="language" items={items} states={states} uiLang="en" canHear={false} baseSeeds={10} onFinish={onFinish} onExit={onExit} />);
  return { onFinish, onExit };
}
const settle = async () => { await act(async () => { vi.advanceTimersByTime(1500); }); };
const prompt = () => screen.getByRole("heading", { level: 1 }).textContent!;
const optionButtons = () => screen.getAllByRole("button").filter((b) => words.includes(b.getAttribute("aria-label") ?? ""));

beforeEach(() => { vi.useFakeTimers(); speakMock.mockClear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("Seed Garden round — played start to finish", () => {
  it("first meeting: new words are shown with the answer highlighted, then asked again; right answers earn seeds", async () => {
    const { onFinish } = setup();
    let guard = 0;
    const seen: string[] = [];
    while (!screen.queryByText("Round complete!") && guard++ < 30) {
      await settle();
      const p = prompt();
      seen.push(p);
      const opts = optionButtons();
      expect(opts).toHaveLength(4);
      expect(new Set(opts.map((o) => o.getAttribute("aria-label"))).size).toBe(4);
      const right = opts.find((o) => o.getAttribute("aria-label") === correctFor(p))!;
      if (seen.filter((x) => x === p).length === 1) expect(right.className).toContain("glow-correct"); // 1st meeting: answer shown
      fireEvent.click(right);
      await settle();
    }
    expect(screen.getByText("Round complete!")).toBeTruthy();
    expect(seen).toHaveLength(8);                          // 4 new words × (teach + recall)
    expect(new Set(seen).size).toBe(4);
    expect(onFinish).toHaveBeenCalledWith(4);               // seeds only for the 4 RECALLS, none for being shown
  });

  it("a wrong tap: alien helps, nothing is lost, the word returns once, and seeds only for what was recalled", async () => {
    const { onFinish } = setup();
    let guard = 0;
    let stumbled = false;
    let rounds = 0;
    while (!screen.queryByText("Round complete!") && guard++ < 40) {
      await settle();
      const p = prompt();
      rounds++;
      const opts = optionButtons();
      const right = opts.find((o) => o.getAttribute("aria-label") === correctFor(p))!;
      const isRecall = rounds > 4 && !stumbled;
      if (isRecall) {                      // fail the first recall question on purpose
        stumbled = true;
        const bad = opts.find((o) => o !== right)!;
        fireEvent.click(bad);
        await act(async () => { vi.advanceTimersByTime(50); });
        expect(screen.getByText(/Almost! The answer is/)).toBeTruthy();   // kind, not red
        expect(bad.className).toContain("dim-option");
        expect(right.className).toContain("glow-correct");
        expect(bad.hasAttribute("disabled")).toBe(true);
        expect(speakMock).not.toHaveBeenCalledWith(undefined, undefined);
      }
      fireEvent.click(right);
      await settle();
    }
    expect(screen.getByText("Round complete!")).toBeTruthy();
    expect(onFinish).toHaveBeenCalledWith(3);               // 3 first-try recalls; the stumble costs nothing
    expect(rounds).toBe(9);                                 // 8 planned + 1 gentle retry
  });

  it("remembering something due earns double: due items are asked first", async () => {
    const states: Record<string, CardState> = {};
    for (let n = 0; n < 4; n++) states[`language:t${n}`] = { key: `language:t${n}`, ease: 2.5, intervalDays: 1, dueAt: Date.now() - 1000, reps: 1, lapses: 0, peak: 1 };
    const { onFinish } = setup(states);
    let guard = 0;
    while (!screen.queryByText("Round complete!") && guard++ < 30) {
      await settle();
      const right = optionButtons().find((o) => o.getAttribute("aria-label") === correctFor(prompt()))!;
      fireEvent.click(right);
      await settle();
    }
    // 4 reviews (2 seeds each) + 2 new words taught then recalled (1 seed each)
    expect(onFinish).toHaveBeenCalledWith(4 * 2 + 2);
  });

  it("options only appear after a short pause, so a child cannot tap on reflex", async () => {
    setup();
    const grid = screen.getByTestId("round").querySelector(".grid")!;
    expect(grid.className).toContain("opacity-0");
    await settle();
    expect(grid.className).toContain("opacity-100");
  });

  it("the whole screen is one fixed, non-scrolling page", () => {
    setup();
    const root = screen.getByTestId("round");
    expect(root.className).toContain("fixed inset-0");
    expect(root.className).toContain("overflow-hidden");
  });

  it("the close button leaves the round without a fuss", async () => {
    const { onExit } = setup();
    fireEvent.click(screen.getByLabelText("Close"));
    expect(onExit).toHaveBeenCalled();
  });
});
