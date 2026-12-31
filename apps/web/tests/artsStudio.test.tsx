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

import ArtsPage from "@/app/arts/page";
import {
  ARTS_BADGES,
  ARTS_QUESTS,
  COLOR_ALCHEMIST_TARGETS,
  COLORING_TEMPLATES,
  GLOBAL_TRADITIONS,
  GUIDED_SONGS,
  RHYTHM_PRESETS,
} from "@/lib/artsData";
import { generateEarChallenge, getScaleNotes } from "@/lib/artsEngine";
import { useArtsStore } from "@/lib/artsStore";
import { useGamify } from "@/lib/gamify";
import { tHub } from "@/lib/hubI18n";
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
  useArtsStore.getState().resetArtsProfile();
}

beforeEach(() => {
  resetStores();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("1. Vector Coloring & Gallery Persistence", () => {
  it("switches templates, colors regions, supports Undo/Redo, saves to My Gallery (zero <img>), loads back, and deletes", () => {
    const { container } = render(<ArtsPage />);

    // Switch to Friendly Elephant template
    fireEvent.click(
      screen.getByRole("button", { name: rx(COLORING_TEMPLATES[1].title.en) }),
    );
    expect(screen.getByRole("heading", { name: COLORING_TEMPLATES[1].title.en })).toBeInTheDocument();

    // Pick Blue (#2A6F97) and color the first SVG region
    fireEvent.click(screen.getByRole("button", { name: "paint color #2A6F97" }));
    const regions = container.querySelectorAll('svg [role="button"]');
    expect(regions.length).toBeGreaterThan(0);

    fireEvent.click(regions[0]);
    expect(regions[0].getAttribute("fill")).toBe("#2A6F97");

    // Undo and Redo
    const undoBtn = screen.getByRole("button", { name: rx(tHub("undoBtn", "en")) });
    const redoBtn = screen.getByRole("button", { name: rx(tHub("redoBtn", "en")) });
    expect(undoBtn).toBeEnabled();
    expect(redoBtn).toBeDisabled();

    fireEvent.click(undoBtn);
    expect(container.querySelectorAll('svg [role="button"]')[0].getAttribute("fill")).not.toBe("#2A6F97");
    expect(redoBtn).toBeEnabled();

    fireEvent.click(redoBtn);
    expect(container.querySelectorAll('svg [role="button"]')[0].getAttribute("fill")).toBe("#2A6F97");

    // Save to Gallery
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("saveToGallery", "en")) }));
    expect(screen.getByText(rx(tHub("savedToGalleryMsg", "en")))).toBeInTheDocument();
    expect(useArtsStore.getState().gallery).toHaveLength(1);
    expect(useArtsStore.getState().unlockedBadges).toContain("first-canvas");

    // Switch to My Gallery — zero <img> tags, card renders cleanly
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("modeMyGallery", "en")) }));
    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(screen.getByText(COLORING_TEMPLATES[1].title.en)).toBeInTheDocument();

    // Load back to Editor
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("loadToEditor", "en")) }));
    expect(container.querySelectorAll('svg [role="button"]')[0].getAttribute("fill")).toBe("#2A6F97");

    // Return to My Gallery and delete artwork
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("modeMyGallery", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("deleteArtwork", "en")) }));
    expect(useArtsStore.getState().gallery).toHaveLength(0);
    expect(screen.getByText(tHub("galleryEmpty", "en"))).toBeInTheDocument();
  });
});

