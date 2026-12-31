"use client";

import { useMemo } from "react";
import { isRtl, L, scriptClass, tHub, type HubLang } from "@/lib/hubI18n";
import {
  CONCEPT_DETAILS,
  LANGUAGE_CARDS,
  SCRIPT_PROFILES,
  type LanguageCard,
  type LanguageTier,
} from "@/lib/languageData";
import {
  computeMasteryStage,
  type MasteryStage,
  type WordMasteryEntry,
} from "@/lib/languageEngine";
import { tLang } from "@/lib/languageI18n";

export type LanguageDiscoverLabProps = {
  lang: HubLang;
  activeTarget: HubLang;
  tier: LanguageTier;
  cards: LanguageCard[];
  selectedCardId: string;
  practicedCardIds: string[];
  wordMastery: Record<string, WordMasteryEntry>;
  onSelectCard: (cardId: string) => void;
  onPracticeCard: (targetLang: HubLang, cardId: string) => void;
  onSpeak: (text: string, targetLang?: HubLang, rate?: number) => boolean;
};

function stageBadgeMeta(
  stage: MasteryStage,
  lang: HubLang,
): { emoji: string; label: string; className: string } {
  switch (stage) {
    case "sprouting":
      return {
        emoji: "🌿",
        label: tLang("stageSprouting", lang),
        className: "bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/35",
      };
    case "blooming":
      return {
        emoji: "🌸",
        label: tLang("stageBlooming", lang),
        className: "bg-[#FFF3F4] text-[#9E3945] ring-1 ring-[#EC7D88]/40",
      };
    case "mastered":
      return {
        emoji: "⭐",
        label: tLang("stageMastered", lang),
        className: "bg-[#FFF9EB] text-[#7B5B00] ring-1 ring-[#F4C430]/60",
      };
    default:
      return {
        emoji: "🌱",
        label: tLang("stageNew", lang),
        className: "bg-bg text-muted ring-1 ring-text/15",
      };
  }
}

