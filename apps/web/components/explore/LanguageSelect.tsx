"use client";

import { EXPLORE_LANGS, type ExploreLang } from "@/lib/exploreData";

/** Compact, accessible 7-language dropdown for Wonder Lab (triggers both UI + voice locale). */
export default function LanguageSelect({
  lang,
  setLang,
  variant = "dark",
}: {
  lang: ExploreLang;
  setLang: (l: ExploreLang) => void;
  variant?: "dark" | "glass" | "light";
}) {
  const variantClasses =
    variant === "glass"
      ? "glass border-white/25 text-white bg-white/10"
      : variant === "light"
        ? "bg-surface border-text/15 text-text hover:bg-bg shadow-sm"
        : "bg-white/10 border-white/20 text-white hover:bg-white/15";

  return (
    <label className="inline-flex items-center">
      <span className="sr-only">Language</span>
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value as ExploreLang)}
        aria-label="Language"
        className={`rounded-full px-3 h-9 text-xs sm:text-sm font-semibold border cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary [&>option]:text-[#0b1230] [&>option]:bg-white ${variantClasses}`}
      >
        {EXPLORE_LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.flag} {l.native}
          </option>
        ))}
      </select>
    </label>
  );
}