describe("2. Symmetry & Paint-to-Sound Canvas (jsdom null-context safety)", () => {
  it("handles symmetry modes, Stamp vs Brush tools, Musical Brush, pointer events, Play Painting & Save when canvas.getContext('2d') is null", () => {
    const { container } = render(<ArtsPage />);

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("modeSymmetryCanvas", "en")) }));

    // Verify canvas exists and jsdom null getContext shows graceful fallback without crashing
    const canvas = screen.getByLabelText(tHub("modeSymmetryCanvas", "en")) as HTMLCanvasElement;
    expect(canvas).toBeInTheDocument();
    expect(screen.getByText(tHub("canvasFallbackNote", "en"))).toBeInTheDocument();

    // Switch symmetry modes (mirror-4 -> mandala-8)
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("symMirror4", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("symMandala8", "en")) }));
    expect(
      screen.getByRole("button", { name: rx(tHub("symMandala8", "en")) }),
    ).toHaveAttribute("aria-pressed", "true");

    // Toggle Musical Brush ON
    const musicalBtn = screen.getByRole("button", { name: rx(tHub("musicalBrushLabel", "en")) });
    fireEvent.click(musicalBtn);
    expect(musicalBtn).toHaveAttribute("aria-pressed", "true");

    // Draw stroke via PointerEvents on <canvas>
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 320,
      bottom: 320,
      width: 320,
      height: 320,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(canvas, { clientX: 40, clientY: 80, pointerId: 1 });
    fireEvent.pointerMove(canvas, { clientX: 160, clientY: 140, pointerId: 1 });
    fireEvent.pointerMove(canvas, { clientX: 260, clientY: 220, pointerId: 1 });
    fireEvent.pointerUp(canvas, { pointerId: 1 });

    // Switch to Stamp tool, place a stamp, then back to Brush tool
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("toolStamp", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: "Golden Star" }));
    fireEvent.pointerDown(canvas, { clientX: 100, clientY: 100, pointerId: 2 });

    fireEvent.click(screen.getByRole("button", { name: /🖌️ Brush/i }));
    expect(screen.getByRole("button", { name: /🖌️ Brush/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Play Painting and Save to Gallery
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("playPaintingBtn", "en")) }));
    expect(screen.getByRole("button", { name: rx(tHub("stopPlayingBtn", "en")) })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3500);
    });
    expect(screen.getByRole("button", { name: rx(tHub("playPaintingBtn", "en")) })).toBeInTheDocument();
    vi.useRealTimers();

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("saveToGallery", "en")) }));
    const saved = useArtsStore.getState().gallery[0];
    expect(saved.kind).toBe("canvas");
    if (saved.kind === "canvas") {
      expect(saved.symmetry).toBe("mandala-8");
      expect(saved.strokes.length).toBeGreaterThanOrEqual(1);
      expect(saved.stamps.length).toBeGreaterThanOrEqual(1);
    }
    expect(useArtsStore.getState().unlockedBadges).toContain("symmetry-artist");
    expect(container.querySelectorAll("img")).toHaveLength(0);
  });
});

describe("3. Color Mixing Lab & Color Alchemist Quest", () => {
  it("mixes Red + Yellow into Warm Orange in cauldron, renders Classic Recipes, and solves Color Alchemist Quest", () => {
    render(<ArtsPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMixing", "en")) }));

    // Classic Color Recipes visible
    expect(screen.getByText(rx(tHub("classicRecipesTitle", "en")))).toBeInTheDocument();
    expect(screen.getAllByText(/Orange/i).length).toBeGreaterThanOrEqual(1);

    // Mix Red + Yellow in the 2-Paint Cauldron to record Orange (1/15)
    fireEvent.click(screen.getByRole("button", { name: `${tHub("paintBLabel", "en")} Yellow` }));

    expect(screen.getByText(tHub("tempWarm", "en"))).toBeInTheDocument();
    expect(useArtsStore.getState().mixesDiscovered).toContain("orange");
    expect(screen.getByText(`${tHub("mixesDiscoveredLabel", "en")}:`).parentElement).toHaveTextContent(
      rx(`${tHub("mixesDiscoveredLabel", "en")}:1/15`),
    );

    // Initial Alchemist Quest (index 1) is Green (Blue + Yellow)
    expect(COLOR_ALCHEMIST_TARGETS[1].targetId).toBe("green");
    const starsBefore = useHubStore.getState().starsBySubject.arts;

    // Show Hint
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("alchemistHintBtn", "en")) }));
    expect(screen.getByText(rx(COLOR_ALCHEMIST_TARGETS[1].hint.en))).toBeInTheDocument();

    // Mix Blue + Yellow to solve Green quest
    fireEvent.click(screen.getByRole("button", { name: `${tHub("paintALabel", "en")} Blue` }));
    expect(screen.getByText(rx(tHub("greatJob", "en")))).toBeInTheDocument();
    expect(useArtsStore.getState().completedQuestIds).toContain("alchemist-green");
    expect(useHubStore.getState().starsBySubject.arts).toBeGreaterThan(starsBefore);
  });
});

