import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import type { Plant } from "@shishu/core";

vi.mock("@/lib/db", () => ({
  db: { garden: { toArray: async () => [
    { key: "a", ease: 2.5, intervalDays: 3, dueAt: 0, reps: 2, lapses: 0, peak: 2 },
    { key: "b", ease: 2.5, intervalDays: 20, dueAt: 0, reps: 4, lapses: 0, peak: 4 },
    { key: "c", ease: 2.5, intervalDays: 0, dueAt: 0, reps: 0, lapses: 0, peak: 0 },
  ] } },
}));

import GardenScene from "@/components/garden/GardenScene";
import GardenParent from "@/components/garden/GardenParent";

afterEach(cleanup);

const plant = (n: number, stage: 1 | 2 | 3 | 4, thirsty = false): Plant => ({ key: `language:w${n}`, subject: "language", stage, thirsty });

describe("the garden picture", () => {
  it("shows one plant per remembered thing, with its growth stage", () => {
    const { container } = render(<GardenScene plants={[plant(1, 4), plant(2, 2), plant(3, 1)]} label="Garden" />);
    const text = container.textContent!;
    expect(text).toContain("🌳");
    expect(text).toContain("🌿");
    expect(text).toContain("🌱");
  });

  it("thirsty plants wear a water drop; others do not", () => {
    const { container, rerender } = render(<GardenScene plants={[plant(1, 3, true), plant(2, 3, false)]} label="Garden" />);
    expect((container.textContent!.match(/💧/g) ?? []).length).toBe(1);
    rerender(<GardenScene plants={[plant(1, 3), plant(2, 3)]} label="Garden" />);
    expect(container.textContent).not.toContain("💧");
  });

  it("an empty garden shows waiting seeds, not an error", () => {
    const { container } = render(<GardenScene plants={[]} label="Garden" />);
    expect((container.textContent!.match(/🫘/g) ?? []).length).toBe(3);
  });

  it("is described for screen readers", () => {
    render(<GardenScene plants={[plant(1, 2, true), plant(2, 3)]} label="Seed Garden" />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe("Seed Garden: 2 (1 💧)");
  });

  it("a plant always grows in the same spot", () => {
    const a = render(<GardenScene plants={[plant(7, 3)]} label="x" />).container.innerHTML;
    cleanup();
    const b = render(<GardenScene plants={[plant(7, 3)]} label="x" />).container.innerHTML;
    expect(a).toBe(b);
  });
});

describe("parent view: what has really been learned", () => {
  it("shows honest numbers from the saved memory", async () => {
    render(<GardenParent />);
    await waitFor(() => expect(screen.getByLabelText("what has been learned")).toBeTruthy());
    const box = screen.getByLabelText("what has been learned").textContent!;
    expect(box).toContain("Met: 3");
    expect(box).toContain("Remembered on a later day: 2");
    expect(box).toContain("more than a week: 1");
  });
});
