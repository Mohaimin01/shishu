import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, act, within } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/preschool",
}));

import { HUB_UI, type HubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";
import { useSettings } from "@/store";
import {
  PRESCHOOL_LANGS,
  PRESCHOOL_UI,
  isPreschoolRtl,
  preschoolScriptClass,
  preschoolSvgFontStack,
  tPreschool,
  type PreschoolLang,
  type PreschoolLocalized,
  type PreschoolUiKey,
} from "@/lib/preschoolI18n";
import {
  COLOR_SORT_ITEMS,
  COUNT_MATCH_PUZZLES,
  CUT_PLACE_BOARDS,
  FILLER_BY_LANG,
  PRESCHOOL_ARABIC_ALPHABET,
  PRESCHOOL_BANGLA_ALPHABET,
  PRESCHOOL_COLORING_TEMPLATES,
  PRESCHOOL_COLORS_DATA,
  PRESCHOOL_ENGLISH_ALPHABET,
  PRESCHOOL_GUARDIAN_GUIDES,
  PRESCHOOL_MODULES,
  PRESCHOOL_NUMBERS_1_TO_20,
  PRESCHOOL_PATTERN_PUZZLES,
  PRESCHOOL_SHAPES_DATA,
  TRACE_DRAW_SHAPES,
  WORD_HUNT_BANKS,
  WORD_HUNT_CARDS,
  WORD_HUNT_THEMES,
  buildWordHuntGrid,
  formatPreschoolSides,
  segmentGraphemes,
  type PreschoolWordHuntTheme,
} from "@/lib/preschoolData";
import PreschoolStudio from "@/components/hub/PreschoolStudio";

const ALL_LANGS: PreschoolLang[] = PRESCHOOL_LANGS.map((l) => l.code);
const PLACEHOLDER_RE = /\b(TODO|TBD|undefined|NaN|null)\b/i;

function assertLocalizedComplete(obj: PreschoolLocalized, context: string) {
  for (const lang of ALL_LANGS) {
    const val = obj[lang];
    expect(typeof val, `${context} [${lang}] should be string`).toBe("string");
    expect(val.trim().length, `${context} [${lang}] should be non-empty`).toBeGreaterThan(0);
    expect(PLACEHOLDER_RE.test(val), `${context} [${lang}] should not contain placeholders: ${val}`).toBe(
      false,
    );
  }
}

beforeEach(() => {
  localStorage.clear();
  if (typeof window.PointerEvent === "undefined") {
    Object.defineProperty(window, "PointerEvent", {
      configurable: true,
      writable: true,
      value: MouseEvent,
    });
  }
  useSettings.setState({
    lang: "en",
    activeLangs: ["en", "bn"],
    laneNames: {},
    familyWords: {},
    stage: "toddler",
    age: 3,
    sound: false,
    capMin: 0,
    showMinutes: true,
    childId: "c_preschool_test",
    learner: undefined,
    lastActivity: null,
  });
  useHubStore.setState({
    completedIds: [],
    starsBySubject: { preschool: 0, languages: 0, science: 0, arts: 0, business: 0, printables: 0 },
    bestStreak: 0,
    currentStreak: 0,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("1. 14-Language Completeness, Parity & Typography Helpers", () => {
  it("covers all 14 languages cleanly across every PRESCHOOL_UI key", () => {
    expect(ALL_LANGS).toEqual([
      "en",
      "bn",
      "ar",
      "hi",
      "ur",
      "es",
      "fr",
      "de",
      "pt",
      "ru",
      "tr",
      "id",
      "zh",
      "ja",
    ]);

    const uiKeys = Object.keys(PRESCHOOL_UI) as PreschoolUiKey[];
    expect(uiKeys.length).toBeGreaterThan(45);

    for (const key of uiKeys) {
      for (const lang of ALL_LANGS) {
        const val = tPreschool(key, lang);
        expect(typeof val).toBe("string");
        expect(val.trim().length, `PRESCHOOL_UI.${key}.${lang}`).toBeGreaterThan(0);
        expect(val, `raw key leak for ${key}.${lang}`).not.toBe(key);
        expect(PLACEHOLDER_RE.test(val), `placeholder in ${key}.${lang}: ${val}`).toBe(false);
      }
    }
  });

  it("maintains exact HUB_UI parity on the 7 shared languages", () => {
    const sharedLangs: HubLang[] = ["en", "bn", "ar", "hi", "ur", "es", "fr"];
    const pairedKeys = [
      ["preschoolTitle", "preschoolTitle"],
      ["tabLetters", "tabLetters"],
      ["tabNumbers", "tabNumbers"],
      ["tabShapesColors", "tabShapesColors"],
      ["tabPatterns", "tabPatterns"],
      ["findNext", "findNext"],
      ["hear", "hear"],
      ["next", "next"],
      ["tryAgain", "tryAgain"],
      ["greatJob", "greatJob"],
      ["tapToHear", "tapToHear"],
      ["countTogether", "countTogether"],
      ["home", "home"],
      ["streak", "streak"],
    ] as const;

    for (const [pKey, hKey] of pairedKeys) {
      for (const lang of sharedLangs) {
        expect(tPreschool(pKey, lang)).toBe(HUB_UI[hKey][lang]);
      }
    }
  });

  it("covers all 14 languages across every module, guardian guide, and dataset entry", () => {
    expect(PRESCHOOL_MODULES).toHaveLength(6);
    for (const mod of PRESCHOOL_MODULES) {
      const guide = PRESCHOOL_GUARDIAN_GUIDES[mod.id];
      assertLocalizedComplete(guide.goal, `guide.${mod.id}.goal`);
      assertLocalizedComplete(guide.howToPlay, `guide.${mod.id}.howToPlay`);
      assertLocalizedComplete(guide.prompts[0], `guide.${mod.id}.prompts[0]`);
      assertLocalizedComplete(guide.prompts[1], `guide.${mod.id}.prompts[1]`);
      assertLocalizedComplete(guide.offlineIdea, `guide.${mod.id}.offlineIdea`);
    }

    for (const letter of [
      ...PRESCHOOL_ENGLISH_ALPHABET,
      ...PRESCHOOL_BANGLA_ALPHABET,
      ...PRESCHOOL_ARABIC_ALPHABET,
    ]) {
      assertLocalizedComplete(letter.meaning, `letter.${letter.id}.meaning`);
      assertLocalizedComplete(letter.phonicsCue, `letter.${letter.id}.phonicsCue`);
    }

    expect(PRESCHOOL_NUMBERS_1_TO_20).toHaveLength(20);
    for (const n of PRESCHOOL_NUMBERS_1_TO_20) {
      assertLocalizedComplete(n.words, `number.${n.value}`);
    }

    for (const sh of PRESCHOOL_SHAPES_DATA) {
      assertLocalizedComplete(sh.name, `shape.${sh.id}.name`);
      assertLocalizedComplete(sh.desc, `shape.${sh.id}.desc`);
      for (const lang of ALL_LANGS) {
        const sides = formatPreschoolSides(sh.sides, lang);
        expect(sides.trim().length).toBeGreaterThan(0);
        expect(sides.includes("{n}")).toBe(false);
      }
    }

    for (const col of PRESCHOOL_COLORS_DATA) {
      assertLocalizedComplete(col.name, `color.${col.id}.name`);
      assertLocalizedComplete(col.example, `color.${col.id}.example`);
    }

    for (const cs of COLOR_SORT_ITEMS) {
      assertLocalizedComplete(cs.label, `colorSort.${cs.id}`);
    }

    for (const tpl of PRESCHOOL_COLORING_TEMPLATES) {
      assertLocalizedComplete(tpl.title, `coloring.${tpl.id}.title`);
      assertLocalizedComplete(tpl.prompt, `coloring.${tpl.id}.prompt`);
    }

    for (const ts of TRACE_DRAW_SHAPES) {
      assertLocalizedComplete(ts.title, `traceShape.${ts.id}.title`);
      assertLocalizedComplete(ts.prompt, `traceShape.${ts.id}.prompt`);
    }

    for (const pat of PRESCHOOL_PATTERN_PUZZLES) {
      assertLocalizedComplete(pat.hint, `pattern.${pat.id}.hint`);
    }

    for (const board of CUT_PLACE_BOARDS) {
      assertLocalizedComplete(board.title, `cutPlace.${board.id}.title`);
      for (const p of board.pieces) {
        assertLocalizedComplete(p.label, `cutPlace.${board.id}.${p.id}`);
      }
    }

    for (const th of WORD_HUNT_THEMES) {
      assertLocalizedComplete(th.label, `wordHuntTheme.${th.id}`);
    }

    for (const lang of ALL_LANGS) {
      expect(FILLER_BY_LANG[lang].length).toBeGreaterThanOrEqual(12);
      for (const cell of FILLER_BY_LANG[lang]) {
        expect(cell.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("identifies RTL for ar/ur only and resolves script & SVG font helpers", () => {
    expect(isPreschoolRtl("ar")).toBe(true);
    expect(isPreschoolRtl("ur")).toBe(true);
    for (const lang of ALL_LANGS.filter((l) => l !== "ar" && l !== "ur")) {
      expect(isPreschoolRtl(lang)).toBe(false);
    }

    expect(preschoolScriptClass("বাংলা")).toBe("font-bengali");
    expect(preschoolScriptClass("العربية")).toBe("font-arabic");
    expect(preschoolScriptClass("हिन्दी")).toBe("font-devanagari");
    expect(preschoolScriptClass("Русский")).toBe("font-cyrillic");
    expect(preschoolScriptClass("中文")).toBe("font-han");
    expect(preschoolScriptClass("にほんご")).toBe("font-kana");
    expect(preschoolScriptClass("English")).toBe("");

    expect(preschoolSvgFontStack("bn")).toContain("--font-noto-bengali");
    expect(preschoolSvgFontStack("ar")).toContain("--font-noto-arabic");
    expect(preschoolSvgFontStack("hi")).toContain("--font-noto-devanagari");
    expect(preschoolSvgFontStack("ru")).toContain("--font-noto-cyrillic");
    expect(preschoolSvgFontStack("zh")).toContain("--font-noto-han");
    expect(preschoolSvgFontStack("ja")).toContain("--font-noto-kana");
  });
});

describe("2. Word Hunt 6x6 Solvability & Grapheme Safety", () => {
  const themes: PreschoolWordHuntTheme[] = ["animals", "nature", "food"];

  it("places 100% of words across all 14 languages x 3 themes within 2–5 graphemes", () => {
    const danglingLeadingMark = /^[\u093A-\u094F\u09BC\u09BE-\u09CD\u09D7\u064B-\u065F]/;

    for (const theme of themes) {
      for (const lang of ALL_LANGS) {
        const cards = WORD_HUNT_CARDS[theme][lang];
        const words = WORD_HUNT_BANKS[theme][lang];
        expect(cards).toHaveLength(4);
        expect(words).toHaveLength(4);

        for (const w of words) {
          const g = segmentGraphemes(w);
          expect(g.length, `${theme}/${lang} "${w}" grapheme count`).toBeGreaterThanOrEqual(2);
          expect(g.length, `${theme}/${lang} "${w}" grapheme count`).toBeLessThanOrEqual(5);
        }

        const result = buildWordHuntGrid(words, lang, 6);
        expect(result.placedCount, `${theme}/${lang} placedCount`).toBe(words.length);
        expect(result.placements, `${theme}/${lang} placements`).toHaveLength(words.length);

        for (const p of result.placements) {
          if (isPreschoolRtl(lang)) {
            expect(p.dir).not.toBe("ltr");
          } else {
            expect(p.dir).not.toBe("rtl");
          }
        }

        for (const row of result.grid) {
          expect(row).toHaveLength(6);
          for (const cell of row) {
            expect(cell.trim().length).toBeGreaterThan(0);
            expect(danglingLeadingMark.test(cell), `dangling mark in ${theme}/${lang}: ${cell}`).toBe(
              false,
            );
          }
        }
      }
    }
  });

  it("keeps multi-codepoint Bengali, Hindi, and Arabic graphemes intact", () => {
    expect(segmentGraphemes("বিড়াল")).toEqual(["বি", "ড়া", "ল"]);
    expect(segmentGraphemes("बिल्ली")).toEqual(["बि", "ल्ली"]);
    expect(segmentGraphemes("سمك")).toEqual(["س", "م", "ك"]);
  });
});

describe("3. Language Switching & Hub Sync Precedence", () => {
  it("updates student modules, RTL dir, and Guardian Guide across all 14 languages without raw keys or empty labels", () => {
    const { container } = render(<PreschoolStudio />);
    const select = screen.getByLabelText("Language") as HTMLSelectElement;
    expect(select.querySelectorAll("option")).toHaveLength(14);

    // Expand Guardian Guide first so we observe live translation updates
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("guardianGuideTitle", "en")) }));

    for (const { code } of PRESCHOOL_LANGS) {
      const rtl = isPreschoolRtl(code);
      fireEvent.change(select, { target: { value: code } });
      expect(container.querySelector(`[dir="${rtl ? "rtl" : "ltr"}"]`)).toBeTruthy();

      const heading = screen.getByRole("heading", { level: 1 });
      const expectedTitle = tPreschool("preschoolTitle", code);
      expect(heading).toHaveTextContent(expectedTitle);
      expect(expectedTitle.trim().length).toBeGreaterThan(0);
      expect(expectedTitle).not.toBe("preschoolTitle");

      // Verify all 6 student module tabs render non-empty localized labels without raw keys
      const nav = screen.getByRole("navigation", { name: "Preschool sections" });
      for (const mod of PRESCHOOL_MODULES) {
        const tabText = tPreschool(mod.tabKey, code);
        expect(tabText.trim().length).toBeGreaterThan(0);
        expect(tabText).not.toBe(mod.tabKey);
        expect(within(nav).getByRole("button", { name: new RegExp(tabText) })).toBeInTheDocument();
      }

      // Verify Guardian Guide updates in lockstep with no raw keys
      const guide = PRESCHOOL_GUARDIAN_GUIDES.letters;
      expect(screen.getByText(guide.goal[code])).toBeInTheDocument();
      expect(screen.getByText(guide.howToPlay[code])).toBeInTheDocument();
      expect(screen.getAllByText(guide.offlineIdea[code]).length).toBeGreaterThan(0);
    }
  });

  it("syncs shishu-explore-lang and shishu-preschool-lang with deterministic precedence", () => {
    localStorage.setItem("shishu-explore-lang", "bn");
    const { unmount } = render(<PreschoolStudio />);
    const select = screen.getByLabelText("Language") as HTMLSelectElement;
    expect(select.value).toBe("bn");

    // Switching to Preschool-only language keeps shishu-explore-lang intact
    fireEvent.change(select, { target: { value: "ja" } });
    expect(localStorage.getItem("shishu-preschool-lang")).toBe("ja");
    expect(localStorage.getItem("shishu-explore-lang")).toBe("bn");

    // External shishu-hub-lang event clears shishu-preschool-lang and adopts Hub lang
    act(() => {
      window.dispatchEvent(new CustomEvent("shishu-hub-lang", { detail: "ar" }));
    });
    expect(select.value).toBe("ar");
    expect(localStorage.getItem("shishu-preschool-lang")).toBeNull();

    // Switching directly to a 7-language Hub code writes shishu-explore-lang
    fireEvent.change(select, { target: { value: "fr" } });
    expect(localStorage.getItem("shishu-explore-lang")).toBe("fr");
    expect(localStorage.getItem("shishu-preschool-lang")).toBeNull();
    unmount();
  });
});

describe("4. All 6 Interactive Student Modules & Guardian Guidance", () => {
  it("supports Letters (Explore & Trace), Numbers (1–20, Count & Match, Trace), Shapes & Colors (Explore & Color Sort), Drawing & Coloring, Patterns & Cut-Place, Word Hunt, and Guardian Guide toggle", () => {
    const { container } = render(<PreschoolStudio />);

    // Guardian Guide starts collapsed and expands cleanly
    const guideBtn = screen.getByRole("button", {
      name: new RegExp(tPreschool("guardianGuideTitle", "en")),
    });
    expect(guideBtn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(guideBtn);
    expect(guideBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(PRESCHOOL_GUARDIAN_GUIDES.letters.offlineIdea.en)).toBeInTheDocument();

    // Module 1: Letters (Explore & Trace)
    fireEvent.click(screen.getByRole("button", { name: tPreschool("scriptBn", "en") }));
    expect(screen.getAllByText("অজগর").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: tPreschool("subTraceLetter", "en") }));
    const letterCanvas = container.querySelector("canvas") as HTMLCanvasElement;
    expect(letterCanvas).toBeTruthy();
    fireEvent.pointerDown(letterCanvas, { clientX: 20, clientY: 20, pointerId: 1 });
    fireEvent.pointerMove(letterCanvas, { clientX: 90, clientY: 90, pointerId: 1 });
    fireEvent.pointerUp(letterCanvas, { clientX: 90, clientY: 90, pointerId: 1 });
    expect(screen.getByRole("status")).toHaveTextContent(tPreschool("greatJob", "en"));
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("clear", "en")) }));

    // Module 2: Numbers (Tap & Count, Count & Match, Trace)
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("tabNumbers", "en")) }));
    expect(screen.getByText(/3 — Three/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "count item 1" }));
    fireEvent.click(screen.getByRole("button", { name: "count item 2" }));
    fireEvent.click(screen.getByRole("button", { name: "count item 3" }));
    expect(screen.getByRole("status")).toHaveTextContent(tPreschool("greatJob", "en"));

    fireEvent.click(screen.getByRole("button", { name: tPreschool("subCountMatch", "en") }));
    const firstMatchPuzzle = COUNT_MATCH_PUZZLES[0];
    fireEvent.click(screen.getByRole("button", { name: String(firstMatchPuzzle.count) }));
    expect(screen.getByRole("status")).toHaveTextContent(tPreschool("greatJob", "en"));

    fireEvent.click(screen.getByRole("button", { name: tPreschool("subTraceNumber", "en") }));
    expect(container.querySelector("canvas")).toBeTruthy();

    // Module 3: Shapes & Colors (Explore & Color Sort)
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("tabShapesColors", "en")) }));
    expect(screen.getAllByText("Circle").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Curved shape").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("button", { name: /Triangle/ }));
    expect(screen.getAllByText("3 sides").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: tPreschool("subColorSort", "en") }));
    const firstColorItem = COLOR_SORT_ITEMS[0];
    const targetColorName = PRESCHOOL_COLORS_DATA.find((c) => c.id === firstColorItem.colorId)!.name.en;
    fireEvent.click(screen.getByRole("button", { name: targetColorName }));
    expect(screen.getByRole("status")).toHaveTextContent(tPreschool("greatJob", "en"));

    // Module 4: Drawing & Coloring (Tap to Color & Trace Draw)
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("tabColoring", "en")) }));
    const colorRegions = container.querySelectorAll('svg [role="button"]');
    expect(colorRegions.length).toBeGreaterThan(0);
    fireEvent.click(colorRegions[0]);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("reset", "en")) }));

    fireEvent.click(screen.getByRole("button", { name: tPreschool("subTraceDraw", "en") }));
    expect(container.querySelector("canvas")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /House/ }));
    expect(screen.getByText(TRACE_DRAW_SHAPES[2].prompt.en)).toBeInTheDocument();

    // Module 5: Patterns & Logic (What Comes Next & Cut & Place)
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("tabPatterns", "en")) }));
    expect(screen.getByText(tPreschool("findNext", "en"))).toBeInTheDocument();
    const firstPattern = PRESCHOOL_PATTERN_PUZZLES[0];
    fireEvent.click(screen.getByRole("button", { name: firstPattern.options[firstPattern.answerIndex] }));
    expect(screen.getByRole("status")).toHaveTextContent(tPreschool("greatJob", "en"));

    fireEvent.click(screen.getByRole("button", { name: tPreschool("subCutPlace", "en") }));
    const shapesBoard = CUT_PLACE_BOARDS[0];
    for (const piece of shapesBoard.pieces) {
      fireEvent.click(screen.getByRole("button", { name: piece.label.en }));
      fireEvent.click(screen.getByRole("button", { name: `${piece.label.en} slot` }));
    }
    expect(screen.getByRole("status")).toHaveTextContent(tPreschool("greatJob", "en"));

    // Module 6: Word Hunt (6x6 Grid interaction & Hint)
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("tabWordHunt", "en")) }));
    const whResult = buildWordHuntGrid(WORD_HUNT_BANKS.animals.en, "en", 6);
    const firstWord = whResult.placements[0];
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("hint", "en")) }));
    for (const cellKey of firstWord.cells) {
      const cellBtn = container.querySelector(`[data-cell="${cellKey}"]`) as HTMLElement;
      expect(cellBtn).toBeTruthy();
      fireEvent.click(cellBtn);
    }
    expect(screen.getByText(/1 \/ 4/)).toBeInTheDocument();
  });

  it("WordHuntActivity resets found/selected state on mid-puzzle language switch", () => {
    const { container } = render(<PreschoolStudio />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("tabWordHunt", "en")) }));

    // Find 1 English word in animals theme
    const enResult = buildWordHuntGrid(WORD_HUNT_BANKS.animals.en, "en", 6);
    for (const cellKey of enResult.placements[0].cells) {
      fireEvent.click(container.querySelector(`[data-cell="${cellKey}"]`) as HTMLElement);
    }
    expect(screen.getByText(/1 \/ 4/)).toBeInTheDocument();
    expect(container.querySelectorAll('[data-found="true"]').length).toBeGreaterThan(0);

    // Switch language to Bengali mid-puzzle -> counter resets to 0 / 4 and foundCells clear
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "bn" } });
    expect(screen.getByText(/0 \/ 4/)).toBeInTheDocument();
    expect(container.querySelectorAll('[data-found="true"]').length).toBe(0);
    expect(screen.queryByText(tPreschool("foundAllWords", "bn"))).not.toBeInTheDocument();

    // Finding 3 of 4 Bengali words should NOT falsely trigger foundAllWords
    const bnResult = buildWordHuntGrid(WORD_HUNT_BANKS.animals.bn, "bn", 6);
    for (let i = 0; i < 3; i += 1) {
      for (const cellKey of bnResult.placements[i].cells) {
        const btn = container.querySelector(`[data-cell="${cellKey}"]`) as HTMLElement;
        if (btn.getAttribute("data-found") !== "true") {
          fireEvent.click(btn);
        }
      }
    }
    expect(screen.getByText(/3 \/ 4/)).toBeInTheDocument();
    expect(screen.queryByText(tPreschool("foundAllWords", "bn"))).not.toBeInTheDocument();
  });

  it("WordHuntActivity handles overlapping shared cells both when re-tapped and when skipped", () => {
    const { container } = render(<PreschoolStudio />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("tabWordHunt", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: new RegExp(WORD_HUNT_THEMES[1].label.en) }));

    const natureResult = buildWordHuntGrid(WORD_HUNT_BANKS.nature.en, "en", 6);
    const starPlacement = natureResult.placements.find((p) => p.word === "STAR")!;
    const treePlacement = natureResult.placements.find((p) => p.word === "TREE")!;
    const sharedCells = starPlacement.cells.filter((c) => treePlacement.cells.includes(c));
    expect(sharedCells.length).toBeGreaterThan(0);

    // 1) Find STAR first
    for (const cellKey of starPlacement.cells) {
      fireEvent.click(container.querySelector(`[data-cell="${cellKey}"]`) as HTMLElement);
    }
    expect(screen.getByText(/1 \/ 4/)).toBeInTheDocument();

    // 2) Tapping the shared cell shows active selection (data-selected="true") and completes TREE
    const sharedBtn = container.querySelector(`[data-cell="${sharedCells[0]}"]`) as HTMLElement;
    fireEvent.click(sharedBtn);
    expect(sharedBtn.getAttribute("data-selected")).toBe("true");
    for (const cellKey of treePlacement.cells) {
      if (!sharedCells.includes(cellKey)) {
        fireEvent.click(container.querySelector(`[data-cell="${cellKey}"]`) as HTMLElement);
      }
    }
    expect(screen.getByText(/2 \/ 4/)).toBeInTheDocument();

    // 3) Reset, find STAR again, and skip the already-found shared cell -> TREE still completes
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("reset", "en")) }));
    expect(screen.getByText(/0 \/ 4/)).toBeInTheDocument();
    for (const cellKey of starPlacement.cells) {
      fireEvent.click(container.querySelector(`[data-cell="${cellKey}"]`) as HTMLElement);
    }
    for (const cellKey of treePlacement.cells) {
      if (!sharedCells.includes(cellKey)) {
        fireEvent.click(container.querySelector(`[data-cell="${cellKey}"]`) as HTMLElement);
      }
    }
    expect(screen.getByText(/2 \/ 4/)).toBeInTheDocument();
  });
});