describe("4. Music & Rhythm Lab", () => {
  it("toggles Pentatonic/Diatonic, switches instruments, auto-switches to Diatonic on diatonic song, completes Follow Me via click + keyboard (with input/select guard)", () => {
    render(<ArtsPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMusic", "en")) }));

    // Initially Pentatonic (6 bars)
    expect(getScaleNotes("pentatonic")).toHaveLength(6);
    expect(screen.getByRole("button", { name: "C Do / সা" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "F Fa / মা" })).not.toBeInTheDocument();

    // Switch instruments (kalimba -> synth -> flute)
    fireEvent.click(screen.getByRole("button", { name: /Kalimba/i }));
    expect(useArtsStore.getState().instrument).toBe("kalimba");
    fireEvent.click(screen.getByRole("button", { name: /Warm Synth/i }));
    expect(useArtsStore.getState().instrument).toBe("synth");
    fireEvent.click(screen.getByRole("button", { name: /Soft Flute/i }));
    expect(useArtsStore.getState().instrument).toBe("flute");

    // Selecting Diatonic Guided Song ("Happy Scale") auto-switches scaleMode to "diatonic"
    const happyScale = GUIDED_SONGS.find((s) => s.id === "scale")!;
    fireEvent.click(screen.getByRole("button", { name: rx(happyScale.title.en) }));
    expect(useArtsStore.getState().scaleMode).toBe("diatonic");
    expect(screen.getByRole("button", { name: "F Fa / মা" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "B Ti / নি" })).toBeInTheDocument();

    // Switch back to Pentatonic and run "Follow Me" on Twinkle Star ([0, 0, 4, 4, 5, 5, 4])
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("scalePentatonic", "en")) }));
    const twinkle = GUIDED_SONGS.find((s) => s.id === "twinkle")!;
    fireEvent.click(screen.getByRole("button", { name: rx(twinkle.title.en) }));
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("followMeBtn", "en")) }));

    // Keyboard shortcut MUST be ignored when an <input> or <select> is focused
    const bpmSlider = screen.getByLabelText(tHub("tempoBpmLabel", "en"));
    const langSelect = screen.getByLabelText("Language");
    fireEvent.keyDown(bpmSlider, { key: "1" });
    fireEvent.keyDown(langSelect, { key: "1" });
    expect(screen.getByText(/Combo:/i).parentElement).toHaveTextContent(/Combo:\s*0/i);

    // Complete Twinkle Star step-by-step combining click & keyboard shortcuts ('1'=C, '4'=G, '5'=A in pentatonic)
    fireEvent.click(screen.getByRole("button", { name: "C Do / সা" }));
    fireEvent.keyDown(window, { key: "1" });
    fireEvent.click(screen.getByRole("button", { name: "G So / পা" }));
    fireEvent.keyDown(window, { key: "4" });
    fireEvent.click(screen.getByRole("button", { name: "A La / ধা" }));
    fireEvent.keyDown(window, { key: "5" });
    fireEvent.keyDown(window, { key: "4" });

    expect(screen.getByText(rx(tHub("songCompletedMsg", "en")))).toBeInTheDocument();
    expect(useArtsStore.getState().songsCompletedCount).toBe(1);
    expect(useArtsStore.getState().bestCombo).toBe(7);
  });

  it("toggles 8-step Rhythm Sequencer cells, loads cultural presets, and starts/stops playback cleanly", () => {
    vi.useFakeTimers();
    render(<ArtsPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMusic", "en")) }));

    // Toggle Kick step 2 cell
    const kickStep2 = screen.getByRole("button", { name: "Kick step 2" });
    expect(kickStep2).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(kickStep2);
    expect(kickStep2).toHaveAttribute("aria-pressed", "true");

    // Load Djembe Pulse preset
    const djembe = RHYTHM_PRESETS.find((p) => p.id === "djembe")!;
    fireEvent.click(screen.getByRole("button", { name: rx(djembe.title.en) }));
    expect(useArtsStore.getState().bpm).toBe(djembe.defaultBpm);

    // Start & Stop Beat Sequencer
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("playBeatBtn", "en")) }));
    expect(screen.getByRole("button", { name: rx(tHub("stopBeatBtn", "en")) })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("stopBeatBtn", "en")) }));
    expect(screen.getByRole("button", { name: rx(tHub("playBeatBtn", "en")) })).toBeInTheDocument();
  });

  it("runs Listen & Echo Ear Challenge, updates streak on match, and resets cleanly when tier or scaleMode changes", () => {
    vi.useFakeTimers();
    render(<ArtsPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMusic", "en")) }));

    // Tier 1 Pentatonic contour has length 1
    expect(screen.getByText(rx(`${tHub("earContourLabel", "en")} (1)`))).toBeInTheDocument();

    // Arm and play the mystery note clue
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("earPlayClueBtn", "en")) }));
    act(() => {
      vi.advanceTimersByTime(600);
    });

    // Solve Tier 1 seed 1 challenge
    const expectedIdx = generateEarChallenge(1, "pentatonic", 1)[0];
    const scaleNote = getScaleNotes("pentatonic").find((n) => n.noteIdx === expectedIdx)!;
    fireEvent.click(screen.getByRole("button", { name: `${scaleNote.note} ${scaleNote.solfege}` }));

    expect(screen.getByText(rx(tHub("greatJob", "en")))).toBeInTheDocument();
    expect(useArtsStore.getState().earStreak).toBe(1);

    // Switching to Tier 2 resets challenge & changes contour length to 2
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("artsTier2Title", "en")) }));
    expect(screen.getByText(rx(`${tHub("earContourLabel", "en")} (2)`))).toBeInTheDocument();
    expect(screen.queryByText(rx(tHub("greatJob", "en")))).not.toBeInTheDocument();

    // Switching scaleMode to Diatonic also resets cleanly
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("earPlayClueBtn", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("scaleDiatonic", "en")) }));
    expect(screen.queryByText(/Tap the matching bars in order!/i)).toBeInTheDocument();
  });

  it("arms a fresh Ear Challenge on 'New Echo' without self-cancelling and earns a streak when matched", () => {
    vi.useFakeTimers();
    render(<ArtsPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMusic", "en")) }));

    // Click New Echo (advances seed from 1 -> 2)
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("earNewBtn", "en")) }));
    act(() => {
      vi.advanceTimersByTime(600);
    });

    const expectedIdx = generateEarChallenge(1, "pentatonic", 2)[0];
    const bar = getScaleNotes("pentatonic").find((n) => n.noteIdx === expectedIdx)!;
    fireEvent.click(screen.getByRole("button", { name: `${bar.note} ${bar.solfege}` }));

    expect(screen.getByText(rx(tHub("greatJob", "en")))).toBeInTheDocument();
    expect(useArtsStore.getState().earStreak).toBe(1);
  });

  it("updates BPM during Beat Sequencer playback without firing extra synchronous drum hits on slider drag", () => {
    vi.useFakeTimers();

    const oscStart = vi.fn();
    const bufStart = vi.fn();
    class SpyAudioContext {
      state = "running";
      sampleRate = 44100;
      currentTime = 0;
      destination = {};
      resume = vi.fn(async () => {});
      createBuffer = vi.fn(() => ({ getChannelData: () => new Float32Array(1024) }));
      createBufferSource = vi.fn(() => ({ buffer: null, connect: vi.fn(), start: bufStart, stop: vi.fn() }));
      createBiquadFilter = vi.fn(() => ({ type: "lowpass", frequency: { value: 0 }, connect: vi.fn() }));
      createOscillator = vi.fn(() => ({
        type: "sine",
        frequency: { value: 0, exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: oscStart,
        stop: vi.fn(),
      }));
      createGain = vi.fn(() => ({
        gain: { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
      }));
    }

    const win = window as unknown as { AudioContext?: unknown };
    const origAC = win.AudioContext;
    win.AudioContext = SpyAudioContext;

    try {
      render(<ArtsPage />);
      fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMusic", "en")) }));
      fireEvent.click(screen.getByRole("button", { name: rx(tHub("playBeatBtn", "en")) }));

      const oscAfterStart = oscStart.mock.calls.length;
      const bufAfterStart = bufStart.mock.calls.length;
      expect(oscAfterStart + bufAfterStart).toBeGreaterThan(0);

      const bpmSlider = screen.getByLabelText(tHub("tempoBpmLabel", "en"));
      fireEvent.change(bpmSlider, { target: { value: "120" } });
      fireEvent.change(bpmSlider, { target: { value: "135" } });
      fireEvent.change(bpmSlider, { target: { value: "150" } });

      // No extra synchronous drum hits during BPM drag
      expect(oscStart.mock.calls.length).toBe(oscAfterStart);
      expect(bufStart.mock.calls.length).toBe(bufAfterStart);
    } finally {
      win.AudioContext = origAC;
    }
  });

  it("cancels active Follow Me cleanly when switching to Pentatonic on a diatonic song", () => {
    render(<ArtsPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMusic", "en")) }));

    const happyScale = GUIDED_SONGS.find((s) => s.id === "scale")!;
    fireEvent.click(screen.getByRole("button", { name: rx(happyScale.title.en) }));
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("followMeBtn", "en")) }));
    expect(screen.getByRole("button", { name: rx(tHub("stopFollowBtn", "en")) })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("scalePentatonic", "en")) }));
    expect(screen.queryByRole("button", { name: rx(tHub("stopFollowBtn", "en")) })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: rx(tHub("followMeBtn", "en")) })).toBeInTheDocument();
  });
});

