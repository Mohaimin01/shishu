import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";

const mockPush = vi.fn();
let mockSearchParams = new URLSearchParams("lang=en&stage=toddler&type=sentence-strip&item=p-water-please");
const mockTodayMinutes = vi.fn(async () => 0);
const mockAddMinutes = vi.fn(async (..._args: unknown[]) => {});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => mockSearchParams,
  usePathname: () => "/",
}));

vi.mock("@/lib/db", () => ({
  db: {
    packs: { toArray: async () => [] },
    progress: { get: async () => undefined, toArray: async () => [], put: async () => {} },
    sessions: { get: async () => undefined, put: async () => {} },
    lanelog: { get: async () => undefined, put: async () => {}, where: () => ({ equals: () => ({ toArray: async () => [] }) }) },
  },
  entryId: (childId: string, lang: string, skill: string, itemId: string) => `${childId}:${lang}:${skill}:${itemId}`,
  todayMinutes: () => mockTodayMinutes(),
  addMinutes: (...args: unknown[]) => mockAddMinutes(...args),
  localDay: () => "2026-12-24",
}));

import { useSettings } from "@/store";
import { useGarden } from "@/lib/gardenStore";
import { useGamify } from "@/lib/gamify";
import { useHubStore } from "@/lib/hubStore";
import { pickBestVoice, speak } from "@/lib/audio";
import { HUB_LANGS, HUB_UI, isRtl, tHub, type HubLang, type HubUiKey } from "@/lib/hubI18n";
import Home from "@/app/page";
import PlayPage from "@/app/play/page";
import PreschoolPage from "@/app/preschool/page";
import LanguagesPage from "@/app/languages/page";
import ArtsPage from "@/app/arts/page";
import BusinessPage from "@/app/business/page";
import PrintablesPage from "@/app/printables/page";

function fakeVoice(name: string, lang: string, localService = true): SpeechSynthesisVoice {
  return {
    name,
    lang,
    localService,
    default: false,
    voiceURI: name,
  } as SpeechSynthesisVoice;
}

function resetStores() {
  localStorage.clear();
  mockPush.mockReset();
  mockTodayMinutes.mockReset();
  mockTodayMinutes.mockResolvedValue(0);
  mockAddMinutes.mockReset();
  mockSearchParams = new URLSearchParams("lang=en&stage=toddler&type=sentence-strip&item=p-water-please");

  useSettings.setState({
    lang: "en",
    activeLangs: ["en", "bn"],
    laneNames: {},
    familyWords: {},
    stage: "toddler",
    age: 3,
    sound: true,
    capMin: 0,
    showMinutes: true,
    childId: "c_test",
    learner: undefined,
    lastActivity: null,
  });
  useGarden.setState({
    uiLang: "bn",
    target: "en",
    native: "bn",
    seeds: 0,
    roundsPerDay: 3,
    unlimitedPlay: true,
    day: { day: "2026-12-24", rounds: 0, seeds: 0 },
  });
  useGamify.setState({ xp: 0, streak: 0, bestStreak: 0, lastDay: null, gapDays: 0 });
  useHubStore.setState({
    completedIds: [],
    starsBySubject: { preschool: 0, languages: 0, science: 0, arts: 0, business: 0, printables: 0 },
    bestStreak: 0,
    currentStreak: 0,
  });
}

