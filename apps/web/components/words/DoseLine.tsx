"use client";

// Dose engine v2, made visible: today's rows, which family holds the microphone today,
// and the honest sentence the board asked for. Suggestion, never a demand — the Study tab
// stays a plain deck of cards; this line only says what a gentle day looks like.

import { FAMILY_META, type DosePlan } from "@shishu/core";

type Props = {
  dose: DosePlan;
  nativeName: string;
  names: Record<string, string>;
};

export default function DoseLine({ dose, nativeName, names }: Props) {
  if (dose.items.length === 0) return null;
  const focus = dose.clusters.length > 1 ? dose.focus : null;

  return (
    <div className="bg-surface rounded-3xl shadow-sm p-4 text-sm grid gap-1">
      <p className="font-bold">
        Today&rsquo;s dose: {dose.items.length} new {dose.items.length === 1 ? "row" : "rows"}
        {dose.items[0] && <> · starting at rank {dose.items[0].rank}</>}
      </p>
      {focus ? (
        <p className="text-muted">
          {FAMILY_META[focus.family].emoji} {FAMILY_META[focus.family].name} languages hold the microphone today:{" "}
          {focus.langs.map((l) => names[l] ?? l).join(" · ")} — sibling words are near-cognates and help each other;
          the other families keep their turn tomorrow.
        </p>
      ) : (
        <p className="text-muted">
          Your {dose.clusters.map((c) => `${FAMILY_META[c.family].emoji} ${FAMILY_META[c.family].name}`).join(" + ")}{" "}
          languages learn each row together.
        </p>
      )}
      <p className="text-xs text-muted">
        {nativeName} leads every row · a few rows a day is the honest pace — the app seeds vocabulary, the
        environment grows it.
      </p>
    </div>
  );
}