describe("2b. Canvas Tier Sync, Gallery Playback Stop & Anti-Farming Regressions", () => {
  it("syncs Canvas symmetry/musical-brush defaults across Tier 1->2->3, stops Play Painting on canvas->gallery switch, and toggles Gallery Play/Stop", () => {
    vi.useFakeTimers();
    render(<ArtsPage />);

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("modeSymmetryCanvas", "en")) }));
    expect(screen.getByRole("button", { name: rx(tHub("symNone", "en")) })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: rx(tHub("musicalBrushLabel", "en")) })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    // Tier 1 -> Tier 2 enables mirror-4 symmetry
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("artsTier2Title", "en")) }));
    expect(screen.getByRole("button", { name: rx(tHub("symMirror4", "en")) })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Tier 2 -> Tier 3 enables Musical Brush
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("artsTier3Title", "en")) }));
    expect(screen.getByRole("button", { name: rx(tHub("musicalBrushLabel", "en")) })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Draw a stroke, start Play Painting, save, then switch to My Gallery -> stops active Play Painting
    const canvas = screen.getByLabelText(tHub("modeSymmetryCanvas", "en")) as HTMLCanvasElement;
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      right: 320,
      bottom: 320,
      width: 320,
      height: 320,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    fireEvent.pointerDown(canvas, { clientX: 50, clientY: 80, pointerId: 1 });
    fireEvent.pointerMove(canvas, { clientX: 180, clientY: 160, pointerId: 1 });
    fireEvent.pointerUp(canvas, { pointerId: 1 });

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("playPaintingBtn", "en")) }));
    expect(screen.getByRole("button", { name: rx(tHub("stopPlayingBtn", "en")) })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: rx(tHub("saveToGallery", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("modeMyGallery", "en")) }));

    // Playback stopped on canvas -> gallery transition, so gallery card shows Play Painting
    const playGalleryBtn = screen.getByRole("button", { name: rx(tHub("playPaintingBtn", "en")) });
    fireEvent.click(playGalleryBtn);
    const stopGalleryBtn = screen.getByRole("button", { name: rx(tHub("stopPlayingBtn", "en")) });
    expect(stopGalleryBtn).toBeInTheDocument();

    fireEvent.click(stopGalleryBtn);
    expect(screen.getByRole("button", { name: rx(tHub("playPaintingBtn", "en")) })).toBeInTheDocument();
  });

  it("prevents duplicate star farming on already-solved Color Alchemist and NCAS Quests", () => {
    render(<ArtsPage />);

    // Color Alchemist anti-farming
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMixing", "en")) }));
    fireEvent.click(screen.getByRole("button", { name: `${tHub("paintALabel", "en")} Blue` }));
    const starsAfterAlchemist = useHubStore.getState().starsBySubject.arts;
    fireEvent.click(screen.getByRole("button", { name: tHub("check", "en") }));
    fireEvent.click(screen.getByRole("button", { name: `${tHub("paintALabel", "en")} Blue` }));
    expect(useHubStore.getState().starsBySubject.arts).toBe(starsAfterAlchemist);

    // NCAS Quest anti-farming
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabArtsMissions", "en")) }));
    const firstQuest = ARTS_QUESTS[0];
    const choiceBtn = screen.getByRole("button", { name: firstQuest.choices[firstQuest.answerIndex].en });
    fireEvent.click(choiceBtn);
    const starsAfterQuest = useHubStore.getState().starsBySubject.arts;
    expect(choiceBtn).toBeDisabled();
    fireEvent.click(choiceBtn);
    expect(useHubStore.getState().starsBySubject.arts).toBe(starsAfterQuest);
  });
});