describe("5. Printable Worksheets & Print Chrome Isolation", () => {
  it("keeps .preschool-print-sheet hidden print:block in Play mode and renders clean A4 SVG in Preview mode with RTL and print()", () => {
    const printSpy = vi.fn();
    Object.defineProperty(window, "print", { configurable: true, writable: true, value: printSpy });

    const { container } = render(<PreschoolStudio />);

    // Play mode: worksheet is still in DOM with hidden print:block so Ctrl+P never prints blank
    const sheetPlay = container.querySelector(".preschool-print-sheet");
    expect(sheetPlay).toBeTruthy();
    expect(sheetPlay?.className).toContain("hidden");
    expect(sheetPlay?.className).toContain("print:block");

    // Interactive chrome carries print:hidden
    const header = container.querySelector("header");
    expect(header?.className).toContain("print:hidden");

    // Open Worksheet Preview
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("printWorksheet", "en")) }));
    const sheetPreview = container.querySelector(".preschool-print-sheet");
    expect(sheetPreview?.classList.contains("block")).toBe(true);
    expect(sheetPreview?.classList.contains("hidden")).toBe(false);

    const svg = sheetPreview?.querySelector('svg[viewBox="0 0 794 1123"]');
    expect(svg).toBeTruthy();
    expect(svg?.getAttribute("direction")).toBe("ltr");
    expect(svg?.textContent).toContain(`${tPreschool("nameLabel", "en")}:`);
    expect(svg?.textContent).toContain(`${tPreschool("dateLabel", "en")}:`);
    expect(svg?.textContent).toContain(
      PRESCHOOL_GUARDIAN_GUIDES.letters.offlineIdea.en.slice(0, 36),
    );

    // Click Print Now -> triggers window.print()
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("printNow", "en")) }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    // Switch to Arabic and verify RTL worksheet SVG direction + localized Name/Date + Guardian tip
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "ar" } });
    const arSvg = container.querySelector('.preschool-print-sheet svg[viewBox="0 0 794 1123"]');
    expect(arSvg?.getAttribute("direction")).toBe("rtl");
    expect(arSvg?.textContent).toContain(`${tPreschool("nameLabel", "ar")}:`);
    expect(arSvg?.textContent).toContain(`${tPreschool("dateLabel", "ar")}:`);
    expect(arSvg?.textContent).toContain(
      PRESCHOOL_GUARDIAN_GUIDES.letters.offlineIdea.ar.slice(0, 24),
    );

    // Back to Play on Numbers tab + beforeprint renders Numbers worksheet cleanly
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("backToPlay", "ar")) }));
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "en" } });
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("tabNumbers", "en")) }));
    act(() => {
      window.dispatchEvent(new Event("beforeprint"));
    });
    const numSvg = container.querySelector('.preschool-print-sheet svg[viewBox="0 0 794 1123"]');
    expect(numSvg?.textContent).toContain(tPreschool("tabNumbers", "en"));
    expect(numSvg?.textContent).toContain(
      PRESCHOOL_GUARDIAN_GUIDES.numbers.offlineIdea.en.slice(0, 36),
    );
    act(() => {
      window.dispatchEvent(new Event("afterprint"));
    });
  });

  it("renders all 6 printable worksheets cleanly in both LTR (en) and RTL (ar, ur) with no UI chrome inside the sheet", () => {
    const { container } = render(<PreschoolStudio />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tPreschool("printWorksheet", "en")) }));

    const testLangs: { code: PreschoolLang; dir: "ltr" | "rtl" }[] = [
      { code: "en", dir: "ltr" },
      { code: "ar", dir: "rtl" },
      { code: "ur", dir: "rtl" },
    ];

    for (const { code, dir } of testLangs) {
      fireEvent.change(screen.getByLabelText("Language"), { target: { value: code } });

      for (const mod of PRESCHOOL_MODULES) {
        const modTabLabel = tPreschool(mod.tabKey, code);
        const switcherButtons = screen.getAllByRole("button", { name: new RegExp(modTabLabel) });
        // Click the worksheet preview module selector button (last match, inside preview toolbar)
        fireEvent.click(switcherButtons[switcherButtons.length - 1]);

        const sheet = container.querySelector(".preschool-print-sheet");
        expect(sheet, `${code}/${mod.id} sheet exists`).toBeTruthy();
        expect(sheet?.classList.contains("block")).toBe(true);
        // Zero interactive navigation/button/select chrome inside printed sheet container
        expect(sheet?.querySelectorAll("button, nav, select").length).toBe(0);

        const svg = sheet?.querySelector('svg[viewBox="0 0 794 1123"]');
        expect(svg, `${code}/${mod.id} A4 SVG exists`).toBeTruthy();
        expect(svg?.getAttribute("direction")).toBe(dir);
        expect(svg?.textContent).toContain(`${tPreschool("nameLabel", code)}:`);
        expect(svg?.textContent).toContain(`${tPreschool("dateLabel", code)}:`);
        expect(svg?.textContent).toContain(modTabLabel);
        expect(svg?.textContent).toContain(
          PRESCHOOL_GUARDIAN_GUIDES[mod.id].offlineIdea[code].slice(0, 24),
        );
      }
    }
  });
});
