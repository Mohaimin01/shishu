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

import BusinessPage from "@/app/business/page";
import {
  AD_DETECTIVE_SCENARIOS,
  BUDGET_OPPORTUNITY_SCENARIOS,
  BUSINESS_BADGES,
  BUSINESS_STANDS,
  CURRICULUM_ROADMAP,
  ETHICAL_SCENARIOS,
  SCAM_SPOTTER_SCENARIOS,
} from "@/lib/businessData";
import { useBusinessStore } from "@/lib/businessStore";
import { useGamify } from "@/lib/gamify";
import {
  HUB_LANGS,
  HUB_UI,
  L,
  tHub,
  type HubLang,
  type HubUiKey,
} from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";
import { useSettings } from "@/store";

const rx = (s: string) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

function resetStores() {
  localStorage.clear();
  mockChime.mockReset();
  mockPop.mockReset();
  mockSpeak.mockReset();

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
  useBusinessStore.getState().resetBusinessProfile();
}

beforeEach(() => {
  resetStores();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("BusinessStudio — Market Sim, Sliders, Boosters & Stand Progression", () => {
  it("runs market days, clamps stock slider on quality/marketing toggles, applies split presets, and unlocks stands", () => {
    render(<BusinessPage />);

    // Initial idle hint
    expect(screen.getByText(tHub("standIdleHint", "en"))).toBeInTheDocument();

    // Switch to Tier 2 so Quality, Marketing Sign, and Split Presets are visible immediately
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tier2Title", "en")) }));

    const supplySlider = screen.getByLabelText(tHub("cupsSupply", "en")) as HTMLInputElement;
    // Wallet = 24, Lemonade unitCost = 2 -> max = 12
    expect(supplySlider.max).toBe("12");

    // Toggle Fresh Farm (+1/unit => cost 3) and Handmade Poster Sign (fee 4) -> max = floor((24 - 4) / 3) = 6
    fireEvent.click(screen.getByRole("button", { name: tHub("qualityFresh", "en") }));
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("marketingLabel", "en")) }));
    expect(supplySlider.max).toBe("6");

    // Reset back to Standard + no poster so we can run larger profitable days to unlock Honey Cookie Cart
    fireEvent.click(screen.getByRole("button", { name: tHub("qualityStandard", "en") }));
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("marketingLabel", "en")) }));
    expect(supplySlider.max).toBe("12");

    // Select 'All Profit to Savings' split preset and adjust price/stock
    fireEvent.click(screen.getByRole("button", { name: /All Profit to Savings/i }));
    const priceSlider = screen.getByLabelText(tHub("cupPrice", "en")) as HTMLInputElement;
    fireEvent.change(priceSlider, { target: { value: "4" } });
    fireEvent.change(supplySlider, { target: { value: "10" } });

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("runDay", "en")) }));

    expect(screen.getByText(tHub("revenue", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("cost", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("profit", "en"))).toBeInTheDocument();
    expect(screen.getByText(/Split into Jars/i)).toBeInTheDocument();

    // Principal returned to wallet (24), 100% profit (20) went to Save Jar -> totalProfit >= 20 unlocks Honey Cookie Cart
    expect(useBusinessStore.getState().walletCoins).toBe(24);
    expect(useBusinessStore.getState().savingsJarCoins).toBe(20);
    expect(useBusinessStore.getState().totalProfit).toBe(20);

    expect(screen.getByText(rx(tHub("unlockedCelebrate", "en")))).toBeInTheDocument();
    const cookiesBtn = screen.getByRole("button", { name: /Honey Cookie Cart/i });
    expect(cookiesBtn).toBeEnabled();
    fireEvent.click(cookiesBtn);
    expect(useBusinessStore.getState().activeStandId).toBe("cookies");

    // Run Day 2 -> savingsJarCoins (20) receives +10% Garden Growth Bonus (+2)
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("runDay", "en")) }));
    expect(useBusinessStore.getState().dayCount).toBe(2);
    expect(useBusinessStore.getState().savingsJarCoins).toBeGreaterThan(22);
  });

  it("supports Tier 1 expandable boosters & micro-loan toggle", () => {
    render(<BusinessPage />);
    expect(screen.queryByText(rx(tHub("qualityLabel", "en")))).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("moreShopTools", "en")) }));
    expect(screen.getByText(rx(tHub("qualityLabel", "en")))).toBeInTheDocument();
    expect(screen.getByText(rx(tHub("microLoanTitle", "en")))).toBeInTheDocument();
  });
});