describe("5. Global Arts & Badges (tabArtsMissions)", () => {
  it("explores a Global Tradition card, solves an NCAS Arts Quest, gains stars, and updates Badges & Stamps showcase", () => {
    vi.useFakeTimers();
    render(<ArtsPage />);
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabArtsMissions", "en")) }));

    // Explore Bengal Alpana & Ektara (Hear Groove + Collect Culture Star)
    const bengalTitle = GLOBAL_TRADITIONS[0].title.en;
    const bengalCard = screen.getByText(bengalTitle).closest("article")!;
    fireEvent.click(within(bengalCard).getByRole("button", { name: rx(tHub("hearGrooveBtn", "en")) }));
    act(() => {
      vi.advanceTimersByTime(2200);
    });

    const starsBefore = useHubStore.getState().starsBySubject.arts;
    fireEvent.click(within(bengalCard).getByRole("button", { name: rx(tHub("markExploredBtn", "en")) }));
    expect(useArtsStore.getState().exploredTraditionIds).toContain(GLOBAL_TRADITIONS[0].id);
    expect(useHubStore.getState().starsBySubject.arts).toBeGreaterThan(starsBefore);
    expect(within(bengalCard).getAllByText(rx(tHub("exploredBadge", "en"))).length).toBeGreaterThanOrEqual(1);

    // Answer the first NCAS Arts Quest correctly
    const firstQuest = ARTS_QUESTS[0];
    const correctChoice = firstQuest.choices[firstQuest.answerIndex].en;
    fireEvent.click(screen.getByRole("button", { name: correctChoice }));
    expect(screen.getByText(firstQuest.why.en)).toBeInTheDocument();
    expect(useArtsStore.getState().completedQuestIds).toContain(firstQuest.id);

    // Verify Rhythm Keeper badge & Alpana Lotus stamp are now unlocked in the showcase
    const rhythmBadge = ARTS_BADGES.find((b) => b.id === "rhythm-keeper")!;
    const badgeCard = screen.getByText(rhythmBadge.title.en).closest("div")!;
    expect(within(badgeCard).getByText(tHub("badgeUnlocked", "en"))).toBeInTheDocument();
    expect(useArtsStore.getState().unlockedStamps).toContain("lotus");
  });
});

