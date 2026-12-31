"use client";

import Link from "next/link";
import { useState } from "react";
import { isRtl, L, scriptClass, type HubLang } from "@/lib/hubI18n";
import {
  EDUCATOR_GUIDES,
  type ActflStandardId,
  type LanguageTab,
} from "@/lib/languageData";
import { tLang } from "@/lib/languageI18n";

export type LanguageEducatorCardProps = {
  lang: HubLang;
  activeTab: LanguageTab;
};

function actflLabel(id: ActflStandardId, lang: HubLang): string {
  switch (id) {
    case "communication":
      return tLang("actflCommunication", lang);
    case "cultures":
      return tLang("actflCultures", lang);
    case "connections":
      return tLang("actflConnections", lang);
    case "comparisons":
      return tLang("actflComparisons", lang);
    case "communities":
      return tLang("actflCommunities", lang);
  }
}

export default function LanguageEducatorCard({
  lang,
  activeTab,
}: LanguageEducatorCardProps) {
  const [expanded, setExpanded] = useState(false);
  const guide = EDUCATOR_GUIDES[activeTab];
  const rtl = isRtl(lang);

  const titleText = tLang("educatorGuideTitle", lang);
  const sorText = L(guide.sorFocus, lang);
  const promptText = L(guide.classroomPrompt, lang);
  const offlineText = L(guide.offlineTip, lang);

  return (
    <aside
      dir={rtl ? "rtl" : "ltr"}
      aria-label={titleText}
      className="print:hidden rounded-3xl bg-[#FFFDF8] ring-1 ring-[#D4A373]/40 shadow-sm overflow-hidden"
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#FFF8EA] transition duration-gentle focus:outline-none focus:ring-2 focus:ring-primary focus:ring-inset"
      >
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold shrink-0">
            <span aria-hidden>🎓</span>
            <span>{guide.cefrRange}</span>
          </span>
          <span className={`text-sm sm:text-base font-bold text-text ${scriptClass(titleText)}`}>
            {titleText}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#92400E] shrink-0">
          <span className={scriptClass(expanded ? tLang("educatorHide", lang) : tLang("educatorShow", lang))}>
            {expanded ? tLang("educatorHide", lang) : tLang("educatorShow", lang)}
          </span>
          <span
            aria-hidden
            className={`text-sm transition-transform duration-gentle ${
              expanded ? "rotate-180" : ""
            }`}
          >
            ▾
          </span>
        </span>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-3 border-t border-[#D4A373]/25 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="rounded-2xl bg-surface p-4 ring-1 ring-text/10 space-y-2">
            <h3 className={`text-xs font-extrabold uppercase tracking-wide text-primary-dark ${scriptClass(tLang("actflLabel", lang))}`}>
              🌍 {tLang("actflLabel", lang)} · {tLang("cefrLabel", lang)}: {guide.cefrRange}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {guide.actfl.map((std) => {
                const lbl = actflLabel(std, lang);
                return (
                  <span
                    key={std}
                    className={`px-2.5 py-1 rounded-full bg-[#EFFAF7] text-[#1E6F63] ring-1 ring-[#2A9D8F]/30 text-xs font-bold ${scriptClass(lbl)}`}
                  >
                    {lbl}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-surface p-4 ring-1 ring-text/10 space-y-1.5">
            <h3 className={`text-xs font-extrabold uppercase tracking-wide text-primary-dark ${scriptClass(tLang("sorFocusLabel", lang))}`}>
              🗣️ {tLang("sorFocusLabel", lang)}
            </h3>
            <p className={`text-text leading-relaxed ${scriptClass(sorText)}`}>
              {sorText}
            </p>
          </div>

          <div className="rounded-2xl bg-surface p-4 ring-1 ring-text/10 space-y-1.5">
            <h3 className={`text-xs font-extrabold uppercase tracking-wide text-primary-dark ${scriptClass(tLang("classroomPromptLabel", lang))}`}>
              💬 {tLang("classroomPromptLabel", lang)}
            </h3>
            <p className={`text-text leading-relaxed ${scriptClass(promptText)}`}>
              {promptText}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFBEB] p-4 ring-1 ring-[#D4A373]/35 space-y-2">
            <h3 className={`text-xs font-extrabold uppercase tracking-wide text-[#92400E] ${scriptClass(tLang("offlineTipLabel", lang))}`}>
              🖨️ {tLang("offlineTipLabel", lang)}
            </h3>
            <p className={`text-text leading-relaxed ${scriptClass(offlineText)}`}>
              {offlineText}
            </p>
            <Link
              href="/printables?cat=word-search"
              className={`inline-flex items-center min-h-[44px] px-3.5 rounded-full bg-surface ring-1 ring-text/15 text-xs font-bold text-primary-dark hover:bg-bg ${scriptClass(tLang("printablesWordSearch", lang))}`}
            >
              {tLang("printablesWordSearch", lang)}
            </Link>
          </div>
        </div>
      )}
    </aside>
  );
}