describe("BusinessStudio — Micro-Loan Lifecycle & Zero-Coin Recovery", () => {
  it("borrows +20 (22 owed), repays 5 -> 10 -> Pay Off, and unlocks 'debt-free' badge only upon full repayment", () => {
    render(<BusinessPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tier3Title", "en")) }));

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("borrowLoanBtn", "en")) }));
    expect(useBusinessStore.getState().walletCoins).toBe(44);
    expect(useBusinessStore.getState().loanBalance).toBe(22);

    // Partial repayments keep debt-free locked
    fireEvent.click(screen.getByRole("button", { name: tHub("repay5", "en") }));
    expect(useBusinessStore.getState().loanBalance).toBe(17);
    expect(useBusinessStore.getState().unlockedBadges).not.toContain("debt-free");

    fireEvent.click(screen.getByRole("button", { name: tHub("repay10", "en") }));
    expect(useBusinessStore.getState().loanBalance).toBe(7);
    expect(useBusinessStore.getState().unlockedBadges).not.toContain("debt-free");

    // Full Pay Off unlocks debt-free
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("repayAll", "en")) }));
    expect(useBusinessStore.getState().loanBalance).toBe(0);
    expect(useBusinessStore.getState().loansRepaidCount).toBe(1);
    expect(useBusinessStore.getState().unlockedBadges).toContain("debt-free");

    // Verify badge card in tabBadges shows Earned
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabBadges", "en")) }));
    expect(screen.getByText(/Promise Keeper \(Debt-Free\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(tHub("badgeUnlocked", "en")).length).toBeGreaterThanOrEqual(1);
  });

  it("shows Community Helper Gig (+12) when both wallet & savings are empty and restores playability", () => {
    render(<BusinessPage />);

    act(() => {
      useBusinessStore.setState({ walletCoins: 0, savingsJarCoins: 0 });
    });

    const runBtn = screen.getByRole("button", { name: rx(tHub("runDay", "en")) });
    expect(runBtn).toBeDisabled();

    const recoveryRegion = screen.getByRole("region", { name: tHub("recoveryTitle", "en") });
    const helperBtn = within(recoveryRegion).getByRole("button", {
      name: rx(tHub("helperGigBtn", "en")),
    });
    fireEvent.click(helperBtn);

    expect(useBusinessStore.getState().walletCoins).toBe(12);
    expect(screen.queryByRole("region", { name: tHub("recoveryTitle", "en") })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: rx(tHub("runDay", "en")) })).toBeEnabled();
  });

  it("shows Withdraw from Savings instead of Helper Gig when savings covers a stand run", () => {
    render(<BusinessPage />);

    act(() => {
      useBusinessStore.setState({ walletCoins: 0, savingsJarCoins: 10 });
    });

    const recoveryRegion = screen.getByRole("region", { name: tHub("recoveryTitle", "en") });
    expect(
      within(recoveryRegion).queryByRole("button", { name: rx(tHub("helperGigBtn", "en")) }),
    ).not.toBeInTheDocument();

    const withdrawBtn = within(recoveryRegion).getByRole("button", {
      name: rx(tHub("withdrawSavingsBtn", "en")),
    });
    fireEvent.click(withdrawBtn);

    expect(useBusinessStore.getState().walletCoins).toBe(5);
    expect(useBusinessStore.getState().savingsJarCoins).toBe(5);
    expect(screen.getByRole("button", { name: rx(tHub("runDay", "en")) })).toBeEnabled();
  });
});

