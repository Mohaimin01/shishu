"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SubjectEmblem } from "@/components/art/OriginalIllustrations";
import MegaWorksheetSvg from "@/components/printables/MegaWorksheetSvg";
import {
  isPreschoolRtl,
  LPreschool,
  PRESCHOOL_LANGS,
  preschoolScriptClass,
  usePreschoolLang,
  type PreschoolLang,
} from "@/lib/preschoolI18n";
import { useHubStore } from "@/lib/hubStore";
import {
  TOTAL_WORKSHEET_COUNT,
  WORKSHEET_CATEGORIES,
  WORKSHEET_CATEGORY_MAP,
  WORKSHEET_COUNTS_BY_CATEGORY,
  WORKSHEET_LIBRARY,
  type WorksheetCategoryId,
  type WorksheetDifficulty,
  type WorksheetEntry,
} from "@/lib/worksheetLibrary";

const PAGE_SIZE = 24;
const VALID_CAT_IDS = new Set<string>(WORKSHEET_CATEGORIES.map((c) => c.id));

const UI_TEXT = {
  home: { en: "Home", bn: "হোম", ar: "الرئيسية", hi: "होम", ur: "ہوم", es: "Inicio", fr: "Accueil", de: "Start", pt: "Início", ru: "Главная", tr: "Ana Sayfa", id: "Beranda", zh: "首页", ja: "ホーム" },
  title: { en: "Mega Worksheet Library", bn: "মেগা ওয়ার্কশিট লাইব্রেরি", ar: "مكتبة أوراق العمل الكبرى", hi: "मेगा वर्कशीट लाइब्रेरी", ur: "میگا ورک شیٹ لائبریری", es: "Mega biblioteca de fichas", fr: "Méga bibliothèque de fiches", de: "Mega-Arbeitsblatt-Bibliothek", pt: "Mega biblioteca de folhas", ru: "Мега-библиотека заданий", tr: "Mega Çalışma Sayfası Kütüphanesi", id: "Pustaka Lembar Kerja Mega", zh: "超级练习册资源库", ja: "メガ・ワークシート図書館" },
  all: { en: "All", bn: "সব", ar: "الكل", hi: "सभी", ur: "سب", es: "Todas", fr: "Tout", de: "Alle", pt: "Todas", ru: "Все", tr: "Tümü", id: "Semua", zh: "全部", ja: "すべて" },
  search: { en: "Search letters, numbers, mazes, themes…", bn: "বর্ণ, সংখ্যা, গোলকধাঁধা, বিষয় খুঁজুন…", ar: "ابحث عن الحروف والأرقام والمتاهات…", hi: "अक्षर, संख्या, भूलभुलैया खोजें…", ur: "حروف، اعداد، بھول بھلیاں تلاش کریں…", es: "Buscar letras, números, laberintos…", fr: "Chercher lettres, chiffres, labyrinthes…", de: "Buchstaben, Zahlen, Labyrinthe suchen…", pt: "Buscar letras, números, labirintos…", ru: "Поиск букв, цифр, лабиринтов…", tr: "Harf, sayı, labirent ara…", id: "Cari huruf, angka, labirin…", zh: "搜索字母、数字、迷宫、主题…", ja: "文字・数字・めいろを検索…" },
  sheets: { en: "worksheets", bn: "ওয়ার্কশিট", ar: "ورقة عمل", hi: "वर्कशीट", ur: "ورک شیٹس", es: "fichas", fr: "fiches", de: "Blätter", pt: "folhas", ru: "листов", tr: "sayfa", id: "lembar", zh: "份练习", ja: "枚" },
  easy: { en: "Easy", bn: "সহজ", ar: "سهل", hi: "आसान", ur: "آسان", es: "Fácil", fr: "Facile", de: "Leicht", pt: "Fácil", ru: "Легко", tr: "Kolay", id: "Mudah", zh: "简单", ja: "やさしい" },
  medium: { en: "Medium", bn: "মাঝারি", ar: "متوسط", hi: "मध्यम", ur: "درمیانہ", es: "Medio", fr: "Moyen", de: "Mittel", pt: "Médio", ru: "Средне", tr: "Orta", id: "Sedang", zh: "中等", ja: "ふつう" },
  challenge: { en: "Challenge", bn: "চ্যালেঞ্জ", ar: "تحدٍ", hi: "चुनौती", ur: "چیلنج", es: "Reto", fr: "Défi", de: "Knifflig", pt: "Desafio", ru: "Сложно", tr: "Zor", id: "Tantangan", zh: "挑战", ja: "チャレンジ" },
  open: { en: "Open", bn: "খুলুন", ar: "فتح", hi: "खोलें", ur: "کھولیں", es: "Abrir", fr: "Ouvrir", de: "Öffnen", pt: "Abrir", ru: "Открыть", tr: "Aç", id: "Buka", zh: "打开", ja: "ひらく" },
  back: { en: "Back to Library", bn: "লাইব্রেরিতে ফিরুন", ar: "العودة للمكتبة", hi: "लाइब्रेरी पर लौटें", ur: "لائبریری میں واپس", es: "Volver a biblioteca", fr: "Retour", de: "Zurück", pt: "Voltar", ru: "Назад", tr: "Kütüphaneye Dön", id: "Kembali", zh: "返回资源库", ja: "一覧へ戻る" },
  printOne: { en: "Print A4", bn: "A4 প্রিন্ট", ar: "طباعة A4", hi: "A4 प्रिंट", ur: "A4 پرنٹ", es: "Imprimir A4", fr: "Imprimer A4", de: "A4 drucken", pt: "Imprimir A4", ru: "Печать A4", tr: "A4 Yazdır", id: "Cetak A4", zh: "打印 A4", ja: "A4 印刷" },
  printPack: { en: "Print Pack", bn: "প্যাক প্রিন্ট", ar: "طباعة حزمة", hi: "पैक प्रिंट", ur: "پیک پرنٹ", es: "Imprimir pack", fr: "Imprimer le lot", de: "Paket drucken", pt: "Imprimir pacote", ru: "Печать пакета", tr: "Paket Yazdır", id: "Cetak Paket", zh: "批量打印", ja: "まとめて印刷" },
  answers: { en: "Answer Key", bn: "উত্তরমালা", ar: "الإجابات", hi: "उत्तर कुंजी", ur: "جوابات", es: "Respuestas", fr: "Corrigé", de: "Lösungen", pt: "Respostas", ru: "Ответы", tr: "Cevap Anahtarı", id: "Kunci Jawaban", zh: "答案", ja: "こたえ" },
  done: { en: "Done", bn: "সম্পন্ন", ar: "مكتمل", hi: "पूर्ण", ur: "مکمل", es: "Hecho", fr: "Fait", de: "Fertig", pt: "Feito", ru: "Готово", tr: "Tamam", id: "Selesai", zh: "已完成", ja: "できた" },
  clearPack: { en: "Clear pack", bn: "প্যাক মুছুন", ar: "مسح الحزمة", hi: "पैक साफ़ करें", ur: "پیک صاف کریں", es: "Limpiar pack", fr: "Vider le lot", de: "Paket leeren", pt: "Limpar pacote", ru: "Очистить", tr: "Temizle", id: "Kosongkan", zh: "清空包", ja: "クリア" },
  prev: { en: "Prev", bn: "আগে", ar: "السابق", hi: "पिछला", ur: "پچھلا", es: "Anterior", fr: "Préc.", de: "Zurück", pt: "Ant.", ru: "Назад", tr: "Önceki", id: "Sebel.", zh: "上一张", ja: "前へ" },
  next: { en: "Next", bn: "পরে", ar: "التالي", hi: "अगला", ur: "اگلا", es: "Siguiente", fr: "Suiv.", de: "Weiter", pt: "Próx.", ru: "Далее", tr: "Sonraki", id: "Berikut.", zh: "下一张", ja: "次へ" },
  quickPack5: { en: "Print 5-Sheet Pack", bn: "৫টি একসাথে প্রিন্ট", ar: "طباعة ٥ أوراق", hi: "5 शीट पैक प्रिंट", ur: "5 شیٹس پرنٹ", es: "Imprimir 5 fichas", fr: "Imprimer 5 fiches", de: "5er-Paket drucken", pt: "Imprimir 5 folhas", ru: "Пакет из 5", tr: "5 Sayfa Yazdır", id: "Cetak 5 Lembar", zh: "打印5张合集", ja: "5枚パック印刷" },
  svg: { en: "SVG", bn: "SVG", ar: "SVG", hi: "SVG", ur: "SVG", es: "SVG", fr: "SVG", de: "SVG", pt: "SVG", ru: "SVG", tr: "SVG", id: "SVG", zh: "SVG", ja: "SVG" },
  png: { en: "PNG", bn: "PNG", ar: "PNG", hi: "PNG", ur: "PNG", es: "PNG", fr: "PNG", de: "PNG", pt: "PNG", ru: "PNG", tr: "PNG", id: "PNG", zh: "PNG", ja: "PNG" },
} as const;