beforeEach(() => {
  resetStores();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Restriction removal & unlimited play defaults", () => {
  it("defaults useSettings capMin to 0 and migrates v3 capMin: 15 -> 0", () => {
    expect(useSettings.getState().capMin).toBe(0);

    const migrate = useSettings.persist.getOptions().migrate!;
    const migrated15 = migrate({ capMin: 15, activeLangs: ["en", "bn"] }, 3) as { capMin: number };
    expect(migrated15.capMin).toBe(0);

    const migratedUndef = migrate({ activeLangs: ["en"] }, 3) as { capMin: number };
    expect(migratedUndef.capMin).toBe(0);

    // Explicit custom parent cap is respected
    const migratedCustom = migrate({ capMin: 45, activeLangs: ["en", "bn"] }, 3) as { capMin: number };
    expect(migratedCustom.capMin).toBe(45);
  });

  it("defaults useGarden unlimitedPlay to true and migrates v1 -> v2", () => {
    expect(useGarden.getState().unlimitedPlay).toBe(true);
    const migrate = useGarden.persist.getOptions().migrate!;
    const migrated = migrate({ uiLang: "bn", roundsPerDay: 3 }, 1) as { unlimitedPlay: boolean };
    expect(migrated.unlimitedPlay).toBe(true);
  });

  it("/play does not lock out when capMin === 0 even after many minutes today", async () => {
    vi.useFakeTimers();
    mockTodayMinutes.mockResolvedValue(240);
    render(<PlayPage />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole("button", { name: "word tile Water" }));
    fireEvent.click(screen.getByRole("button", { name: "word tile please" }));

    await act(async () => {
      vi.advanceTimersByTime(1000);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.queryByText(/Time to rest/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/You did so much today/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Next/i })).toBeEnabled();
  });

  it("/play break reminder when parent explicitly sets capMin > 0 is gentle and non-blocking", async () => {
    vi.useFakeTimers();
    useSettings.setState({ capMin: 10 });
    mockTodayMinutes.mockResolvedValue(15);
    render(<PlayPage />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole("button", { name: "word tile Water" }));
    fireEvent.click(screen.getByRole("button", { name: "word tile please" }));

    await act(async () => {
      vi.advanceTimersByTime(1000);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByText(/You did so much today/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Keep playing" }));
    expect(screen.queryByText(/You did so much today/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Next/i })).toBeEnabled();
  });
});

describe("Audio voice selection contract (lib/audio.ts)", () => {
  it("strictly prioritizes bn-BD over bn-IN regardless of list order", () => {
    const equalTier = [
      fakeVoice("Voice IN", "bn-IN", true),
      fakeVoice("Voice BD", "bn-BD", true),
    ];
    expect(pickBestVoice("bn", equalTier)?.lang).toBe("bn-BD");

    const naturalTier = [
      fakeVoice("Microsoft Tanisha Online (Natural)", "bn-IN", false),
      fakeVoice("Google বাংলা", "bn-IN", false),
      fakeVoice("Microsoft Nabanita Online (Natural)", "bn-BD", false),
    ];
    expect(pickBestVoice("bn", naturalTier)?.lang).toBe("bn-BD");
    expect(pickBestVoice("bn", naturalTier)?.name).toContain("Nabanita");
  });

  it("scores Natural/Neural voices higher than legacy robotic voices", () => {
    const enVoices = [
      fakeVoice("espeak-ng en", "en-US", true),
      fakeVoice("festival english", "en-US", true),
      fakeVoice("Microsoft Aria Online (Natural)", "en-US", false),
    ];
    expect(pickBestVoice("en", enVoices)?.name).toContain("Natural");

    const bnNeuralVsLegacy = [
      fakeVoice("espeak bn-bd", "bn-BD", true),
      fakeVoice("Bangla Neural Voice", "bn-BD", false),
    ];
    expect(pickBestVoice("bn", bnNeuralVsLegacy)?.name).toContain("Neural");
  });

  it("speaks Bangla with bn-BD voice and gentle rate", () => {
    const spoken: { text: string; lang: string; rate: number }[] = [];
    class FakeUtterance {
      text: string;
      lang = "";
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: SpeechSynthesisVoice | null = null;
      constructor(t: string) {
        this.text = t;
      }
    }
    vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      writable: true,
      value: {
        getVoices: () => [
          fakeVoice("Microsoft Tanisha Online (Natural)", "bn-IN", false),
          fakeVoice("Microsoft Nabanita Online (Natural)", "bn-BD", false),
        ],
        cancel: vi.fn(),
        speak: (u: FakeUtterance) => {
          spoken.push({ text: u.text, lang: u.lang, rate: u.rate });
        },
      },
    });

    const ok = speak("আম 🥭", "bn");
    expect(ok).toBe(true);
    expect(spoken).toHaveLength(1);
    expect(spoken[0].lang).toBe("bn-BD");
    expect(spoken[0].text).toBe("আম");
    expect(spoken[0].rate).toBeLessThanOrEqual(0.88);
  });
});

