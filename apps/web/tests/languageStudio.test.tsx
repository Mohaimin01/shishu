import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockChime = vi.fn((_success: boolean) => {});
const mockPop = vi.fn(() => {});
const mockSpeak = vi.fn((..._args: [text: string, langCode: string, rate?: number]) => true);

vi.mock("@/lib/audio", () => ({
  chime: (...args: [success: boolean]) => mockChime(...args),
  pop: () => mockPop(),
  speak: (...args: [text: string, langCode: string, rate?: number]) => mockSpeak(...args),
}));

import LanguagesPage from "@/app/languages/page";
import { useGamify } from "@/lib/gamify";
import { EXPLORE_LANGS, isRtl, L, tHub, type HubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";
import {
  CULTURAL_MISSIONS,
  LANGUAGE_BADGES,
  LANGUAGE_CARDS,
  LANGUAGE_STAMPS,
  SENTENCE_EXERCISES,
} from "@/lib/languageData";
import { createMemoryDeck, getDailyLanguageSpark, getQuizOptions } from "@/lib/languageEngine";
import { tLang } from "@/lib/languageI18n";
import { useLanguageStore } from "@/lib/languageStore";
import { useSettings } from "@/store";

const rx = (s: string) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

function resetStores() {
  localStorage.clear();
  mockChime.mockReset();
  mockPop.mockReset();
  mockSpeak.mockReset();
  mockSpeak.mockReturnValue(true);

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

  useGamify.setState({ xp: 0, streak: 0, bestStreak: 0, lastDay: null, gapDays: 0 });
  useHubStore.setState({
    completedIds: [],
    starsBySubject: {
      preschool: 0,
      languages: 0,
      science: 0,
      arts: 0,
      business: 0,
      printables: 0,
    },
    bestStreak: 0,
    currentStreak: 0,
  });
  useLanguageStore.getState().resetLanguageProfile();
}

beforeEach(() => {
  resetStores();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  resetStores();
});

describe("1. Initial Render & Compatibility Contracts", () => {
  it("renders Discover & Bridge by default with singular Cat, classic links, 4 printable links, zero <img>, and zero mount-time store writes", () => {
    const { container } = render(<LanguagesPage />);

    // Singular Cat match preserved for hub.test.tsx contract
    expect(screen.getByText(/Cat/)).toBeInTheDocument();
    expect(screen.getAllByText(/Cat/)).toHaveLength(1);

    // Default Discover tab active
    expect(
      screen.getByRole("button", { name: rx(tLang("tabDiscover", "en")) }),
    ).toHaveAttribute("aria-pressed", "true");

    // Classic & 4 verified printable links
    const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/words");
    expect(hrefs).toContain("/learn");
    expect(hrefs).toContain("/printables?cat=english-alphabet");
    expect(hrefs).toContain("/printables?cat=bangla-script");
    expect(hrefs).toContain("/printables?cat=arabic-script");
    expect(hrefs).toContain("/printables?cat=word-search");

    // Zero <img> reliance and zero mount-time store writes
    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(useLanguageStore.getState().practicedCardIds).toEqual([]);
    expect(useHubStore.getState().starsBySubject.languages).toBe(0);
  });
});

describe("2. 7-Language UI & Dual-Direction RTL Parity", () => {
  it("switches <main> dir across all 7 languages and sets dir='rtl' on Arabic/Urdu target containers even under English UI", () => {
    const { container } = render(<LanguagesPage />);
    const uiSelect = screen.getByLabelText("Language");

    for (const info of EXPLORE_LANGS) {
      fireEvent.change(uiSelect, { target: { value: info.code } });
      const mainEl = container.querySelector("main");
      expect(mainEl).toHaveAttribute("dir", isRtl(info.code) ? "rtl" : "ltr");
      expect(screen.getByText(tHub("languagesTitle", info.code))).toBeInTheDocument();
    }

    // Back to English UI (LTR), switch target language to Arabic (RTL) and Urdu (RTL)
    fireEvent.change(uiSelect, { target: { value: "en" } });
    expect(container.querySelector("main")).toHaveAttribute("dir", "ltr");

    const targetSelect = screen.getByLabelText(tHub("targetLang", "en"));
    for (const rtlTarget of ["ar", "ur"] as HubLang[]) {
      fireEvent.change(targetSelect, { target: { value: rtlTarget } });

      // Discover tab: Concept Bridge spotlight target word & syllables container carry dir="rtl"
      fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabDiscover", "en")) }));
      const bridge = screen.getByRole("article", { name: tLang("conceptBridgeTitle", "en") });
      expect(bridge.querySelector('[dir="rtl"]')).toBeTruthy();

      // Build tab: Sentence Builder strip & tile bank + Cultural Mission dialogue carry dir="rtl"
      fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabBuild", "en")) }));
      expect(screen.getByTestId("sentence-strip")).toHaveAttribute("dir", "rtl");
      expect(screen.getByTestId("word-tile-bank")).toHaveAttribute("dir", "rtl");

      fireEvent.click(
        screen.getByRole("button", { name: rx(tLang("subCulturalMissions", "en")) }),
      );
      const firstMission = CULTURAL_MISSIONS[0];
      const firstTurnText = firstMission.dialogue[0].text[rtlTarget];
      const turnEl = screen.getByText(firstTurnText).closest('[dir]');
      expect(turnEl).toHaveAttribute("dir", "rtl");
    }
  });
});

describe("3. Quiet Mode & Visual/Phonetic Fallback", () => {
  it("suppresses audio calls when Quiet Mode is enabled and surfaces Visual/Phonetic fallback in Listen & Match and Cultural Missions", () => {
    render(<LanguagesPage />);

    const quietBtn = screen.getByRole("button", { name: rx(tLang("quietMode", "en")) });
    fireEvent.click(quietBtn);
    expect(quietBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(tLang("quietModeHint", "en"))).toBeInTheDocument();

    // Tapping a card / Hear Normal / Hear Slow in Discover emits zero speak/chime/pop calls
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("hearNormal", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("hearSlow", "en")) }));
    expect(mockSpeak).not.toHaveBeenCalled();
    expect(mockChime).not.toHaveBeenCalled();
    expect(mockPop).not.toHaveBeenCalled();

    // Listen & Match shows Visual/Phonetic fallback
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabPlay", "en")) }));
    expect(screen.getByText(tLang("visualFallbackNotice", "en"))).toBeInTheDocument();

    // Cultural Missions shows Visual/Phonetic fallback
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabBuild", "en")) }));
    fireEvent.click(
      screen.getByRole("button", { name: rx(tLang("subCulturalMissions", "en")) }),
    );
    expect(screen.getByText(tLang("visualFallbackNotice", "en"))).toBeInTheDocument();

    // Turning Quiet Mode off, if speak() returns false, fallback notice appears on Hear tap
    fireEvent.click(quietBtn);
    expect(quietBtn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabPlay", "en")) }));
    expect(screen.queryByText(tLang("visualFallbackNotice", "en"))).not.toBeInTheDocument();

    mockSpeak.mockReturnValue(false);
    fireEvent.click(screen.getByRole("button", { name: `${tHub("hear", "en")}` }));
    expect(screen.getByText(tLang("visualFallbackNotice", "en"))).toBeInTheDocument();
  });
});