export default function LanguageDiscoverLab({
  lang,
  activeTarget,
  tier,
  cards,
  selectedCardId,
  practicedCardIds,
  wordMastery,
  onSelectCard,
  onPracticeCard,
  onSpeak,
}: LanguageDiscoverLabProps) {
  const spotlightCard = useMemo(
    () =>
      LANGUAGE_CARDS.find((c) => c.id === selectedCardId) ??
      LANGUAGE_CARDS.find((c) => c.id === "v-hello") ??
      LANGUAGE_CARDS[0],
    [selectedCardId],
  );

  const detail = CONCEPT_DETAILS[spotlightCard.id];
  const scriptProfile = SCRIPT_PROFILES[activeTarget];
  const targetWord = L(spotlightCard.words, activeTarget);
  const nativeWord = L(spotlightCard.words, lang);
  const phoneticCue = detail ? L(detail.phonetic, activeTarget) : "";
  const syllables = detail?.syllables[activeTarget] ?? [targetWord];
  const variants = detail?.regionalVariants?.[activeTarget] ?? [];

  const masteryKey = `${activeTarget}:${spotlightCard.id}`;
  const masteryEntry = wordMastery[masteryKey];
  const masteryStage = computeMasteryStage(masteryEntry?.reps ?? 0);
  const stageMeta = stageBadgeMeta(masteryStage, lang);

  const targetDir = isRtl(activeTarget) ? "rtl" : "ltr";
  const uiDir = isRtl(lang) ? "rtl" : "ltr";
  const formattedPhonetic = phoneticCue
    ? phoneticCue.startsWith("/")
      ? phoneticCue
      : `/${phoneticCue}/`
    : "";
  const tierMeta =
    tier === 1
      ? { emoji: "🌱", label: tLang("tier1Title", lang) }
      : tier === 2
        ? { emoji: "🧭", label: tLang("tier2Title", lang) }
        : { emoji: "🌍", label: tLang("tier3Title", lang) };

  const handleHear = (text: string, rate = 0.9, recordId?: string) => {
    onSpeak(text, activeTarget, rate);
    if (recordId) {
      onPracticeCard(activeTarget, recordId);
    }
  };

  const handleCardPick = (card: LanguageCard) => {
    const word = L(card.words, activeTarget);
    onSelectCard(card.id);
    onSpeak(word, activeTarget, 0.9);
    onPracticeCard(activeTarget, card.id);
  };

  return (
    <section className="space-y-5">
      {/* Concept Bridge Spotlight */}
      <article
        aria-label={tLang("conceptBridgeTitle", lang)}
        className="card space-y-4 ring-1 ring-[#2A9D8F]/25 bg-gradient-to-br from-[#F7FCFA] via-surface to-[#FFFDF8]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/30 text-xs font-bold">
              🌉 <span className={scriptClass(tLang("conceptBridgeTitle", lang))}>{tLang("conceptBridgeTitle", lang)}</span>
            </span>
            {detail && (
              <span className="px-2.5 py-1 rounded-full bg-surface text-xs font-bold text-muted ring-1 ring-text/10">
                {detail.cefr}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full bg-surface text-xs font-bold text-[#1E6F63] ring-1 ring-[#2A9D8F]/25 inline-flex items-center gap-1">
              <span aria-hidden>{tierMeta.emoji}</span>
              <span className={scriptClass(tierMeta.label)}>{tierMeta.label}</span>
            </span>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${stageMeta.className}`}>
              <span aria-hidden>{stageMeta.emoji}</span>
              <span className={scriptClass(stageMeta.label)}>{stageMeta.label}</span>
            </span>
          </div>

          <span className="px-3 py-1 rounded-full bg-surface ring-1 ring-text/10 text-xs font-semibold text-muted">
            {scriptProfile.badge}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* L2 Target + L1 Meaning */}
          <div className="md:col-span-7 flex items-center gap-4">
            <div className="w-20 h-20 rounded-3xl bg-surface ring-1 ring-text/10 flex items-center justify-center text-5xl shrink-0 shadow-sm">
              <span aria-hidden>{spotlightCard.emoji}</span>
            </div>

            <div className="min-w-0 space-y-1.5 flex-1">
              <p
                dir={targetDir}
                className={`text-2xl sm:text-3xl font-extrabold text-text break-words ${scriptClass(targetWord)}`}
              >
                {targetWord}
              </p>
              {formattedPhonetic && (
                <p dir="ltr" className="text-sm font-semibold text-[#1E6F63]">
                  {formattedPhonetic}
                </p>
              )}
              <p dir={uiDir} className={`text-sm font-semibold text-muted ${scriptClass(nativeWord)}`}>
                {nativeWord}
              </p>
            </div>
          </div>

          {/* Hear Normal & Hear Slow */}
          <div className="md:col-span-5 flex flex-wrap md:justify-end gap-2">
            <button
              type="button"
              onClick={() => handleHear(targetWord, 0.9, spotlightCard.id)}
              className="px-4 min-h-[44px] rounded-2xl bg-[#2A9D8F] text-white text-sm font-bold inline-flex items-center gap-1.5 hover:brightness-95 active:scale-95 transition duration-gentle"
            >
              <span aria-hidden>🔊</span>
              <span className={scriptClass(tLang("hearNormal", lang))}>{tLang("hearNormal", lang)}</span>
            </button>
            <button
              type="button"
              onClick={() => handleHear(targetWord, 0.72, spotlightCard.id)}
              className="px-4 min-h-[44px] rounded-2xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/35 text-sm font-bold inline-flex items-center gap-1.5 hover:bg-[#E1F6F0] active:scale-95 transition duration-gentle"
            >
              <span aria-hidden>🐢</span>
              <span className={scriptClass(tLang("hearSlow", lang))}>{tLang("hearSlow", lang)}</span>
            </button>
          </div>
        </div>

        {/* Science of Reading Syllable Breakdown */}
        <div className="rounded-2xl bg-surface p-3.5 ring-1 ring-text/10 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tLang("syllablesLabel", lang))}`}>
              {tLang("syllablesLabel", lang)}
            </span>
            <span className={`text-xs text-muted ${scriptClass(tLang("tapSyllableHint", lang))}`}>
              {tLang("tapSyllableHint", lang)}
            </span>
          </div>
          <div dir={targetDir} className="flex flex-wrap gap-2">
            {syllables.map((syl, idx) => (
              <button
                key={`${spotlightCard.id}-syl-${idx}`}
                type="button"
                onClick={() => handleHear(syl, 0.72, spotlightCard.id)}
                aria-label={`${tHub("hear", lang)} ${syl}`}
                className={`min-h-[44px] px-4 rounded-xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/35 text-base font-bold hover:bg-[#2A9D8F] hover:text-white active:scale-95 transition duration-gentle ${scriptClass(syl)}`}
              >
                {syl}
              </button>
            ))}
          </div>
        </div>

        {/* Regional & Polite Variants + Cultural Note + Script Tip */}
        {(variants.length > 0 || detail?.culturalNote || scriptProfile) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {variants.length > 0 && (
              <div className="rounded-2xl bg-surface p-3.5 ring-1 ring-text/10 space-y-2">
                <p className={`text-xs font-bold uppercase tracking-wide text-muted ${scriptClass(tLang("regionalVariantsLabel", lang))}`}>
                  {tLang("regionalVariantsLabel", lang)}
                </p>
                <div dir={targetDir} className="flex flex-wrap gap-2">
                  {variants.map((variant, idx) => {
                    const tagText = L(variant.tag, lang);
                    return (
                      <button
                        key={`${spotlightCard.id}-var-${idx}`}
                        type="button"
                        onClick={() => handleHear(variant.text, 0.85, spotlightCard.id)}
                        className="min-h-[44px] px-3 py-1.5 rounded-xl bg-bg ring-1 ring-text/15 hover:ring-[#2A9D8F] text-start inline-flex flex-col justify-center transition duration-gentle"
                      >
                        <span className={`text-sm font-bold text-text ${scriptClass(variant.text)}`}>
                          🔊 {variant.text}
                        </span>
                        <span dir={uiDir} className={`text-[11px] text-muted ${scriptClass(tagText)}`}>
                          {variant.phonetic} · {tagText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={`rounded-2xl bg-[#FFFDF6] p-3.5 ring-1 ring-[#D4A373]/30 space-y-1.5 ${variants.length === 0 ? "md:col-span-2" : ""}`}>
              <p className={`text-xs font-bold uppercase tracking-wide text-[#7B5B00] ${scriptClass(tLang("scriptFamilyLabel", lang))}`}>
                ✍️ {tLang("scriptFamilyLabel", lang)} ·{" "}
                <span className={scriptClass(L(scriptProfile.name, lang))}>
                  {L(scriptProfile.name, lang)}
                </span>
              </p>
              <p className={`text-xs text-text leading-relaxed ${scriptClass(L(scriptProfile.phonicsTip, lang))}`}>
                {L(scriptProfile.phonicsTip, lang)}
              </p>
              {detail?.culturalNote && (
                <p className={`text-xs text-[#7B5B00] pt-1 leading-relaxed ${scriptClass(L(detail.culturalNote, lang))}`}>
                  <strong>{tLang("culturalNoteLabel", lang)}:</strong>{" "}
                  {L(detail.culturalNote, lang)}
                </p>
              )}
            </div>
          </div>
        )}
      </article>

      {/* Hint row above Vocabulary Grid */}
      <p className={`text-xs font-semibold text-muted px-1 ${scriptClass(tLang("tapCardPrompt", lang))}`}>
        💡 {tLang("tapCardPrompt", lang)}
      </p>

      {/* Vocabulary Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {cards.map((card) => {
          const cardTargetWord = L(card.words, activeTarget);
          const cardNativeWord = L(card.words, lang);
          const cardKey = `${activeTarget}:${card.id}`;
          const practiced = practicedCardIds.includes(cardKey);
          const isSelected = spotlightCard.id === card.id;

          return (
            <div
              key={card.id}
              className={`card p-3.5 flex items-center justify-between gap-2.5 transition duration-gentle ${
                isSelected
                  ? "ring-2 ring-[#2A9D8F] bg-[#F4FBF9]"
                  : "ring-1 ring-text/10 hover:shadow-md"
              }`}
            >
              <button
                type="button"
                onClick={() => handleCardPick(card)}
                aria-pressed={isSelected}
                className="flex items-center gap-3 min-w-0 flex-1 min-h-[56px] text-start rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]"
              >
                <span aria-hidden className="text-3xl shrink-0">
                  {card.emoji}
                </span>
                <span className="min-w-0 block">
                  <span
                    dir={targetDir}
                    className={`block text-lg font-bold text-text truncate ${scriptClass(cardTargetWord)}`}
                  >
                    {cardTargetWord}
                  </span>
                  <span
                    dir={uiDir}
                    className={`block text-xs text-muted truncate ${scriptClass(cardNativeWord)}`}
                  >
                    {cardNativeWord} {practiced ? "✓" : ""}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectCard(card.id);
                  handleHear(cardTargetWord, 0.9, card.id);
                }}
                aria-label={`${tHub("hear", lang)} ${cardTargetWord}`}
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-2xl bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/30 flex items-center justify-center text-lg shrink-0 hover:bg-[#2A9D8F] hover:text-white active:scale-95 transition duration-gentle"
              >
                🔊
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
