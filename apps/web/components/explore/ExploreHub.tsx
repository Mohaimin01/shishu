"use client";

import Link from "next/link";
import { EXPLORE_MODULES, EXPLORE_UI, type ExploreLang, type ModuleMeta } from "@/lib/exploreData";

const BN = /[\u0980-\u09FF]/;

/**
 * Shishu's original Wonder Shelf (বিস্ময়ের ঝুলি) hub.
 * Styled like a calm, tactile nature-journal on Shishu's warm parchment (#F7F5F0)
 * with muted sage, slate, sand, and clay cards — intentionally gentle and distinct
 * from dark arcade-style 3D portals.
 */
export default function ExploreHub({
  lang,
  setLang,
  onSelect,
}: {
  lang: ExploreLang;
  setLang: (l: ExploreLang) => void;
  onSelect: (m: ModuleMeta) => void;
}) {
  const cls = (s: string) => (BN.test(s) ? "font-bengali" : "");

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#2B2B2B] flex flex-col px-4 sm:px-6 py-6 sm:py-10">
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between gap-3">
        <Link
          href="/"
          className="rounded-full px-4 h-11 bg-white border border-[#2B2B2B]/10 shadow-sm hover:border-[#6B9080]/50 flex items-center gap-2 text-sm font-semibold text-[#2B2B2B] transition"
        >
          ← <span className={cls(EXPLORE_UI.home[lang])}>{EXPLORE_UI.home[lang]}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/garden"
            className="hidden sm:flex rounded-full px-4 h-11 bg-white border border-[#2B2B2B]/10 shadow-sm hover:border-[#6B9080]/50 items-center gap-1.5 text-sm font-semibold text-[#4F7064] transition"
          >
            🌱 <span className={cls(EXPLORE_UI.garden[lang])}>{EXPLORE_UI.garden[lang]}</span>
          </Link>
          <div className="rounded-full p-1 bg-white border border-[#2B2B2B]/10 shadow-sm flex" role="group" aria-label="Language">
            {(["en", "bn"] as ExploreLang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-3.5 min-h-[34px] rounded-full text-sm font-semibold transition ${
                  l === "bn" ? "font-bengali" : ""
                } ${lang === l ? "bg-[#6B9080] text-white" : "text-[#6B6B6B] hover:text-[#2B2B2B]"}`}
              >
                {l === "bn" ? "বাংলা" : "English"}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className="w-full max-w-4xl mx-auto mt-10 mb-8 space-y-3">
        <p className={`text-xs sm:text-sm font-semibold uppercase tracking-widest text-[#6B9080] ${cls(EXPLORE_UI.hubTitle[lang])}`}>
          shishu · {lang === "bn" ? "শান্ত ৩ডি শেখার জায়গা" : "calm 3d study shelf"}
        </p>
        <h1 className={`text-4xl sm:text-5xl font-bold tracking-tight text-[#2B2B2B] ${cls(EXPLORE_UI.hubTitle[lang])}`}>
          {EXPLORE_UI.hubTitle[lang]}
        </h1>
        <p className={`text-base sm:text-lg text-[#5B5B5B] max-w-2xl leading-relaxed ${cls(EXPLORE_UI.hubTagline[lang])}`}>
          {EXPLORE_UI.hubTagline[lang]}
        </p>
      </section>

      <section className="w-full max-w-4xl mx-auto flex flex-col gap-3.5 flex-1">
        {EXPLORE_MODULES.map((m, i) => (
          <button
            key={m.id}
            onClick={() => onSelect(m)}
            className={`group text-left rounded-3xl p-5 sm:p-6 border ${m.accent} hover:border-[#6B9080] hover:shadow-sm transition flex flex-col sm:flex-row sm:items-center gap-4`}
          >
            <div className="flex items-center gap-4 shrink-0">
              <span className="text-xs font-semibold text-[#6B6B6B] w-6">0{i + 1}</span>
              <span
                aria-hidden
                className="w-16 h-16 rounded-2xl bg-white/80 border border-[#2B2B2B]/10 flex items-center justify-center text-3xl transition-transform duration-300 group-hover:scale-105"
              >
                {m.emoji}
              </span>
            </div>

            <div className="flex-1 min-w-0 space-y-1">
              <h2 className={`text-xl sm:text-2xl font-bold text-[#2B2B2B] ${cls(m.title[lang])}`}>
                {m.title[lang]}
              </h2>
              <p className={`text-sm text-[#5B5B5B] leading-relaxed ${cls(m.tagline[lang])}`}>
                {m.tagline[lang]}
              </p>
            </div>

            <span
              className={`self-start sm:self-center shrink-0 inline-flex items-center gap-1.5 rounded-2xl bg-[#6B9080] group-hover:bg-[#4F7064] text-white px-5 py-2.5 text-sm font-semibold transition ${cls(
                EXPLORE_UI.exploreNow[lang],
              )}`}
            >
              {EXPLORE_UI.exploreNow[lang]} →
            </span>
          </button>
        ))}
      </section>

      <footer className="w-full max-w-4xl mx-auto mt-10 pt-5 border-t border-[#2B2B2B]/10 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[#6B6B6B]">
        <span>{lang === "bn" ? "শান্ত রঙ · কোনো বিজ্ঞাপন বা ট্র্যাকিং নেই" : "Low-stimulation colors · No ads · No tracking"}</span>
        <span>{lang === "bn" ? "বাংলাদেশের বাংলায় স্বাভাবিক উচ্চারণ (bn-BD)" : "Prefers natural local voices (incl. bn-BD)"}</span>
      </footer>
    </main>
  );
}