describe("4. Discover & Concept Bridge", () => {
  it("selects cards, cleans '/' variants in TTS, triggers slow/syllable/regional variant chips, and reflects mastery stages", () => {
    render(<LanguagesPage />);

    // Default starter spotlight is v-hello ("হ্যালো / নমস্কার"); Hear Normal cleans "/" to "হ্যালো"
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("hearNormal", "en")) }));
    expect(mockSpeak).toHaveBeenLastCalledWith("হ্যালো", "bn", 0.9);

    // Pick Water card (has regional variants in Bengali: পানি and জল)
    const waterCardBtn = screen.getByRole("button", { name: /Water/i });
    fireEvent.click(waterCardBtn);
    expect(mockSpeak).toHaveBeenLastCalledWith("পানি", "bn", 0.9);
    expect(useLanguageStore.getState().practicedCardIds).toContain("bn:v-water");

    const bridge = screen.getByRole("article", { name: tLang("conceptBridgeTitle", "en") });
    expect(within(bridge).getByText("পানি")).toBeInTheDocument();
    expect(within(bridge).getByText(tLang("stageNew", "en"))).toBeInTheDocument();

    // Hear Slow (0.72x)
    fireEvent.click(within(bridge).getByRole("button", { name: rx(tLang("hearSlow", "en")) }));
    expect(mockSpeak).toHaveBeenLastCalledWith("পানি", "bn", 0.72);

    // Tap syllable chip ("পা")
    fireEvent.click(within(bridge).getByRole("button", { name: "Hear পা" }));
    expect(mockSpeak).toHaveBeenLastCalledWith("পা", "bn", 0.72);

    // Tap regional variant chip ("জল")
    fireEvent.click(within(bridge).getByRole("button", { name: /জল/ }));
    expect(mockSpeak).toHaveBeenLastCalledWith("জল", "bn", 0.85);

    // Mastery stage badge updates cleanly as reps increase
    act(() => {
      useLanguageStore.getState().recordQuizOutcome("bn", "v-water", true, 1000);
    });
    expect(within(bridge).getByText(tLang("stageSprouting", "en"))).toBeInTheDocument();

    act(() => {
      useLanguageStore.getState().recordQuizOutcome("bn", "v-water", true, 2000);
    });
    expect(within(bridge).getByText(tLang("stageBlooming", "en"))).toBeInTheDocument();

    act(() => {
      useLanguageStore.getState().recordQuizOutcome("bn", "v-water", true, 3000);
    });
    expect(within(bridge).getByText(tLang("stageMastered", "en"))).toBeInTheDocument();
  });
});

