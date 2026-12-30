"use client";

import { useState } from "react";
import { PRESCHOOL_GUARDIAN_GUIDES, type PreschoolModuleId } from "@/lib/preschoolData";
import {
  isPreschoolRtl,
  LPreschool,
  preschoolScriptClass,
  tPreschool,
  type PreschoolLang,
} from "@/lib/preschoolI18n";

export type GuardianGuideCardProps = {
  moduleId: PreschoolModuleId;
  lang: PreschoolLang;
};

export default function GuardianGuideCard({ moduleId, lang }: GuardianGuideCardProps) {
  const [expanded, setExpanded] = useState(false);
  const guide = PRESCHOOL_GUARDIAN_GUIDES[moduleId];
  const rtl = isPreschoolRtl(lang);

  const badgeText = tPreschool("guardianBadge", lang);
  const titleText = tPreschool("guardianGuideTitle", lang);
  const goalText = LPreschool(guide.goal, lang);
  const howText = LPreschool(guide.howToPlay, lang);
  const prompt0 = LPreschool(guide.prompts[0], lang);
  const prompt1 = LPreschool(guide.prompts[1], lang);
  const offlineText = LPreschool(guide.offlineIdea, lang);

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
            <span aria-hidden>🌱</span>
            <span className={preschoolScriptClass(badgeText)}>{badgeText}</span>
          </span>
          <span className={`text-sm sm:text-base font-bold text-text ${preschoolScriptClass(titleText)}`}>
            {titleText}
          </span>
        </div>
        <span
          aria-hidden
          className={`text-sm font-bold text-muted transition-transform duration-gentle shrink-0 ${
            expanded ? "rotate-180" : ""
          }`}
        >
          ▾
        </span>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-2 border-t border-[#D4A373]/25 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="rounded-2xl bg-surface p-4 ring-1 ring-text/10 space-y-1.5">
            <h3 className={`text-xs font-extrabold uppercase tracking-wide text-primary-dark ${preschoolScriptClass(tPreschool("guardianGoal", lang))}`}>
              🎯 {tPreschool("guardianGoal", lang)}
            </h3>
            <p className={`text-text leading-relaxed ${preschoolScriptClass(goalText)}`}>
              {goalText}
            </p>
          </div>

          <div className="rounded-2xl bg-surface p-4 ring-1 ring-text/10 space-y-1.5">
            <h3 className={`text-xs font-extrabold uppercase tracking-wide text-primary-dark ${preschoolScriptClass(tPreschool("guardianHowToPlay", lang))}`}>
              🤝 {tPreschool("guardianHowToPlay", lang)}
            </h3>
            <p className={`text-text leading-relaxed ${preschoolScriptClass(howText)}`}>
              {howText}
            </p>
          </div>

          <div className="rounded-2xl bg-surface p-4 ring-1 ring-text/10 space-y-2">
            <h3 className={`text-xs font-extrabold uppercase tracking-wide text-primary-dark ${preschoolScriptClass(tPreschool("guardianPrompts", lang))}`}>
              💬 {tPreschool("guardianPrompts", lang)}
            </h3>
            <ul className="space-y-1.5 list-disc ps-5 text-text">
              <li className={preschoolScriptClass(prompt0)}>{prompt0}</li>
              <li className={preschoolScriptClass(prompt1)}>{prompt1}</li>
            </ul>
          </div>

          <div className="rounded-2xl bg-[#FFFBEB] p-4 ring-1 ring-[#D4A373]/35 space-y-1.5">
            <h3 className={`text-xs font-extrabold uppercase tracking-wide text-[#92400E] ${preschoolScriptClass(tPreschool("guardianOffline", lang))}`}>
              ☀️ {tPreschool("guardianOffline", lang)}
            </h3>
            <p className={`text-text leading-relaxed ${preschoolScriptClass(offlineText)}`}>
              {offlineText}
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}