describe("6. Multilingual & RTL Switching", () => {
  it("switches across en, bn, ar, and ur with RTL on main while keeping rhythm sequencer and canvas containers dir='ltr'", () => {
    const { container } = render(<ArtsPage />);
    const langSelect = screen.getByLabelText("Language");

    // Arabic (RTL)
    fireEvent.change(langSelect, { target: { value: "ar" } });
    expect(container.querySelector("main")).toHaveAttribute("dir", "rtl");
    expect(screen.getByText(tHub("artsTitle", "ar"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: rx(tHub("dailySparkTryBtn", "ar")) })).toHaveTextContent("←");

    // Canvas container stays dir="ltr" inside RTL layout
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("modeSymmetryCanvas", "ar")) }));
    const canvasEl = screen.getByLabelText(tHub("modeSymmetryCanvas", "ar"));
    expect(canvasEl.closest('[dir="ltr"]')).toBeTruthy();

    // Urdu (RTL) + Music tab rhythm grid stays dir="ltr" + localized bestLabel without outer dir="ltr"
    fireEvent.change(langSelect, { target: { value: "ur" } });
    expect(container.querySelector("main")).toHaveAttribute("dir", "rtl");
    expect(screen.getByText(tHub("artsTitle", "ur"))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: rx(tHub("dailySparkTryBtn", "ur")) })).toHaveTextContent("←");
    fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMusic", "ur")) }));
    const bestSpan = screen.getByText(rx(tHub("bestLabel", "ur")));
    expect(bestSpan).toBeInTheDocument();
    expect(bestSpan.closest('[dir="ltr"]')).toBeNull();
    const stepButton = screen.getAllByRole("button", { name: /step 1/i })[0];
    expect(stepButton.closest('[dir="ltr"]')).toBeTruthy();

    // Bengali (LTR)
    fireEvent.change(langSelect, { target: { value: "bn" } });
    expect(container.querySelector("main")).toHaveAttribute("dir", "ltr");
    expect(screen.getByText(tHub("artsTitle", "bn"))).toBeInTheDocument();

    // English (LTR)
    fireEvent.change(langSelect, { target: { value: "en" } });
    expect(container.querySelector("main")).toHaveAttribute("dir", "ltr");
    expect(screen.getByText(tHub("artsTitle", "en"))).toBeInTheDocument();
  });
});