describe("5. Sound & Memory Games (play tab)", () => {
  it("handles Listen & Match retry + correct + anti-farming lock until Next", () => {
    render(<LanguagesPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabPlay", "en")) }));

    // Round 1 target is LANGUAGE_CARDS[0] (Cat / বিড়াল)
    expect(screen.getByText("বিড়াল")).toBeInTheDocument();

    // Wrong option -> non-punitive retry hint, zero stars
    const wrongOpt = getQuizOptions(LANGUAGE_CARDS, LANGUAGE_CARDS[0], 0).find(
      (o) => o.id !== LANGUAGE_CARDS[0].id,
    )!;
    const wrongBtn = screen.getByRole("button", { name: rx(wrongOpt.words.en) });
    fireEvent.click(wrongBtn);
    expect(screen.getByText(tHub("tryAgain", "en"))).toBeInTheDocument();
    expect(mockChime).toHaveBeenLastCalledWith(false);
    expect(useHubStore.getState().starsBySubject.languages).toBe(0);

    // Correct option -> celebration, stars awarded, buttons locked against repeat farming
    const catBtn = screen.getByRole("button", { name: /Cat/i });
    fireEvent.click(catBtn);
    expect(screen.getByText(rx(tHub("greatJob", "en")))).toBeInTheDocument();
    expect(mockChime).toHaveBeenLastCalledWith(true);
    const starsAfterWin = useHubStore.getState().starsBySubject.languages;
    expect(starsAfterWin).toBe(3);
    expect(catBtn).toBeDisabled();

    // Clicking disabled button cannot farm duplicate stars
    fireEvent.click(catBtn);
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsAfterWin);

    // Clicking Next advances to Round 2 (2/42)
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("next", "en")) }));
    expect(screen.getByText("2/42")).toBeInTheDocument();
    expect(screen.queryByText(rx(tHub("greatJob", "en")))).not.toBeInTheDocument();
  });

  it("renders 4 pairs in Tier 1 and 6 pairs in Tier 2, handles mismatch timer and completes a 4-pair Memory Sparkle round", () => {
    vi.useFakeTimers();
    render(<LanguagesPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabPlay", "en")) }));
    fireEvent.click(
      screen.getByRole("button", { name: rx(tLang("subMemorySparkle", "en")) }),
    );

    // Tier 1 has 4 pairs (8 memory cards)
    const cardButtonsT1 = screen.getAllByRole("button", { name: /Memory Sparkle \d+/i });
    expect(cardButtonsT1).toHaveLength(8);

    // Tier 2 switches to 6 pairs (12 memory cards)
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tier2Title", "en")) }));
    expect(screen.getAllByRole("button", { name: /Memory Sparkle \d+/i })).toHaveLength(12);

    // Back to Tier 1 (8 cards)
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tier1Title", "en")) }));
    const deck = createMemoryDeck(LANGUAGE_CARDS, "bn", "en", 4, 1);

    // Deliberate mismatch first
    const idxA = 0;
    const mismatchIdx = deck.findIndex((c) => c.pairId !== deck[idxA].pairId);
    const hiddenButtons = () =>
      Array.from(document.querySelectorAll('button[aria-pressed]')).filter((btn) =>
        /^Memory Sparkle \d+$/i.test(btn.getAttribute("aria-label") || ""),
      );
    const allGridButtons = () =>
      screen
        .getAllByRole("button")
        .filter((btn) => btn.className.includes("min-h-[96px]"));

    expect(allGridButtons()).toHaveLength(8);

    fireEvent.click(allGridButtons()[idxA]);
    expect(allGridButtons()[idxA]).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(allGridButtons()[mismatchIdx]);
    expect(allGridButtons()[mismatchIdx]).toHaveAttribute("aria-pressed", "true");

    // After mismatch timer (850ms), both flip back
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(hiddenButtons()).toHaveLength(8);

    // Now match all 4 pairs cleanly
    const pairs = new Map<string, number[]>();
    deck.forEach((card, idx) => {
      const arr = pairs.get(card.pairId) ?? [];
      arr.push(idx);
      pairs.set(card.pairId, arr);
    });

    for (const [, [i1, i2]] of pairs) {
      fireEvent.click(allGridButtons()[i1]);
      fireEvent.click(allGridButtons()[i2]);
    }

    expect(screen.getByText(rx(tLang("memoryWinMsg", "en")))).toBeInTheDocument();
    expect(screen.getByText("4/4")).toBeInTheDocument();
    expect(useLanguageStore.getState().memoryGamesWon).toBe(1);
    expect(useLanguageStore.getState().unlockedBadges).toContain("memory-wiz");
  });
});