describe("BusinessStudio — Coin & Change Lab, Saving Missions & Badges", () => {
  it("supports Exact Count and Customer Change Maker modes in tabCoins", () => {
    render(<BusinessPage />);

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabCoins", "en")) }));

    // Exact Count mode: first target is 7
    expect(screen.getByText(/Build exact amount/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "+10" }));
    fireEvent.click(screen.getByRole("button", { name: tHub("check", "en") }));
    expect(screen.getByText(tHub("coinHintTooHigh", "en"))).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: tHub("resetLabel", "en") }));
    fireEvent.click(screen.getByRole("button", { name: "+5" }));
    fireEvent.click(screen.getByRole("button", { name: "+2" }));
    fireEvent.click(screen.getByRole("button", { name: tHub("check", "en") }));
    expect(screen.getByText(rx(tHub("greatJob", "en")))).toBeInTheDocument();

    // Switch to Change Maker mode: change-1 (5 paid - 4 price = 1)
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("coinModeChange", "en")) }));
    expect(screen.getByText(/Lemonade Cup/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "+1" }));
    fireEvent.click(screen.getByRole("button", { name: tHub("check", "en") }));

    expect(screen.getByText(/5 paid − 4 price = 1 Coin change!/i)).toBeInTheDocument();
    expect(useBusinessStore.getState().completedMissionIds).toContain("change-1");
  });

  it("runs Needs vs Wants, single-truth Saving Goal Jar, and all 4 mission decks in tabSaving", () => {
    render(<BusinessPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabSaving", "en")) }));

    // Needs vs Wants (Clean drinking water -> Need)
    expect(screen.getByText(/Clean drinking water/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("need", "en")) }));
    expect(screen.getByText(/Our body needs water every single day/i)).toBeInTheDocument();

    // Saving Goal Jar linked directly to savingsJarCoins (target: 15)
    fireEvent.click(screen.getByRole("button", { name: tHub("deposit5", "en") }));
    expect(useBusinessStore.getState().savingsJarCoins).toBe(5);
    expect(screen.getByText(/🪙 5 \/ 🪙 15 \(33%\)/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: tHub("deposit5", "en") }));
    fireEvent.click(screen.getByRole("button", { name: tHub("deposit5", "en") }));
    expect(useBusinessStore.getState().savingsJarCoins).toBe(15);
    expect(screen.getByText(rx(tHub("goalReached", "en")))).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: tHub("withdraw5", "en") }));
    expect(useBusinessStore.getState().savingsJarCoins).toBe(10);

    // Budgeting & Opportunity Cost, Ad Detective, Scam Spotter, Ethical Business
    expect(screen.getByText(tHub("budgetOpportunityTitle", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("adDetectiveTitle", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("scamSpotterTitle", "en"))).toBeInTheDocument();
    expect(screen.getByText(tHub("ethicalChoicesTitle", "en"))).toBeInTheDocument();

    const wiseBudget = BUDGET_OPPORTUNITY_SCENARIOS[0].options.find((o) => o.kind === "wise")!;
    const wiseAd = AD_DETECTIVE_SCENARIOS[0].options.find((o) => o.kind === "wise")!;
    const wiseScam = SCAM_SPOTTER_SCENARIOS[0].options.find((o) => o.kind === "wise")!;
    const wiseEthic = ETHICAL_SCENARIOS[0].options.find((o) => o.kind === "wise")!;

    fireEvent.click(screen.getByRole("button", { name: wiseBudget.label.en }));
    expect(screen.getByText(wiseBudget.why.en)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: wiseAd.label.en }));
    expect(screen.getByText(wiseAd.why.en)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: wiseScam.label.en }));
    expect(screen.getByText(wiseScam.why.en)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: wiseEthic.label.en }));
    expect(screen.getByText(wiseEthic.feedback.en)).toBeInTheDocument();

    expect(useBusinessStore.getState().completedMissionIds).toEqual(
      expect.arrayContaining(["budget-1", "ad-1", "scam-1", "eth-1"]),
    );
  });

  it("displays all 8 badges, 6 market stands, and 3-tier Curriculum Roadmap in tabBadges", () => {
    render(<BusinessPage />);
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("tabBadges", "en")) }));

    for (const badge of BUSINESS_BADGES) {
      expect(screen.getByText(badge.title.en)).toBeInTheDocument();
    }
    for (const stand of BUSINESS_STANDS) {
      expect(screen.getByText(stand.name.en)).toBeInTheDocument();
    }
    for (const tierMeta of CURRICULUM_ROADMAP) {
      expect(screen.getAllByText(new RegExp(tierMeta.title.en)).length).toBeGreaterThanOrEqual(1);
    }

    // Switching tier from roadmap button updates store tier
    const tier3Btn = screen.getByRole("button", { name: CURRICULUM_ROADMAP[2].title.en });
    fireEvent.click(tier3Btn);
    expect(useBusinessStore.getState().tier).toBe(3);
  });
});

