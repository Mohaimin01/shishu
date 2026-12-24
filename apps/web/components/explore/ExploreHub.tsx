"use client";

import Link from "next/link";
import { EXPLORE_MODULES, EXPLORE_UI, type ExploreLang, type ModuleMeta } from "@/lib/exploreData";

const BN = /[\u0980-\u09FF]/;

/**
 * Shishu's 3D Wonder Lab hub — rich starry-sky 2x2 visual cards with soft golden
 * accents, crisp icons, and instant bilingual switching (English + Bangladeshi Bangla).
 * Zero ads, zero tracking, zero popups, works 100% offline.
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
    <main className="min-h-screen sky flex flex-col px-4 sm:px-6 py-5 sm:py-8">
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between gap-3">
        <Link
          href="/"
          className="glass glass-btn rounded-full px-4 h-11 flex items-center gap-2 text-sm font-semibold"
        >
          ← <span className={cls(EXPLORE_UI.home[lang])}>{EXPLORE_UI.home[lang]}</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/garden"
            className="hidden sm:flex glass glass-btn rounded-full px-4 h-11 items-center gap-1.5 text-sm font-semibold"
          >
            🌱 <span className={cls(EXPLORE_UI.garden[lang])}>{EXPLORE_UI.garden[lang]}</span>
          </Link>
          <div className="glass rounded-full p-1 flex" role="group" aria-label="Language">
            {(["en", "bn"] as ExploreLang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-3.5 min-h-[36px] rounded-full text-sm font-semibold transition ${
                  l === "bn" ? "font-bengali" : ""
                } ${lang === l ? "bg-[#f6c959] text-[#0b1230]" : "text-white/80 hover:text-white"}`}
              >
                {l === "bn" ? "বাংলা" : "English"}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className="w-full max-w-4xl mx-auto text-center mt-8 mb-8 space-y-3">
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#f6c959]">
          <span aria-hidden>🧊</span>
          <span>Shishu · 3D</span>
        </div>
        <h1 className={`text-4xl sm:text-5xl font-extrabold tracking-tight text-white ${cls(EXPLORE_UI.hubTitle[lang])}`}>
          {EXPLORE_UI.hubTitle[lang]}
        </h1>
        <p className={`text-base sm:text-lg text-white/80 max-w-xl mx-auto ${cls(EXPLORE_UI.hubTagline[lang])}`}>
          {EXPLORE_UI.hubTagline[lang]}
        </p>
      </section>

      <section className="w-full max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 flex-1">
        {EXPLORE_MODULES.map((m, i) => (
          <button
            key={m.id}
            onClick={() => onSelect(m)}
            className={`group text-left rounded-3xl p-6 glass glass-btn border border-white/20 hover:border-[#f6c959]/75 bg-gradient-to-br ${m.accent} flex flex-col justify-between gap-4 min-h-[210px]`}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-sm font-bold">
                {i + 1}
              </span>
              <span
                aria-hidden
                className="text-6xl leading-none drop-shadow transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
              >
                {m.emoji}
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className={`text-2xl font-bold text-white ${cls(m.title[lang])}`}>{m.title[lang]}</h2>
              <p className={`text-sm text-white/80 leading-relaxed ${cls(m.tagline[lang])}`}>
                {m.tagline[lang]}
              </p>
            </div>

            <div className="pt-1 flex items-center justify-between">
              <span className={`inline-flex items-center gap-1.5 rounded-full bg-[#f6c959] text-[#0b1230] px-5 py-1.5 text-sm font-bold shadow-sm ${cls(EXPLORE_UI.exploreNow[lang])}`}>
                {EXPLORE_UI.exploreNow[lang]} →
              </span>
              <span className="text-xs text-white/65">3D · {EXPLORE_UI.quickQuiz[lang]}</span>
            </div>
          </button>
        ))}
      </section>

      <footer className="w-full max-w-4xl mx-auto mt-8 pt-4 border-t border-white/10 flex flex-col items-center gap-2 text-center text-xs sm:text-sm text-white/70">
        <div className="flex flex-wrap items-center justify-center gap-5">
          <span>🧊 {lang === "bn" ? "আসল ৩ডি" : "Real 3D"}</span>
          <span>🗣️ {lang === "bn" ? "বাংলাদেশের বাংলা অডিও (bn-BD)" : "Natural voices (bn-BD)"}</span>
          <span>📴 {lang === "bn" ? "অফলাইনেও চলে" : "100% offline"}</span>
          <span>🚫 {lang === "bn" ? "বিজ্ঞাপন ও ট্র্যাকিং নেই" : "No ads · No tracking"}</span>
        </div>
        <p className="text-xs text-white/55">
          {lang === "bn" ? "অনুপ্রেরণা ও কৃতজ্ঞতা: " : "Inspired by & attribution: "}
          <a
            href="https://kids3d.xyz/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#f6c959] underline underline-offset-2 hover:text-white"
          >
            Kids3D (kids3d.xyz)
          </a>
          {lang === "bn"
            ? " · সব ৩ডি মডেল, কোড ও বাংলা কন্টেন্ট শিশুর নিজস্ব (MIT ওপেন-সোর্স)।"
            : " · All 3D models, code, and bilingual lessons in Shishu are original (MIT open source)."}
        </p>
      </footer>
    </main>
  );
}