describe("6. Sentences & Culture (build tab)", () => {
  it("supports Sentence Builder place, remove, undo, reset, prefix/length hints, gloss reveal, and anti-farming", () => {
    render(<LanguagesPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabBuild", "en")) }));

    const firstEx = SENTENCE_EXERCISES[0];
    const [tok0, tok1] = firstEx.tokens.bn; // ["হ্যালো", "বন্ধু"]
    const strip = screen.getByTestId("sentence-strip");
    const bank = screen.getByTestId("word-tile-bank");

    // Place 1 tile and check -> length hint while preserving tile
    fireEvent.click(within(bank).getByRole("button", { name: tok0 }));
    expect(within(strip).getByRole("button", { name: tok0 })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("checkSentenceBtn", "en")) }));
    expect(screen.getByText(tLang("sentenceNeedMore", "en"))).toBeInTheDocument();
    expect(within(strip).getByRole("button", { name: tok0 })).toBeInTheDocument();

    // Place 2nd tile, then tap placed tok0 to remove & re-place it (reversing order)
    fireEvent.click(within(bank).getByRole("button", { name: tok1 }));
    fireEvent.click(within(strip).getByRole("button", { name: tok0 }));
    fireEvent.click(within(bank).getByRole("button", { name: tok0 }));
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("checkSentenceBtn", "en")) }));
    expect(screen.getByText(tLang("sentenceOrderHint", "en"))).toBeInTheDocument();

    // Undo removes last tile; Reset clears strip
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("undoBtn", "en")) }));
    expect(within(strip).queryByRole("button", { name: tok0 })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("resetBtn", "en")) }));
    expect(within(strip).getByText(tLang("sentenceTapHint", "en"))).toBeInTheDocument();

    // Solve in correct order
    fireEvent.click(within(bank).getByRole("button", { name: tok0 }));
    fireEvent.click(within(bank).getByRole("button", { name: tok1 }));
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("checkSentenceBtn", "en")) }));

    expect(screen.getByText(rx(tLang("sentenceSolvedMsg", "en")))).toBeInTheDocument();
    expect(screen.getByText(rx(firstEx.gloss.en))).toBeInTheDocument();
    const starsAfterSolve = useHubStore.getState().starsBySubject.languages;
    expect(starsAfterSolve).toBe(4);

    // Repeat check does not farm duplicate stars
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("checkSentenceBtn", "en")) }));
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsAfterSolve);
  });

  it("supports Cultural Missions tier switching, translation toggle, comprehension retry/solve, and anti-farming lock", () => {
    render(<LanguagesPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabBuild", "en")) }));
    fireEvent.click(
      screen.getByRole("button", { name: rx(tLang("subCulturalMissions", "en")) }),
    );

    // Tier 1 mission
    const t1Mission = CULTURAL_MISSIONS.find((m) => m.tier === 1)!;
    expect(screen.getByText(t1Mission.title.en)).toBeInTheDocument();

    // Switching tiers updates active mission
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tier2Title", "en")) }));
    const t2Mission = CULTURAL_MISSIONS.find((m) => m.tier === 2)!;
    expect(screen.getByText(t2Mission.title.en)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tier3Title", "en")) }));
    const t3Mission = CULTURAL_MISSIONS.find((m) => m.tier === 3)!;
    expect(screen.getByText(t3Mission.title.en)).toBeInTheDocument();

    // Translation toggle reveals and hides L1 line
    const l1Dialogue = t3Mission.dialogue[0].text.en;
    expect(screen.queryByText(l1Dialogue)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("showTranslation", "en")) }));
    expect(screen.getByText(l1Dialogue)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("hideTranslation", "en")) }));
    expect(screen.queryByText(l1Dialogue)).not.toBeInTheDocument();

    // Wrong choice shows gentle retry; correct choice solves & locks choices
    const wrongChoice = t3Mission.choices.find((_, idx) => idx !== t3Mission.answerIndex)!;
    fireEvent.click(screen.getByRole("button", { name: rx(wrongChoice.en) }));
    expect(screen.getByText(tLang("missionTryAgain", "en"))).toBeInTheDocument();
    expect(useHubStore.getState().starsBySubject.languages).toBe(0);

    const rightChoice = t3Mission.choices[t3Mission.answerIndex];
    const rightBtn = screen.getByRole("button", { name: rx(rightChoice.en) });
    fireEvent.click(rightBtn);
    expect(screen.getByText(rx(tLang("missionSolvedBadge", "en")))).toBeInTheDocument();
    expect(rightBtn).toBeDisabled();
    const starsAfterMission = useHubStore.getState().starsBySubject.languages;
    expect(starsAfterMission).toBe(4);

    // Repeat click on disabled choice does not farm stars
    fireEvent.click(rightBtn);
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsAfterMission);
  });
});

