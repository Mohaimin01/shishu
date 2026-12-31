import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import MegaWorksheetSvg from "@/components/printables/MegaWorksheetSvg";
import PrintablesStudio from "@/components/printables/PrintablesStudio";
import { PRESCHOOL_LANGS } from "@/lib/preschoolI18n";
import {
  buildSeededMaze,
  buildSeededWordSearch,
  FULL_BANGLA_ALPHABET,
  TOTAL_WORKSHEET_COUNT,
  WORKSHEET_CATEGORIES,
  WORKSHEET_COUNTS_BY_CATEGORY,
  WORKSHEET_LIBRARY,
} from "@/lib/worksheetLibrary";

describe("Mega Worksheet Library", () => {
  it("contains over 1,000 uniquely identified worksheets across all 10 categories", () => {
    expect(WORKSHEET_CATEGORIES).toHaveLength(10);
    expect(TOTAL_WORKSHEET_COUNT).toBeGreaterThanOrEqual(1050);
    expect(WORKSHEET_LIBRARY.length).toBe(TOTAL_WORKSHEET_COUNT);

    const ids = new Set<string>();
    for (const w of WORKSHEET_LIBRARY) {
      expect(ids.has(w.id)).toBe(false);
      ids.add(w.id);
    }

    for (const cat of WORKSHEET_CATEGORIES) {
      expect(WORKSHEET_COUNTS_BY_CATEGORY[cat.id]).toBeGreaterThanOrEqual(80);
    }
    expect(FULL_BANGLA_ALPHABET).toHaveLength(50);
  });

  it("provides complete non-empty 14-language localization for every entry and category", () => {
    const langCodes = PRESCHOOL_LANGS.map((l) => l.code);
    expect(langCodes).toHaveLength(14);

    for (const cat of WORKSHEET_CATEGORIES) {
      for (const code of langCodes) {
        expect(cat.label[code].trim().length).toBeGreaterThan(0);
        expect(cat.shortDesc[code].trim().length).toBeGreaterThan(0);
        expect(cat.guardianTip[code].trim().length).toBeGreaterThan(0);
      }
    }

    for (const w of WORKSHEET_LIBRARY) {
      for (const code of langCodes) {
        expect(w.title[code].trim().length).toBeGreaterThan(0);
        expect(w.instruction[code].trim().length).toBeGreaterThan(0);
        expect(w.guardianTip[code].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("generates deterministic solvable word search grids and mazes", () => {
    const g1 = buildSeededWordSearch("animals", "en", 42, "medium");
    const g2 = buildSeededWordSearch("animals", "en", 42, "medium");
    expect(g1).toEqual(g2);
    expect(g1.placements.length).toBeGreaterThanOrEqual(2);

    const bn = buildSeededWordSearch("colors", "bn", 99, "easy");
    expect(bn.cells).toHaveLength(5);

    const maze = buildSeededMaze(123, 6, 6);
    expect(maze.solution[0]).toEqual([0, 0]);
    expect(maze.solution[maze.solution.length - 1]).toEqual([5, 5]);
    expect(maze.solution.length).toBeGreaterThanOrEqual(11);
  });

  it("renders MegaWorksheetSvg cleanly for every category in LTR and RTL with answer keys", () => {
    for (const cat of WORKSHEET_CATEGORIES) {
      const sample = WORKSHEET_LIBRARY.find((w) => w.category === cat.id)!;
      const { container, unmount } = render(
        <MegaWorksheetSvg entry={sample} lang={cat.id === "arabic-script" ? "ar" : "en"} showAnswers />,
      );
      expect(container.querySelector("svg")).not.toBeNull();
      expect(container.querySelector("svg")?.getAttribute("viewBox")).toBe("0 0 794 1123");
      unmount();
    }

    // Verify all 4 rich Cut & Glue assembly subtypes (Build-a-Craft, 4x4 Picture Sudoku, Build-a-Scene, Pattern Train)
    for (const subtype of ["cut-shapes", "cut-animals", "cut-size", "cut-pattern"] as const) {
      const sample = WORKSHEET_LIBRARY.find((w) => w.subtype === subtype)!;
      const { container, unmount } = render(<MegaWorksheetSvg entry={sample} lang="en" showAnswers={false} />);
      expect(container.querySelector("svg")).not.toBeNull();
      unmount();
      const ans = render(<MegaWorksheetSvg entry={sample} lang="en" showAnswers />);
      expect(ans.container.querySelector("svg")).not.toBeNull();
      ans.unmount();
    }
  });

  it("supports browsing, filtering, previewing, and pack selection in PrintablesStudio", () => {
    render(<PrintablesStudio />);

    expect(screen.getByText(/Mega Worksheet Library/i)).toBeTruthy();
    expect(screen.getAllByText(/1,050/i).length).toBeGreaterThanOrEqual(1);

    // Filter to Numbers & Counting
    fireEvent.click(screen.getByRole("button", { name: /Numbers & Counting/i }));
    expect(screen.getAllByText(/160/).length).toBeGreaterThanOrEqual(1);

    // Open first worksheet preview
    const openButtons = screen.getAllByRole("button", { name: /^Open$/i });
    fireEvent.click(openButtons[0]);
    expect(screen.getByRole("button", { name: /Back to Library/i })).toBeTruthy();
    expect(screen.getByRole("img")).toBeTruthy();

    // Switch language to Arabic (RTL)
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "ar" } });
    expect(screen.getByRole("main").getAttribute("dir")).toBe("rtl");
  });
});