describe("7-language UI & RTL contract (lib/hubI18n.ts)", () => {
  const EXPECTED_LANGS: HubLang[] = ["en", "bn", "ar", "hi", "ur", "es", "fr"];

  it("supports all 7 languages with complete non-empty UI labels", () => {
    expect(HUB_LANGS.map((l) => l.code)).toEqual(EXPECTED_LANGS);
    const keys = Object.keys(HUB_UI) as HubUiKey[];
    expect(keys.length).toBeGreaterThan(25);
    for (const key of keys) {
      for (const code of EXPECTED_LANGS) {
        const label = tHub(key, code);
        expect(typeof label).toBe("string");
        expect(label.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("identifies RTL languages accurately", () => {
    expect(isRtl("ar")).toBe(true);
    expect(isRtl("ur")).toBe(true);
    expect(isRtl("en")).toBe(false);
    expect(isRtl("bn")).toBe(false);
    expect(isRtl("hi")).toBe(false);
    expect(isRtl("es")).toBe(false);
    expect(isRtl("fr")).toBe(false);
  });
});

describe("Home Learning Hub (/)", () => {
  it("exposes all 6 learning hub cards immediately on / without a blocking gate", () => {
    const { container } = render(<Home />);

    const expectedRoutes = ["/preschool", "/languages", "/explore", "/arts", "/business", "/printables"];
    const links = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    for (const route of expectedRoutes) {
      expect(links).toContain(route);
    }

    expect(screen.getByText(tHub("preschoolTitle", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("languagesTitle", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("scienceTitle", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("artsTitle", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("businessTitle", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("printablesTitle", "en"))).toBeInTheDocument();
    expect(container.querySelectorAll("svg").length).toBeGreaterThanOrEqual(6);
  });

  it("switches cleanly between en, bn (ltr), ar (rtl), and ur (rtl)", () => {
    const { container } = render(<Home />);
    const langSelect = screen.getByLabelText("Language");

    fireEvent.change(langSelect, { target: { value: "ar" } });
    expect(container.querySelector('[dir="rtl"]')).toBeTruthy();
    expect(screen.getByText(tHub("hubTitle", "ar"))).toBeInTheDocument();

    fireEvent.change(langSelect, { target: { value: "ur" } });
    expect(container.querySelector('[dir="rtl"]')).toBeTruthy();
    expect(screen.getByText(tHub("hubTitle", "ur"))).toBeInTheDocument();

    fireEvent.change(langSelect, { target: { value: "bn" } });
    expect(container.querySelector('[dir="ltr"]')).toBeTruthy();
    expect(screen.getByText(tHub("hubTitle", "bn"))).toBeInTheDocument();
    expect(localStorage.getItem("shishu-explore-lang")).toBe("bn");
  });
});

describe("Subject Studios & Printable Resources", () => {
  const studios = [
    { name: "PreschoolStudio (/preschool)", Component: PreschoolPage, titleKey: "preschoolTitle" as HubUiKey, hasInitialSvg: false },
    { name: "LanguageStudio (/languages)", Component: LanguagesPage, titleKey: "languagesTitle" as HubUiKey, hasInitialSvg: false },
    { name: "ArtsStudio (/arts)", Component: ArtsPage, titleKey: "artsTitle" as HubUiKey, hasInitialSvg: true },
    { name: "BusinessStudio (/business)", Component: BusinessPage, titleKey: "businessTitle" as HubUiKey, hasInitialSvg: false },
    { name: "PrintablesStudio (/printables)", Component: PrintablesPage, titleKey: "printablesTitle" as HubUiKey, hasInitialSvg: true },
  ];

  for (const { name, Component, titleKey, hasInitialSvg } of studios) {
    it(`${name} renders cleanly and supports bn + ar/ur RTL switching`, () => {
      const { container } = render(<Component />);
      expect(screen.getByText(tHub(titleKey, "en"))).toBeInTheDocument();
      if (hasInitialSvg) {
        expect(container.querySelectorAll("svg").length).toBeGreaterThan(0);
      }

      const langSelect = screen.getByLabelText("Language");
      fireEvent.change(langSelect, { target: { value: "ar" } });
      expect(container.querySelector('[dir="rtl"]')).toBeTruthy();
      expect(screen.getByText(tHub(titleKey, "ar"))).toBeInTheDocument();

      fireEvent.change(langSelect, { target: { value: "ur" } });
      expect(container.querySelector('[dir="rtl"]')).toBeTruthy();
      expect(screen.getByText(tHub(titleKey, "ur"))).toBeInTheDocument();

      fireEvent.change(langSelect, { target: { value: "bn" } });
      expect(container.querySelector('[dir="ltr"]')).toBeTruthy();
      expect(screen.getByText(tHub(titleKey, "bn"))).toBeInTheDocument();
    });
  }

  it("PreschoolStudio switches tabs across Letters, Numbers (with CountingIcon SVGs), Shapes & Colors (with ShapeSvg), and Patterns", () => {
    const { container } = render(<PreschoolPage />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("tabNumbers", "en")) }));
    expect(screen.getByText(/Three/i)).toBeInTheDocument();
    expect(container.querySelectorAll("svg").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("tabShapesColors", "en")) }));
    expect(screen.getAllByText(/Circle/i).length).toBeGreaterThan(0);
    expect(container.querySelectorAll("svg").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("tabPatterns", "en")) }));
    expect(screen.getByText(tHub("findNext", "en"))).toBeInTheDocument();
  });

  it("LanguageStudio exposes 7-language word cards and classic routes (/words, /learn)", () => {
    const { container } = render(<LanguagesPage />);
    const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/words");
    expect(hrefs).toContain("/learn");
    expect(screen.getByText(/Cat/)).toBeInTheDocument();
  });

  it("ArtsStudio supports interactive SVG coloring, Color Mixing Lab, and Xylophone without AudioContext", () => {
    const { container } = render(<ArtsPage />);
    const colorRegions = container.querySelectorAll('svg [role="button"]');
    expect(colorRegions.length).toBeGreaterThan(0);
    fireEvent.click(colorRegions[0]);

    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("tabMixing", "en")) }));
    expect(screen.getAllByText(/Orange/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("tabMusic", "en")) }));
    expect(screen.getByText(/Do \/ সা/)).toBeInTheDocument();
  });

  it("BusinessStudio simulates Lemonade Stand profit math, Coin & Change Lab, and Saving choices", () => {
    render(<BusinessPage />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("runDay", "en")) }));
    expect(screen.getByText(tHub("revenue", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("profit", "en"))).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("tabCoins", "en")) }));
    expect(screen.getByRole("button", { name: "+$1" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("tabSaving", "en")) }));
    expect(screen.getByText(/Clean drinking water/i)).toBeInTheDocument();
  });

  it("PrintablesStudio renders .printable-sheet, print controls, original SVGs, and grapheme-safe Bengali Word Search grids", () => {
    const printSpy = vi.fn();
    Object.defineProperty(window, "print", { configurable: true, writable: true, value: printSpy });

    const { container } = render(<PrintablesPage />);
    expect(container.querySelector(".printable-sheet")).toBeTruthy();
    expect(container.querySelectorAll(".printable-sheet svg").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("printPdf", "en")) }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    // Switch to Bengali and open the Word Search worksheet to verify grapheme-safe SVG grid cells
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "bn" } });
    fireEvent.click(screen.getByRole("tab", { name: new RegExp(tHub("packWordSearch", "bn")) }));

    const gridCells = [...container.querySelectorAll('.printable-sheet svg text[font-size="22"]')].map(
      (el) => (el.textContent ?? "").trim(),
    );
    expect(gridCells).toHaveLength(81); // 9x9 grid
    // No cell should begin with a split Bengali vowel sign, virama, or combining mark
    const danglingLeadingMark = /^[\u09BC\u09BE-\u09CC\u09D7\u09CD]/;
    for (const cell of gridCells) {
      expect(cell.length).toBeGreaterThan(0);
      expect(danglingLeadingMark.test(cell)).toBe(false);
    }
  });
});