export default function PrintablesStudio() {
  const [lang, setLang] = usePreschoolLang();
  const rtl = isPreschoolRtl(lang);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const completeActivity = useHubStore((s) => s.completeActivity);
  const completedIds = useHubStore((s) => s.completedIds);

  const [category, setCategory] = useState<WorksheetCategoryId | "all">("all");
  const [difficulty, setDifficulty] = useState<WorksheetDifficulty | "all">("all");
  const [ageFilter, setAgeFilter] = useState<"all" | "2-4" | "3-5" | "4-6" | "5-7">("all");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(0);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [showAnswers, setShowAnswers] = useState<boolean>(false);
  const [packIds, setPackIds] = useState<string[]>([]);
  const [printingPack, setPrintingPack] = useState<boolean>(false);
  const [note, setNote] = useState<string>("");

  // Read ?cat= deep link if present on client
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("cat");
    if (cat && VALID_CAT_IDS.has(cat)) {
      setCategory(cat as WorksheetCategoryId);
      setPage(0);
    }
    const idParam = params.get("id");
    if (idParam) setActiveId(idParam);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return WORKSHEET_LIBRARY.filter((w) => {
      if (category !== "all" && w.category !== category) return false;
      if (difficulty !== "all" && w.difficulty !== difficulty) return false;
      if (ageFilter !== "all" && w.ageRange !== ageFilter) return false;
      if (q) {
        const hay = `${w.id} ${w.badge} ${LPreschool(w.title, lang)} ${w.title.en} ${LPreschool(WORKSHEET_CATEGORY_MAP[w.category].label, lang)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [ageFilter, category, difficulty, lang, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = useMemo(
    () => filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE),
    [filtered, safePage],
  );

  const activeEntry = useMemo(
    () => (activeId ? WORKSHEET_LIBRARY.find((w) => w.id === activeId) ?? null : null),
    [activeId],
  );

  const activeIndexInFiltered = useMemo(
    () => (activeEntry ? filtered.findIndex((w) => w.id === activeEntry.id) : -1),
    [activeEntry, filtered],
  );

  const packEntries = useMemo(
    () =>
      packIds
        .map((id) => WORKSHEET_LIBRARY.find((w) => w.id === id))
        .filter((x): x is WorksheetEntry => Boolean(x)),
    [packIds],
  );

  const togglePack = useCallback((id: string) => {
    setPackIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 20 ? [...prev, id] : prev,
    );
  }, []);

  const printSingle = useCallback(
    (entry: WorksheetEntry) => {
      setPrintingPack(false);
      completeActivity("printables", `sheet:${entry.id}`, 1);
      if (typeof window !== "undefined" && typeof window.print === "function") {
        window.print();
      }
    },
    [completeActivity],
  );

  const printPackNow = useCallback(
    (idsToPrint?: string[]) => {
      const target = idsToPrint && idsToPrint.length > 0 ? idsToPrint : packIds;
      if (target.length === 0) return;
      if (idsToPrint) setPackIds(idsToPrint);
      setPrintingPack(true);
      completeActivity("printables", `pack:${target.length}`, 3);
      setTimeout(() => {
        if (typeof window !== "undefined" && typeof window.print === "function") {
          window.print();
        }
        setPrintingPack(false);
      }, 60);
    },
    [completeActivity, packIds],
  );

  const handleDownloadSvg = useCallback(() => {
    if (!svgRef.current || !activeEntry) return;
    const raw = new XMLSerializer().serializeToString(svgRef.current);
    const markup = raw.includes('xmlns="http://www.w3.org/2000/svg"')
      ? raw
      : raw.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    const blob = new Blob([markup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shishu-${activeEntry.id}-${lang}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    completeActivity("printables", `svg:${activeEntry.id}`, 1);
    setNote(`shishu-${activeEntry.id}-${lang}.svg`);
  }, [activeEntry, completeActivity, lang]);

  const handleDownloadPng = useCallback(() => {
    if (!svgRef.current || !activeEntry) return;
    const raw = new XMLSerializer().serializeToString(svgRef.current);
    const markup = raw.includes('xmlns="http://www.w3.org/2000/svg"')
      ? raw
      : raw.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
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
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = `shishu-${activeEntry.id}-${lang}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        completeActivity("printables", `png:${activeEntry.id}`, 1);
        setNote(`shishu-${activeEntry.id}-${lang}.png`);
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }, [activeEntry, completeActivity, lang]);

  const difficultyLabel = (d: WorksheetDifficulty) => LPreschool(UI_TEXT[d], lang);

  return (
    <main
      dir={rtl ? "rtl" : "ltr"}
      className="min-h-screen bg-bg text-text pb-16 print:bg-white print:pb-0"
    >
      {/* Hidden multi-page print stack when printing a Pack */}
      {printingPack && packEntries.length > 0 && (
        <div className="hidden print:block">
          {packEntries.map((entry) => (
            <div key={entry.id} className="w-full" style={{ pageBreakAfter: "always", breakAfter: "page" }}>
              <MegaWorksheetSvg entry={entry} lang={lang} showAnswers={showAnswers} />
            </div>
          ))}
        </div>
      )}

      {/* Header (hidden during print) */}
      <header className="print:hidden sticky top-0 z-20 bg-surface/95 backdrop-blur border-b border-text/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="rounded-full px-3.5 h-10 bg-bg hover:bg-primary/10 border border-text/10 text-sm font-semibold flex items-center gap-1.5 shrink-0"
            >
              <span aria-hidden>←</span>
              <span>{LPreschool(UI_TEXT.home, lang)}</span>
            </Link>
            <SubjectEmblem subject="printables" className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <h1 className={`text-lg sm:text-xl font-bold truncate ${preschoolScriptClass(LPreschool(UI_TEXT.title, lang))}`}>
                {LPreschool(UI_TEXT.title, lang)}
              </h1>
              <p className="text-xs text-muted font-semibold">
                {TOTAL_WORKSHEET_COUNT.toLocaleString()} {LPreschool(UI_TEXT.sheets, lang)} · {WORKSHEET_CATEGORIES.length} categories · {PRESCHOOL_LANGS.length} languages
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => setLang(e.target.value as PreschoolLang)}
              className="h-10 rounded-full bg-bg px-3.5 border border-text/15 text-sm font-semibold text-text"
            >
              {PRESCHOOL_LANGS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.native}
                </option>
              ))}
            </select>

            {packIds.length > 0 && (
              <button
                type="button"
                onClick={() => printPackNow()}
                className="rounded-full px-4 h-10 bg-primary hover:bg-primary-dark text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm"
              >
                <span aria-hidden>🖨</span>
                <span>
                  {LPreschool(UI_TEXT.printPack, lang)} ({packIds.length})
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Single Worksheet Preview Mode */}
      {activeEntry ? (
        <section className="max-w-4xl mx-auto px-4 pt-5 space-y-4 print:max-w-none print:p-0 print:m-0">
          <div className="print:hidden flex flex-wrap items-center justify-between gap-2 bg-surface p-3 rounded-2xl border border-text/10 shadow-sm">
            <button
              type="button"
              onClick={() => {
                setActiveId(null);
                setNote("");
              }}
              className="rounded-full px-3.5 h-9 bg-bg hover:bg-primary/10 text-xs sm:text-sm font-bold"
            >
              ← {LPreschool(UI_TEXT.back, lang)}
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={activeIndexInFiltered <= 0}
                onClick={() => setActiveId(filtered[activeIndexInFiltered - 1]?.id ?? null)}
                className="rounded-full px-3 h-9 bg-bg disabled:opacity-40 text-xs font-bold border border-text/10"
              >
                {LPreschool(UI_TEXT.prev, lang)}
              </button>
              <button
                type="button"
                disabled={activeIndexInFiltered < 0 || activeIndexInFiltered >= filtered.length - 1}
                onClick={() => setActiveId(filtered[activeIndexInFiltered + 1]?.id ?? null)}
                className="rounded-full px-3 h-9 bg-bg disabled:opacity-40 text-xs font-bold border border-text/10"
              >
                {LPreschool(UI_TEXT.next, lang)}
              </button>

              {activeEntry.hasAnswerKey && (
                <button
                  type="button"
                  aria-pressed={showAnswers}
                  onClick={() => setShowAnswers((v) => !v)}
                  className={`rounded-full px-3.5 h-9 text-xs font-bold border ${
                    showAnswers
                      ? "bg-[#DCFCE7] border-[#16A34A] text-[#166534]"
                      : "bg-bg border-text/15 text-text"
                  }`}
                >
                  ✓ {LPreschool(UI_TEXT.answers, lang)}
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadPng}
                className="rounded-full px-3 h-9 bg-bg border border-primary/35 text-primary-dark text-xs font-bold"
              >
                {LPreschool(UI_TEXT.png, lang)}
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="rounded-full px-3 h-9 bg-bg border border-primary/35 text-primary-dark text-xs font-bold"
              >
                {LPreschool(UI_TEXT.svg, lang)}
              </button>
              <button
                type="button"
                onClick={() => printSingle(activeEntry)}
                className="rounded-full px-4 h-9 bg-primary hover:bg-primary-dark text-white text-xs sm:text-sm font-bold"
              >
                🖨 {LPreschool(UI_TEXT.printOne, lang)}
              </button>
            </div>
          </div>

          {note && (
            <p className="print:hidden text-xs font-semibold text-primary-dark px-2">
              ✓ Saved {note}
            </p>
          )}

          {/* Printable A4 Sheet */}
          <div className="bg-white rounded-3xl shadow-md border border-text/10 overflow-hidden print:rounded-none print:shadow-none print:border-0">
            <MegaWorksheetSvg
              entry={activeEntry}
              lang={lang}
              showAnswers={showAnswers}
              svgRef={svgRef}
            />
          </div>
        </section>
      ) : (
        /* Library Browse Mode */
        <div className="print:hidden max-w-6xl mx-auto px-4 pt-5 space-y-5">
          {/* Category Pills */}
          <section aria-label="Worksheet categories" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setPage(0);
              }}
              aria-pressed={category === "all"}
              className={`rounded-2xl p-3 text-start transition border ${
                category === "all"
                  ? "bg-primary text-white border-primary shadow-sm"
                  : "bg-surface text-text border-text/10 hover:bg-primary/10"
              }`}
            >
              <div className="text-lg" aria-hidden>📚</div>
              <div className="text-xs font-bold mt-1">{LPreschool(UI_TEXT.all, lang)}</div>
              <div className="text-[11px] opacity-80">{TOTAL_WORKSHEET_COUNT} {LPreschool(UI_TEXT.sheets, lang)}</div>
            </button>

            {WORKSHEET_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              const label = LPreschool(cat.label, lang);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    setPage(0);
                  }}
                  aria-pressed={active}
                  className={`rounded-2xl p-3 text-start transition border ${
                    active
                      ? "text-white shadow-sm"
                      : `${cat.bgClass} text-text border-text/10 hover:shadow-sm`
                  }`}
                  style={active ? { backgroundColor: cat.accent, borderColor: cat.accent } : undefined}
                >
                  <div className="text-lg font-bold" aria-hidden>{cat.emoji}</div>
                  <div className={`text-xs font-bold mt-1 line-clamp-1 ${preschoolScriptClass(label)}`}>
                    {label}
                  </div>
                  <div className="text-[11px] opacity-80">
                    {WORKSHEET_COUNTS_BY_CATEGORY[cat.id]} {LPreschool(UI_TEXT.sheets, lang)}
                  </div>
                </button>
              );
            })}
          </section>

          {/* Search, Filters & Quick 5-Pack */}
          <section className="bg-surface rounded-2xl p-3.5 border border-text/10 shadow-sm flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              placeholder={LPreschool(UI_TEXT.search, lang)}
              aria-label={LPreschool(UI_TEXT.search, lang)}
              className="flex-1 min-w-[200px] h-10 rounded-xl bg-bg px-3.5 text-sm border border-text/10 focus:outline-none focus:ring-2 focus:ring-primary/40"
            />

            <select
              aria-label="Difficulty"
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value as WorksheetDifficulty | "all");
                setPage(0);
              }}
              className="h-10 rounded-xl bg-bg px-3 text-xs sm:text-sm font-semibold border border-text/10"
            >
              <option value="all">{LPreschool(UI_TEXT.all, lang)}</option>
              <option value="easy">{LPreschool(UI_TEXT.easy, lang)}</option>
              <option value="medium">{LPreschool(UI_TEXT.medium, lang)}</option>
              <option value="challenge">{LPreschool(UI_TEXT.challenge, lang)}</option>
            </select>

            <select
              aria-label="Age range"
              value={ageFilter}
              onChange={(e) => {
                setAgeFilter(e.target.value as typeof ageFilter);
                setPage(0);
              }}
              className="h-10 rounded-xl bg-bg px-3 text-xs sm:text-sm font-semibold border border-text/10"
            >
              <option value="all">{LPreschool(UI_TEXT.all, lang)} ages</option>
              <option value="2-4">2–4 yrs</option>
              <option value="3-5">3–5 yrs</option>
              <option value="4-6">4–6 yrs</option>
              <option value="5-7">5–7 yrs</option>
            </select>

            <button
              type="button"
              disabled={pageItems.length === 0}
              onClick={() => printPackNow(pageItems.slice(0, 5).map((w) => w.id))}
              className="h-10 rounded-xl px-3.5 bg-primary/10 hover:bg-primary/20 text-primary-dark text-xs font-bold border border-primary/25 disabled:opacity-40"
            >
              🖨 {LPreschool(UI_TEXT.quickPack5, lang)}
            </button>

            {packIds.length > 0 && (
              <button
                type="button"
                onClick={() => setPackIds([])}
                className="h-10 rounded-xl px-3 text-xs font-semibold text-muted hover:text-text"
              >
                {LPreschool(UI_TEXT.clearPack, lang)}
              </button>
            )}
          </section>

          {/* Status & Active Category Guardian Tip */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted px-1">
            <span className="font-semibold">
              Showing {filtered.length === 0 ? 0 : safePage * PAGE_SIZE + 1}–{Math.min((safePage + 1) * PAGE_SIZE, filtered.length)} of{" "}
              <strong className="text-text">{filtered.length.toLocaleString()}</strong> {LPreschool(UI_TEXT.sheets, lang)}
            </span>
            {category !== "all" && (
              <span className="italic max-w-2xl">
                💡 {LPreschool(WORKSHEET_CATEGORY_MAP[category].guardianTip, lang)}
              </span>
            )}
          </div>

          {/* Worksheet Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {pageItems.map((entry) => {
              const cat = WORKSHEET_CATEGORY_MAP[entry.category];
              const title = LPreschool(entry.title, lang);
              const inPack = packIds.includes(entry.id);
              const isDone = completedIds.includes(`printables:sheet:${entry.id}`);
              return (
                <article
                  key={entry.id}
                  className="bg-surface rounded-2xl border border-text/10 shadow-sm hover:shadow-md transition flex flex-col justify-between overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(entry.id);
                      setShowAnswers(false);
                      setNote("");
                    }}
                    className="text-start flex-1 flex flex-col"
                  >
                    <div
                      className="h-20 flex items-center justify-between px-4 text-white"
                      style={{ backgroundColor: entry.accent }}
                    >
                      <span className="text-3xl font-extrabold leading-none">{entry.badge}</span>
                      <div className="text-end text-[11px] font-bold opacity-95 space-y-0.5">
                        <div>{difficultyLabel(entry.difficulty)}</div>
                        <div>{entry.ageRange} yrs</div>
                      </div>
                    </div>
                    <div className="p-3.5 space-y-1 flex-1">
                      <div className="text-[11px] font-semibold text-muted flex items-center justify-between gap-2">
                        <span className="truncate">{LPreschool(cat.label, lang)}</span>
                        {isDone && <span className="text-[#16A34A] font-bold">✓ {LPreschool(UI_TEXT.done, lang)}</span>}
                      </div>
                      <h2 className={`text-sm font-bold text-text leading-snug ${preschoolScriptClass(title)}`}>
                        {title}
                      </h2>
                      <p className="text-xs text-muted line-clamp-2">
                        {LPreschool(entry.instruction, lang)}
                      </p>
                    </div>
                  </button>

                  <div className="px-3.5 pb-3 pt-1 flex items-center justify-between gap-2 border-t border-text/5">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted cursor-pointer">
                      <input
                        type="checkbox"
                        checked={inPack}
                        onChange={() => togglePack(entry.id)}
                        className="rounded accent-primary"
                      />
                      <span>Pack</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(entry.id);
                        setShowAnswers(false);
                        setNote("");
                      }}
                      className="rounded-full px-3 py-1 bg-bg hover:bg-primary hover:text-white text-xs font-bold transition"
                    >
                      {LPreschool(UI_TEXT.open, lang)}
                    </button>
                  </div>
                </article>
              );
            })}
          </section>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded-full px-4 h-10 bg-surface border border-text/15 text-sm font-bold disabled:opacity-40"
              >
                ← {LPreschool(UI_TEXT.prev, lang)}
              </button>
              <span className="text-sm font-semibold text-muted">
                {safePage + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="rounded-full px-4 h-10 bg-surface border border-text/15 text-sm font-bold disabled:opacity-40"
              >
                {LPreschool(UI_TEXT.next, lang)} →
              </button>
            </nav>
          )}
        </div>
      )}
    </main>
  );
}