describe("BusinessStudio — Multilingual, RTL/LTR Isolation, Sound Gating & Hydration", () => {
  it("switches to bn (ltr), ar (rtl), and ur (rtl) while keeping numeric/currency spans isolated with dir='ltr'", () => {
    const { container } = render(<BusinessPage />);
    const langSelect = screen.getByLabelText("Language");

    fireEvent.change(langSelect, { target: { value: "ar" } });
    expect(container.querySelector("main")).toHaveAttribute("dir", "rtl");
    expect(screen.getByText(tHub("businessTitle", "ar"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: rx(tHub("runDay", "ar")) })).toBeInTheDocument();
    // Numeric/currency displays stay dir="ltr" inside RTL layout
    const ltrSpansAr = container.querySelectorAll('span[dir="ltr"]');
    expect(ltrSpansAr.length).toBeGreaterThanOrEqual(4);

    fireEvent.change(langSelect, { target: { value: "ur" } });
    expect(container.querySelector("main")).toHaveAttribute("dir", "rtl");
    expect(screen.getByText(tHub("businessTitle", "ur"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: rx(tHub("runDay", "ur")) })).toBeInTheDocument();
    const ltrSpansUr = container.querySelectorAll('span[dir="ltr"]');
    expect(ltrSpansUr.length).toBeGreaterThanOrEqual(4);

    fireEvent.change(langSelect, { target: { value: "bn" } });
    expect(container.querySelector("main")).toHaveAttribute("dir", "ltr");
    expect(screen.getByText(tHub("businessTitle", "bn"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: rx(tHub("runDay", "bn")) })).toBeInTheDocument();
  });

  it("gates chime, pop, and speak on useSettings.sound and invokes speak via Hear button when enabled", () => {
    render(<BusinessPage />);

    // Disable sound
    act(() => {
      useSettings.setState({ sound: false });
    });

    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("runDay", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: new RegExp(tHub("tabSaving", "en")) }));
    fireEvent.click(
      screen.getByRole("button", {
        name: `${tHub("hear", "en")}: Clean drinking water`,
      }),
    );

    expect(mockChime).not.toHaveBeenCalled();
    expect(mockPop).not.toHaveBeenCalled();
    expect(mockSpeak).not.toHaveBeenCalled();

    // Re-enable sound and tap Hear button
    act(() => {
      useSettings.setState({ sound: true });
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: `${tHub("hear", "en")}: Clean drinking water`,
      }),
    );
    expect(mockSpeak).toHaveBeenCalledWith("Clean drinking water", "en");

    // Also test Hear button on Scam Spotter deck
    fireEvent.click(
      screen.getByRole("button", {
        name: `${tHub("hear", "en")}: ${tHub("scamSpotterTitle", "en")}`,
      }),
    );
    expect(mockSpeak).toHaveBeenCalledWith(L(SCAM_SPOTTER_SCENARIOS[0].prompt, "en"), "en");
  });

  it("verifies HUB_UI completeness across all 7 languages with zero placeholder text", () => {
    const EXPECTED_LANGS: HubLang[] = ["en", "bn", "ar", "hi", "ur", "es", "fr"];
    const PLACEHOLDER_RE = /\b(TODO|TBD|undefined|NaN|null)\b/;
    expect(HUB_LANGS.map((l) => l.code)).toEqual(EXPECTED_LANGS);

    for (const key of Object.keys(HUB_UI) as HubUiKey[]) {
      for (const lang of EXPECTED_LANGS) {
        const label = tHub(key, lang);
        expect(typeof label, `HUB_UI.${key}.${lang}`).toBe("string");
        expect(label.trim().length, `HUB_UI.${key}.${lang} non-empty`).toBeGreaterThan(0);
        expect(
          PLACEHOLDER_RE.test(label),
          `HUB_UI.${key}.${lang} placeholder: ${label}`,
        ).toBe(false);
      }
    }
  });
});
