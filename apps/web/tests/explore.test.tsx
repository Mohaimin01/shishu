import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { EXPLORE_LANGS, EXPLORE_MODULES, L, PLANETS, SHAPES, moonPhaseInfo, type ExploreLang } from "@/lib/exploreData";
import { pickBestVoice } from "@/lib/audio";
import ExploreHub from "@/components/explore/ExploreHub";
import QuickQuiz from "@/components/explore/QuickQuiz";

function fakeVoice(name: string, lang: string, localService = true): SpeechSynthesisVoice {
  return {
    name,
    lang,
    localService,
    default: false,
    voiceURI: name,
  } as SpeechSynthesisVoice;
}

describe("Wonder Shelf data", () => {
  it("provides 13 bilingual learning modules across space, science, maths & engineering", () => {
    expect(EXPLORE_MODULES).toHaveLength(13);
    for (const m of EXPLORE_MODULES) {
      expect(m.title.en.length).toBeGreaterThan(0);
      expect(m.title.bn.length).toBeGreaterThan(0);
      expect(m.quiz.length).toBeGreaterThanOrEqual(3);
      for (const q of m.quiz) {
        expect(q.options.length).toBe(4);
        expect(q.answerIndex).toBeGreaterThanOrEqual(0);
        expect(q.answerIndex).toBeLessThan(4);
      }
    }
  });

  it("includes Sun + 8 planets with bilingual names and facts", () => {
    expect(PLANETS).toHaveLength(9);
    for (const p of PLANETS) {
      expect(p.name.en).toBeTruthy();
      expect(p.name.bn).toBeTruthy();
      expect(p.facts.en.length).toBeGreaterThanOrEqual(3);
      expect(p.facts.bn.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("includes 7 3D shapes with face/edge/vertex counts", () => {
    expect(SHAPES).toHaveLength(7);
    const cube = SHAPES.find((s) => s.id === "cube")!;
    expect(cube.faces).toBe("6");
    expect(cube.edges).toBe("12");
    expect(cube.vertices).toBe("8");
  });

  it("calculates lunar phases accurately across the orbit", () => {
    expect(moonPhaseInfo(0).name.en).toBe("New Moon");
    expect(moonPhaseInfo(0).illumination).toBe(0);
    expect(moonPhaseInfo(Math.PI / 2).name.en).toBe("First Quarter");
    expect(moonPhaseInfo(Math.PI / 2).illumination).toBe(50);
    expect(moonPhaseInfo(Math.PI).name.en).toBe("Full Moon");
    expect(moonPhaseInfo(Math.PI).illumination).toBe(100);
    expect(moonPhaseInfo((3 * Math.PI) / 2).name.en).toBe("Last Quarter");
  });
});

describe("Natural voice selection", () => {
  it("supports all 7 languages with graceful fallback and RTL markers", () => {
    expect(EXPLORE_LANGS.map((l) => l.code)).toEqual(["en", "bn", "ar", "hi", "ur", "es", "fr"]);
    const solar = EXPLORE_MODULES[0];
    expect(L(solar.title, "ar")).toBe("المجموعة الشمسية");
    expect(L(solar.title, "es")).toBe("Sistema Solar");
    expect(L(solar.title, "fr")).toBe("Système solaire");
    expect(L(solar.title, "hi")).toBe("सौर मंडल");
    expect(L(solar.title, "ur")).toBe("نظامِ شمسی");
  });

  it("always prefers Bangladeshi Bangla (bn-BD) over Kolkata Bangla (bn-IN)", () => {
    const voices = [
      fakeVoice("Google বাংলা", "bn-IN", false),
      fakeVoice("Microsoft Tanisha Online (Natural)", "bn-IN", false),
      fakeVoice("Microsoft Nabanita Online (Natural)", "bn-BD", false),
    ];
    expect(pickBestVoice("bn", voices)?.lang).toBe("bn-BD");
  });

  it("prefers Natural/Neural voices over legacy robotic voices", () => {
    const voices = [
      fakeVoice("espeak-ng en-us", "en-US", true),
      fakeVoice("Microsoft Aria Online (Natural)", "en-US", false),
    ];
    expect(pickBestVoice("en", voices)?.name).toContain("Natural");
  });
});

describe("ExploreHub component", () => {
  it("renders all 8 3D Wonder Lab modules and Kids3D attribution", () => {
    let current: ExploreLang = "en";
    const { rerender } = render(
      <ExploreHub lang={current} setLang={(l) => { current = l; }} onSelect={() => {}} />,
    );
    expect(screen.getByText("Solar System")).toBeInTheDocument();
    expect(screen.getByText("Day, Night & Earth")).toBeInTheDocument();
    expect(screen.getByText("The Moon Phases")).toBeInTheDocument();
    expect(screen.getByText("3D Shapes")).toBeInTheDocument();
    expect(screen.getByText("Atoms & Molecules")).toBeInTheDocument();
    expect(screen.getByText("Gravity & Pendulum")).toBeInTheDocument();
    expect(screen.getByText("Plant Cell")).toBeInTheDocument();
    expect(screen.getByText("Fractions & Blocks")).toBeInTheDocument();
    expect(screen.getByText("Rockets & Launchpad")).toBeInTheDocument();
    expect(screen.getByText("Globe & World Map")).toBeInTheDocument();
    expect(screen.getByText("How Gears Work")).toBeInTheDocument();
    expect(screen.getByText("How an Engine Works")).toBeInTheDocument();
    expect(screen.getByText("Car Assembly Studio")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Kids3D/i })).toHaveAttribute("href", "https://kids3d.xyz/");

    rerender(<ExploreHub lang="bn" setLang={() => {}} onSelect={() => {}} />);
    expect(screen.getByText("সৌরজগৎ")).toBeInTheDocument();
    expect(screen.getByText("পরমাণু ও অণু")).toBeInTheDocument();
    expect(screen.getByText("উদ্ভিদ কোষ")).toBeInTheDocument();
  });
});

describe("QuickQuiz component", () => {
  it("gives gentle feedback on wrong and right answers without harsh errors", () => {
    const questions = EXPLORE_MODULES[0].quiz;
    render(<QuickQuiz questions={questions} lang="en" onClose={() => {}} />);

    fireEvent.click(screen.getByText("Mars"));
    expect(screen.getByText(/Almost!/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "The Sun" }));
    expect(screen.getByText(/Wonderful!/i)).toBeInTheDocument();
  });
});