describe("7. Passport & Review, Educator Guide & Daily Spark", () => {
  it("handles Gentle Review rotation ('Practice Again' without stars) vs 'I Remembered', renders 7 lang bars, 8 stamps, and 8 badges", () => {
    render(<LanguagesPage />);

    // Practice two cards in Discover so they enter wordMastery as due (dueAt = 0 <= Date.now())
    fireEvent.click(screen.getByRole("button", { name: /Cat/i }));
    fireEvent.click(screen.getByRole("button", { name: /Bird/i }));
    const starsBeforePassport = useHubStore.getState().starsBySubject.languages;
    expect(starsBeforePassport).toBe(2);

    // Open Passport & Review
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabPassport", "en")) }));
    expect(screen.getByText(/Ready to review:/i).parentElement).toHaveTextContent("2");
    expect(screen.getByText("বিড়াল")).toBeInTheDocument();

    // Show meaning -> Practice Again rotates v-cat to end without awarding stars, bringing v-bird to front
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("showMeaningBtn", "en")) }));
    expect(screen.getByText("Cat")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("practiceAgainBtn", "en")) }));
    expect(screen.getByText(rx(tLang("practiceAgainMsg", "en")))).toBeInTheDocument();
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsBeforePassport);
    expect(screen.getByText("পাখি")).toBeInTheDocument();

    // Show meaning -> I Remembered awards +2 stars and reduces queue to 1
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("showMeaningBtn", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("rememberedBtn", "en")) }));
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsBeforePassport + 2);
    expect(screen.getByText(/Ready to review:/i).parentElement).toHaveTextContent("1");

    // 7-language progress bars, 8 stamps, 8 badges
    expect(screen.getAllByRole("progressbar")).toHaveLength(7);
    for (const stamp of LANGUAGE_STAMPS) {
      expect(screen.getByText(L(stamp.label, "en"))).toBeInTheDocument();
    }
    for (const badge of LANGUAGE_BADGES) {
      expect(screen.getByText(L(badge.title, "en"))).toBeInTheDocument();
    }
  });

  it("toggles Educator Guide aria-expanded and jumps cleanly via Daily Language Spark", () => {
    // Fix system clock to a deterministic date whose spark targets 'play' ("spark-listen")
    vi.useFakeTimers();
    const targetPlayDate = Array.from({ length: 14 }, (_, d) => {
      const iso = `2026-01-${String(d + 1).padStart(2, "0")}`;
      return { iso, spark: getDailyLanguageSpark(iso) };
    }).find((entry) => entry.spark.suggestedTab === "play")!;
    vi.setSystemTime(new Date(`${targetPlayDate.iso}T12:00:00Z`));

    render(<LanguagesPage />);

    // Educator guide starts collapsed and toggles cleanly
    const guideBtn = screen.getByRole("button", {
      name: rx(tLang("educatorGuideTitle", "en")),
    });
    expect(guideBtn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(guideBtn);
    expect(guideBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(rx(tLang("sorFocusLabel", "en")))).toBeInTheDocument();
    fireEvent.click(guideBtn);
    expect(guideBtn).toHaveAttribute("aria-expanded", "false");

    // Daily Spark banner displays today's deterministic spark and jumps to suggested tab
    expect(screen.getByText(rx(targetPlayDate.spark.title.en))).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: rx(tLang("dailySparkTryBtn", "en")) }),
    );
    expect(
      screen.getByRole("button", { name: rx(tLang("tabPlay", "en")) }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});

