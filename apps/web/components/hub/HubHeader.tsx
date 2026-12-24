"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LanguageSelect from "@/components/explore/LanguageSelect";
import { scriptClass, tHub, type HubLang } from "@/lib/hubI18n";
import { useHubStore, type HubSubjectId } from "@/lib/hubStore";

export default function HubHeader({
  title,
  subtitle,
  subject,
  lang,
  setLang,
  backHref = "/",
}: {
  title: string;
  subtitle?: string;
  subject?: HubSubjectId;
  lang: HubLang;
  setLang: (l: HubLang) => void;
  backHref?: string;
}) {
  const [stats, setStats] = useState({ stars: 0, streak: 0 });

  useEffect(() => {
    const read = () => {
      const st = useHubStore.getState();
      const stars = subject
        ? st.starsBySubject[subject] ?? 0
        : Object.values(st.starsBySubject).reduce((a, b) => a + b, 0);
      setStats({ stars, streak: st.currentStreak });
    };
    read();
    return useHubStore.subscribe(read);
  }, [subject]);

  return (
    <header className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3 pt-4 pb-4">
      <div className="flex items-center gap-3 min-w-0">
        <Link
          href={backHref}
          className="px-3.5 h-11 rounded-2xl bg-surface shadow-sm ring-1 ring-text/10 flex items-center gap-1.5 text-sm font-semibold text-text hover:bg-bg active:scale-95 transition duration-gentle shrink-0"
          aria-label={tHub("home", lang)}
        >
          <span aria-hidden>←</span>
          <span className={scriptClass(tHub("home", lang))}>{tHub("home", lang)}</span>
        </Link>
        <div className="min-w-0">
          <h1 className={`text-xl sm:text-2xl font-bold text-text truncate ${scriptClass(title)}`}>
            {title}
          </h1>
          {subtitle && (
            <p className={`text-xs sm:text-sm text-muted truncate ${scriptClass(subtitle)}`}>
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className="inline-flex items-center gap-1 px-3 h-9 rounded-full bg-surface shadow-sm ring-1 ring-text/10 text-xs sm:text-sm font-semibold text-text"
          aria-label={`${stats.stars} ${tHub("starsEarned", lang)}`}
        >
          <span aria-hidden>⭐</span>
          <span>{stats.stars}</span>
        </span>
        {stats.streak > 0 && (
          <span
            className="inline-flex items-center gap-1 px-3 h-9 rounded-full bg-surface shadow-sm ring-1 ring-text/10 text-xs sm:text-sm font-semibold text-text"
            aria-label={`${stats.streak} ${tHub("streak", lang)}`}
          >
            <span aria-hidden>🔥</span>
            <span>{stats.streak}</span>
          </span>
        )}
        <LanguageSelect lang={lang} setLang={setLang} variant="light" />
      </div>
    </header>
  );
}
