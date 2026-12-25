"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { SubjectEmblem } from "@/components/art/OriginalIllustrations";
import LanguageSelect from "@/components/explore/LanguageSelect";
import WorksheetSheet, {
  type AlphabetScriptId,
  type BusinessCurrencyId,
  type CutGlueThemeId,
  type NumberRangeId,
  type ScienceTopicId,
  type WorksheetConfig,
} from "@/components/printables/WorksheetTemplates";
import {
  ARABIC_ALPHABET,
  BANGLA_ALPHABET,
  COLORING_TEMPLATES,
  ENGLISH_ALPHABET,
  PRINTABLE_PACKS,
  type ColoringTemplateId,
  type PrintablePackId,
  type WordSearchThemeId,
} from "@/lib/hubData";
import { isRtl, L, scriptClass, tHub, useHubLang } from "@/lib/hubI18n";
import { useHubStore } from "@/lib/hubStore";

export default function PrintablesStudio() {
  const [lang, setLang] = useHubLang();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const completeActivity = useHubStore((s) => s.completeActivity);

  const [pack, setPack] = useState<PrintablePackId>("alphabet");
  const [alphabetScript, setAlphabetScript] = useState<AlphabetScriptId>("en");
  const [alphabetPage, setAlphabetPage] = useState<number>(0);
  const [numberRange, setNumberRange] = useState<NumberRangeId>("1-10");
  const [coloringId, setColoringId] = useState<ColoringTemplateId>("rocket");
  const [cutGlueTheme, setCutGlueTheme] = useState<CutGlueThemeId>("shapes");
  const [wordSearchTheme, setWordSearchTheme] = useState<WordSearchThemeId>("animals");
  const [scienceTopic, setScienceTopic] = useState<ScienceTopicId>("plant");
  const [businessCurrency, setBusinessCurrency] = useState<BusinessCurrencyId>("usd");
  const [showAnswers, setShowAnswers] = useState<boolean>(false);
  const [downloadNote, setDownloadNote] = useState<string>("");

  const scriptLen =
    alphabetScript === "bn"
      ? BANGLA_ALPHABET.length
      : alphabetScript === "ar"
        ? ARABIC_ALPHABET.length
        : ENGLISH_ALPHABET.length;
  const alphabetPageCount = Math.max(1, Math.ceil(scriptLen / 4));
  const safeAlphabetPage = Math.min(alphabetPage, alphabetPageCount - 1);

  const config: WorksheetConfig = {
    pack,
    lang,
    alphabetScript,
    alphabetPage: safeAlphabetPage,
    numberRange,
    coloringId,
    cutGlueTheme,
    wordSearchTheme,
    scienceTopic,
    businessCurrency,
    showAnswers,
  };

  const handlePrint = useCallback(() => {
    completeActivity("printables", `print:${pack}`, 2);
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
    }
  }, [completeActivity, pack]);

  const handleDownloadSvg = useCallback(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const serializer = new XMLSerializer();
    let markup = serializer.serializeToString(svgEl);
    if (!markup.includes('xmlns="http://www.w3.org/2000/svg"')) {
      markup = markup.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    if (!markup.includes("viewBox=")) {
      markup = markup.replace("<svg", '<svg viewBox="0 0 794 1123"');
    }

    const blob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `shishu-${pack}-${lang}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    completeActivity("printables", `svg:${pack}`, 2);
    setDownloadNote(`shishu-${pack}-${lang}.svg`);
  }, [completeActivity, lang, pack]);

  const handleDownloadPng = useCallback(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    let markup = serializer.serializeToString(svgEl);
    if (!markup.includes('xmlns="http://www.w3.org/2000/svg"')) {
      markup = markup.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    const blob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1588;
      canvas.height = 2246;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = pngUrl;
        link.download = `shishu-${pack}-${lang}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        completeActivity("printables", `png:${pack}`, 2);
        setDownloadNote(`shishu-${pack}-${lang}.png`);
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }, [completeActivity, lang, pack]);

  const supportsAnswerKey =
    pack === "numbers" || pack === "word-search" || pack === "science" || pack === "business";

  return (
    <main
      dir={isRtl(lang) ? "rtl" : "ltr"}
      className="min-h-screen bg-bg text-text pb-12 print:bg-white print:pb-0"
    >
      {/* Top Bar & Controls — hidden during printing */}
      <div className="print:hidden sticky top-0 z-20 bg-surface/95 backdrop-blur border-b border-text/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="rounded-full px-3.5 h-10 bg-bg hover:bg-primary/10 border border-text/10 text-sm font-semibold flex items-center gap-1.5 shrink-0"
            >
              ← <span>{tHub("home", lang)}</span>
            </Link>
            <SubjectEmblem subject="printables" className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <h1 className={`text-lg sm:text-xl font-bold truncate ${scriptClass(tHub("printablesTitle", lang))}`}>
                {tHub("printablesTitle", lang)}
              </h1>
              <p className={`text-xs text-muted truncate ${scriptClass(tHub("printablesDesc", lang))}`}>
                {tHub("printablesDesc", lang)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageSelect variant="light" lang={lang} setLang={setLang} />
            <button
              type="button"
              onClick={handleDownloadPng}
              className="rounded-full px-3.5 h-10 bg-surface hover:bg-bg border border-primary/40 text-primary-dark text-xs sm:text-sm font-bold flex items-center gap-1.5 transition"
            >
              🖼 <span>PNG</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="rounded-full px-3.5 h-10 bg-surface hover:bg-bg border border-primary/40 text-primary-dark text-xs sm:text-sm font-bold flex items-center gap-1.5 transition"
            >
              ⬇ <span>{tHub("downloadSvg", lang)}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="rounded-full px-4 h-10 bg-primary hover:bg-primary-dark text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm transition"
            >
              🖨 <span>{tHub("printPdf", lang)}</span>
            </button>
          </div>
        </div>

        {/* 7 Worksheet Categories */}
        <div className="max-w-6xl mx-auto px-4 pb-3 flex flex-wrap gap-2" role="tablist" aria-label="Worksheet categories">
          {PRINTABLE_PACKS.map((p) => {
            const active = p.id === pack;
            const title = tHub(p.titleKey, lang);
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setPack(p.id);
                  setDownloadNote("");
                }}
                className={`rounded-2xl px-3.5 py-2 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition border ${scriptClass(title)} ${
                  active
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-bg text-text border-text/10 hover:bg-primary/10"
                }`}
              >
                <span aria-hidden="true">{p.emoji}</span>
                <span>{title}</span>
              </button>
            );
          })}
        </div>

        {/* Contextual Pack Options */}
        <div className="max-w-6xl mx-auto px-4 pb-3 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          {pack === "alphabet" && (
            <>
              <div className="inline-flex rounded-xl bg-bg p-1 border border-text/10">
                {(
                  [
                    { id: "en", label: "English A–Z" },
                    { id: "bn", label: "বাংলা অ–ঙ" },
                    { id: "ar", label: "العربية أ–ي" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setAlphabetScript(s.id);
                      setAlphabetPage(0);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                      alphabetScript === s.id
                        ? "bg-surface text-text shadow-sm"
                        : "text-muted hover:text-text"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="inline-flex items-center gap-1 rounded-xl bg-bg p-1 border border-text/10">
                {Array.from({ length: alphabetPageCount }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAlphabetPage(idx)}
                    className={`px-2.5 py-1 rounded-lg font-semibold ${
                      safeAlphabetPage === idx
                        ? "bg-primary text-white"
                        : "text-muted hover:text-text"
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </>
          )}

          {pack === "numbers" && (
            <div className="inline-flex rounded-xl bg-bg p-1 border border-text/10">
              {(["1-10", "11-20"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setNumberRange(r)}
                  className={`px-3 py-1.5 rounded-lg font-semibold ${
                    numberRange === r
                      ? "bg-surface text-text shadow-sm"
                      : "text-muted hover:text-text"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          {pack === "coloring" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {COLORING_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setColoringId(tpl.id)}
                  className={`px-3 py-1.5 rounded-xl border font-semibold flex items-center gap-1 ${
                    coloringId === tpl.id
                      ? "bg-surface border-primary text-primary-dark shadow-sm"
                      : "bg-bg border-text/10 text-muted hover:text-text"
                  }`}
                >
                  <span aria-hidden="true">{tpl.emoji}</span>
                  <span>{L(tpl.title, lang)}</span>
                </button>
              ))}
              <Link
                href="/arts"
                className="px-3.5 py-1.5 rounded-xl bg-accent/20 border border-accent/50 text-text hover:bg-accent/30 font-bold flex items-center gap-1.5 transition"
              >
                🎨 <span>{lang === "bn" ? "অ্যাপে রঙ করো →" : "Color in App →"}</span>
              </Link>
            </div>
          )}

          {pack === "cut-glue" && (
            <div className="inline-flex rounded-xl bg-bg p-1 border border-text/10">
              {(
                [
                  { id: "shapes", label: tHub("tabShapesColors", lang) },
                  { id: "animals", label: "🐱 Animals" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCutGlueTheme(item.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold ${
                    cutGlueTheme === item.id
                      ? "bg-surface text-text shadow-sm"
                      : "text-muted hover:text-text"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {pack === "word-search" && (
            <div className="inline-flex rounded-xl bg-bg p-1 border border-text/10">
              {(
                [
                  { id: "animals", label: "🐘 Animals" },
                  { id: "nature", label: "🌿 Nature" },
                  { id: "space", label: "🪐 Space" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setWordSearchTheme(t.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold ${
                    wordSearchTheme === t.id
                      ? "bg-surface text-text shadow-sm"
                      : "text-muted hover:text-text"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          {pack === "science" && (
            <div className="inline-flex rounded-xl bg-bg p-1 border border-text/10">
              {(
                [
                  { id: "plant", label: "🌱 Plant Parts" },
                  { id: "solar", label: "🪐 Solar System" },
                ] as const
              ).map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setScienceTopic(topic.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold ${
                    scienceTopic === topic.id
                      ? "bg-surface text-text shadow-sm"
                      : "text-muted hover:text-text"
                  }`}
                >
                  {topic.label}
                </button>
              ))}
            </div>
          )}

          {pack === "business" && (
            <div className="inline-flex rounded-xl bg-bg p-1 border border-text/10">
              {(
                [
                  { id: "usd", label: "Dollars ($)" },
                  { id: "bdt", label: "Taka (৳)" },
                ] as const
              ).map((curr) => (
                <button
                  key={curr.id}
                  type="button"
                  onClick={() => setBusinessCurrency(curr.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold ${
                    businessCurrency === curr.id
                      ? "bg-surface text-text shadow-sm"
                      : "text-muted hover:text-text"
                  }`}
                >
                  {curr.label}
                </button>
              ))}
            </div>
          )}

          {supportsAnswerKey && (
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-bg border border-text/10 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={showAnswers}
                onChange={(e) => setShowAnswers(e.target.checked)}
                className="accent-primary w-4 h-4"
              />
              <span>{tHub("showAnswers", lang)}</span>
            </label>
          )}

          {downloadNote && (
            <span className="text-xs font-semibold text-primary-dark" role="status">
              ✓ {downloadNote}
            </span>
          )}
        </div>
      </div>

      {/* Printable A4 Portrait Sheet Container */}
      <div className="print:block flex justify-center py-6 px-4 print:p-0">
        <div className="printable-sheet w-full max-w-[794px] bg-white rounded-2xl shadow-md border border-text/10 overflow-hidden print:shadow-none print:border-0 print:rounded-none">
          <WorksheetSheet config={config} svgRef={svgRef} />
        </div>
      </div>
    </main>
  );
}