describe("8. Gate 2 Regressions: Replay Safety, Localized Stage, Timer Cleanup, Phonetic Slashes & Unlock Toast", () => {
  it("prevents Sentence Builder replay spoilers, simultaneous hint+solved banners, and duplicate star awards", () => {
    render(<LanguagesPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabBuild", "en")) }));

    const firstEx = SENTENCE_EXERCISES[0];
    const [tok0, tok1] = firstEx.tokens.bn;
    const bank = () => screen.getByTestId("word-tile-bank");
    const strip = () => screen.getByTestId("sentence-strip");

    // Solve first exercise
    fireEvent.click(within(bank()).getByRole("button", { name: tok0 }));
    fireEvent.click(within(bank()).getByRole("button", { name: tok1 }));
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("checkSentenceBtn", "en")) }));
    expect(screen.getByText(rx(tLang("sentenceSolvedMsg", "en")))).toBeInTheDocument();
    const starsAfterFirst = useHubStore.getState().starsBySubject.languages;
    expect(starsAfterFirst).toBe(4);

    // Navigate away and revisit Sentence Builder (restarts on completed exercise #0)
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabDiscover", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabBuild", "en")) }));

    // (a) Full answer / celebration banner must NOT be spoiled below an empty strip
    expect(within(strip()).getByText(tLang("sentenceTapHint", "en"))).toBeInTheDocument();
    expect(screen.queryByText(rx(tLang("sentenceSolvedMsg", "en")))).not.toBeInTheDocument();

    // (b) Incomplete/wrong sequence + Check shows ONLY the gentle hint, never solved banner simultaneously
    fireEvent.click(within(bank()).getByRole("button", { name: tok1 }));
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("checkSentenceBtn", "en")) }));
    expect(screen.getByText(tLang("sentenceNeedMore", "en"))).toBeInTheDocument();
    expect(screen.queryByText(rx(tLang("sentenceSolvedMsg", "en")))).not.toBeInTheDocument();

    // (c) Reset and solve again -> shows solved banner, awards ZERO duplicate stars
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("resetBtn", "en")) }));
    fireEvent.click(within(bank()).getByRole("button", { name: tok0 }));
    fireEvent.click(within(bank()).getByRole("button", { name: tok1 }));
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("checkSentenceBtn", "en")) }));
    expect(screen.getByText(rx(tLang("sentenceSolvedMsg", "en")))).toBeInTheDocument();
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsAfterFirst);
  });

  it("renders localized mastery stage labels in Passport & Review (never raw 'new')", () => {
    render(<LanguagesPage />);

    // Switch UI to Bengali ("bn"); activeTarget automatically becomes "en"
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "bn" } });

    // Practice "Cat" card in Discover
    fireEvent.click(screen.getByRole("button", { name: /Cat বিড়াল/i }));

    // Open Passport & Review
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabPassport", "bn")) }));
    expect(screen.getByText(tLang("stageNew", "bn"))).toBeInTheDocument();
    expect(screen.queryByText(/^new$/i)).not.toBeInTheDocument();
  });

  it("cleans up Memory Sparkle mismatch timer on tab switch and unmount with zero React warnings", () => {
    vi.useFakeTimers();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const { unmount } = render(<LanguagesPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabPlay", "en")) }));
    fireEvent.click(
      screen.getByRole("button", { name: rx(tLang("subMemorySparkle", "en")) }),
    );

    const deck = createMemoryDeck(LANGUAGE_CARDS, "bn", "en", 4, 1);
    const mismatchIdx = deck.findIndex((c) => c.pairId !== deck[0].pairId);
    const gridBtns = () =>
      screen.getAllByRole("button").filter((btn) => btn.className.includes("min-h-[96px]"));

    // Trigger mismatch timer (850ms) and switch tabs before it fires
    fireEvent.click(gridBtns()[0]);
    fireEvent.click(gridBtns()[mismatchIdx]);
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabDiscover", "en")) }));

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    // Also test direct unmount while mismatch timer is pending
    fireEvent.click(screen.getByRole("button", { name: rx(tLang("tabPlay", "en")) }));
    fireEvent.click(
      screen.getByRole("button", { name: rx(tLang("subMemorySparkle", "en")) }),
    );
    fireEvent.click(gridBtns()[0]);
    fireEvent.click(gridBtns()[mismatchIdx]);
    unmount();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(errorSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("formats English phonetic without double slashes ('/kæt/ kat') and shows a dismissible unlock celebration toast", () => {
    render(<LanguagesPage />);

    // Switch UI to "bn" so activeTarget is "en" and pick v-cat (phonetic "/kæt/ kat")
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "bn" } });
    fireEvent.click(screen.getByRole("button", { name: /Cat বিড়াল/i }));

    const bridge = screen.getByRole("article", { name: tLang("conceptBridgeTitle", "bn") });
    expect(within(bridge).getByText("/kæt/ kat")).toBeInTheDocument();
    expect(bridge.textContent).not.toContain("//");

    // Practicing first word unlocks 'first-word' badge and displays dismissible unlock toast
    const badgeTitle = LANGUAGE_BADGES[0].title.bn;
    const toastText = `${tHub("unlockedCelebrate", "bn")} — ${badgeTitle}`;
    expect(screen.getByText(toastText)).toBeInTheDocument();

    const dismissBtn = screen.getByRole("button", { name: tLang("educatorHide", "bn") });
    fireEvent.click(dismissBtn);
    expect(screen.queryByText(toastText)).not.toBeInTheDocument();
  });
});
