import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useGamify } from "@/lib/gamify";
import * as hubData from "@/lib/hubData";
import { EXPLORE_LANGS, isRtl, type FullLocalized, type HubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";
import {
  CONCEPT_DETAILS,
  CULTURAL_MISSIONS,
  DAILY_LANGUAGE_SPARKS,
  EDUCATOR_GUIDES,
  EXTRA_SCHOOL_CARDS,
  LANGUAGE_BADGES,
  LANGUAGE_CARDS,
  LANGUAGE_STAMPS,
  LANGUAGE_THEMES,
  SCRIPT_PROFILES,
  SENTENCE_EXERCISES,
  type LanguageTab,
} from "@/lib/languageData";
import {
  buildTileBank,
  checkSentenceOrder,
  cleanSpokenText,
  computeMasteryStage,
  computeNextReviewIntervalMs,
  createMemoryDeck,
  evaluateLanguageUnlocks,
  evaluateMemoryPick,
  getCardsForTheme,
  getDailyLanguageSpark,
  getDueReviewConceptIds,
  getQuizOptions,
  HOUR_MS,
} from "@/lib/languageEngine";
import { LANGUAGE_UI } from "@/lib/languageI18n";
import { STARTER_LANGUAGE_STAMPS, useLanguageStore } from "@/lib/languageStore";
import { useSettings } from "@/store";

const ALL_LANGS: HubLang[] = ["en", "bn", "ar", "hi", "ur", "es", "fr"];
const PLACEHOLDER_RE = /\b(TODO|TBD|undefined|NaN|null)\b/;

function resetAllStores() {
  localStorage.clear();
  useLanguageStore.getState().resetLanguageProfile();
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
  useSettings.setState({ sound: true });
}

beforeEach(() => {
  resetAllStores();
});

afterEach(() => {
  resetAllStores();
});

function assertLocalized7Clean(entry: FullLocalized, context: string) {
  for (const lang of ALL_LANGS) {
    const value = entry[lang];
    expect(typeof value, `${context}.${lang} must be string`).toBe("string");
    expect(value.trim().length, `${context}.${lang} must be non-empty`).toBeGreaterThan(0);
    expect(PLACEHOLDER_RE.test(value), `${context}.${lang} has placeholder: ${value}`).toBe(false);
  }
}

describe("1. 7-Language Parity & Curriculum Integrity", () => {
  it("matches the canonical 7 EXPLORE_LANGS", () => {
    expect(EXPLORE_LANGS.map((l) => l.code)).toEqual(ALL_LANGS);
  });

  it("validates every LANGUAGE_UI key across all 7 languages with zero placeholders", () => {
    const keys = Object.keys(LANGUAGE_UI) as Array<keyof typeof LANGUAGE_UI>;
    expect(keys.length).toBeGreaterThan(30);
    for (const key of keys) {
      assertLocalized7Clean(LANGUAGE_UI[key], `LANGUAGE_UI.${key}`);
    }
  });

  it("preserves VOCAB_THEMES & VOCAB_CARDS (including v-cat) inside 7 themes and 42 cards", () => {
    expect(LANGUAGE_THEMES).toHaveLength(7);
    expect(LANGUAGE_THEMES.slice(0, hubData.VOCAB_THEMES.length)).toEqual(hubData.VOCAB_THEMES);
    expect(LANGUAGE_THEMES.some((t) => t.id === "school")).toBe(true);
    for (const theme of LANGUAGE_THEMES) {
      assertLocalized7Clean(theme.label, `LANGUAGE_THEMES[${theme.id}].label`);
    }

    expect(EXTRA_SCHOOL_CARDS).toHaveLength(6);
    expect(LANGUAGE_CARDS).toHaveLength(42);
    expect(LANGUAGE_CARDS.slice(0, hubData.VOCAB_CARDS.length)).toEqual(hubData.VOCAB_CARDS);
    expect(LANGUAGE_CARDS[0].id).toBe("v-cat");

    const cardIds = new Set<string>();
    for (const card of LANGUAGE_CARDS) {
      expect(cardIds.has(card.id)).toBe(false);
      cardIds.add(card.id);
      assertLocalized7Clean(card.words, `LANGUAGE_CARDS[${card.id}].words`);
    }
  });

  it("provides CONCEPT_DETAILS for all 42 cards with 1-3 syllables per language", () => {
    for (const card of LANGUAGE_CARDS) {
      const detail = CONCEPT_DETAILS[card.id];
      expect(detail, `Missing CONCEPT_DETAILS for ${card.id}`).toBeDefined();
      assertLocalized7Clean(detail.phonetic, `CONCEPT_DETAILS[${card.id}].phonetic`);
      expect(["Pre-A1", "A1"]).toContain(detail.cefr);
      expect(detail.actfl.length).toBeGreaterThanOrEqual(1);

      for (const lang of ALL_LANGS) {
        const chunks = detail.syllables[lang];
        expect(Array.isArray(chunks), `${card.id}.syllables.${lang}`).toBe(true);
        expect(chunks.length, `${card.id}.syllables.${lang} count`).toBeGreaterThanOrEqual(1);
        expect(chunks.length, `${card.id}.syllables.${lang} count`).toBeLessThanOrEqual(3);
        for (const chunk of chunks) {
          expect(chunk.trim().length).toBeGreaterThan(0);
          expect(chunk.includes("-"), `${card.id}.syllables.${lang} chunk '${chunk}' has hyphen`).toBe(false);
          expect(PLACEHOLDER_RE.test(chunk)).toBe(false);
        }
      }

      if (detail.culturalNote) {
        assertLocalized7Clean(detail.culturalNote, `CONCEPT_DETAILS[${card.id}].culturalNote`);
      }
      if (detail.regionalVariants) {
        for (const [vLang, variants] of Object.entries(detail.regionalVariants)) {
          expect(ALL_LANGS).toContain(vLang);
          for (const variant of variants ?? []) {
            expect(variant.text.trim().length).toBeGreaterThan(0);
            expect(variant.phonetic.trim().length).toBeGreaterThan(0);
            expect(PLACEHOLDER_RE.test(variant.text)).toBe(false);
            expect(PLACEHOLDER_RE.test(variant.phonetic)).toBe(false);
            assertLocalized7Clean(variant.tag, `CONCEPT_DETAILS[${card.id}].regionalVariants.${vLang}`);
          }
        }
      }
    }
  });

  it("validates SCRIPT_PROFILES, SENTENCE_EXERCISES (9), CULTURAL_MISSIONS (6), DAILY_LANGUAGE_SPARKS (7), STAMPS (8), BADGES (8), and EDUCATOR_GUIDES", () => {
    for (const lang of ALL_LANGS) {
      const profile = SCRIPT_PROFILES[lang];
      expect(profile.lang).toBe(lang);
      expect(profile.dir).toBe(isRtl(lang) ? "rtl" : "ltr");
      expect(profile.badge.trim().length).toBeGreaterThan(0);
      assertLocalized7Clean(profile.name, `SCRIPT_PROFILES[${lang}].name`);
      assertLocalized7Clean(profile.phonicsTip, `SCRIPT_PROFILES[${lang}].phonicsTip`);
    }

    expect(SENTENCE_EXERCISES).toHaveLength(9);
    for (const tier of [1, 2, 3] as const) {
      expect(SENTENCE_EXERCISES.filter((s) => s.tier === tier)).toHaveLength(3);
    }
    for (const ex of SENTENCE_EXERCISES) {
      assertLocalized7Clean(ex.prompt, `SENTENCE_EXERCISES[${ex.id}].prompt`);
      assertLocalized7Clean(ex.gloss, `SENTENCE_EXERCISES[${ex.id}].gloss`);
      expect(ex.tokens.ar, `${ex.id}.tokens.ar must not have standalone 'و'`).not.toContain("و");
      for (const lang of ALL_LANGS) {
        expect(ex.tokens[lang].length).toBeGreaterThanOrEqual(2);
        const tokenSet = new Set(ex.tokens[lang]);
        for (const tok of ex.tokens[lang]) {
          expect(tok.trim().length).toBeGreaterThan(0);
          expect(PLACEHOLDER_RE.test(tok)).toBe(false);
        }
        for (const dist of ex.distractors[lang]) {
          expect(dist.trim().length).toBeGreaterThan(0);
          expect(PLACEHOLDER_RE.test(dist)).toBe(false);
          expect(tokenSet.has(dist), `${ex.id}.${lang} distractor '${dist}' overlaps tokens`).toBe(false);
        }
      }
    }

    const goodbyeTomorrow = SENTENCE_EXERCISES.find((ex) => ex.id === "sent-t3-goodbye-tomorrow");
    expect(goodbyeTomorrow).toBeDefined();
    const tomorrowMarkers: Record<HubLang, RegExp> = {
      en: /tomorrow/i,
      bn: /কাল/,
      ar: /الغد/,
      hi: /कल/,
      ur: /کل/,
      es: /mañana/i,
      fr: /demain/i,
    };
    for (const lang of ALL_LANGS) {
      expect(goodbyeTomorrow!.prompt[lang]).toMatch(tomorrowMarkers[lang]);
      expect(goodbyeTomorrow!.tokens[lang].join(" ")).toMatch(tomorrowMarkers[lang]);
    }

    expect(CULTURAL_MISSIONS).toHaveLength(6);
    for (const tier of [1, 2, 3] as const) {
      expect(CULTURAL_MISSIONS.filter((m) => m.tier === tier)).toHaveLength(2);
    }
    for (const mission of CULTURAL_MISSIONS) {
      assertLocalized7Clean(mission.region, `CULTURAL_MISSIONS[${mission.id}].region`);
      assertLocalized7Clean(mission.title, `CULTURAL_MISSIONS[${mission.id}].title`);
      assertLocalized7Clean(mission.culturalNote, `CULTURAL_MISSIONS[${mission.id}].culturalNote`);
      assertLocalized7Clean(mission.question, `CULTURAL_MISSIONS[${mission.id}].question`);
      assertLocalized7Clean(mission.why, `CULTURAL_MISSIONS[${mission.id}].why`);
      expect(mission.choices).toHaveLength(3);
      mission.choices.forEach((choice, idx) =>
        assertLocalized7Clean(choice, `CULTURAL_MISSIONS[${mission.id}].choices[${idx}]`),
      );
      expect(mission.answerIndex).toBeGreaterThanOrEqual(0);
      expect(mission.answerIndex).toBeLessThan(mission.choices.length);
      expect(mission.dialogue.length).toBeGreaterThanOrEqual(2);
      mission.dialogue.forEach((turn, idx) => {
        expect(turn.speaker.trim().length).toBeGreaterThan(0);
        assertLocalized7Clean(turn.text, `CULTURAL_MISSIONS[${mission.id}].dialogue[${idx}].text`);
        assertLocalized7Clean(
          turn.phonetic,
          `CULTURAL_MISSIONS[${mission.id}].dialogue[${idx}].phonetic`,
        );
      });
    }

    const cardIds = new Set(LANGUAGE_CARDS.map((c) => c.id));
    expect(DAILY_LANGUAGE_SPARKS).toHaveLength(7);
    for (const spark of DAILY_LANGUAGE_SPARKS) {
      assertLocalized7Clean(spark.title, `DAILY_LANGUAGE_SPARKS[${spark.id}].title`);
      assertLocalized7Clean(spark.prompt, `DAILY_LANGUAGE_SPARKS[${spark.id}].prompt`);
      expect(cardIds.has(spark.focusCardId)).toBe(true);
      expect(["discover", "play", "build", "passport"]).toContain(spark.suggestedTab);
    }

    expect(LANGUAGE_STAMPS).toHaveLength(8);
    expect(STARTER_LANGUAGE_STAMPS.length).toBeGreaterThanOrEqual(1);
    for (const stamp of LANGUAGE_STAMPS) {
      assertLocalized7Clean(stamp.label, `LANGUAGE_STAMPS[${stamp.id}].label`);
    }

    expect(LANGUAGE_BADGES).toHaveLength(8);
    for (const badge of LANGUAGE_BADGES) {
      assertLocalized7Clean(badge.title, `LANGUAGE_BADGES[${badge.id}].title`);
      assertLocalized7Clean(badge.desc, `LANGUAGE_BADGES[${badge.id}].desc`);
    }

    const tabs: LanguageTab[] = ["discover", "play", "build", "passport"];
    for (const tab of tabs) {
      const guide = EDUCATOR_GUIDES[tab];
      expect(guide.tab).toBe(tab);
      expect(guide.actfl.length).toBeGreaterThanOrEqual(1);
      expect(guide.cefrRange.trim().length).toBeGreaterThan(0);
      assertLocalized7Clean(guide.sorFocus, `EDUCATOR_GUIDES[${tab}].sorFocus`);
      assertLocalized7Clean(guide.classroomPrompt, `EDUCATOR_GUIDES[${tab}].classroomPrompt`);
      assertLocalized7Clean(guide.offlineTip, `EDUCATOR_GUIDES[${tab}].offlineTip`);
    }
  });
});

describe("2. Pure Engine Determinism & Edge Cases", () => {
  it("filters LANGUAGE_CARDS via getCardsForTheme for 'all', 'school', and other themes", () => {
    const all = getCardsForTheme("all");
    expect(all).toHaveLength(42);

    const school = getCardsForTheme("school");
    expect(school).toHaveLength(6);
    expect(school.every((c) => c.theme === "school")).toBe(true);

    const animals = getCardsForTheme("animals");
    expect(animals).toHaveLength(6);
    expect(animals.every((c) => c.theme === "animals")).toBe(true);
  });

  it("picks 4 unique quiz options including targetCard and rotates targetCard across positions 0..3", () => {
    const pool = getCardsForTheme("animals");
    const target = pool[0];
    const observedPositions = new Set<number>();

    for (let seed = 0; seed < 8; seed++) {
      const optionsA = getQuizOptions(pool, target, seed);
      const optionsB = getQuizOptions(pool, target, seed);
      expect(optionsA).toEqual(optionsB);
      expect(optionsA).toHaveLength(4);
      expect(new Set(optionsA.map((o) => o.id)).size).toBe(4);
      const idx = optionsA.findIndex((o) => o.id === target.id);
      expect(idx).toBeGreaterThanOrEqual(0);
      observedPositions.add(idx);
    }

    expect(observedPositions).toEqual(new Set([0, 1, 2, 3]));

    // Pool smaller than 4 safely tops up from LANGUAGE_CARDS
    const tinyOpts = getQuizOptions([target], target, 3);
    expect(tinyOpts).toHaveLength(4);
    expect(new Set(tinyOpts.map((o) => o.id)).size).toBe(4);
    expect(tinyOpts.some((o) => o.id === target.id)).toBe(true);
  });

  it("creates deterministic memory decks (4 pairs Tier 1 = 8, 6 pairs Tier 2/3 = 12) with fallback when pool < pairCount", () => {
    const smallPool = getCardsForTheme("school").slice(0, 2);

    const deckT1a = createMemoryDeck(getCardsForTheme("animals"), "ar", "en", 4, 17);
    const deckT1b = createMemoryDeck(getCardsForTheme("animals"), "ar", "en", 4, 17);
    expect(deckT1a).toEqual(deckT1b);
    expect(deckT1a).toHaveLength(8);

    const deckT2 = createMemoryDeck(smallPool, "ur", "bn", 6, 99);
    expect(deckT2).toHaveLength(12);

    const byPair = new Map<string, string[]>();
    for (const card of deckT2) {
      const kinds = byPair.get(card.pairId) ?? [];
      kinds.push(card.kind);
      byPair.set(card.pairId, kinds);
      expect(card.dir).toBe(card.kind === "target" ? "rtl" : "ltr");
    }
    expect(byPair.size).toBe(6);
    for (const kinds of byPair.values()) {
      expect(kinds.sort()).toEqual(["meaning", "target"]);
    }
  });

  it("evaluates memory picks across match, mismatch, self-tap guard, already-matched guard, and completion", () => {
    const deck = createMemoryDeck(getCardsForTheme("animals").slice(0, 2), "bn", "en", 2, 5);
    const firstIdx = 0;
    const pairId = deck[firstIdx].pairId;
    const matchingIdx = deck.findIndex((c, idx) => idx !== firstIdx && c.pairId === pairId);
    const mismatchIdx = deck.findIndex((c) => c.pairId !== pairId);
    const otherPairId = deck[mismatchIdx].pairId;
    const otherMatchIdx = deck.findIndex((c, idx) => idx !== mismatchIdx && c.pairId === otherPairId);

    // First flip
    const step1 = evaluateMemoryPick([], [], firstIdx, deck);
    expect(step1).toEqual({
      flippedIndices: [firstIdx],
      matchedPairId: null,
      isMatch: false,
      isMismatch: false,
      completed: false,
    });

    // Self-tap guard
    const selfTap = evaluateMemoryPick([], step1.flippedIndices, firstIdx, deck);
    expect(selfTap).toEqual({
      flippedIndices: [firstIdx],
      matchedPairId: null,
      isMatch: false,
      isMismatch: false,
      completed: false,
    });

    // Mismatch
    const mismatch = evaluateMemoryPick([], step1.flippedIndices, mismatchIdx, deck);
    expect(mismatch).toEqual({
      flippedIndices: [firstIdx, mismatchIdx],
      matchedPairId: null,
      isMatch: false,
      isMismatch: true,
      completed: false,
    });

    // Match first pair
    const match1 = evaluateMemoryPick([], [firstIdx], matchingIdx, deck);
    expect(match1).toEqual({
      flippedIndices: [firstIdx, matchingIdx],
      matchedPairId: pairId,
      isMatch: true,
      isMismatch: false,
      completed: false,
    });

    // Already-matched guard
    const repeatMatched = evaluateMemoryPick([pairId], [], firstIdx, deck);
    expect(repeatMatched).toEqual({
      flippedIndices: [],
      matchedPairId: null,
      isMatch: false,
      isMismatch: false,
      completed: false,
    });

    // Final pair completion
    const match2 = evaluateMemoryPick([pairId], [mismatchIdx], otherMatchIdx, deck);
    expect(match2).toEqual({
      flippedIndices: [mismatchIdx, otherMatchIdx],
      matchedPairId: otherPairId,
      isMatch: true,
      isMismatch: false,
      completed: true,
    });
  });

  it("builds unique tileIds even with repeated tokens and evaluates sentence order accurately", () => {
    const tokens = ["one", "plus", "one"];
    const distractors = ["two", "plus"];
    const bankA = buildTileBank(tokens, distractors, 12);
    const bankB = buildTileBank(tokens, distractors, 12);

    expect(bankA).toEqual(bankB);
    expect(bankA).toHaveLength(5);
    expect(new Set(bankA.map((t) => t.tileId)).size).toBe(5);
    expect(bankA.filter((t) => !t.isDistractor).map((t) => t.text).sort()).toEqual(
      [...tokens].sort(),
    );

    expect(checkSentenceOrder(tokens, ["one", "plus", "one"])).toEqual({
      correct: true,
      matchedPrefix: 3,
      feedback: "exact",
    });
    expect(checkSentenceOrder(tokens, ["one", "plus"])).toEqual({
      correct: false,
      matchedPrefix: 2,
      feedback: "length",
    });
    expect(checkSentenceOrder(tokens, ["one", "one", "plus"])).toEqual({
      correct: false,
      matchedPrefix: 1,
      feedback: "order",
    });
  });

  it("cleans '/' variants and emojis cleanly in cleanSpokenText", () => {
    expect(cleanSpokenText("হ্যালো / নমস্কার")).toBe("হ্যালো");
    expect(cleanSpokenText("👋 Hello · friend 🌟")).toBe("Hello friend");
    expect(cleanSpokenText("পানি / জল 💧")).toBe("পানি");
  });

  it("computes mastery stages, gentle review intervals, and due review concept priority", () => {
    expect(computeMasteryStage(0)).toBe("new");
    expect(computeMasteryStage(-2)).toBe("new");
    expect(computeMasteryStage(Number.NaN)).toBe("new");
    expect(computeMasteryStage(1)).toBe("sprouting");
    expect(computeMasteryStage(2)).toBe("blooming");
    expect(computeMasteryStage(3)).toBe("mastered");
    expect(computeMasteryStage(7)).toBe("mastered");

    expect(computeNextReviewIntervalMs(0, "again")).toBe(0);
    expect(computeNextReviewIntervalMs(3, "again")).toBe(0);
    expect(computeNextReviewIntervalMs(0, "good")).toBe(1 * HOUR_MS);
    expect(computeNextReviewIntervalMs(1, "good")).toBe(4 * HOUR_MS);
    expect(computeNextReviewIntervalMs(2, "good")).toBe(24 * HOUR_MS);
    expect(computeNextReviewIntervalMs(3, "good")).toBe(72 * HOUR_MS);

    const now = 1_000_000;
    const dueIds = getDueReviewConceptIds(
      {
        "bn:v-cat": { reps: 1, dueAt: now + 5_000, misses: 2 }, // not due
        "bn:v-bird": { reps: 1, dueAt: now - 100, misses: 0 }, // due, 0 misses
        "bn:v-fish": { reps: 0, dueAt: now, misses: 3 }, // due, highest misses
        "ar:v-cat": { reps: 2, dueAt: now - 50, misses: 5 }, // different lang
      },
      LANGUAGE_CARDS,
      now,
      "bn",
    );
    expect(dueIds).toEqual(["v-fish", "v-bird"]);
  });

  it("unlocks all 8 badges & 8 stamps deterministically and selects daily sparks deterministically", () => {
    const empty = evaluateLanguageUnlocks({
      practicedCardIds: [],
      exploredTargetLangs: [],
      quizSolvedCount: 0,
      bestQuizStreak: 0,
      memoryGamesWon: 0,
      completedSentenceIds: [],
      completedMissionIds: [],
      reviewCount: 0,
      unlockedBadges: [],
      unlockedStamps: [...STARTER_LANGUAGE_STAMPS],
    });
    expect(empty.unlockedBadges).toEqual([]);
    expect(empty.unlockedStamps.sort()).toEqual([...STARTER_LANGUAGE_STAMPS].sort());

    const full = evaluateLanguageUnlocks({
      practicedCardIds: [
        "bn:v-sun",
        "bn:v-water",
        "bn:v-home",
        "bn:v-one",
        "bn:v-teacher",
      ],
      exploredTargetLangs: ["bn", "ar"],
      quizSolvedCount: 3,
      bestQuizStreak: 5,
      memoryGamesWon: 1,
      completedSentenceIds: ["bn:sent-t1-hello-friend", "bn:sent-t1-water-please"],
      completedMissionIds: ["mission-t1-tea-water", "mission-t1-river-morning"],
      reviewCount: 3,
      unlockedBadges: [],
      unlockedStamps: [...STARTER_LANGUAGE_STAMPS],
    });
    expect(full.unlockedBadges.sort()).toEqual(LANGUAGE_BADGES.map((b) => b.id).sort());
    expect(full.newlyUnlockedBadges).toHaveLength(8);
    expect(full.unlockedStamps.sort()).toEqual(LANGUAGE_STAMPS.map((s) => s.id).sort());
    expect(full.newlyUnlockedStamps).toHaveLength(6);

    const sparkA = getDailyLanguageSpark("2026-12-31");
    const sparkB = getDailyLanguageSpark("2026-12-31");
    expect(sparkA).toEqual(sparkB);
    const numSparks = new Set<string>();
    for (let i = 0; i < 7; i++) {
      expect(getDailyLanguageSpark(i).id).toBe(getDailyLanguageSpark(i + 7).id);
      numSparks.add(getDailyLanguageSpark(i).id);
    }
    expect(numSparks.size).toBe(7);
  });
});

describe("3. Store Behavior & Anti-Farming (useLanguageStore)", () => {
  it("syncs Hub stars on new practice, quiz, memory win, first sentence, first mission, and resets cleanly", () => {
    const store = useLanguageStore.getState();

    store.recordCardPracticed("bn", "v-cat");
    expect(useHubStore.getState().starsBySubject.languages).toBe(1);
    // Repeat practice of same card in same targetLang awards zero duplicate stars
    store.recordCardPracticed("bn", "v-cat");
    expect(useHubStore.getState().starsBySubject.languages).toBe(1);

    // Quiz correct awards +3 stars (1 quiz + 2 activity)
    store.recordQuizOutcome("bn", "v-bird", true, 10_000);
    expect(useHubStore.getState().starsBySubject.languages).toBe(4);

    // Memory win awards +3 stars
    store.recordMemoryWin("bn", 6, 4);
    expect(useHubStore.getState().starsBySubject.languages).toBe(7);
    expect(useLanguageStore.getState().unlockedBadges).toContain("memory-wiz");

    // First sentence awards +4 stars (3 activity + 1 quiz correct)
    store.recordSentenceSolved("bn", "sent-t1-hello-friend");
    expect(useHubStore.getState().starsBySubject.languages).toBe(11);

    // First mission awards +4 stars (3 activity + 1 quiz correct)
    store.recordMissionSolved("mission-t1-tea-water");
    expect(useHubStore.getState().starsBySubject.languages).toBe(15);

    useLanguageStore.getState().resetLanguageProfile();
    const resetState = useLanguageStore.getState();
    expect(resetState.tier).toBe(1);
    expect(resetState.targetLang).toBe("bn");
    expect(resetState.quietMode).toBe(false);
    expect(resetState.practicedCardIds).toEqual([]);
    expect(resetState.exploredTargetLangs).toEqual([]);
    expect(resetState.quizSolvedCount).toBe(0);
    expect(resetState.quizStreak).toBe(0);
    expect(resetState.bestQuizStreak).toBe(0);
    expect(resetState.memoryGamesWon).toBe(0);
    expect(resetState.completedSentenceIds).toEqual([]);
    expect(resetState.completedMissionIds).toEqual([]);
    expect(resetState.reviewCount).toBe(0);
    expect(resetState.wordMastery).toEqual({});
    expect(resetState.unlockedBadges).toEqual([]);
    expect(resetState.unlockedStamps).toEqual(STARTER_LANGUAGE_STAMPS);
  });

  it("blocks duplicate mission, sentence, and non-due or failed gentle review star farming", () => {
    const store = useLanguageStore.getState();

    store.recordMissionSolved("mission-t1-tea-water");
    const starsAfterFirstMission = useHubStore.getState().starsBySubject.languages;
    store.recordMissionSolved("mission-t1-tea-water");
    store.recordMissionSolved("mission-t1-tea-water");
    expect(useLanguageStore.getState().completedMissionIds).toEqual(["mission-t1-tea-water"]);
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsAfterFirstMission);

    store.recordSentenceSolved("es", "sent-t1-hello-friend");
    const starsAfterFirstSentence = useHubStore.getState().starsBySubject.languages;
    store.recordSentenceSolved("es", "sent-t1-hello-friend");
    expect(useLanguageStore.getState().completedSentenceIds).toEqual(["es:sent-t1-hello-friend"]);
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsAfterFirstSentence);

    // Failed review does NOT award stars or increment reviewCount
    const now = 1_000_000;
    store.recordGentleReview("bn", "v-water", false, now);
    expect(useLanguageStore.getState().reviewCount).toBe(0);
    expect(useLanguageStore.getState().wordMastery["bn:v-water"]).toEqual({
      reps: 0,
      dueAt: now,
      misses: 1,
    });
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsAfterFirstSentence);

    // Successful due review awards +2 stars and schedules 1h later
    store.recordGentleReview("bn", "v-water", true, now + 10);
    expect(useLanguageStore.getState().reviewCount).toBe(1);
    const starsAfterDueReview = useHubStore.getState().starsBySubject.languages;
    expect(starsAfterDueReview).toBe(starsAfterFirstSentence + 2);
    const dueAt = useLanguageStore.getState().wordMastery["bn:v-water"].dueAt;
    expect(dueAt).toBe(now + 10 + 1 * HOUR_MS);

    // Immediate repeat before dueAt does NOT farm stars or increment reviewCount
    store.recordGentleReview("bn", "v-water", true, now + 20);
    expect(useLanguageStore.getState().reviewCount).toBe(1);
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsAfterDueReview);

    // Once the updated dueAt arrives, review succeeds and awards +2 stars again
    const nextDueAt = useLanguageStore.getState().wordMastery["bn:v-water"].dueAt;
    store.recordGentleReview("bn", "v-water", true, nextDueAt);
    expect(useLanguageStore.getState().reviewCount).toBe(2);
    expect(useHubStore.getState().starsBySubject.languages).toBe(starsAfterDueReview + 2);
  });

  it("isolates quizStreak & bestQuizStreak from useHubStore cross-studio streaks for 'streak-5'", () => {
    // External Hub streak must NOT unlock Language Studio's streak-5 badge
    useHubStore.setState({ currentStreak: 12, bestStreak: 12 });
    const store = useLanguageStore.getState();

    store.recordQuizOutcome("bn", "v-cat", true, 1_000);
    store.recordQuizOutcome("bn", "v-bird", true, 2_000);
    store.recordQuizOutcome("bn", "v-fish", true, 3_000);
    store.recordQuizOutcome("bn", "v-sun", true, 4_000);
    expect(useLanguageStore.getState().quizStreak).toBe(4);
    expect(useLanguageStore.getState().unlockedBadges).not.toContain("streak-5");

    // A miss resets local quizStreak while keeping bestQuizStreak
    store.recordQuizOutcome("bn", "v-moon", false, 5_000);
    expect(useLanguageStore.getState().quizStreak).toBe(0);
    expect(useLanguageStore.getState().bestQuizStreak).toBe(4);
    expect(useLanguageStore.getState().unlockedBadges).not.toContain("streak-5");

    // Five consecutive correct answers in Language Studio unlocks streak-5
    for (let i = 0; i < 5; i++) {
      useLanguageStore.getState().recordQuizOutcome("bn", LANGUAGE_CARDS[i].id, true, 6_000 + i);
    }
    expect(useLanguageStore.getState().quizStreak).toBe(5);
    expect(useLanguageStore.getState().bestQuizStreak).toBe(5);
    expect(useLanguageStore.getState().unlockedBadges).toContain("streak-5");
  });

  it("recovers safely from corrupt JSON, negative/NaN wordMastery, and missing starter stamps in localStorage", async () => {
    localStorage.setItem("shishu-language", "{not valid json!!!");
    await expect(useLanguageStore.persist.rehydrate()).resolves.toBeUndefined();
    expect(useLanguageStore.getState().tier).toBe(1);
    expect(useLanguageStore.getState().unlockedStamps).toEqual(STARTER_LANGUAGE_STAMPS);

    localStorage.setItem(
      "shishu-language",
      JSON.stringify({
        state: {
          tier: 99,
          targetLang: "klingon",
          quietMode: "yes",
          practicedCardIds: [null, "", "bn:v-cat", "bn:v-cat"],
          exploredTargetLangs: ["xx", "bn", null],
          quizSolvedCount: -5,
          quizStreak: Number.NaN,
          bestQuizStreak: -1,
          memoryGamesWon: "bad",
          completedSentenceIds: null,
          completedMissionIds: ["mission-t1-tea-water", 42],
          reviewCount: -3,
          wordMastery: {
            "bn:bad-neg": { reps: -1, dueAt: 100, misses: 0 },
            "bn:bad-nan": { reps: 1, dueAt: "nope", misses: 0 },
            "bn:bad-null": null,
            "bn:v-cat": { reps: 2.8, dueAt: 5000, misses: 1 },
          },
          unlockedBadges: ["first-word", "not-a-badge"],
          unlockedStamps: [],
        },
        version: 1,
      }),
    );

    await useLanguageStore.persist.rehydrate();
    const recovered = useLanguageStore.getState();
    expect(recovered.tier).toBe(1);
    expect(recovered.targetLang).toBe("bn");
    expect(recovered.quietMode).toBe(false);
    expect(recovered.practicedCardIds).toEqual(["bn:v-cat"]);
    expect(recovered.exploredTargetLangs).toEqual(["bn"]);
    expect(recovered.quizSolvedCount).toBe(0);
    expect(recovered.quizStreak).toBe(0);
    expect(recovered.bestQuizStreak).toBe(0);
    expect(recovered.memoryGamesWon).toBe(0);
    expect(recovered.completedSentenceIds).toEqual([]);
    expect(recovered.completedMissionIds).toEqual(["mission-t1-tea-water"]);
    expect(recovered.reviewCount).toBe(0);
    expect(recovered.wordMastery).toEqual({
      "bn:v-cat": { reps: 2, dueAt: 5000, misses: 1 },
    });
    expect(recovered.unlockedBadges).toEqual(["first-word"]);
    expect(recovered.unlockedStamps.sort()).toEqual([...STARTER_LANGUAGE_STAMPS].sort());
  });
});
