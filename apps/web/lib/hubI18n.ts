"use client";

import { useCallback, useEffect, useState } from "react";
import {
  EXPLORE_LANGS,
  isRtl,
  L,
  scriptClass,
  type ExploreLang,
  type LangInfo,
  type Localized,
} from "@/lib/exploreData";

export type HubLang = ExploreLang;
export type { ExploreLang, LangInfo, Localized };
export { EXPLORE_LANGS as HUB_LANGS, EXPLORE_LANGS, isRtl, L, scriptClass };

export const HUB_LANG_KEY = "shishu-explore-lang";
const HUB_LANG_EVENT = "shishu-hub-lang";

const VALID_CODES = new Set<string>(EXPLORE_LANGS.map((l) => l.code));

export function isValidHubLang(value: unknown): value is HubLang {
  return typeof value === "string" && VALID_CODES.has(value);
}

function readStoredLang(): HubLang | null {
  try {
    if (typeof window === "undefined" || typeof window.localStorage?.getItem !== "function") return null;
    const raw = window.localStorage.getItem(HUB_LANG_KEY);
    return isValidHubLang(raw) ? raw : null;
  } catch {
    return null;
  }
}

function writeStoredLang(lang: HubLang): void {
  try {
    if (typeof window !== "undefined" && typeof window.localStorage?.setItem === "function") {
      window.localStorage.setItem(HUB_LANG_KEY, lang);
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
}

/**
 * Hydration-safe 7-language hook: initializes to "en" to match static HTML,
 * syncs from localStorage["shishu-explore-lang"] inside useEffect,
 * and broadcasts changes so sibling components stay in sync.
 */
export function useHubLang(): [HubLang, (next: HubLang) => void] {
  const [lang, setLangState] = useState<HubLang>("en");

  useEffect(() => {
    const stored = readStoredLang();
    if (stored) setLangState(stored);

    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<HubLang>).detail;
      if (isValidHubLang(detail)) setLangState(detail);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === HUB_LANG_KEY && isValidHubLang(e.newValue)) {
        setLangState(e.newValue);
      }
    };
    window.addEventListener(HUB_LANG_EVENT, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(HUB_LANG_EVENT, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setLang = useCallback((next: HubLang) => {
    setLangState(next);
    writeStoredLang(next);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent<HubLang>(HUB_LANG_EVENT, { detail: next }));
    }
  }, []);

  return [lang, setLang];
}

export type FullLocalized = Record<HubLang, string>;

export const HUB_UI = {
  // Common
  home: { en: "Home", bn: "হোম", ar: "الرئيسية", hi: "होम", ur: "ہوم", es: "Inicio", fr: "Accueil" },
  back: { en: "Back", bn: "ফিরে যাও", ar: "رجوع", hi: "वापस", ur: "واپس", es: "Volver", fr: "Retour" },
  hear: { en: "Hear", bn: "শোনো", ar: "استمع", hi: "सुनो", ur: "سنیں", es: "Escuchar", fr: "Écouter" },
  next: { en: "Next", bn: "পরেরটি", ar: "التالي", hi: "अगला", ur: "اگلا", es: "Siguiente", fr: "Suivant" },
  check: { en: "Check", bn: "যাচাই করো", ar: "تحقق", hi: "जाँचें", ur: "جانچیں", es: "Comprobar", fr: "Vérifier" },
  tryAgain: { en: "Almost! Try another one.", bn: "প্রায় হয়েছে! আরেকটি চেষ্টা করো।", ar: "اقتربت! جرّب خياراً آخر.", hi: "लगभग सही! एक और कोशिश करें।", ur: "قریب ہے! ایک اور کوشش کریں۔", es: "¡Casi! Prueba otra opción.", fr: "Presque ! Essaie une autre option." },
  greatJob: { en: "Wonderful! You got it!", bn: "দারুণ! একদম ঠিক!", ar: "رائع! إجابة صحيحة!", hi: "बहुत बढ़िया! बिल्कुल सही!", ur: "شاندار! بالکل درست!", es: "¡Genial! ¡Lo lograste!", fr: "Bravo ! C'est exact !" },
  starsEarned: { en: "Stars", bn: "তারা", ar: "نجوم", hi: "सितारे", ur: "ستارے", es: "Estrellas", fr: "Étoiles" },
  streak: { en: "Streak", bn: "ধারা", ar: "سلسلة", hi: "लगातार", ur: "تسلسل", es: "Racha", fr: "Série" },
  completed: { en: "Completed", bn: "সম্পন্ন", ar: "مكتمل", hi: "पूर्ण", ur: "مکمل", es: "Completado", fr: "Terminé" },
  printPdf: { en: "Print / Save PDF", bn: "প্রিন্ট / PDF সংরক্ষণ", ar: "طباعة / حفظ PDF", hi: "प्रिंट / PDF सहेजें", ur: "پرنٹ / PDF محفوظ کریں", es: "Imprimir / Guardar PDF", fr: "Imprimer / Enregistrer PDF" },
  downloadSvg: { en: "Download SVG", bn: "SVG ডাউনলোড", ar: "تنزيل SVG", hi: "SVG डाउनलोड", ur: "SVG ڈاؤن لوڈ", es: "Descargar SVG", fr: "Télécharger SVG" },
  all: { en: "All", bn: "সব", ar: "الكل", hi: "सभी", ur: "سب", es: "Todo", fr: "Tout" },

  // Home Hub
  hubTitle: {
    en: "Interactive Learning Hub",
    bn: "আনন্দময় শেখার জগত",
    ar: "مركز التعلّم التفاعلي",
    hi: "इंटरैक्टिव लर्निंग हब",
    ur: "انٹرایکٹو لرننگ ہب",
    es: "Centro de aprendizaje interactivo",
    fr: "Centre d'apprentissage interactif",
  },
  hubSubtitle: {
    en: "Explore preschool basics, 7 languages, 3D science, arts, kid business & printable sheets — free, offline & unlimited.",
    bn: "প্রি-স্কুল, ৭টি ভাষা, ৩ডি বিজ্ঞান, শিল্পকলা, শিশুদের ব্যবসা ও প্রিন্টযোগ্য ওয়ার্কশিট — বিনামূল্যে, অফলাইনে ও সীমাহীন।",
    ar: "استكشف أساسيات ما قبل المدرسة، ٧ لغات، العلوم ثلاثية الأبعاد، الفنون، ريادة الأعمال وأوراق العمل — مجاناً وبلا حدود.",
    hi: "प्रीस्कूल, 7 भाषाएँ, 3D विज्ञान, कला, बच्चों का बिज़नेस और प्रिंटेबल वर्कशीट — मुफ़्त, ऑफ़लाइन और असीमित।",
    ur: "پری اسکول، 7 زبانیں، تھری ڈی سائنس، آرٹس، بچوں کا کاروبار اور پرنٹ ایبل ورک شیٹس — مفت اور لامحدود۔",
    es: "Explora preescolar, 7 idiomas, ciencia 3D, artes, negocios para niños y fichas imprimibles — gratis y sin límites.",
    fr: "Explore la maternelle, 7 langues, la science 3D, les arts, l'entrepreneuriat et les fiches à imprimer — gratuit et illimité.",
  },
  unlimitedBadge: {
    en: "Unlimited · Ad-free · Offline",
    bn: "সীমাহীন · বিজ্ঞাপনমুক্ত · অফলাইন",
    ar: "بلا حدود · بدون إعلانات · دون اتصال",
    hi: "असीमित · विज्ञापन-मुक्त · ऑफ़लाइन",
    ur: "لامحدود · اشتہارات کے بغیر · آف لائن",
    es: "Ilimitado · Sin anuncios · Sin conexión",
    fr: "Illimité · Sans pub · Hors ligne",
  },
  learnerChild: {
    en: "Child mode",
    bn: "শিশু মোড",
    ar: "وضع الطفل",
    hi: "बाल मोड",
    ur: "بچوں کا موڈ",
    es: "Modo infantil",
    fr: "Mode enfant",
  },
  learnerGrownup: {
    en: "Older learner",
    bn: "বড় শিক্ষার্থী",
    ar: "متعلّم أكبر",
    hi: "बड़े शिक्षार्थी",
    ur: "بڑے طالب علم",
    es: "Estudiante mayor",
    fr: "Apprenant avancé",
  },
  subjectsHeading: {
    en: "Choose a Studio",
    bn: "একটি স্টুডিও বেছে নাও",
    ar: "اختر استوديو التعلّم",
    hi: "एक स्टूडियो चुनें",
    ur: "ایک اسٹوڈیو منتخب کریں",
    es: "Elige un estudio",
    fr: "Choisis un studio",
  },
  quickAccess: {
    en: "More ways to learn",
    bn: "শেখার আরও পথ",
    ar: "طرق أخرى للتعلّم",
    hi: "सीखने के और तरीके",
    ur: "سیکھنے کے مزید طریقے",
    es: "Más formas de aprender",
    fr: "Autres parcours",
  },
  parentCorner: {
    en: "Grown-ups & Settings",
    bn: "অভিভাবক ও সেটিংস",
    ar: "الأهل والإعدادات",
    hi: "अभिभावक और सेटिंग्स",
    ur: "والدین اور ترتیبات",
    es: "Familias y ajustes",
    fr: "Parents et réglages",
  },
  wordRows: {
    en: "Word Rows (14 Languages)",
    bn: "শব্দ সারি (১৪ ভাষা)",
    ar: "صفوف الكلمات (١٤ لغة)",
    hi: "शब्द पंक्तियाँ (14 भाषाएँ)",
    ur: "الفاظ کی قطاریں (14 زبانیں)",
    es: "Filas de palabras (14 idiomas)",
    fr: "Lignes de mots (14 langues)",
  },
  seedGarden: {
    en: "Seed Garden",
    bn: "বীজের বাগান",
    ar: "حديقة البذور",
    hi: "बीज बगीचा",
    ur: "بیجوں کا باغ",
    es: "Jardín de semillas",
    fr: "Jardin des graines",
  },
  letterPlay: {
    en: "Letter & Word Play",
    bn: "অক্ষর ও শব্দ খেলা",
    ar: "لعب الحروف والكلمات",
    hi: "अक्षर और शब्द खेल",
    ur: "حروف اور الفاظ کا کھیل",
    es: "Juego de letras",
    fr: "Jeu des lettres",
  },

  // 6 Subject Cards
  preschoolTitle: {
    en: "Preschool Foundations",
    bn: "প্রি-স্কুল ও বুনিয়াদি",
    ar: "أساسيات ما قبل المدرسة",
    hi: "प्रीस्कूल बुनियाद",
    ur: "پری اسکول کی بنیاد",
    es: "Bases de preescolar",
    fr: "Bases de maternelle",
  },
  preschoolDesc: {
    en: "English, Bangla & Arabic letters, numbers 1–20, shapes, colors & visual patterns.",
    bn: "ইংরেজি, বাংলা ও আরবি বর্ণ, ১–২০ সংখ্যা, আকৃতি, রঙ ও ছন্দের ধাঁধা।",
    ar: "حروف الإنجليزية والبنغالية والعربية، الأرقام ١–٢٠، الأشكال والألوان والأنماط.",
    hi: "अंग्रेज़ी, बांग्ला और अरबी अक्षर, 1–20 गिनती, आकार, रंग और पैटर्न।",
    ur: "انگریزی، بنگلہ اور عربی حروف، 1–20 گنتی، اشکال، رنگ اور پیٹرن۔",
    es: "Letras en inglés, bengalí y árabe, números 1–20, formas, colores y patrones.",
    fr: "Lettres en anglais, bengali et arabe, nombres 1–20, formes, couleurs et suites.",
  },
  languagesTitle: {
    en: "Language Studio",
    bn: "বহুভাষা স্টুডিও",
    ar: "استوديو اللغات",
    hi: "भाषा स्टूडियो",
    ur: "زبانوں کا اسٹوڈیو",
    es: "Estudio de idiomas",
    fr: "Studio des langues",
  },
  languagesDesc: {
    en: "Listen, compare & match words across 7 languages with natural pronunciation.",
    bn: "৭টি ভাষায় শব্দ শোনো, তুলনা করো এবং ম্যাচিং গেম খেলো প্রাকৃতিক উচ্চারণে।",
    ar: "استمع وقارن وطابق الكلمات عبر ٧ لغات بنطق واضح وطبيعي.",
    hi: "7 भाषाओं में शब्द सुनें, तुलना करें और मिलान खेल खेलें।",
    ur: "7 زبانوں میں الفاظ سنیں، موازنہ کریں اور میچنگ گیم کھیلیں۔",
    es: "Escucha, compara y empareja palabras en 7 idiomas con voz natural.",
    fr: "Écoute, compare et associe des mots dans 7 langues avec voix naturelle.",
  },
  scienceTitle: {
    en: "Science & 3D Wonder Lab",
    bn: "বিজ্ঞান ও ৩ডি ল্যাব",
    ar: "مختبر العلوم ثلاثي الأبعاد",
    hi: "विज्ञान और 3D लैब",
    ur: "سائنس اور تھری ڈی لیب",
    es: "Ciencia y Laboratorio 3D",
    fr: "Sciences et Labo 3D",
  },
  scienceDesc: {
    en: "Spin planets, explore plant cells, atoms, gravity, moon phases & 3D geometry.",
    bn: "সৌরজগৎ, উদ্ভিদ কোষ, পরমাণু, মাধ্যাকর্ষণ, চাঁদের দশা ও ৩ডি জ্যামিতি।",
    ar: "استكشف الكواكب، الخلية النباتية، الذرات، الجاذبية، أطوار القمر والهندسة.",
    hi: "ग्रह, पादप कोशिका, परमाणु, गुरुत्वाकर्षण, चंद्रमा की कलाएँ और 3D ज्यामिति।",
    ur: "سیارے، پودوں کے خلیے، ایٹم، کشش ثقل، چاند کے مراحل اور تھری ڈی جیومیٹری۔",
    es: "Gira planetas, explora células, átomos, gravedad, fases lunares y geometría 3D.",
    fr: "Explore les planètes, cellules végétales, atomes, gravité, lune et géométrie 3D.",
  },
  artsTitle: {
    en: "Arts & Music Studio",
    bn: "শিল্প ও সংগীত স্টুডিও",
    ar: "استوديو الفنون والموسيقى",
    hi: "कला और संगीत स्टूडियो",
    ur: "آرٹس اور موسیقی اسٹوڈیو",
    es: "Estudio de arte y música",
    fr: "Studio d'art et musique",
  },
  artsDesc: {
    en: "Color original vector drawings, mix paints & play an 8-note xylophone.",
    bn: "মৌলিক ছবিতে রঙ ভরো, রঙ মেশাও এবং ৮-সুরের জাইলোফোন বাজাও।",
    ar: "لوّن رسومات أصلية، امزج الألوان واعزف على إكسيليفون بـ ٨ نغمات.",
    hi: "मूल चित्रों में रंग भरें, रंग मिलाएँ और 8-सुर का ज़ाइलोफ़ोन बजाएँ।",
    ur: "اصل خاکوں میں رنگ بھریں، رنگ ملائیں اور 8 سروں والا زائلوفون بجائیں۔",
    es: "Colorea dibujos originales, mezcla pinturas y toca un xilófono de 8 notas.",
    fr: "Colorie des dessins originaux, mélange les couleurs et joue du xylophone.",
  },
  businessTitle: {
    en: "Kids Business & Money",
    bn: "শিশুদের ব্যবসা ও হিসাব",
    ar: "ريادة الأعمال والمال للأطفال",
    hi: "बच्चों का बिज़नेस और पैसे",
    ur: "بچوں کا کاروبار اور پیسہ",
    es: "Negocios y dinero infantil",
    fr: "Entreprise et budget junior",
  },
  businessDesc: {
    en: "Run a lemonade stand, count coins & change, sort needs vs wants & grow a saving jar.",
    bn: "লেমোনেড স্ট্যান্ড চালাও, টাকা-পয়সার হিসাব করো, প্রয়োজন ও শখ চেনো এবং সঞ্চয় করো।",
    ar: "أدِر كشك عصير الليمون، احسب العملات، ميّز الحاجات والرغبات واملأ حصالة التوفير.",
    hi: "नींबू पानी का स्टॉल चलाएँ, सिक्के गिनें, ज़रूरत बनाम इच्छा पहचानें और बचत करें।",
    ur: "لیموں پانی کا اسٹال چلائیں، سکے گنیں، ضرورت بمقابلہ خواہش سمجھیں اور بچت کریں۔",
    es: "Dirige un puesto de limonada, cuenta monedas, distingue necesidades y ahorra.",
    fr: "Tiens un stand de limonade, compte la monnaie, distingue besoins et envies et épargne.",
  },
  printablesTitle: {
    en: "Printable Resources",
    bn: "প্রিন্টযোগ্য ওয়ার্কশিট",
    ar: "أوراق عمل للطباعة",
    hi: "प्रिंटेबल वर्कशीट",
    ur: "پرنٹ ایبل ورک شیٹس",
    es: "Recursos imprimibles",
    fr: "Ressources à imprimer",
  },
  printablesDesc: {
    en: "A4 printable tracing, counting, coloring, cut & glue, word search, science & money packs.",
    bn: "A4 প্রিন্টযোগ্য হাতের লেখা, গণনা, রঙ, কাটা-জোড়া, শব্দ খোঁজা, বিজ্ঞান ও টাকার প্যাক।",
    ar: "أوراق A4 للطباعة: تتبع الحروف، العد، التلوين، القص واللصق، البحث عن الكلمات والمزيد.",
    hi: "A4 प्रिंटेबल अक्षर अभ्यास, गिनती, रंग, कट-पेस्ट, वर्ड सर्च, विज्ञान और पैसे की शीट।",
    ur: "A4 پرنٹ ایبل حروف کی مشق، گنتی، رنگ، کٹ اینڈ گلو، ورڈ سرچ، سائنس اور حساب۔",
    es: "Fichas A4 para trazar, contar, colorear, recortar y pegar, sopa de letras y más.",
    fr: "Fiches A4 à imprimer : écriture, calcul, coloriage, découpage, mots mêlés et plus.",
  },

  // Preschool Studio
  tabLetters: { en: "Letters & Scripts", bn: "বর্ণমালা", ar: "الحروف", hi: "अक्षर", ur: "حروف", es: "Letras", fr: "Lettres" },
  tabNumbers: { en: "Numbers 1–20", bn: "সংখ্যা ১–২০", ar: "الأرقام ١–٢٠", hi: "संख्या 1–20", ur: "اعداد 1–20", es: "Números 1–20", fr: "Nombres 1–20" },
  tabShapesColors: { en: "Shapes & Colors", bn: "আকৃতি ও রঙ", ar: "الأشكال والألوان", hi: "आकार और रंग", ur: "اشکال اور رنگ", es: "Formas y colores", fr: "Formes et couleurs" },
  tabPatterns: { en: "Patterns & Logic", bn: "ছন্দ ও যুক্তি", ar: "الأنماط والمنطق", hi: "पैटर्न और तर्क", ur: "پیٹرن اور منطق", es: "Patrones y lógica", fr: "Suites logiques" },
  tapToHear: { en: "Tap any card to hear it aloud", bn: "উচ্চারণ শুনতে যেকোনো কার্ডে ট্যাপ করো", ar: "اضغط على أي بطاقة لسماع النطق", hi: "सुनने के लिए किसी भी कार्ड पर टैप करें", ur: "سننے کے لیے کسی بھی کارڈ پر ٹیپ کریں", es: "Toca una tarjeta para escucharla", fr: "Touche une carte pour l'écouter" },
  countTogether: { en: "Tap objects to count", bn: "গুনতে বস্তুগুলোতে ট্যাপ করো", ar: "اضغط على الأشكال للعد", hi: "गिनने के लिए वस्तुओं पर टैप करें", ur: "گننے کے لیے چیزوں پر ٹیپ کریں", es: "Toca los objetos para contar", fr: "Touche les objets pour compter" },
  findNext: { en: "What comes next?", bn: "এর পরে কী আসবে?", ar: "ماذا يأتي بعد ذلك؟", hi: "आगे क्या आएगा?", ur: "اس کے بعد کیا آئے گا؟", es: "¿Qué sigue?", fr: "Que vient-il ensuite ?" },

  // Language Studio
  nativeLang: { en: "I speak", bn: "আমার ভাষা", ar: "لغتي", hi: "मेरी भाषा", ur: "میری زبان", es: "Hablo", fr: "Je parle" },
  targetLang: { en: "I am learning", bn: "আমি শিখছি", ar: "أتعلم", hi: "मैं सीख रहा हूँ", ur: "میں سیکھ رہا ہوں", es: "Aprendo", fr: "J'apprends" },
  flashcards: { en: "Word Cards", bn: "শব্দ কার্ড", ar: "بطاقات الكلمات", hi: "शब्द कार्ड", ur: "الفاظ کے کارڈ", es: "Tarjetas", fr: "Cartes de mots" },
  listenAndMatch: { en: "Listen & Match", bn: "শোনো ও মেলাও", ar: "استمع وطابق", hi: "सुनो और मिलाओ", ur: "سنیں اور ملائیں", es: "Escucha y une", fr: "Écoute et associe" },
  openWordRows: { en: "Open 14-Language Word Rows →", bn: "১৪ ভাষার শব্দ সারি দেখো →", ar: "افتح جدول ١٤ لغة →", hi: "14-भाषा शब्द तालिका खोलें →", ur: "14 زبانوں کی جدول کھولیں →", es: "Abrir filas de 14 idiomas →", fr: "Ouvrir les 14 langues →" },
  openLetterPlay: { en: "Trace & Color Letters →", bn: "অক্ষর আঁকো ও রঙ করো →", ar: "ارسم ولوّن الحروف →", hi: "अक्षर लिखें और रंगें →", ur: "حروف لکھیں اور رنگ بھریں →", es: "Trazar y colorear letras →", fr: "Tracer et colorier les lettres →" },

  // Arts Studio
  tabColoring: { en: "Coloring Studio", bn: "রঙ করার স্টুডিও", ar: "استوديو التلوين", hi: "रंग भरने का स्टूडियो", ur: "رنگ بھرنے کا اسٹوڈیو", es: "Estudio de colorear", fr: "Studio coloriage" },
  tabMixing: { en: "Color Mixing Lab", bn: "রঙ মেশানো ল্যাব", ar: "مختبر مزج الألوان", hi: "रंग मिश्रण लैब", ur: "رنگ ملانے کی لیب", es: "Mezcla de colores", fr: "Mélange des couleurs" },
  tabMusic: { en: "Music Xylophone", bn: "সুরের জাইলোফোন", ar: "إكسيليفون الموسيقى", hi: "संगीत ज़ाइलोफ़ोन", ur: "میوزک زائلوفون", es: "Xilófono musical", fr: "Xylophone musical" },
  tapRegion: { en: "Pick a color below, then tap any shape inside the drawing!", bn: "নিচ থেকে রঙ বেছে ছবির যেকোনো অংশে ট্যাপ করো!", ar: "اختر لوناً من الأسفل ثم اضغط داخل الرسمة!", hi: "नीचे से रंग चुनें और चित्र के किसी भी हिस्से पर टैप करें!", ur: "نیچے سے رنگ چنیں اور تصویر کے کسی حصے پر ٹیپ کریں!", es: "¡Elige un color y toca cualquier parte del dibujo!", fr: "Choisis une couleur puis touche une zone du dessin !" },
  clearCanvas: { en: "Reset colors", bn: "রঙ মুছো", ar: "إعادة ضبط الألوان", hi: "रंग साफ़ करें", ur: "رنگ صاف کریں", es: "Reiniciar colores", fr: "Effacer" },
  mixColors: { en: "Mix two paints to discover a new color!", bn: "দুটি রঙ মিশিয়ে নতুন রঙ তৈরি করো!", ar: "امزج لونين لاكتشاف لون جديد!", hi: "नया रंग बनाने के लिए दो रंग मिलाएँ!", ur: "نیا رنگ بنانے کے لیے دو رنگ ملائیں!", es: "¡Mezcla dos pinturas para descubrir un color!", fr: "Mélange deux peintures pour créer une couleur !" },
  playNotes: { en: "Tap the rainbow bars or try a melody!", bn: "রঙধনু কাঠিগুলোতে ট্যাপ করে সুর বাজাও!", ar: "اضغط على الألواح الملونة أو جرّب لحناً!", hi: "सतरंगी पट्टियों पर टैप करें या धुन बजाएँ!", ur: "رنگین پٹیوں پر ٹیپ کریں یا دھن بجائیں!", es: "¡Toca las barras de colores o prueba una melodía!", fr: "Touche les lames colorées ou joue une mélodie !" },

  // Business Studio
  tabShop: { en: "Lemonade Stand", bn: "লেমোনেড দোকান", ar: "كشك العصير", hi: "नींबू पानी की दुकान", ur: "لیموں پانی کا اسٹال", es: "Puesto de limonada", fr: "Stand de limonade" },
  tabCoins: { en: "Coin & Change Lab", bn: "টাকা ও খুচরা হিসাব", ar: "حساب العملات والباقي", hi: "सिक्के और छुट्टे का गणित", ur: "سکے اور بقایا حساب", es: "Monedas y cambio", fr: "Pièces et monnaie" },
  tabSaving: { en: "Needs, Wants & Saving", bn: "সঞ্চয় ও সঠিক সিদ্ধান্ত", ar: "الحاجات والادخار", hi: "ज़रूरत, इच्छा और बचत", ur: "ضرورت، خواہش اور بچت", es: "Ahorro y decisiones", fr: "Besoins, envies et épargne" },
  cupPrice: { en: "Price per cup", bn: "প্রতি গ্লাস দাম", ar: "سعر الكوب", hi: "प्रति कप कीमत", ur: "فی گلاس قیمت", es: "Precio por vaso", fr: "Prix par verre" },
  cupsSupply: { en: "Cups to prepare", bn: "কয় গ্লাস বানাবে", ar: "عدد الأكواب", hi: "कितने कप बनाएँ", ur: "کتنے گلاس بنائیں", es: "Vasos a preparar", fr: "Verres à préparer" },
  runDay: { en: "Open the Stand!", bn: "দোকান খোলো!", ar: "افتح الكشك!", hi: "दुकान खोलें!", ur: "دکان کھولیں!", es: "¡Abrir el puesto!", fr: "Ouvrir le stand !" },
  revenue: { en: "Money In", bn: "মোট আয়", ar: "الدخل", hi: "कुल कमाई", ur: "کل آمدنی", es: "Ingresos", fr: "Recettes" },
  cost: { en: "Supplies Cost", bn: "খরচ", ar: "التكلفة", hi: "लागत", ur: "لاگت", es: "Costo", fr: "Coût" },
  profit: { en: "Profit Earned", bn: "লাভ", ar: "الربح", hi: "मुनाफ़ा", ur: "منافع", es: "Ganancia", fr: "Bénéfice" },
  need: { en: "Need (Essential)", bn: "প্রয়োজন", ar: "حاجة أساسية", hi: "ज़रूरत", ur: "ضرورت", es: "Necesidad", fr: "Besoin" },
  want: { en: "Want (Nice to have)", bn: "শখ / চাওয়া", ar: "رغبة", hi: "इच्छा", ur: "خواہش", es: "Deseo", fr: "Envie" },

  // Printables Studio
  packAlphabet: { en: "Alphabet Tracing", bn: "বর্ণমালা অনুশীলন", ar: "تتبع الحروف", hi: "अक्षर अभ्यास", ur: "حروف کی مشق", es: "Trazado de letras", fr: "Tracé des lettres" },
  packNumbers: { en: "Numbers & Counting", bn: "সংখ্যা ও গণনা", ar: "الأرقام والعد", hi: "गिनती और मिलान", ur: "اعداد اور گنتی", es: "Números y conteo", fr: "Nombres et calcul" },
  packColoring: { en: "Drawing & Coloring", bn: "ছবি আঁকা ও রঙ", ar: "الرسم والتلوين", hi: "चित्र और रंग", ur: "تصویر اور رنگ", es: "Dibujo y colorear", fr: "Dessin et coloriage" },
  packCutGlue: { en: "Cut & Glue Match", bn: "কাটা ও জোড়া লাগানো", ar: "القص واللصق", hi: "काटें और चिपकाएँ", ur: "کاٹیں اور چپکائیں", es: "Recortar y pegar", fr: "Découper et coller" },
  packWordSearch: { en: "Word Search Puzzle", bn: "শব্দ খোঁজার ধাঁধা", ar: "البحث عن الكلمات", hi: "शब्द खोज पहेली", ur: "الفاظ کی تلاش", es: "Sopa de letras", fr: "Mots mêlés" },
  packScience: { en: "Science Explorer Sheet", bn: "বিজ্ঞান ওয়ার্কশিট", ar: "ورقة العلوم", hi: "विज्ञान वर्कशीट", ur: "سائنس ورک شیٹ", es: "Ficha de ciencia", fr: "Fiche de sciences" },
  packBusiness: { en: "Money & Saving Sheet", bn: "টাকা ও সঞ্চয় শিট", ar: "ورقة المال والادخار", hi: "पैसे और बचत शीट", ur: "پیسہ اور بچت شیٹ", es: "Ficha de dinero", fr: "Fiche budget" },
  showAnswers: { en: "Show Answer Key", bn: "উত্তর দেখাও", ar: "إظهار الإجابات", hi: "उत्तर दिखाएँ", ur: "جوابات دکھائیں", es: "Ver respuestas", fr: "Voir les réponses" },
  nameLine: { en: "Name", bn: "নাম", ar: "الاسم", hi: "नाम", ur: "نام", es: "Nombre", fr: "Nom" },
  dateLine: { en: "Date", bn: "তারিখ", ar: "التاريخ", hi: "दिनांक", ur: "تاریخ", es: "Fecha", fr: "Date" },
  cutHere: { en: "Cut along dashed lines", bn: "দাগ বরাবর কাটো", ar: "قصّ على طول الخطوط المتقطعة", hi: "बिंदुदार रेखा के साथ काटें", ur: "نقطہ دار لکیروں کے ساتھ کاٹیں", es: "Recorta por la línea", fr: "Découpe sur les pointillés" },
  glueHere: { en: "Glue matching picture here", bn: "মিলিয়ে ছবি এখানে লাগাও", ar: "ألصق الصورة المطابقة هنا", hi: "मिलता चित्र यहाँ चिपकाएँ", ur: "ملتی تصویر یہاں چپکائیں", es: "Pega aquí la figura", fr: "Colle l'image ici" },
  wordBank: { en: "Word Bank", bn: "শব্দ তালিকা", ar: "بنك الكلمات", hi: "शब्द सूची", ur: "الفاظ کی فہرست", es: "Lista de palabras", fr: "Liste de mots" },
} as const satisfies Record<string, FullLocalized>;

export type HubUiKey = keyof typeof HUB_UI;

export function tHub(key: HubUiKey, lang: HubLang): string {
  return L(HUB_UI[key], lang);
}
