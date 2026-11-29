/**
 * Dose engine v2 — family-clustering aware daily plan.
 *
 * Word Rows already studies one meaning across every chosen language, but the 14 bundled
 * languages come in families (Indic, Romance, …) whose sibling words are near-cognates:
 * hearing "paani / paani / paani" across bn/hi/ur is nearly one memory, while bn + zh are
 * two full memories. The dose engine therefore:
 *
 *   1. clusters the learner's languages by family (order of first use preserved),
 *   2. picks the next unlearned meanings by rank (the same ladder the stories use),
 *   3. rotates which family gets the day's audio emphasis, one family per day,
 *   4. carries the honest note: the app seeds vocabulary, the environment grows it.
 *
 * Pure data in / pure data out — no dates, no storage; the caller passes `dayIndex`.
 */

export type FamilyId =
  | "indic" | "romance" | "germanic" | "slavic" | "turkic"
  | "semitic" | "austronesian" | "sinitic" | "japonic" | "other";

/** Which family a bundled language belongs to (unknown/custom languages → "other"). */
export const FAMILY_OF: Record<string, FamilyId> = {
  bn: "indic", hi: "indic", ur: "indic",
  es: "romance", pt: "romance", fr: "romance",
  en: "germanic", de: "germanic",
  ru: "slavic",
  tr: "turkic",
  ar: "semitic",
  id: "austronesian",
  zh: "sinitic",
  ja: "japonic",
};

export const FAMILY_META: Record<FamilyId, { name: string; emoji: string }> = {
  indic: { name: "Indic", emoji: "🪷" },
  romance: { name: "Romance", emoji: "🧭" },
  germanic: { name: "Germanic", emoji: "🌲" },
  slavic: { name: "Slavic", emoji: "❄️" },
  turkic: { name: "Turkic", emoji: "🌾" },
  semitic: { name: "Semitic", emoji: "🌙" },
  austronesian: { name: "Austronesian", emoji: "🌴" },
  sinitic: { name: "Sinitic", emoji: "🏮" },
  japonic: { name: "Japonic", emoji: "🗻" },
  other: { name: "Other", emoji: "🌐" },
};

export function familyOf(lang: string): FamilyId {
  return FAMILY_OF[lang] ?? "other";
}

/** The learner's languages grouped by family, in the order the families first appear. */
export function familyClusters(langs: readonly string[]): { family: FamilyId; langs: string[] }[] {
  const out: { family: FamilyId; langs: string[] }[] = [];
  const byFamily = new Map<FamilyId, string[]>();
  for (const l of langs) {
    const f = familyOf(l);
    const list = byFamily.get(f) ?? [];
    list.push(l);
    byFamily.set(f, list);
  }
  for (const [family, list] of byFamily) out.push({ family, langs: list });
  return out;
}

export type DoseItem = { conceptId: string; rank: number };

export type DosePlan = {
  /** today's new meanings, most-used first */
  items: DoseItem[];
  /** all clusters present in the learner's languages */
  clusters: { family: FamilyId; langs: string[] }[];
  /** the family whose languages get today's audio emphasis (rotates daily) */
  focus: { family: FamilyId; langs: string[] } | null;
};

/**
 * The day's plan: the next `perDay` unlearned meanings (ranked), plus the focus family
 * (`dayIndex % clusters.length`, so each family gets its turn at the microphone).
 */
export function planDose(
  concepts: readonly { id: string; rank: number }[],
  known: ReadonlySet<string>,
  langs: readonly string[],
  perDay: number,
  dayIndex = 0,
): DosePlan {
  const clusters = familyClusters(langs);
  const items = concepts
    .filter((c) => !known.has(c.id))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, Math.max(0, perDay))
    .map((c) => ({ conceptId: c.id, rank: c.rank }));
  const focus = clusters.length > 0 ? clusters[Math.abs(dayIndex) % clusters.length] : null;
  return { items, clusters, focus: focus ?? null };
}

/** Days since the Unix epoch — a stable `dayIndex` that changes at local midnight. */
export function dayIndexNow(now = Date.now()): number {
  return Math.floor(now / 86_400_000);
}