describe("7. Timer & Sound-Mute Safety", () => {
  it("halts active sequencer playback when sound is muted and clears timers cleanly on tab switch and unmount", () => {
    vi.useFakeTimers();

    const oscStart = vi.fn();
    class SpyAudioContext {
      state = "running";
      sampleRate = 44100;
      currentTime = 0;
      destination = {};
      resume = vi.fn(async () => {});
      createBuffer = vi.fn(() => ({ getChannelData: () => new Float32Array(1024) }));
      createBufferSource = vi.fn(() => ({ buffer: null, connect: vi.fn(), start: vi.fn(), stop: vi.fn() }));
      createBiquadFilter = vi.fn(() => ({ type: "lowpass", frequency: { value: 0 }, connect: vi.fn() }));
      createOscillator = vi.fn(() => ({
        type: "sine",
        frequency: { value: 0, exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: oscStart,
        stop: vi.fn(),
      }));
      createGain = vi.fn(() => ({
        gain: { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
      }));
    }

    const win = window as unknown as { AudioContext?: unknown };
    const origAC = win.AudioContext;
    win.AudioContext = SpyAudioContext;

    try {
      const { unmount } = render(<ArtsPage />);
      fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMusic", "en")) }));

      // Start sequencer & verify it stops automatically on mute
      fireEvent.click(screen.getByRole("button", { name: rx(tHub("playBeatBtn", "en")) }));
      expect(screen.getByRole("button", { name: rx(tHub("stopBeatBtn", "en")) })).toBeInTheDocument();

      act(() => {
        useSettings.setState({ sound: false });
      });

      expect(screen.getByRole("button", { name: rx(tHub("playBeatBtn", "en")) })).toBeInTheDocument();
      const countAtMute = oscStart.mock.calls.length;
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(oscStart.mock.calls.length).toBe(countAtMute);

      // Re-enable sound, start Listen demo & Beat Sequencer, then switch tabs
      act(() => {
        useSettings.setState({ sound: true });
      });
      fireEvent.click(screen.getByRole("button", { name: rx(tHub("listenDemoBtn", "en")) }));
      fireEvent.click(screen.getByRole("button", { name: rx(tHub("playBeatBtn", "en")) }));

      const countBeforeSwitch = oscStart.mock.calls.length;
      fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabColoring", "en")) }));

      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(oscStart.mock.calls.length).toBe(countBeforeSwitch);

      // Start sequencer again and unmount while running — zero timer leaks or errors
      fireEvent.click(screen.getByRole("button", { name: rx(tHub("tabMusic", "en")) }));
      fireEvent.click(screen.getByRole("button", { name: rx(tHub("playBeatBtn", "en")) }));
      const countBeforeUnmount = oscStart.mock.calls.length;
      unmount();

      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(oscStart.mock.calls.length).toBe(countBeforeUnmount);
    } finally {
      win.AudioContext = origAC;
    }
  });
});
