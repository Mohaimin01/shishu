import type { FullLocalized, HubLang } from "@/lib/hubI18n";

export type ArtsLang = HubLang;
export type Localized7 = FullLocalized;

export type ArtsTier = 1 | 2 | 3;
export type ScaleMode = "pentatonic" | "diatonic";
export type InstrumentId = "xylophone" | "kalimba" | "synth" | "flute";
export type DrumTrackId = "kick" | "snare" | "hihat" | "clave";
export type SymmetryMode = "none" | "mirror-x" | "mirror-4" | "mandala-8";

export type PaintBaseId = "red" | "yellow" | "blue" | "white" | "black";
export type MixedColorId =
  | PaintBaseId
  | "orange"
  | "green"
  | "purple"
  | "pink"
  | "sky"
  | "cream"
  | "gray"
  | "maroon"
  | "olive"
  | "navy";

export type ColorTemp = "warm" | "cool" | "neutral";

export type RhythmPresetId = "march" | "djembe" | "clave" | "tintal" | "waltz";

export type TraditionId =
  | "bengal-alpana"
  | "japan-taiko"
  | "west-africa-djembe"
  | "mena-tilework"
  | "latin-clave"
  | "europe-synesthesia";

export type ArtsQuestCategory = "visual" | "music" | "culture";

export type ArtsStampId =
  | "star"
  | "flower"
  | "heart"
  | "music-note"
  | "lotus"
  | "djembe"
  | "lantern"
  | "butterfly-gem";

export type ArtsBadgeId =
  | "first-canvas"
  | "color-alchemist"
  | "melody-maker"
  | "rhythm-keeper"
  | "ear-star"
  | "symmetry-artist"
  | "global-explorer"
  | "gallery-curator";

// ---------- 1. LEGACY-COMPATIBLE COLORING & XYLOPHONE DATA ----------

export type ColoringTemplateId =
  | "rocket"
  | "elephant"
  | "sun"
  | "sailboat"
  | "butterfly"
  | "garden";

export type ColoringTemplateMeta = {
  id: ColoringTemplateId;
  emoji: string;
  title: FullLocalized;
  regions: string[];
};

export const COLORING_TEMPLATES: ColoringTemplateMeta[] = [
  {
    id: "rocket",
    emoji: "🚀",
    title: {
      en: "Space Rocket",
      bn: "মহাকাশ রকেট",
      ar: "صاروخ الفضاء",
      hi: "अंतरिक्ष रॉकेट",
      ur: "خلائی راکٹ",
      es: "Cohete espacial",
      fr: "Fusée spatiale",
    },
    regions: ["nose", "body", "window", "wingLeft", "wingRight", "flame"],
  },
  {
    id: "elephant",
    emoji: "🐘",
    title: {
      en: "Friendly Elephant",
      bn: "মিষ্টি হাতি",
      ar: "فيل لطيف",
      hi: "प्यारा हाथी",
      ur: "پیارا ہاتھی",
      es: "Elefante amigo",
      fr: "Éléphant gentil",
    },
    regions: ["body", "ear", "head", "trunk", "blanket"],
  },
  {
    id: "sun",
    emoji: "☀️",
    title: {
      en: "Smiling Sun",
      bn: "হাসিমুখ সূর্য",
      ar: "شمس مبتسمة",
      hi: "मुस्कुराता सूरज",
      ur: "مسکراتا سورج",
      es: "Sol sonriente",
      fr: "Soleil souriant",
    },
    regions: ["core", "rays", "cloudLeft", "cloudRight"],
  },
  {
    id: "sailboat",
    emoji: "⛵",
    title: {
      en: "River Sailboat",
      bn: "নদীর পালতোলা নৌকা",
      ar: "قارب شراعي",
      hi: "पाल वाली नाव",
      ur: "بادبانی کشتی",
      es: "Velero en el río",
      fr: "Voilier sur la rivière",
    },
    regions: ["hull", "sailMain", "sailFront", "flag", "wave"],
  },
  {
    id: "butterfly",
    emoji: "🦋",
    title: {
      en: "Garden Butterfly",
      bn: "বাগানের প্রজাপতি",
      ar: "فراشة الحديقة",
      hi: "बगीचे की तितली",
      ur: "باغ کی تتلی",
      es: "Mariposa del jardín",
      fr: "Papillon du jardin",
    },
    regions: ["wingTop", "wingBottom", "spots", "body"],
  },
  {
    id: "garden",
    emoji: "🌻",
    title: {
      en: "Flower Garden",
      bn: "ফুলের বাগান",
      ar: "حديقة الزهور",
      hi: "फूलों का बगीचा",
      ur: "پھولوں کا باغ",
      es: "Jardín de flores",
      fr: "Jardin de fleurs",
    },
    regions: ["petals", "center", "stem", "leafLeft", "leafRight", "pot"],
  },
];

export const ARTS_PALETTE = [
  "#E63946",
  "#F77F00",
  "#F4C430",
  "#3A9D5D",
  "#2A9D8F",
  "#2A6F97",
  "#8338EC",
  "#EC7D88",
  "#D4A373",
  "#FFFFFF",
];

export type ColorMixRecipe = {
  id: string;
  a: { hex: string; name: FullLocalized };
  b: { hex: string; name: FullLocalized };
  result: { hex: string; name: FullLocalized };
  fact: FullLocalized;
};

export const COLOR_MIXES: ColorMixRecipe[] = [
  {
    id: "mix-orange",
    a: {
      hex: "#E63946",
      name: {
        en: "Red",
        bn: "লাল",
        ar: "أحمر",
        hi: "लाल",
        ur: "لال",
        es: "Rojo",
        fr: "Rouge",
      },
    },
    b: {
      hex: "#F4C430",
      name: {
        en: "Yellow",
        bn: "হলুদ",
        ar: "أصفر",
        hi: "पीला",
        ur: "پیلا",
        es: "Amarillo",
        fr: "Jaune",
      },
    },
    result: {
      hex: "#F77F00",
      name: {
        en: "Orange",
        bn: "কমলা",
        ar: "برتقالي",
        hi: "नारंगी",
        ur: "نارنجی",
        es: "Naranja",
        fr: "Orange",
      },
    },
    fact: {
      en: "Red + Yellow makes bright sunset Orange!",
      bn: "লাল + হলুদ মিশিয়ে তৈরি হয় উজ্জ্বল কমলা!",
      ar: "الأحمر + الأصفر يصنعان البرتقالي!",
      hi: "लाल + पीला मिलकर नारंगी बनाते हैं!",
      ur: "لال + پیلا مل کر نارنجی بناتے ہیں!",
      es: "¡Rojo + Amarillo forman Naranja!",
      fr: "Rouge + Jaune font Orange !",
    },
  },
  {
    id: "mix-green",
    a: {
      hex: "#2A6F97",
      name: {
        en: "Blue",
        bn: "নীল",
        ar: "أزرق",
        hi: "नीला",
        ur: "نیلا",
        es: "Azul",
        fr: "Bleu",
      },
    },
    b: {
      hex: "#F4C430",
      name: {
        en: "Yellow",
        bn: "হলুদ",
        ar: "أصفر",
        hi: "पीला",
        ur: "پیلا",
        es: "Amarillo",
        fr: "Jaune",
      },
    },
    result: {
      hex: "#3A9D5D",
      name: {
        en: "Green",
        bn: "সবুজ",
        ar: "أخضر",
        hi: "हरा",
        ur: "سبز",
        es: "Verde",
        fr: "Vert",
      },
    },
    fact: {
      en: "Blue + Yellow makes fresh leaf Green!",
      bn: "নীল + হলুদ মিশিয়ে তৈরি হয় সবুজ!",
      ar: "الأزرق + الأصفر يصنعان الأخضر!",
      hi: "नीला + पीला मिलकर हरा बनाते हैं!",
      ur: "نیلا + پیلا مل کر سبز بناتے ہیں!",
      es: "¡Azul + Amarillo forman Verde!",
      fr: "Bleu + Jaune font Vert !",
    },
  },
  {
    id: "mix-purple",
    a: {
      hex: "#E63946",
      name: {
        en: "Red",
        bn: "লাল",
        ar: "أحمر",
        hi: "लाल",
        ur: "لال",
        es: "Rojo",
        fr: "Rouge",
      },
    },
    b: {
      hex: "#2A6F97",
      name: {
        en: "Blue",
        bn: "নীল",
        ar: "أزرق",
        hi: "नीला",
        ur: "نیلا",
        es: "Azul",
        fr: "Bleu",
      },
    },
    result: {
      hex: "#8338EC",
      name: {
        en: "Purple",
        bn: "বেগুনি",
        ar: "بنفسجي",
        hi: "बैंगनी",
        ur: "جامنی",
        es: "Morado",
        fr: "Violet",
      },
    },
    fact: {
      en: "Red + Blue makes royal Purple!",
      bn: "লাল + নীল মিশিয়ে তৈরি হয় বেগুনি!",
      ar: "الأحمر + الأزرق يصنعان البنفسجي!",
      hi: "लाल + नीला मिलकर बैंगनी बनाते हैं!",
      ur: "لال + نیلا مل کر جامنی بناتے ہیں!",
      es: "¡Rojo + Azul forman Morado!",
      fr: "Rouge + Bleu font Violet !",
    },
  },
  {
    id: "mix-pink",
    a: {
      hex: "#E63946",
      name: {
        en: "Red",
        bn: "লাল",
        ar: "أحمر",
        hi: "लाल",
        ur: "لال",
        es: "Rojo",
        fr: "Rouge",
      },
    },
    b: {
      hex: "#FFFFFF",
      name: {
        en: "White",
        bn: "সাদা",
        ar: "أبيض",
        hi: "सफ़ेद",
        ur: "سفید",
        es: "Blanco",
        fr: "Blanc",
      },
    },
    result: {
      hex: "#F29CA3",
      name: {
        en: "Pink",
        bn: "গোলাপি",
        ar: "وردي",
        hi: "गुलाबी",
        ur: "گلابی",
        es: "Rosa",
        fr: "Rose",
      },
    },
    fact: {
      en: "Adding White softens Red into blossom Pink!",
      bn: "সাদা মেশালে লাল রঙ নরম গোলাপি হয়!",
      ar: "إضافة الأبيض تجعل الأحمر وردياً!",
      hi: "सफ़ेद मिलाने से लाल गुलाबी बन जाता है!",
      ur: "سفید ملانے سے لال گلابی ہو جاتا ہے!",
      es: "¡El blanco suaviza el rojo en Rosa!",
      fr: "Le blanc adoucit le rouge en Rose !",
    },
  },
];

export type XylophoneNote = {
  id: string;
  note: string;
  solfege: string;
  freq: number;
  color: string;
};

export const XYLOPHONE_NOTES: XylophoneNote[] = [
  { id: "C4", note: "C", solfege: "Do / সা", freq: 261.63, color: "#E63946" },
  { id: "D4", note: "D", solfege: "Re / রে", freq: 293.66, color: "#F77F00" },
  { id: "E4", note: "E", solfege: "Mi / গা", freq: 329.63, color: "#F4C430" },
  { id: "F4", note: "F", solfege: "Fa / মা", freq: 349.23, color: "#3A9D5D" },
  { id: "G4", note: "G", solfege: "So / পা", freq: 392.0, color: "#2A9D8F" },
  { id: "A4", note: "A", solfege: "La / ধা", freq: 440.0, color: "#2A6F97" },
  { id: "B4", note: "B", solfege: "Ti / নি", freq: 493.88, color: "#6A4C93" },
  { id: "C5", note: "C'", solfege: "Do' / সা'", freq: 523.25, color: "#C97A7A" },
];

export type MelodySpec = {
  id: string;
  title: FullLocalized;
  notes: number[];
};

export const MELODIES: MelodySpec[] = [
  {
    id: "twinkle",
    title: {
      en: "Twinkle Star",
      bn: "তারা ঝিলমিল",
      ar: "نجمة صغيرة",
      hi: "ट्विंकल स्टार",
      ur: "چمکتا ستارہ",
      es: "Estrellita",
      fr: "Petite étoile",
    },
    notes: [0, 0, 4, 4, 5, 5, 4],
  },
  {
    id: "scale",
    title: {
      en: "Happy Scale",
      bn: "সুরের সিঁড়ি",
      ar: "سلم سعيد",
      hi: "सुरों की सीढ़ी",
      ur: "سروں کی سیڑھی",
      es: "Escala alegre",
      fr: "Gamme joyeuse",
    },
    notes: [0, 1, 2, 3, 4, 5, 6, 7],
  },
];

// ---------- 2. COLOR ALCHEMY MATRIX (5 BASES → 15 UNORDERED PAIRS) ----------

export type PaintBaseSpec = {
  id: PaintBaseId;
  hex: string;
  name: Localized7;
  temp: ColorTemp;
};

export const PAINT_BASES: PaintBaseSpec[] = [
  {
    id: "red",
    hex: "#E63946",
    name: {
      en: "Red",
      bn: "লাল",
      ar: "أحمر",
      hi: "लाल",
      ur: "لال",
      es: "Rojo",
      fr: "Rouge",
    },
    temp: "warm",
  },
  {
    id: "yellow",
    hex: "#F4C430",
    name: {
      en: "Yellow",
      bn: "হলুদ",
      ar: "أصفر",
      hi: "पीला",
      ur: "پیلا",
      es: "Amarillo",
      fr: "Jaune",
    },
    temp: "warm",
  },
  {
    id: "blue",
    hex: "#2A6F97",
    name: {
      en: "Blue",
      bn: "নীল",
      ar: "أزرق",
      hi: "नीला",
      ur: "نیلا",
      es: "Azul",
      fr: "Bleu",
    },
    temp: "cool",
  },
  {
    id: "white",
    hex: "#FFFFFF",
    name: {
      en: "White",
      bn: "সাদা",
      ar: "أبيض",
      hi: "सफ़ेद",
      ur: "سفید",
      es: "Blanco",
      fr: "Blanc",
    },
    temp: "neutral",
  },
  {
    id: "black",
    hex: "#2B2B2B",
    name: {
      en: "Black",
      bn: "কালো",
      ar: "أسود",
      hi: "काला",
      ur: "کالا",
      es: "Negro",
      fr: "Noir",
    },
    temp: "neutral",
  },
];

export type ColorMixOutcome = {
  resultId: MixedColorId;
  hex: string;
  name: Localized7;
  temp: ColorTemp;
  fact: Localized7;
};

/** Canonical sorted pair key `"a+b"` for two PaintBaseIds. */
export function mixPairKey(a: PaintBaseId, b: PaintBaseId): string {
  return a <= b ? `${a}+${b}` : `${b}+${a}`;
}

export const COLOR_MIX_MATRIX: Record<string, ColorMixOutcome> = {
  [mixPairKey("red", "yellow")]: {
    resultId: "orange",
    hex: "#F77F00",
    name: {
      en: "Orange",
      bn: "কমলা",
      ar: "برتقالي",
      hi: "नारंगी",
      ur: "نارنجی",
      es: "Naranja",
      fr: "Orange",
    },
    temp: "warm",
    fact: {
      en: "Red + Yellow creates warm, sunny Orange!",
      bn: "লাল + হলুদ মিলে উষ্ণ ও উজ্জ্বল কমলা রঙ তৈরি করে!",
      ar: "الأحمر + الأصفر يصنعان البرتقالي الدافئ المشرق!",
      hi: "लाल + पीला मिलकर गर्म और चमकदार नारंगी बनाते हैं!",
      ur: "لال + پیلا مل کر گرم اور چمکدار نارنجی بناتے ہیں!",
      es: "¡Rojo + Amarillo crean un Naranja cálido y brillante!",
      fr: "Rouge + Jaune créent un Orange chaud et lumineux !",
    },
  },
  [mixPairKey("yellow", "blue")]: {
    resultId: "green",
    hex: "#3A9D5D",
    name: {
      en: "Green",
      bn: "সবুজ",
      ar: "أخضر",
      hi: "हरा",
      ur: "سبز",
      es: "Verde",
      fr: "Vert",
    },
    temp: "cool",
    fact: {
      en: "Yellow + Blue makes fresh forest Green!",
      bn: "হলুদ + নীল মিশিয়ে তৈরি হয় সতেজ পাতার সবুজ!",
      ar: "الأصفر + الأزرق يصنعان الأخضر المنعش!",
      hi: "पीला + नीला मिलकर ताज़ा हरा रंग बनाते हैं!",
      ur: "پیلا + نیلا مل کر تازہ سبز رنگ بناتے ہیں!",
      es: "¡Amarillo + Azul forman Verde fresco de bosque!",
      fr: "Jaune + Bleu forment un Vert frais de forêt !",
    },
  },
  [mixPairKey("red", "blue")]: {
    resultId: "purple",
    hex: "#8338EC",
    name: {
      en: "Purple",
      bn: "বেগুনি",
      ar: "بنفسجي",
      hi: "बैंगनी",
      ur: "جامنی",
      es: "Morado",
      fr: "Violet",
    },
    temp: "cool",
    fact: {
      en: "Red + Blue blends into royal Purple!",
      bn: "লাল + নীল মিলে তৈরি হয় রাজকীয় বেগুনি!",
      ar: "الأحمر + الأزرق يمتزجان ليصنعا البنفسجي الملكي!",
      hi: "लाल + नीला मिलकर शाही बैंगनी बनाते हैं!",
      ur: "لال + نیلا مل کر شاہی جامنی بناتے ہیں!",
      es: "¡Rojo + Azul se mezclan en Morado real!",
      fr: "Rouge + Bleu se mélangent en Violet royal !",
    },
  },
  [mixPairKey("red", "white")]: {
    resultId: "pink",
    hex: "#F29CA3",
    name: {
      en: "Pink",
      bn: "গোলাপি",
      ar: "وردي",
      hi: "गुलाबी",
      ur: "گلابی",
      es: "Rosa",
      fr: "Rose",
    },
    temp: "warm",
    fact: {
      en: "Red + White makes a gentle tint called Pink!",
      bn: "লাল + সাদা মিলে তৈরি হয় কোমল গোলাপি!",
      ar: "الأحمر + الأبيض يصنعان درجة ناعمة تُسمى الوردي!",
      hi: "लाल + सफ़ेद मिलकर कोमल गुलाबी रंग बनाते हैं!",
      ur: "لال + سفید مل کر نرم گلابی رنگ بناتے ہیں!",
      es: "¡Rojo + Blanco crean un tono suave llamado Rosa!",
      fr: "Rouge + Blanc donnent une nuance douce appelée Rose !",
    },
  },
  [mixPairKey("blue", "white")]: {
    resultId: "sky",
    hex: "#7CC6FE",
    name: {
      en: "Sky Blue",
      bn: "আকাশি নীল",
      ar: "أزرق سماوي",
      hi: "आसमानी नीला",
      ur: "آسمانی نیلا",
      es: "Azul cielo",
      fr: "Bleu ciel",
    },
    temp: "cool",
    fact: {
      en: "Blue + White lightens into breezy Sky Blue!",
      bn: "নীল + সাদা মিলে হালকা ও সুন্দর আকাশি নীল হয়!",
      ar: "الأزرق + الأبيض يفتحان إلى أزرق سماوي لطيف!",
      hi: "नीला + सफ़ेद मिलकर हल्का आसमानी नीला बनाते हैं!",
      ur: "نیلا + سفید مل کر ہلکا آسمانی نیلا بناتے ہیں!",
      es: "¡Azul + Blanco se aclaran en Azul cielo!",
      fr: "Bleu + Blanc s'éclaircissent en Bleu ciel !",
    },
  },
  [mixPairKey("yellow", "white")]: {
    resultId: "cream",
    hex: "#FFF3B0",
    name: {
      en: "Cream",
      bn: "হালকা ক্রিমি হলুদ",
      ar: "كريمي دافئ",
      hi: "क्रीम पीला",
      ur: "کریمی زرد",
      es: "Crema",
      fr: "Crème",
    },
    temp: "warm",
    fact: {
      en: "Yellow + White makes soft butter Cream!",
      bn: "হলুদ + সাদা মিলে তৈরি হয় কোমল ক্রিম রঙ!",
      ar: "الأصفر + الأبيض يصنعان لوناً كريمياً ناعماً!",
      hi: "पीला + सफ़ेद मिलकर मुलायम क्रीम रंग बनाते हैं!",
      ur: "پیلا + سفید مل کر نرم کریمی رنگ بناتے ہیں!",
      es: "¡Amarillo + Blanco forman un Crema suave!",
      fr: "Jaune + Blanc donnent un Crème tout doux !",
    },
  },
  [mixPairKey("white", "black")]: {
    resultId: "gray",
    hex: "#8D99AE",
    name: {
      en: "Gray",
      bn: "ধূসর",
      ar: "رمادي",
      hi: "धूसर (ग्रे)",
      ur: "سرمئی",
      es: "Gris",
      fr: "Gris",
    },
    temp: "neutral",
    fact: {
      en: "White + Black meets in the middle as pebble Gray!",
      bn: "সাদা + কালো মিলে মাঝামাঝি নুড়ি পাথরের মতো ধূসর রঙ হয়!",
      ar: "الأبيض + الأسود يلتقيان في المنتصف ليصنعا الرمادي!",
      hi: "सफ़ेद + काला मिलकर शांत ग्रे रंग बनाते हैं!",
      ur: "سفید + کالا مل کر متوازن سرمئی رنگ بناتے ہیں!",
      es: "¡Blanco + Negro se unen para formar Gris!",
      fr: "Blanc + Noir se rejoignent pour former du Gris !",
    },
  },
  [mixPairKey("red", "black")]: {
    resultId: "maroon",
    hex: "#780000",
    name: {
      en: "Maroon",
      bn: "মেরুন / গাঢ় লাল",
      ar: "عنابي داكن",
      hi: "मैरून (गहरा लाल)",
      ur: "مرون (گہرا لال)",
      es: "Granate",
      fr: "Bordeaux",
    },
    temp: "warm",
    fact: {
      en: "Red + Black creates a deep shade called Maroon!",
      bn: "লাল + কালো মিলে তৈরি হয় গাঢ় মেরুন রঙ!",
      ar: "الأحمر + الأسود يصنعان درجة داكنة تُسمى العنابي!",
      hi: "लाल + काला मिलकर गहरा मैरून रंग बनाते हैं!",
      ur: "لال + کالا مل کر گہرا مرون رنگ بناتے ہیں!",
      es: "¡Rojo + Negro crean un tono oscuro llamado Granate!",
      fr: "Rouge + Noir créent une nuance profonde : le Bordeaux !",
    },
  },
  [mixPairKey("yellow", "black")]: {
    resultId: "olive",
    hex: "#606C38",
    name: {
      en: "Olive",
      bn: "জলপাই রঙ",
      ar: "زيتوني",
      hi: "जैतूनी (ऑलिव)",
      ur: "زیتونی",
      es: "Verde oliva",
      fr: "Vert olive",
    },
    temp: "warm",
    fact: {
      en: "Yellow + Black makes earthy Olive!",
      bn: "হলুদ + কালো মিলে তৈরি হয় মাটির মতো সুন্দর জলপাই রঙ!",
      ar: "الأصفر + الأسود يصنعان اللون الزيتوني الترابي!",
      hi: "पीला + काला मिलकर मिट्टी जैसा जैतूनी रंग बनाते हैं!",
      ur: "پیلا + کالا مل کر قدرتی زیتونی رنگ بناتے ہیں!",
      es: "¡Amarillo + Negro crean el tono tierra Verde oliva!",
      fr: "Jaune + Noir donnent un beau Vert olive !",
    },
  },
  [mixPairKey("blue", "black")]: {
    resultId: "navy",
    hex: "#1D3557",
    name: {
      en: "Navy Blue",
      bn: "গাঢ় নীল (নেভি)",
      ar: "أزرق كحلي",
      hi: "गहरा नीला (नेवी)",
      ur: "گہرا نیلا (نیوی)",
      es: "Azul marino",
      fr: "Bleu marine",
    },
    temp: "cool",
    fact: {
      en: "Blue + Black deepens into starry night Navy Blue!",
      bn: "নীল + কালো মিলে রাতের আকাশের মতো গাঢ় নেভি ব্লু হয়!",
      ar: "الأزرق + الأسود يصبحان أزرق كحلياً مثل سماء الليل!",
      hi: "नीला + काला मिलकर रात के आकाश जैसा गहरा नीला बनाते हैं!",
      ur: "نیلا + کالا مل کر رات کے آسمان جیسا گہرا نیلا بناتے ہیں!",
      es: "¡Azul + Negro se oscurecen en Azul marino nocturno!",
      fr: "Bleu + Noir s'assombrissent en Bleu marine étoilé !",
    },
  },
  [mixPairKey("red", "red")]: {
    resultId: "red",
    hex: "#E63946",
    name: {
      en: "Pure Red",
      bn: "খাঁটি লাল",
      ar: "أحمر نقي",
      hi: "शुद्ध लाल",
      ur: "خالص لال",
      es: "Rojo puro",
      fr: "Rouge pur",
    },
    temp: "warm",
    fact: {
      en: "Red + Red keeps Pure Red strong and bold!",
      bn: "লাল + লাল মিলে খাঁটি লাল রঙই থাকে!",
      ar: "الأحمر + الأحمر يبقيان الأحمر نقياً وقوياً!",
      hi: "लाल + लाल से शुद्ध लाल और गहरा रहता है!",
      ur: "لال + لال مل کر خالص لال ہی رہتا ہے!",
      es: "¡Rojo + Rojo mantiene el Rojo puro e intenso!",
      fr: "Rouge + Rouge garde un Rouge pur et éclatant !",
    },
  },
  [mixPairKey("yellow", "yellow")]: {
    resultId: "yellow",
    hex: "#F4C430",
    name: {
      en: "Pure Yellow",
      bn: "খাঁটি হলুদ",
      ar: "أصفر نقي",
      hi: "शुद्ध पीला",
      ur: "خالص پیلا",
      es: "Amarillo puro",
      fr: "Jaune pur",
    },
    temp: "warm",
    fact: {
      en: "Yellow + Yellow stays bright Pure Yellow!",
      bn: "হলুদ + হলুদ মিলে উজ্জ্বল খাঁটি হলুদই থাকে!",
      ar: "الأصفر + الأصفر يبقيان الأصفر مشرقاً ونقياً!",
      hi: "पीला + पीला चमकदार शुद्ध पीला ही रहता है!",
      ur: "پیلا + پیلا روشن خالص پیلا ہی رہتا ہے!",
      es: "¡Amarillo + Amarillo sigue siendo Amarillo puro!",
      fr: "Jaune + Jaune reste un Jaune pur et radieux !",
    },
  },
  [mixPairKey("blue", "blue")]: {
    resultId: "blue",
    hex: "#2A6F97",
    name: {
      en: "Pure Blue",
      bn: "খাঁটি নীল",
      ar: "أزرق نقي",
      hi: "शुद्ध नीला",
      ur: "خالص نیلا",
      es: "Azul puro",
      fr: "Bleu pur",
    },
    temp: "cool",
    fact: {
      en: "Blue + Blue stays calm, deep Pure Blue!",
      bn: "নীল + নীল মিলে শান্ত খাঁটি নীলই থাকে!",
      ar: "الأزرق + الأزرق يبقيان الأزرق هادئاً ونقياً!",
      hi: "नीला + नीला शांत शुद्ध नीला ही रहता है!",
      ur: "نیلا + نیلا پُرسکون خالص نیلا ہی رہتا ہے!",
      es: "¡Azul + Azul se mantiene como Azul puro!",
      fr: "Bleu + Bleu reste un Bleu pur et profond !",
    },
  },
  [mixPairKey("white", "white")]: {
    resultId: "white",
    hex: "#FFFFFF",
    name: {
      en: "Pure White",
      bn: "খাঁটি সাদা",
      ar: "أبيض نقي",
      hi: "शुद्ध सफ़ेद",
      ur: "خالص سفید",
      es: "Blanco puro",
      fr: "Blanc pur",
    },
    temp: "neutral",
    fact: {
      en: "White + White stays clean as fluffy clouds!",
      bn: "সাদা + সাদা মিলে পেঁজা তুলোর মতো খাঁটি সাদাই থাকে!",
      ar: "الأبيض + الأبيض يبقيان نقيين كالسحاب!",
      hi: "सफ़ेद + सफ़ेद बादलों जैसा साफ़ रहता है!",
      ur: "سفید + سفید بادلوں جیسا صاف رہتا ہے!",
      es: "¡Blanco + Blanco sigue limpio como las nubes!",
      fr: "Blanc + Blanc reste pur comme les nuages !",
    },
  },
  [mixPairKey("black", "black")]: {
    resultId: "black",
    hex: "#2B2B2B",
    name: {
      en: "Pure Black",
      bn: "খাঁটি কালো",
      ar: "أسود نقي",
      hi: "शुद्ध काला",
      ur: "خالص کالا",
      es: "Negro puro",
      fr: "Noir pur",
    },
    temp: "neutral",
    fact: {
      en: "Black + Black stays bold as midnight ink!",
      bn: "কালো + কালো মিলে রাতের কালির মতো গাঢ় কালো থাকে!",
      ar: "الأسود + الأسود يبقيان داكنين كحبر الليل!",
      hi: "काला + काला रात की स्याही जैसा गहरा रहता है!",
      ur: "کالا + کالا رات کی سیاہی جیسا گہرا رہتا ہے!",
      es: "¡Negro + Negro sigue intenso como tinta nocturna!",
      fr: "Noir + Noir reste intense comme l'encre de nuit !",
    },
  },
};

export type ColorAlchemistTarget = {
  targetId: Exclude<MixedColorId, PaintBaseId>;
  hint: Localized7;
};

/** Strictly the 10 non-identical reachable outcomes from PAINT_BASES. */
export const COLOR_ALCHEMIST_TARGETS: ColorAlchemistTarget[] = [
  {
    targetId: "orange",
    hint: {
      en: "Mix two warm primary paints like sunset fire!",
      bn: "সূর্যাস্তের মতো দুটি উষ্ণ মূল রঙ মেশাও!",
      ar: "امزج لونين أساسيين دافئين كالشمس!",
      hi: "सूरज जैसे दो गर्म मूल रंग मिलाएँ!",
      ur: "سورج جیسے دو گرم بنیادی رنگ ملائیں!",
      es: "¡Mezcla dos colores primarios cálidos!",
      fr: "Mélange deux couleurs primaires chaudes !",
    },
  },
  {
    targetId: "green",
    hint: {
      en: "Blend sunshine with ocean water to grow leaves!",
      bn: "সূর্যের হলুদের সাথে সমুদ্রের নীল মেশাও!",
      ar: "امزج لون الشمس مع لون البحر!",
      hi: "सूरज और सागर के रंग को मिलाएँ!",
      ur: "سورج اور سمندر کے رنگ کو ملائیں!",
      es: "¡Mezcla el sol con el mar para hacer hojas!",
      fr: "Mélange le soleil et la mer pour faire des feuilles !",
    },
  },
  {
    targetId: "purple",
    hint: {
      en: "Bring fiery Red and cool Blue together!",
      bn: "উষ্ণ লাল আর শীতল নীলকে একসাথে আনো!",
      ar: "اجمع الأحمر الدافئ مع الأزرق البارد!",
      hi: "गर्म लाल और ठंडे नीले को मिलाएँ!",
      ur: "گرم لال اور ٹھنڈے نیلے کو ملائیں!",
      es: "¡Une el Rojo cálido con el Azul frío!",
      fr: "Unis le Rouge chaud et le Bleu froid !",
    },
  },
  {
    targetId: "pink",
    hint: {
      en: "Soften a warm primary color with snow-White!",
      bn: "তুষার-সাদার সাথে উষ্ণ লাল রঙ নরম করো!",
      ar: "خفف الأحمر الدافئ باللون الأبيض!",
      hi: "सफ़ेद से लाल रंग को हल्का करें!",
      ur: "سفید سے لال رنگ کو ہلکا کریں!",
      es: "¡Suaviza el Rojo con Blanco como la nieve!",
      fr: "Adoucis le Rouge avec du Blanc neige !",
    },
  },
  {
    targetId: "sky",
    hint: {
      en: "Lighten deep Blue with White clouds!",
      bn: "সাদা মেঘের সাথে গভীর নীল হালকা করো!",
      ar: "افتح الأزرق العميق باللون الأبيض!",
      hi: "गहरे नीले में सफ़ेद बादल मिलाएँ!",
      ur: "گہرے نیلے میں سفید بادل ملائیں!",
      es: "¡Aclara el Azul profundo con Blanco!",
      fr: "Éclaircis le Bleu profond avec du Blanc !",
    },
  },
  {
    targetId: "cream",
    hint: {
      en: "Make sunshine Yellow gentle by adding White!",
      bn: "হলুদে সাদা মিশিয়ে মিষ্টি ক্রিম রঙ বানাও!",
      ar: "أضف الأبيض إلى الأصفر المشرق!",
      hi: "पीले में सफ़ेद मिलाकर हल्का क्रीम बनाएँ!",
      ur: "پیلے میں سفید ملا کر ہلکا کریمی بنائیں!",
      es: "¡Suaviza el Amarillo brillante con Blanco!",
      fr: "Adoucis le Jaune soleil avec du Blanc !",
    },
  },
  {
    targetId: "gray",
    hint: {
      en: "Balance the brightest light and darkest night!",
      bn: "সবচেয়ে উজ্জ্বল সাদা আর সবচেয়ে গাঢ় কালো মেশাও!",
      ar: "وازن بين أشد لون فاتح وأشد لون داكن!",
      hi: "सबसे उजले सफ़ेद और गहरे काले को मिलाएँ!",
      ur: "سب سے روشن سفید اور گہرے کالے کو ملائیں!",
      es: "¡Equilibra la luz blanca con la noche negra!",
      fr: "Équilibre le Blanc clair et le Noir profond !",
    },
  },
  {
    targetId: "maroon",
    hint: {
      en: "Deepen bright Red into a rich shade with Black!",
      bn: "লালের সাথে কালো মিশিয়ে গাঢ় মেরুন তৈরি করো!",
      ar: "غمّق الأحمر الساطع بإضافة الأسود!",
      hi: "चमकते लाल में काला मिलाकर गहरा रंग बनाएँ!",
      ur: "چمکتے لال میں کالا ملا کر گہرا رنگ بنائیں!",
      es: "¡Oscurece el Rojo con un toque de Negro!",
      fr: "Assombris le Rouge vif avec du Noir !",
    },
  },
  {
    targetId: "olive",
    hint: {
      en: "Tone bright Yellow down with Black to find earthy Olive!",
      bn: "হলুদের সাথে কালো মিশিয়ে মাটির জলপাই রঙ বানাও!",
      ar: "امزج الأصفر مع الأسود لتحصل على الزيتوني!",
      hi: "पीले के साथ काला मिलाकर जैतूनी रंग बनाएँ!",
      ur: "پیلے کے ساتھ کالا ملا کر زیتونی رنگ بنائیں!",
      es: "¡Mezcla Amarillo y Negro para lograr Verde oliva!",
      fr: "Mélange Jaune et Noir pour créer du Vert olive !",
    },
  },
  {
    targetId: "navy",
    hint: {
      en: "Turn daytime Blue into midnight sky with Black!",
      bn: "দিনের নীলকে কালোর সাথে মিশিয়ে রাতের আকাশ বানাও!",
      ar: "حوّل الأزرق إلى سماء الليل بإضافة الأسود!",
      hi: "नीले में काला मिलाकर रात का नीला आकाश बनाएँ!",
      ur: "نیلے میں کالا ملا کر رات کا نیلا آسمان بنائیں!",
      es: "¡Convierte el Azul en cielo nocturno con Negro!",
      fr: "Transforme le Bleu en ciel de nuit avec du Noir !",
    },
  },
];

// ---------- 3. INSTRUMENTS, GUIDED SONGS & RHYTHM SEQUENCER ----------

export type InstrumentSpec = {
  id: InstrumentId;
  emoji: string;
  label: Localized7;
  waveform: OscillatorType;
  decaySec: number;
};

export const INSTRUMENTS: InstrumentSpec[] = [
  {
    id: "xylophone",
    emoji: "🎹",
    label: {
      en: "Xylophone",
      bn: "জাইলোফোন",
      ar: "إكسيليفون",
      hi: "ज़ाइलोफ़ोन",
      ur: "زائلوفون",
      es: "Xilófono",
      fr: "Xylophone",
    },
    waveform: "triangle",
    decaySec: 0.45,
  },
  {
    id: "kalimba",
    emoji: "🪘",
    label: {
      en: "Kalimba",
      bn: "কালিম্বা",
      ar: "كاليمبا",
      hi: "कलिम्बा",
      ur: "کلمبا",
      es: "Kalimba",
      fr: "Kalimba",
    },
    waveform: "sine",
    decaySec: 0.55,
  },
  {
    id: "synth",
    emoji: "✨",
    label: {
      en: "Warm Synth",
      bn: "উষ্ণ সিন্থ",
      ar: "سينث دافئ",
      hi: "वार्म सिंथ",
      ur: "وارم سنتھ",
      es: "Sinte cálido",
      fr: "Synthé doux",
    },
    waveform: "sawtooth",
    decaySec: 0.4,
  },
  {
    id: "flute",
    emoji: "🪈",
    label: {
      en: "Soft Flute",
      bn: "মিষ্টি বাঁশি",
      ar: "ناي ناعم",
      hi: "मृदु बाँसुरी",
      ur: "نرم بانسری",
      es: "Flauta suave",
      fr: "Flûte douce",
    },
    waveform: "sine",
    decaySec: 0.6,
  },
];

export type GuidedSongSpec = {
  id: string;
  emoji: string;
  title: Localized7;
  origin: Localized7;
  hint: Localized7;
  scaleMode: ScaleMode;
  notes: number[];
};

export const GUIDED_SONGS: GuidedSongSpec[] = [
  {
    id: "twinkle",
    emoji: "⭐",
    title: {
      en: "Twinkle Star",
      bn: "তারা ঝিলমিল",
      ar: "نجمة صغيرة",
      hi: "ट्विंकल स्टार",
      ur: "چمکتا ستارہ",
      es: "Estrellita",
      fr: "Petite étoile",
    },
    origin: {
      en: "Classic Nursery Song",
      bn: "শিশুদের চিরন্তন সুর",
      ar: "لحن أطفال كلاسيكي",
      hi: "क्लासिक बाल गीत",
      ur: "بچوں کی کلاسک دھن",
      es: "Canción clásica infantil",
      fr: "Comptine classique",
    },
    hint: {
      en: "Follow the glowing bars: C C G G A A G!",
      bn: "জ্বলে ওঠা কাঠিগুলো অনুসরণ করো: সা সা পা পা ধা ধা পা!",
      ar: "اتبع الألواح المضيئة خطوة بخطوة!",
      hi: "चमकती पट्टियों का पीछा करें: सा सा पा पा धा धा पा!",
      ur: "چمکتی پٹیوں پر چلیں: سا سا پا پا دھا دھا پا!",
      es: "¡Sigue las barras iluminadas paso a paso!",
      fr: "Suis les lames lumineuses pas à pas !",
    },
    scaleMode: "pentatonic",
    notes: [0, 0, 4, 4, 5, 5, 4],
  },
  {
    id: "scale",
    emoji: "🌈",
    title: {
      en: "Happy Scale",
      bn: "সুরের সিঁড়ি",
      ar: "سلم سعيد",
      hi: "सुरों की सीढ़ी",
      ur: "سروں کی سیڑھی",
      es: "Escala alegre",
      fr: "Gamme joyeuse",
    },
    origin: {
      en: "Solfege & Sargam",
      bn: "সোলফেজ ও সরগম",
      ar: "الصولفيج والسلم الموسيقي",
      hi: "सरगम और सोलफेज",
      ur: "سرگم اور سولفیج",
      es: "Solfeo y escala",
      fr: "Solfège et gamme",
    },
    hint: {
      en: "Climb all 8 steps from Do / সা up to high Do' / সা'!",
      bn: "সা থেকে চড়া সা' পর্যন্ত ৮টি সিঁড়ি বেয়ে ওপরে ওঠো!",
      ar: "اصعد الدرجات الثماني من دو إلى دو العالية!",
      hi: "सा से ऊँचे सा' तक सभी 8 सुरों की सीढ़ी चढ़ें!",
      ur: "سا سے اوپر سا' تک تمام 8 سروں کی سیڑھی چڑھیں!",
      es: "¡Sube los 8 peldaños desde Do hasta Do'!",
      fr: "Monte les 8 marches de Do à Do' aigu !",
    },
    scaleMode: "diatonic",
    notes: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: "sakura",
    emoji: "🌸",
    title: {
      en: "Sakura Blossom",
      bn: "সাকুরা ফুলের সুর",
      ar: "زهر الساكورا",
      hi: "साकुरा पुष्प धुन",
      ur: "ساکورا پھول دھن",
      es: "Flor de Sakura",
      fr: "Fleur de Sakura",
    },
    origin: {
      en: "Japan · Pentatonic",
      bn: "জাপান · পঞ্চস্বর",
      ar: "اليابان · سلم خماسي",
      hi: "जापान · पंचस्वर",
      ur: "جاپان · پنچ سر",
      es: "Japón · Pentatónica",
      fr: "Japon · Pentatonique",
    },
    hint: {
      en: "Gentle cherry-blossom notes floating in the spring breeze.",
      bn: "বসন্তের বাতাসে ভেসে বেড়ানো জাপানি চেরি ফুলের মিষ্টি সুর।",
      ar: "نغمات زهر الكرز الهادئة في نسيم الربيع.",
      hi: "वसंत की हवा में तैरती कोमल चेरी ब्लॉसम की धुन।",
      ur: "بہار کی ہوا میں تیرتی نرم چیری بلاسم کی دھن۔",
      es: "Notas suaves de cerezo en la brisa de primavera.",
      fr: "Douces notes de cerisier dans la brise de printemps.",
    },
    scaleMode: "pentatonic",
    notes: [4, 4, 5, 4, 4, 5, 4, 2, 1, 0],
  },
  {
    id: "bhatiali",
    emoji: "⛵",
    title: {
      en: "Bhatiali Breeze",
      bn: "ভাটিয়ালি নদীর সুর",
      ar: "نسيم النهر البنغالي",
      hi: "भटियाली नदी की धुन",
      ur: "بھٹیالی دریا کی دھن",
      es: "Brisa del río Bhatiali",
      fr: "Brise du fleuve Bhatiali",
    },
    origin: {
      en: "Bengal River Folk",
      bn: "বাংলার নদীর লোকসুর",
      ar: "تراث أنهار البنغال",
      hi: "बंगाल की नदी लोकधुन",
      ur: "بنگال کی دریائی لوک دھن",
      es: "Tradición fluvial de Bengala",
      fr: "Chant des fleuves du Bengale",
    },
    hint: {
      en: "Rise high like a boatman calling across the river, then drift down gently.",
      bn: "নদীর মাঝির ডাকের মতো সুরে ওপরে উঠে ধীরে নিচে নেমে এসো।",
      ar: "ارتفع باللحن كمناداة البحار عبر النهر ثم اهبط بلطف.",
      hi: "नदी के नाविक की पुकार की तरह ऊँचे सुर से धीरे नीचे आएँ।",
      ur: "دریا کے ملاح کی پکار کی طرح اونچے سر سے آہستہ نیچے آئیں۔",
      es: "Sube como el canto del barquero y baja suavemente con la corriente.",
      fr: "Monte comme le chant du batelier puis redescends doucement.",
    },
    scaleMode: "diatonic",
    notes: [0, 2, 4, 7, 5, 4, 3, 2, 0],
  },
  {
    id: "clave-song",
    emoji: "🥁",
    title: {
      en: "Clave Groove",
      bn: "ক্লাভে ছন্দ গান",
      ar: "إيقاع الكلافي",
      hi: "क्लावे ताल धुन",
      ur: "کلاوے تال دھن",
      es: "Ritmo de Clave",
      fr: "Mélodie Clave",
    },
    origin: {
      en: "Latin America",
      bn: "লাতিন আমেরিকা",
      ar: "أمريكا اللاتينية",
      hi: "लैटिन अमेरिका",
      ur: "لاطینی امریکہ",
      es: "América Latina",
      fr: "Amérique latine",
    },
    hint: {
      en: "Bouncy pentatonic hops that dance along with a steady pulse!",
      bn: "ছন্দময় পঞ্চস্বরের লাফ যা তালের সাথে নেচে ওঠে!",
      ar: "قفزات لحنية مرحة ترقص على إيقاع ثابت!",
      hi: "ताल के साथ थिरकती हुई मज़ेदार पंचस्वर धुन!",
      ur: "تال کے ساتھ جھومتی ہوئی دلچسپ دھن!",
      es: "¡Saltos pentatónicos alegres que bailan con el pulso!",
      fr: "Sauts pentatoniques joyeux qui dansent sur le tempo !",
    },
    scaleMode: "pentatonic",
    notes: [0, 2, 4, 2, 5, 4, 2, 0],
  },
];

export type DrumTrackSpec = {
  id: DrumTrackId;
  emoji: string;
  label: Localized7;
  color: string;
};

export const DRUM_TRACKS: DrumTrackSpec[] = [
  {
    id: "kick",
    emoji: "🥁",
    label: {
      en: "Kick",
      bn: "বেস ড্রাম",
      ar: "طبلة عميقة",
      hi: "किक ड्रम",
      ur: "بڑا ڈھول",
      es: "Bombo",
      fr: "Grosse caisse",
    },
    color: "#E63946",
  },
  {
    id: "snare",
    emoji: "🪘",
    label: {
      en: "Snare",
      bn: "স্নেয়ার",
      ar: "سنير",
      hi: "स्नेयर",
      ur: "سنیئر",
      es: "Caja",
      fr: "Caisse claire",
    },
    color: "#F77F00",
  },
  {
    id: "hihat",
    emoji: "✨",
    label: {
      en: "Hi-Hat",
      bn: "হাই-হ্যাট",
      ar: "صنج خفيف",
      hi: "हाई-हैट",
      ur: "ہائی ہیٹ",
      es: "Platillo",
      fr: "Charleston",
    },
    color: "#2A9D8F",
  },
  {
    id: "clave",
    emoji: "🪵",
    label: {
      en: "Clave",
      bn: "ক্লাভে কাঠ",
      ar: "عصي الإيقاع",
      hi: "क्लावे",
      ur: "کلاوے",
      es: "Clave",
      fr: "Claves",
    },
    color: "#8338EC",
  },
];

export type RhythmPattern = Record<DrumTrackId, boolean[]>;

export type RhythmPresetSpec = {
  id: RhythmPresetId;
  emoji: string;
  title: Localized7;
  origin: Localized7;
  defaultBpm: number;
  pattern: RhythmPattern;
};

export const RHYTHM_PRESETS: RhythmPresetSpec[] = [
  {
    id: "march",
    emoji: "🎺",
    title: {
      en: "Steady March",
      bn: "তালে তালে কুচকাওয়াজ",
      ar: "مسيرة منتظمة",
      hi: "सीधी मार्च ताल",
      ur: "ہموار مارچ تال",
      es: "Marcha firme",
      fr: "Marche régulière",
    },
    origin: {
      en: "Foundational Beat",
      bn: "মৌলিক ছন্দ",
      ar: "إيقاع أساسي",
      hi: "बुनियादी ताल",
      ur: "بنیادی تال",
      es: "Pulso base",
      fr: "Rythme de base",
    },
    defaultBpm: 96,
    pattern: {
      kick: [true, false, false, false, true, false, false, false],
      snare: [false, false, true, false, false, false, true, false],
      hihat: [true, false, true, false, true, false, true, false],
      clave: [false, false, false, false, false, false, false, false],
    },
  },
  {
    id: "djembe",
    emoji: "🪘",
    title: {
      en: "Djembe Pulse",
      bn: "জেম্বে ঢোলের ছন্দ",
      ar: "نبض الجيمبي",
      hi: "जेम्बे ताल",
      ur: "جیمبے تال",
      es: "Pulso Djembe",
      fr: "Pulsation Djembé",
    },
    origin: {
      en: "West Africa",
      bn: "পশ্চিম আফ্রিকা",
      ar: "غرب أفريقيا",
      hi: "पश्चिम अफ्रीका",
      ur: "مغربی افریقہ",
      es: "África Occidental",
      fr: "Afrique de l'Ouest",
    },
    defaultBpm: 110,
    pattern: {
      kick: [true, false, false, true, false, false, true, false],
      snare: [false, false, true, false, false, true, false, true],
      hihat: [true, true, false, true, true, false, true, false],
      clave: [true, false, false, true, false, false, true, false],
    },
  },
  {
    id: "clave",
    emoji: "🪵",
    title: {
      en: "3-2 Clave",
      bn: "৩-২ ক্লাভে ছন্দ",
      ar: "كلافي ٣-٢",
      hi: "3-2 क्लावे",
      ur: "3-2 کلاوے",
      es: "Clave 3-2",
      fr: "Clave 3-2",
    },
    origin: {
      en: "Afro-Latin",
      bn: "আফ্রো-লাতিন",
      ar: "أفرو-لاتيني",
      hi: "अफ़्रो-लैटिन",
      ur: "افرو لاطینی",
      es: "Afrolatino",
      fr: "Afro-latino",
    },
    defaultBpm: 108,
    pattern: {
      kick: [true, false, false, false, true, false, true, false],
      snare: [false, false, false, false, true, false, false, false],
      hihat: [true, false, true, false, true, false, true, false],
      clave: [true, false, false, true, false, false, true, false],
    },
  },
  {
    id: "tintal",
    emoji: "🎶",
    title: {
      en: "Tintal Ostinato",
      bn: "তিনতাল দোলন",
      ar: "إيقاع تينتال",
      hi: "तीनताल लय",
      ur: "تین تال لَے",
      es: "Ostinato Tintal",
      fr: "Ostinato Tintal",
    },
    origin: {
      en: "South Asia",
      bn: "দক্ষিণ এশিয়া",
      ar: "جنوب آسيا",
      hi: "दक्षिण एशिया",
      ur: "جنوبی ایشیا",
      es: "Asia del Sur",
      fr: "Asie du Sud",
    },
    defaultBpm: 100,
    pattern: {
      kick: [true, false, true, false, false, false, true, false],
      snare: [false, true, false, true, true, false, false, true],
      hihat: [true, true, true, true, true, true, true, true],
      clave: [true, false, false, false, true, false, false, false],
    },
  },
  {
    id: "waltz",
    emoji: "💫",
    title: {
      en: "Gentle Sway",
      bn: "মৃদু দোলনা ছন্দ",
      ar: "تمايل لطيف",
      hi: "कोमल झूला ताल",
      ur: "نرم جھولا تال",
      es: "Vaivén suave",
      fr: "Balancement doux",
    },
    origin: {
      en: "Folk Dance",
      bn: "লোকনৃত্য ছন্দ",
      ar: "رقصة شعبية",
      hi: "लोक नृत्य ताल",
      ur: "لوک رقص تال",
      es: "Danza popular",
      fr: "Danse folk",
    },
    defaultBpm: 88,
    pattern: {
      kick: [true, false, false, true, false, false, false, false],
      snare: [false, true, true, false, true, true, false, false],
      hihat: [true, false, true, true, false, true, false, false],
      clave: [true, false, false, true, false, false, false, false],
    },
  },
];

// ---------- 4. GLOBAL TRADITIONS, NCAS QUESTS, STAMPS, BADGES & DAILY PROMPTS ----------

export type GlobalTraditionSpec = {
  id: TraditionId;
  emoji: string;
  region: Localized7;
  title: Localized7;
  artConnection: Localized7;
  musicConnection: Localized7;
  previewSongId: string;
  previewPresetId: RhythmPresetId;
};

export const GLOBAL_TRADITIONS: GlobalTraditionSpec[] = [
  {
    id: "bengal-alpana",
    emoji: "🪷",
    region: {
      en: "Bengal",
      bn: "বাংলা",
      ar: "البنغال",
      hi: "बंगाल",
      ur: "بنگال",
      es: "Bengala",
      fr: "Bengale",
    },
    title: {
      en: "Alpana & Ektara",
      bn: "আলপনা ও একতারা",
      ar: "فن الألبانا وآلة الإكتارا",
      hi: "अल्पना और इकतारा",
      ur: "الپنا اور اکتارا",
      es: "Alpana y Ektara",
      fr: "Alpana et Ektara",
    },
    artConnection: {
      en: "Hand-drawn radial lotus and vine motifs painted with rice paste on courtyards.",
      bn: "চালের গুঁড়োর রঙে উঠোনে আঁকা গোল পদ্ম ও লতাপাতার আলপনা।",
      ar: "زخارف اللوتس المتناظرة المرسومة بعجينة الأرز في الأفنية.",
      hi: "आँगन में चावल के घोल से बनाई जाने वाली गोल कमल और बेल की अल्पना।",
      ur: "صحن میں چاول کے آمیزے سے بنائے جانے والے گول کنول اور بیل بوٹے۔",
      es: "Motivos radiales de loto dibujados con pasta de arroz en los patios.",
      fr: "Motifs radiaux de lotus dessinés à la pâte de riz dans les cours.",
    },
    musicConnection: {
      en: "One-string Ektara drone and flowing Bhatiali river songs in Sargam.",
      bn: "একতারার সুর ও সরগমে বয়ে চলা নদীর ভাটিয়ালি গান।",
      ar: "نغمة الإكتارا الوترية وأغاني الأنهار الهادئة.",
      hi: "एकतारा की गूँज और सरगम में गाए जाने वाले भटियाली नदी गीत।",
      ur: "اکتارا کی گونج اور سرگم میں گائے جانے والے دریائی بھٹیالی گیت۔",
      es: "Bordón de Ektara de una cuerda y cantos fluviales Bhatiali.",
      fr: "Bourdon d'Ektara à une corde et chants fluviaux Bhatiali.",
    },
    previewSongId: "bhatiali",
    previewPresetId: "tintal",
  },
  {
    id: "japan-taiko",
    emoji: "🏯",
    region: {
      en: "Japan",
      bn: "জাপান",
      ar: "اليابان",
      hi: "जापान",
      ur: "جاپان",
      es: "Japón",
      fr: "Japon",
    },
    title: {
      en: "Taiko & Origami Symmetry",
      bn: "তাইকো ড্রাম ও অরিগামি প্রতিসাম্য",
      ar: "طبول التايكو وتناظر الأوريغامي",
      hi: "ताइको ड्रम और ओरिगामी समरूपता",
      ur: "تائیکو ڈرم اور اوریگامی تناظر",
      es: "Taiko y simetría Origami",
      fr: "Taiko et symétrie Origami",
    },
    artConnection: {
      en: "Folding paper creates crisp mirror lines and balanced geometric cranes.",
      bn: "কাগজ ভাঁজ করে তৈরি হয় নিখুঁত প্রতিসাম্য ও জ্যামিতিক অরিগামি।",
      ar: "طيّ الورق يصنع خطوط مرآة متوازنة وأشكالاً هندسية جميلة.",
      hi: "कागज़ मोड़ने से सुंदर दर्पण रेखाएँ और ज्यामितीय आकृतियाँ बनती हैं।",
      ur: "کاغذ تہ کرنے سے خوبصورت آئینہ دار خطوط اور اشکال بنتی ہیں۔",
      es: "Doblar papel crea líneas de espejo nítidas y grullas equilibradas.",
      fr: "Plier le papier crée des axes de symétrie nets et des grues équilibrées.",
    },
    musicConnection: {
      en: "5-note pentatonic melodies paired with energetic Taiko festival drum pulses.",
      bn: "পাঁচ সুরের পঞ্চস্বর মেলোডির সাথে উৎসবের তাইকো ড্রামের ছন্দ।",
      ar: "ألحان خماسية النغمات مع نبض طبول التايكو الاحتفالية.",
      hi: "पाँच सुरों की धुन के साथ ऊर्जावान ताइको उत्सव ढोल की ताल।",
      ur: "پانچ سروں کی دھن کے ساتھ پرجوش تائیکو ڈھول کی تال۔",
      es: "Melodías pentatónicas de 5 notas junto al pulso de tambores Taiko.",
      fr: "Mélodies pentatoniques à 5 notes avec le rythme des tambours Taiko.",
    },
    previewSongId: "sakura",
    previewPresetId: "march",
  },
  {
    id: "west-africa-djembe",
    emoji: "🪘",
    region: {
      en: "West Africa",
      bn: "পশ্চিম আফ্রিকা",
      ar: "غرب أفريقيا",
      hi: "पश्चिम अफ्रीका",
      ur: "مغربی افریقہ",
      es: "África Occidental",
      fr: "Afrique de l'Ouest",
    },
    title: {
      en: "Djembe & Kente Patterns",
      bn: "জেম্বে ও কেন্তে বুনন নকশা",
      ar: "إيقاع الجيمبي ونقوش الكينتي",
      hi: "जेम्बे और केंटे पैटर्न",
      ur: "جیمبے اور کینٹے نقوش",
      es: "Djembe y tejidos Kente",
      fr: "Djembé et motifs Kente",
    },
    artConnection: {
      en: "Handwoven Kente strips repeat bold warm and cool color blocks in rhythm.",
      bn: "হাতে বোনা কেন্তে কাপড়ে উষ্ণ ও শীতল রঙের ছন্দময় পুনরাবৃত্তি।",
      ar: "أشرطة الكينتي المنسوجة تكرر كتل الألوان الدافئة والباردة بإيقاع.",
      hi: "हाथ से बुने केंटे कपड़े में गर्म और ठंडे रंगों के खंड लय में दोहराए जाते हैं।",
      ur: "ہاتھ سے بنے کینٹے کپڑے میں گرم اور ٹھنڈے رنگ تال سے دہرائے جاتے ہیں۔",
      es: "Las tiras tejidas Kente repiten bloques de colores cálidos y fríos con ritmo.",
      fr: "Les bandes tissées Kente répètent des blocs de couleurs chaudes et froides.",
    },
    musicConnection: {
      en: "Call-and-response Djembe hand drumming layers bass, tone, and slap grooves.",
      bn: "প্রশ্ন-উত্তর ধারায় জেম্বে ড্রামের স্তরবিন্যাস করা বহু-ছন্দ।",
      ar: "قرع الجيمبي بأسلوب النداء والاستجابة يمزج طبقات إيقاعية متناغمة.",
      hi: "सवाल-जवाब शैली में जेम्बे ढोल की कई तालें एक साथ बजती हैं।",
      ur: "سوال و جواب انداز میں جیمبے ڈھول کی تہہ دار تالیں بجتی ہیں۔",
      es: "Percusión Djembe de llamada y respuesta con capas de ritmo.",
      fr: "Percussion Djembé en appel-réponse superposant plusieurs rythmes.",
    },
    previewSongId: "twinkle",
    previewPresetId: "djembe",
  },
  {
    id: "mena-tilework",
    emoji: "🕌",
    region: {
      en: "Middle East & North Africa",
      bn: "মধ্যপ্রাচ্য ও উত্তর আফ্রিকা",
      ar: "الشرق الأوسط وشمال أفريقيا",
      hi: "मध्य पूर्व और उत्तर अफ्रीका",
      ur: "مشرق وسطیٰ اور شمالی افریقہ",
      es: "Oriente Medio y Norte de África",
      fr: "Moyen-Orient et Afrique du Nord",
    },
    title: {
      en: "8-Fold Tilework & Oud",
      bn: "আট-কোণা জ্যামিতিক টালি ও উদ",
      ar: "الفسيفساء الثمانية وآلة العود",
      hi: "अष्टकोणीय टाइल कला और ऊद",
      ur: "آٹھ کونوں والی ٹائل کاری اور عود",
      es: "Mosaico de 8 puntas y Oud",
      fr: "Zellige à 8 branches et Oud",
    },
    artConnection: {
      en: "Interlocking 8-fold stars and tessellations built from compass and mirror symmetry.",
      bn: "আয়না প্রতিসাম্য ও জ্যামিতিতে তৈরি আট-কোণা তারার সুন্দর মোজাইক টালি।",
      ar: "نجوم ثمانية متشابكة وزخارف هندسية مبنية على التناظر الدقيق.",
      hi: "दर्पण समरूपता से बनी आठ-कोनों वाली तारों की सुंदर टाइल कला।",
      ur: "آئینہ دار تناظر سے بنی آٹھ کونوں والے ستاروں کی خوبصورت ٹائل کاری۔",
      es: "Estrellas de 8 puntas entrelazadas nacidas de la simetría radial.",
      fr: "Étoiles à 8 branches entrelacées construites par symétrie radiale.",
    },
    musicConnection: {
      en: "Warm plucked Oud melodies ornament each scale step like musical embroidery.",
      bn: "উদ যন্ত্রের মিষ্টি তারের সুর যেন সংগীতের নকশিকাঁথা।",
      ar: "ألحان العود الدافئة تزيّن درجات السلم الموسيقي كالتطريز.",
      hi: "ऊद के मधुर तार सुरों को संगीत की कढ़ाई की तरह सजाते हैं।",
      ur: "عود کے نرم تار سروں کو موسیقی کی کڑھائی کی طرح سجاتے ہیں۔",
      es: "Melodías cálidas de Oud adornan cada nota como un bordado musical.",
      fr: "Les mélodies chaudes du Oud ornent chaque note comme une broderie.",
    },
    previewSongId: "scale",
    previewPresetId: "waltz",
  },
  {
    id: "latin-clave",
    emoji: "🎊",
    region: {
      en: "Latin America",
      bn: "লাতিন আমেরিকা",
      ar: "أمريكا اللاتينية",
      hi: "लैटिन अमेरिका",
      ur: "لاطینی امریکہ",
      es: "América Latina",
      fr: "Amérique latine",
    },
    title: {
      en: "Clave & Papel Picado",
      bn: "ক্লাভে ছন্দ ও পাপেল পিকাডো",
      ar: "إيقاع الكلافي والورق المقصوص",
      hi: "क्लावे और पापेल पिकाडो",
      ur: "کلاوے اور پاپیل پیکاڈو",
      es: "Clave y Papel Picado",
      fr: "Clave et Papel Picado",
    },
    artConnection: {
      en: "Festive folded-paper banners cut into symmetrical flowers, birds, and sunbursts.",
      bn: "রঙিন কাগজ ভাঁজ করে কেটে বানানো প্রতিসম ফুল ও পাখির উৎসব মালা।",
      ar: "لافتات ورقية ملونة مقصوصة بتناظر جميل على شكل زهور وطيور.",
      hi: "रंगीन कागज़ मोड़कर काटे गए समरूप फूल और पक्षी के उत्सव बैनर।",
      ur: "رنگین کاغذ تہ کر کے کاٹے گئے متناسب پھولوں اور پرندوں کی جھنڈیاں۔",
      es: "Banderines festivos de papel doblado recortados con simetría.",
      fr: "Bannières festives en papier plié et découpé avec symétrie.",
    },
    musicConnection: {
      en: "The wooden 3-2 Clave heartbeat locks dancers and melodies together.",
      bn: "কাঠের ৩-২ ক্লাভে ছন্দ সুর আর নাচকে একসাথে বেঁধে রাখে।",
      ar: "نبض عصي الكلافي ٣-٢ يجمع الألحان والراقصين معاً.",
      hi: "लकड़ी की 3-2 क्लावे ताल धुनों और नृत्य को एक सूत्र में बाँधती है।",
      ur: "لکڑی کی 3-2 کلاوے تال دھنوں اور رقص کو آپس میں جوڑتی ہے۔",
      es: "El latido de la clave 3-2 une melodías y baile en armonía.",
      fr: "La pulsation des claves 3-2 unit danseurs et mélodies.",
    },
    previewSongId: "clave-song",
    previewPresetId: "clave",
  },
  {
    id: "europe-synesthesia",
    emoji: "🎼",
    region: {
      en: "Europe",
      bn: "ইউরোপ",
      ar: "أوروبا",
      hi: "यूरोप",
      ur: "یورپ",
      es: "Europa",
      fr: "Europe",
    },
    title: {
      en: "Orff Bars & Sound Painting",
      bn: "অরফ জাইলোফোন ও রঙের সুর",
      ar: "ألواح أورف ورسم الأصوات",
      hi: "ऑर्फ़ सुर और रंग-संगीत",
      ur: "آرف زائلوفون اور رنگوں کی موسیقی",
      es: "Láminas Orff y Sinestesia",
      fr: "Lames Orff et Synesthésie",
    },
    artConnection: {
      en: "Artists like Kandinsky imagined yellow triangles sounding bright and blue circles calm.",
      bn: "কান্দিনস্কির মতো শিল্পীরা ভাবতেন হলুদ ত্রিভুজ যেন উজ্জ্বল সুর আর নীল বৃত্ত শান্ত সুর!",
      ar: "تخيل فنانون مثل كاندينسكي أن لكل لون وخط نغمة موسيقية خاصة.",
      hi: "कांदिंस्की जैसे कलाकारों ने सोचा कि हर रंग और रेखा की अपनी धुन होती है।",
      ur: "کاندنسکی جیسے فنکاروں نے سوچا کہ ہر رنگ اور لکیر کی اپنی دھن ہوتی ہے۔",
      es: "Artistas como Kandinsky imaginaron que cada color y línea tiene un sonido.",
      fr: "Des artistes comme Kandinsky imaginaient que chaque couleur a un son.",
    },
    musicConnection: {
      en: "Kodály hand-sign Solfege and Orff pentatonic bars make everyone a composer.",
      bn: "কোদাই সোলফেজ ও অরফ পঞ্চস্বর কাঠি সব শিশুকেই সুরকার করে তোলে।",
      ar: "صولفيج كودالي وألواح أورف الخماسية تجعل كل طفل مؤلفاً موسيقياً.",
      hi: "कोडाली सोलफेज और ऑर्फ़ पट्टियाँ हर बच्चे को संगीतकार बनाती हैं।",
      ur: "کوڈالی سولفیج اور آرف پٹیاں ہر بچے کو موسیقار بناتی ہیں۔",
      es: "El solfeo Kodály y las láminas Orff convierten a cada niño en compositor.",
      fr: "Le solfège Kodály et les lames Orff font de chaque enfant un compositeur.",
    },
    previewSongId: "twinkle",
    previewPresetId: "march",
  },
];

export type ArtsQuestSpec = {
  id: string;
  tier: ArtsTier;
  category: ArtsQuestCategory;
  emoji: string;
  question: Localized7;
  choices: Localized7[];
  answerIndex: number;
  why: Localized7;
};

export const ARTS_QUESTS: ArtsQuestSpec[] = [
  {
    id: "q-t1-orange",
    tier: 1,
    category: "visual",
    emoji: "🎨",
    question: {
      en: "Which two paints mix together to make bright Orange?",
      bn: "কোন দুটি রঙ মেশালে উজ্জ্বল কমলা রঙ হয়?",
      ar: "أي لونين نخلطهما لنصنع البرتقالي المشرق؟",
      hi: "कौन से दो रंग मिलाने से चमकदार नारंगी बनता है?",
      ur: "کون سے دو رنگ ملانے سے چمکدار نارنجی بنتا ہے؟",
      es: "¿Qué dos pinturas se mezclan para hacer Naranja?",
      fr: "Quelles deux couleurs mélangées donnent de l'Orange ?",
    },
    choices: [
      {
        en: "Red + Yellow",
        bn: "লাল + হলুদ",
        ar: "أحمر + أصفر",
        hi: "लाल + पीला",
        ur: "لال + پیلا",
        es: "Rojo + Amarillo",
        fr: "Rouge + Jaune",
      },
      {
        en: "Blue + Black",
        bn: "নীল + কালো",
        ar: "أزرق + أسود",
        hi: "नीला + काला",
        ur: "نیلا + کالا",
        es: "Azul + Negro",
        fr: "Bleu + Noir",
      },
      {
        en: "White + Black",
        bn: "সাদা + কালো",
        ar: "أبيض + أسود",
        hi: "सफ़ेद + काला",
        ur: "سفید + کالا",
        es: "Blanco + Negro",
        fr: "Blanc + Noir",
      },
    ],
    answerIndex: 0,
    why: {
      en: "Red and Yellow are warm primary colors that blend into Orange!",
      bn: "লাল ও হলুদ দুটি উষ্ণ মৌলিক রঙ—মিশিয়ে কমলা তৈরি হয়!",
      ar: "الأحمر والأصفر لونان أساسيان دافئان يمتزجان إلى البرتقالي!",
      hi: "लाल और पीला दोनों गर्म मूल रंग हैं जो मिलकर नारंगी बनाते हैं!",
      ur: "لال اور پیلا دو گرم بنیادی رنگ ہیں جو مل کر نارنجی بناتے ہیں!",
      es: "¡Rojo y Amarillo son primarios cálidos que forman Naranja!",
      fr: "Rouge et Jaune sont deux couleurs primaires chaudes qui font Orange !",
    },
  },
  {
    id: "q-t1-tint",
    tier: 1,
    category: "visual",
    emoji: "🌸",
    question: {
      en: "What happens when you add White paint to Red?",
      bn: "লাল রঙের সাথে সাদা রঙ মেশালে কী তৈরি হয়?",
      ar: "ماذا يحدث عندما نضيف اللون الأبيض إلى الأحمر؟",
      hi: "लाल रंग में सफ़ेद मिलाने पर क्या बनता है?",
      ur: "لال رنگ میں سفید ملانے سے کیا بنتا ہے؟",
      es: "¿Qué pasa cuando añades pintura Blanca al Rojo?",
      fr: "Que se passe-t-il quand on ajoute du Blanc au Rouge ?",
    },
    choices: [
      {
        en: "It turns into dark Navy",
        bn: "গাঢ় নেভি নীল হয়",
        ar: "يتحول إلى أزرق كحلي",
        hi: "गहरा नीला बन जाता है",
        ur: "گہرا نیلا بن جاتا ہے",
        es: "Se vuelve Azul marino",
        fr: "Cela devient Bleu marine",
      },
      {
        en: "It softens into Pink",
        bn: "নরম গোলাপি হয়",
        ar: "يصبح وردياً ناعماً",
        hi: "हल्का गुलाबी बन जाता है",
        ur: "نرم گلابی بن جاتا ہے",
        es: "Se suaviza en Rosa",
        fr: "Cela s'adoucit en Rose",
      },
      {
        en: "It turns into bright Green",
        bn: "উজ্জ্বল সবুজ হয়",
        ar: "يتحول إلى أخضر",
        hi: "हरा बन जाता है",
        ur: "سبز بن جاتا ہے",
        es: "Se vuelve Verde",
        fr: "Cela devient Vert",
      },
    ],
    answerIndex: 1,
    why: {
      en: "Adding White makes a lighter tint — Red + White makes blossom Pink!",
      bn: "সাদা মেশালে রঙ হালকা হয়—লাল + সাদা মিলে গোলাপি হয়!",
      ar: "إضافة الأبيض تفتّح اللون ليصبح وردياً ناعماً!",
      hi: "सफ़ेद मिलाने से रंग हल्का होता है — लाल + सफ़ेद से गुलाबी बनता है!",
      ur: "سفید ملانے سے رنگ ہلکا ہوتا ہے — لال + سفید سے گلابی بنتا ہے!",
      es: "¡Añadir Blanco aclara un color: Rojo + Blanco forma Rosa!",
      fr: "Ajouter du Blanc crée une teinte claire : Rouge + Blanc donne Rose !",
    },
  },
  {
    id: "q-t1-pitch",
    tier: 1,
    category: "music",
    emoji: "🎹",
    question: {
      en: "On a xylophone, how does a shorter bar sound compared to a longer bar?",
      bn: "জাইলোফোনে লম্বা কাঠির চেয়ে ছোট কাঠির সুর কেমন শোনায়?",
      ar: "في الإكسيليفون، كيف يكون صوت اللوح الأقصر مقارنة بالأطول؟",
      hi: "ज़ाइलोफ़ोन पर लंबी पट्टी की तुलना में छोटी पट्टी की आवाज़ कैसी होती है?",
      ur: "زائلوفون پر لمبی پٹی کے مقابلے میں چھوٹی پٹی کی آواز کیسی ہوتی ہے؟",
      es: "En un xilófono, ¿cómo suena una lámina más corta comparada con una larga?",
      fr: "Sur un xylophone, comment sonne une lame plus courte qu'une grande ?",
    },
    choices: [
      {
        en: "Higher in pitch",
        bn: "উঁচু সুরের (তীক্ষ্ণ)",
        ar: "أعلى نغمة وأحدّ",
        hi: "ऊँचे सुर की",
        ur: "اونچے سر کی",
        es: "Más aguda",
        fr: "Plus aiguë",
      },
      {
        en: "Completely silent",
        bn: "একদম নিঃশব্দ",
        ar: "صامتة تماماً",
        hi: "बिल्कुल चुप",
        ur: "بالکل خاموش",
        es: "Sin sonido",
        fr: "Silencieuse",
      },
      {
        en: "Much lower like a giant drum",
        bn: "বড় ঢোলের মতো খুব নিচু",
        ar: "أخفض بكثير مثل طبلة عملاقة",
        hi: "बड़े ढोल जैसी बहुत नीची",
        ur: "بڑے ڈھول جیسی بہت نیچی",
        es: "Mucho más grave",
        fr: "Beaucoup plus grave",
      },
    ],
    answerIndex: 0,
    why: {
      en: "Shorter bars vibrate faster, making higher pitches like high Do'!",
      bn: "ছোট কাঠি দ্রুত কাঁপে, তাই তা চড়া ও উঁচু সুর তোলে!",
      ar: "الألواح الأقصر تهتز أسرع فتصدر نغمات أعلى!",
      hi: "छोटी पट्टी तेज़ कंपन करती है, इसलिए ऊँचा सुर निकलता है!",
      ur: "چھوٹی پٹی تیز لرزتی ہے، اس لیے اونچا سر نکلتا ہے!",
      es: "¡Las láminas cortas vibran más rápido y suenan más agudas!",
      fr: "Les lames courtes vibrent plus vite et produisent un son plus aigu !",
    },
  },
  {
    id: "q-t1-pentatonic",
    tier: 1,
    category: "music",
    emoji: "✨",
    question: {
      en: "Why do musicians love the 5-note Pentatonic scale for young creators?",
      bn: "ছোট শিল্পীদের জন্য ৫-সুরের পেন্টাটোনিক স্কেল এত জনপ্রিয় কেন?",
      ar: "لماذا يحب الموسيقيون السلم الخماسي للصغار؟",
      hi: "नन्हे संगीतकारों के लिए 5-सुर का पंचस्वर स्केल क्यों खास है?",
      ur: "ننھے فنکاروں کے لیے 5 سروں کا پنچ سر اسکیل کیوں خاص ہے؟",
      es: "¿Por qué la escala pentatónica de 5 notas es ideal para empezar?",
      fr: "Pourquoi la gamme pentatonique à 5 notes est-elle idéale pour débuter ?",
    },
    choices: [
      {
        en: "It only works with drums",
        bn: "এটি শুধু ড্রামে বাজে",
        ar: "يعمل مع الطبول فقط",
        hi: "यह सिर्फ़ ढोल पर बजता है",
        ur: "یہ صرف ڈھول پر بجتا ہے",
        es: "Solo funciona con tambores",
        fr: "Elle ne marche qu'avec des tambours",
      },
      {
        en: "Any order of notes sounds harmonious",
        bn: "যেকোনো ক্রমে বাজালেই সুরেলা শোনায়",
        ar: "أي ترتيب للنغمات يبدو متناغماً وجميلاً",
        hi: "किसी भी क्रम में बजाने पर सुर मधुर लगते हैं",
        ur: "کسی بھی ترتیب میں بجانے پر سر سریلے لگتے ہیں",
        es: "Cualquier orden de notas suena armonioso",
        fr: "N'importe quel ordre de notes sonne juste",
      },
      {
        en: "You can only play one note",
        bn: "এতে কেবল একটি সুর বাজানো যায়",
        ar: "لا تعزف سوى نغمة واحدة",
        hi: "इसमें सिर्फ़ एक ही सुर बजता है",
        ur: "اس میں صرف ایک ہی سر بجتا ہے",
        es: "Solo tiene una nota",
        fr: "On ne peut jouer qu'une note",
      },
    ],
    answerIndex: 1,
    why: {
      en: "In C Pentatonic (C D E G A), every note blends smoothly — 'No Wrong Notes'!",
      bn: "পেন্টাটোনিক স্কেলের প্রতিটি সুর একসাথে সুন্দরভাবে মিশে যায়!",
      ar: "في السلم الخماسي تنسجم كل النغمات معاً بلا نشاز!",
      hi: "पेंटाटोनिक स्केल के सभी सुर आपस में सहजता से घुल-मिल जाते हैं!",
      ur: "پینٹاٹونک اسکیل کے تمام سر آپس میں خوبصورتی سے مل جاتے ہیں!",
      es: "¡En la pentatónica todas las notas suenan bien juntas!",
      fr: "Dans la gamme pentatonique, toutes les notes s'accordent harmonieusement !",
    },
  },
  {
    id: "q-t2-warmcool",
    tier: 2,
    category: "visual",
    emoji: "☀️",
    question: {
      en: "Which group of colors feels 'cool' like oceans, shadows, and forest shade?",
      bn: "সমুদ্র ও ছায়াচ্ছন্ন বনের মতো 'শীতল' অনুভূতি দেয় কোন রঙের দল?",
      ar: "أي مجموعة ألوان تمنح إحساساً بالبرودة مثل البحر والظل؟",
      hi: "समुद्र और घने जंगल की छाया जैसा 'ठंडा' एहसास कौन से रंग देते हैं?",
      ur: "سمندر اور گھنے جنگل کے سائے جیسا 'ٹھنڈا' احساس کون سے رنگ دیتے ہیں؟",
      es: "¿Qué grupo de colores transmite frescura como el mar y el bosque?",
      fr: "Quel groupe de couleurs évoque la fraîcheur de l'océan et de la forêt ?",
    },
    choices: [
      {
        en: "Blue, Green & Purple",
        bn: "নীল, সবুজ ও বেগুনি",
        ar: "الأزرق والأخضر والبنفسجي",
        hi: "नीला, हरा और बैंगनी",
        ur: "نیلا، سبز اور جامنی",
        es: "Azul, Verde y Morado",
        fr: "Bleu, Vert et Violet",
      },
      {
        en: "Red, Orange & Yellow",
        bn: "লাল, কমলা ও হলুদ",
        ar: "الأحمر والبرتقالي والأصفر",
        hi: "लाल, नारंगी और पीला",
        ur: "لال، نارنجی اور پیلا",
        es: "Rojo, Naranja y Amarillo",
        fr: "Rouge, Orange et Jaune",
      },
      {
        en: "Red & Pink only",
        bn: "শুধু লাল ও গোলাপি",
        ar: "الأحمر والوردي فقط",
        hi: "केवल लाल और गुलाबी",
        ur: "صرف لال اور گلابی",
        es: "Solo Rojo y Rosa",
        fr: "Seulement Rouge et Rose",
      },
    ],
    answerIndex: 0,
    why: {
      en: "Blue, Green, and Purple are Cool colors; Red, Orange, and Yellow are Warm colors!",
      bn: "নীল, সবুজ ও বেগুনি হলো শীতল রঙ; আর লাল, কমলা ও হলুদ হলো উষ্ণ রঙ!",
      ar: "الأزرق والأخضر والبنفسجي ألوان باردة، بينما الأحمر والبرتقالي والأصفر دافئة!",
      hi: "नीला, हरा और बैंगनी ठंडे रंग हैं; लाल, नारंगी और पीला गर्म रंग हैं!",
      ur: "نیلا، سبز اور جامنی ٹھنڈے رنگ ہیں؛ لال، نارنجی اور پیلا گرم رنگ ہیں!",
      es: "¡Azul, Verde y Morado son colores fríos; Rojo, Naranja y Amarillo son cálidos!",
      fr: "Bleu, Vert et Violet sont froids ; Rouge, Orange et Jaune sont chauds !",
    },
  },
  {
    id: "q-t2-symmetry",
    tier: 2,
    category: "visual",
    emoji: "🦋",
    question: {
      en: "A butterfly's left wing matches its right wing. What art principle is this?",
      bn: "প্রজাপতির বাম ডানা আর ডান ডানা ঠিক একই রকম। শিল্পকলায় একে কী বলে?",
      ar: "جناح الفراشة الأيسر يطابق جناحها الأيمن. ما اسم هذا المبدأ الفني؟",
      hi: "तितली का बायाँ पंख दाएँ पंख से बिल्कुल मिलता है। कला में इसे क्या कहते हैं?",
      ur: "تتلی کا بایاں پر دائیں پر سے بالکل ملتا ہے۔ فن میں اسے کیا کہتے ہیں؟",
      es: "El ala izquierda de la mariposa es igual a la derecha. ¿Cómo se llama esto?",
      fr: "L'aile gauche du papillon est identique à la droite. Comment appelle-t-on cela ?",
    },
    choices: [
      {
        en: "Bilateral Symmetry",
        bn: "দ্বিপার্শ্বীয় প্রতিসাম্য",
        ar: "التناظر المرآتي",
        hi: "द्विपक्षीय समरूपता",
        ur: "آئینہ دار تناظر",
        es: "Simetría bilateral",
        fr: "Symétrie bilatérale",
      },
      {
        en: "Random scribble",
        bn: "এলোমেলো আঁচড়",
        ar: "خربشة عشوائية",
        hi: "अनियमित रेखा",
        ur: "بے ترتیب لکیر",
        es: "Garabato al azar",
        fr: "Gribouillis aléatoire",
      },
      {
        en: "Dark shading",
        bn: "গাঢ় ছায়া",
        ar: "تظليل داكن",
        hi: "गहरी छाया",
        ur: "گہرا سایہ",
        es: "Sombreado oscuro",
        fr: "Ombrage foncé",
      },
    ],
    answerIndex: 0,
    why: {
      en: "Mirror symmetry reflects shapes evenly across a central axis — just like butterfly wings!",
      bn: "মাঝের অক্ষের দুপাশে সমান প্রতিফলনই হলো প্রতিসাম্য—ঠিক প্রজাপতির ডানার মতো!",
      ar: "التناظر يعكس الشكل بالتساوي حول محور مركزي مثل جناحي الفراشة!",
      hi: "समरूपता बीच की रेखा के दोनों ओर आकृतियों को बराबर दर्शाती है!",
      ur: "تناظر درمیانی محور کے دونوں طرف شکلوں کو برابر دکھاتا ہے!",
      es: "¡La simetría refleja las formas por igual a ambos lados de un eje!",
      fr: "La symétrie reflète les formes à l'identique de part et d'autre d'un axe !",
    },
  },
  {
    id: "q-t2-ostinato",
    tier: 2,
    category: "music",
    emoji: "🥁",
    question: {
      en: "What is a repeating musical pattern in a rhythm grid called?",
      bn: "তালের গ্রিডে বারবার ফিরে আসা ছন্দময় প্যাটার্নকে কী বলা হয়?",
      ar: "ماذا يُسمى النمط الإيقاعي المتكرر باستمرار في الموسيقى؟",
      hi: "संगीत में बार-बार दोहराए जाने वाले लय पैटर्न को क्या कहते हैं?",
      ur: "موسیقی میں بار بار دہرائے جانے والے تال کے پیٹرن کو کیا کہتے ہیں؟",
      es: "¿Cómo se llama un patrón rítmico que se repite una y otra vez?",
      fr: "Comment appelle-t-on un motif rythmique qui se répète en boucle ?",
    },
    choices: [
      {
        en: "An Ostinato",
        bn: "অস্টিনাটো (পুনরাবৃত্ত ছন্দ)",
        ar: "أوستيناتو (لازمة إيقاعية)",
        hi: "ऑस्टिनाटो (दोहराई जाने वाली लय)",
        ur: "آسٹیناٹو (تکراری تال)",
        es: "Un Ostinato",
        fr: "Un Ostinato",
      },
      {
        en: "A sudden stop",
        bn: "হঠাৎ থেমে যাওয়া",
        ar: "توقف مفاجئ",
        hi: "अचानक विराम",
        ur: "اچانک وقفہ",
        es: "Una pausa larga",
        fr: "Un arrêt brusque",
      },
      {
        en: "A whisper",
        bn: "ফিসফিসানি",
        ar: "همسة",
        hi: "फुसफुसाहट",
        ur: "سرگوشی",
        es: "Un susurro",
        fr: "Un chuchotement",
      },
    ],
    answerIndex: 0,
    why: {
      en: "An ostinato is a short rhythmic or melodic pattern that repeats steadily!",
      bn: "অস্টিনাটো হলো এমন একটি ছন্দ বা সুর যা তালে তালে বারবার ফিরে আসে!",
      ar: "الأوستيناتو هو نمط موسيقي أو إيقاعي قصير يتكرر بثبات!",
      hi: "ऑस्टिनाटो एक छोटा लयबद्ध पैटर्न है जो लगातार दोहराया जाता है!",
      ur: "آسٹیناٹو ایک مختصر تال یا دھن کا نمونہ ہے جو مسلسل دہرایا جاتا ہے!",
      es: "¡Un ostinato es un patrón corto que se repite de forma constante!",
      fr: "Un ostinato est un court motif rythmique ou mélodique répété en boucle !",
    },
  },
  {
    id: "q-t2-alpana",
    tier: 2,
    category: "culture",
    emoji: "🪷",
    question: {
      en: "What traditional Bengali floor art uses radial lotus symmetry and rice paste?",
      bn: "বাংলার কোন ঐতিহ্যবাহী শিল্পকর্মে চালের গুঁড়ো দিয়ে গোল পদ্মের নকশা আঁকা হয়?",
      ar: "أي فن بنغالي تقليدي يرسم أزهار اللوتس المتناظرة بعجينة الأرز؟",
      hi: "बंगाल की किस पारंपरिक कला में चावल के घोल से गोल कमल के डिज़ाइन बनाए जाते हैं?",
      ur: "بنگال کے کس روایتی فن میں چاول کے آمیزے سے گول کنول کے نقوش بنائے جاتے ہیں؟",
      es: "¿Qué arte tradicional de Bengala usa pasta de arroz y simetría de loto?",
      fr: "Quel art traditionnel du Bengale utilise de la pâte de riz et une symétrie de lotus ?",
    },
    choices: [
      {
        en: "Alpana",
        bn: "আলপনা",
        ar: "ألبانا",
        hi: "अल्पना",
        ur: "الپنا",
        es: "Alpana",
        fr: "Alpana",
      },
      {
        en: "Glass blowing",
        bn: "কাঁচ গলানো শিল্প",
        ar: "نفخ الزجاج",
        hi: "काँच की कला",
        ur: "شیشہ سازی",
        es: "Vidrio soplado",
        fr: "Verre soufflé",
      },
      {
        en: "Ice carving",
        bn: "বরফ খোদাই",
        ar: "نحت الجليد",
        hi: "बर्फ़ नक्काशी",
        ur: "برف کی تراش",
        es: "Escultura en hielo",
        fr: "Sculpture sur glace",
      },
    ],
    answerIndex: 0,
    why: {
      en: "Alpana welcomes guests during celebrations with blooming radial lotus patterns!",
      bn: "উৎসব ও অতিথি বরণে বাংলার উঠোনে সুন্দর আলপনা আঁকা হয়!",
      ar: "يرحب فن الألبانا بالضيوف في الاحتفالات بزخارف اللوتس المتناظرة!",
      hi: "अल्पना उत्सवों में खिलते कमल के सुंदर गोल पैटर्न से स्वागत करती है!",
      ur: "الپنا تہواروں میں کھلتے کنول کے گول نقوش سے خوش آمدید کہتی ہے!",
      es: "¡La Alpana da la bienvenida con diseños radiales de loto!",
      fr: "L'Alpana accueille les invités lors des fêtes avec des motifs de lotus !",
    },
  },
  {
    id: "q-t3-tempo",
    tier: 3,
    category: "music",
    emoji: "⏱️",
    question: {
      en: "If you raise the sequencer tempo from 80 BPM to 140 BPM, what changes?",
      bn: "সিকোয়েন্সারের টেম্পো ৮০ BPM থেকে বাড়িয়ে ১৪০ BPM করলে কী পরিবর্তন হয়?",
      ar: "إذا رفعت السرعة من ٨٠ إلى ١٤٠ نبضة في الدقيقة، فما الذي يتغير؟",
      hi: "यदि आप टेम्पो 80 BPM से बढ़ाकर 140 BPM करते हैं, तो क्या बदलता है?",
      ur: "اگر آپ ٹیمپو 80 BPM سے بڑھا کر 140 BPM کر دیں تو کیا بدلتا ہے؟",
      es: "Si subes el tempo de 80 BPM a 140 BPM, ¿qué cambia?",
      fr: "Si tu montes le tempo de 80 BPM à 140 BPM, qu'est-ce qui change ?",
    },
    choices: [
      {
        en: "The beat plays faster",
        bn: "তাল আরও দ্রুত বাজে",
        ar: "يصبح الإيقاع أسرع",
        hi: "ताल ज़्यादा तेज़ बजती है",
        ur: "تال زیادہ تیز بجتی ہے",
        es: "El ritmo suena más rápido",
        fr: "Le rythme joue plus vite",
      },
      {
        en: "All colors turn gray",
        bn: "সব রঙ ধূসর হয়ে যায়",
        ar: "تتحول الألوان إلى الرمادي",
        hi: "सभी रंग ग्रे हो जाते हैं",
        ur: "تمام رنگ سرمئی ہو جاتے ہیں",
        es: "Los colores se vuelven grises",
        fr: "Les couleurs deviennent grises",
      },
      {
        en: "The pitch drops an octave",
        bn: "সুর এক অষ্টক নিচে নেমে যায়",
        ar: "تنخفض النغمة أوكتافاً كاملاً",
        hi: "सुर एक सप्तक नीचे चला जाता है",
        ur: "سر ایک آکٹیو نیچے چلا جاتا ہے",
        es: "La nota baja una octava",
        fr: "La hauteur baisse d'une octave",
      },
    ],
    answerIndex: 0,
    why: {
      en: "BPM means Beats Per Minute — more beats per minute means a faster tempo!",
      bn: "BPM মানে প্রতি মিনিটে বিট সংখ্যা—সংখ্যা বাড়লে তালের গতি বাড়ে!",
      ar: "تعني نبضة في الدقيقة — زيادتها تعني سرعة أكبر في الإيقاع!",
      hi: "BPM का अर्थ है बीट्स प्रति मिनट — ज़्यादा बीट्स यानी तेज़ गति!",
      ur: "BPM کا مطلب فی منٹ دھڑکنیں ہے — زیادہ کا مطلب تیز رفتار ہے!",
      es: "BPM significa pulsos por minuto: ¡más pulsos por minuto es más rápido!",
      fr: "BPM signifie battements par minute : plus il y en a, plus c'est rapide !",
    },
  },
  {
    id: "q-t3-kandinsky",
    tier: 3,
    category: "culture",
    emoji: "🖌️",
    question: {
      en: "Painter Wassily Kandinsky practiced 'synesthesia' in art. What did he connect?",
      bn: "শিল্পী ওয়াসিলি কান্দিনস্কি তাঁর চিত্রকলায় কোন দুটি বিষয়কে একসাথে মিলিয়েছিলেন?",
      ar: "ما الشيئان اللذان ربط بينهما الرسام كاندينسكي في فنه؟",
      hi: "चित्रकार वासिली कांदिंस्की ने अपनी कला में किन दो चीज़ों को जोड़ा?",
      ur: "مصور واسیلی کاندنسکی نے اپنے فن میں کن دو چیزوں کو جوڑا؟",
      es: "El pintor Wassily Kandinsky unía dos artes en su obra. ¿Cuáles?",
      fr: "Le peintre Wassily Kandinsky reliait deux univers dans ses œuvres. Lesquels ?",
    },
    choices: [
      {
        en: "Colors and shapes with musical sounds",
        bn: "রঙ ও আকৃতির সাথে সংগীতের সুর",
        ar: "الألوان والأشكال مع الأصوات الموسيقية",
        hi: "रंगों और आकृतियों को संगीत के सुरों से",
        ur: "رنگوں اور اشکال کو موسیقی کے سروں سے",
        es: "Colores y formas con sonidos musicales",
        fr: "Couleurs et formes avec des sons musicaux",
      },
      {
        en: "Only cooking recipes",
        bn: "শুধুমাত্র রান্নার রেসিপি",
        ar: "وصفات الطبخ فقط",
        hi: "केवल खाना बनाने की विधि",
        ur: "صرف کھانے کی ترکیبیں",
        es: "Solo recetas de cocina",
        fr: "Seulement des recettes de cuisine",
      },
      {
        en: "Cars and traffic signs",
        bn: "গাড়ি ও ট্রাফিক সংকেত",
        ar: "السيارات وإشارات المرور",
        hi: "गाड़ियाँ और ट्रैफ़िक संकेत",
        ur: "گاڑیاں اور ٹریفک اشارے",
        es: "Autos y señales de tránsito",
        fr: "Voitures et panneaux routiers",
      },
    ],
    answerIndex: 0,
    why: {
      en: "Kandinsky painted 'Compositions' and 'Improvisations' by imagining how colors sound!",
      bn: "কান্দিনস্কি রঙের শব্দ কল্পনা করে ছবি আঁকতেন—আমাদের সুরে আঁকা ক্যানভাসের মতো!",
      ar: "رسم كاندينسكي لوحاته وهو يتخيل أصوات الألوان، تماماً مثل لوحة الرسم الصوتي لدينا!",
      hi: "कांदिंस्की रंगों की आवाज़ की कल्पना करके चित्र बनाते थे — बिल्कुल हमारे पेंट-टू-साउंड की तरह!",
      ur: "کاندنسکی رنگوں کی آواز کا تصور کر کے تصویریں بناتے تھے — بالکل ہمارے پینٹ ٹو ساؤنڈ کی طرح!",
      es: "¡Kandinsky pintaba imaginando cómo suenan los colores y las formas!",
      fr: "Kandinsky peignait en imaginant le son des couleurs et des lignes !",
    },
  },
  {
    id: "q-t3-clave",
    tier: 3,
    category: "culture",
    emoji: "🪵",
    question: {
      en: "In Afro-Latin music, what role does the 3-2 Clave pattern play?",
      bn: "আফ্রো-লাতিন সংগীতে ৩-২ ক্লাভে ছন্দের মূল ভূমিকা কী?",
      ar: "في الموسيقى الأفرو-لاتينية، ما دور إيقاع الكلافي ٣-٢؟",
      hi: "अफ़्रो-लैटिन संगीत में 3-2 क्लावे पैटर्न की क्या भूमिका होती है?",
      ur: "افرو لاطینی موسیقی میں 3-2 کلاوے پیٹرن کا کیا کردار ہے؟",
      es: "En la música afrolatina, ¿qué papel cumple la Clave 3-2?",
      fr: "Dans la musique afro-latine, quel rôle joue la Clave 3-2 ?",
    },
    choices: [
      {
        en: "It acts as the rhythmic key guiding all other instruments",
        bn: "এটি মূল ছন্দ-চাবি হিসেবে অন্য সব যন্ত্রকে পথ দেখায়",
        ar: "يعمل كمفتاح إيقاعي يوجّه بقية الآلات",
        hi: "यह मुख्य ताल-चाबी की तरह सभी वाद्यों को दिशा देता है",
        ur: "یہ بنیادی تال کی کنجی بن کر تمام سازوں کی رہنمائی کرتا ہے",
        es: "Es la llave rítmica que guía a todos los demás instrumentos",
        fr: "C'est la clé rythmique qui guide tous les autres instruments",
      },
      {
        en: "It replaces every melody note",
        bn: "এটি সব সুর মুছে দেয়",
        ar: "يلغي جميع الألحان",
        hi: "यह हर धुन को हटा देता है",
        ur: "یہ ہر دھن کو ہٹا دیتا ہے",
        es: "Reemplaza todas las melodías",
        fr: "Il remplace toutes les mélodies",
      },
      {
        en: "It only plays at the end of a concert",
        bn: "এটি শুধু অনুষ্ঠানের শেষে বাজে",
        ar: "يعزف في نهاية الحفل فقط",
        hi: "यह केवल अंत में बजता है",
        ur: "یہ صرف آخر میں بجتا ہے",
        es: "Solo suena al final",
        fr: "Il ne joue qu'à la fin",
      },
    ],
    answerIndex: 0,
    why: {
      en: "'Clave' literally means 'key' — its 3-side and 2-side anchor the whole ensemble!",
      bn: "'ক্লাভে' শব্দের অর্থই চাবি—এটি পুরো দলের ছন্দকে এক সুতোয় গেঁথে রাখে!",
      ar: "كلمة كلافي تعني المفتاح، وهو يربط إيقاع الفرقة كلها معاً!",
      hi: "'क्लावे' का अर्थ ही 'चाबी' है — यह पूरे समूह की ताल को बाँधे रखता है!",
      ur: "'کلاوے' کا مطلب ہی 'کنجی' ہے — یہ پورے گروپ کی تال کو جوڑے رکھتا ہے!",
      es: "¡'Clave' significa llave: su patrón de 3 y 2 guía a toda la banda!",
      fr: "« Clave » signifie clé : ses motifs 3 et 2 guident tout l'ensemble !",
    },
  },
  {
    id: "q-t3-curate",
    tier: 3,
    category: "visual",
    emoji: "🖼️",
    question: {
      en: "In NCAS 'Presenting' standards, what does curating a gallery mean?",
      bn: "নিজের শিল্পকর্মের গ্যালারি সাজানো বা 'কিউরেট' করার অর্থ কী?",
      ar: "ماذا يعني تنسيق معرضك الفني في الفنون البصرية؟",
      hi: "अपनी कलाकृतियों की गैलरी सजाने (क्यूरेट करने) का क्या अर्थ है?",
      ur: "اپنے فن پاروں کی گیلری سجانے (کیوریٹ کرنے) کا کیا مطلب ہے؟",
      es: "¿Qué significa curar tu propia galería de arte?",
      fr: "Que signifie organiser (curater) ta propre galerie d'art ?",
    },
    choices: [
      {
        en: "Selecting, naming, and sharing artworks you are proud of",
        bn: "প্রিয় ছবি বাছাই করা, নাম দেওয়া এবং সবার সাথে ভাগ করা",
        ar: "اختيار الأعمال المفضلة وتسميتها ومشاركتها بفخر",
        hi: "अपनी पसंदीदा कलाकृतियाँ चुनना, नाम देना और साझा करना",
        ur: "اپنے پسندیدہ فن پارے چننا، نام دینا اور فخر سے دکھانا",
        es: "Elegir, titular y compartir las obras de las que estás orgulloso",
        fr: "Choisir, titrer et partager les œuvres dont tu es fier",
      },
      {
        en: "Deleting all your drawings right away",
        bn: "সাথে সাথে সব ছবি মুছে ফেলা",
        ar: "حذف جميع الرسومات فوراً",
        hi: "तुरंत सारे चित्र मिटा देना",
        ur: "فوراً تمام تصویریں مٹا دینا",
        es: "Borrar todos tus dibujos al instante",
        fr: "Tout effacer immédiatement",
      },
      {
        en: "Using only one color forever",
        bn: "সারা জীবন শুধু একটি রঙ ব্যবহার করা",
        ar: "استخدام لون واحد فقط دائماً",
        hi: "हमेशा सिर्फ़ एक ही रंग इस्तेमाल करना",
        ur: "ہمیشہ صرف ایک ہی رنگ استعمال کرنا",
        es: "Usar un solo color siempre",
        fr: "N'utiliser qu'une seule couleur",
      },
    ],
    answerIndex: 0,
    why: {
      en: "Curating means choosing meaningful pieces, titling them, and presenting your creative journey!",
      bn: "গ্যালারি সাজানো মানে নিজের সেরা কাজগুলো বেছে নাম দিয়ে যত্ন করে তুলে ধরা!",
      ar: "التنسيق يعني اختيار أعمالك المميزة وتسميتها وعرض رحلتك الإبداعية!",
      hi: "गैलरी सजाने का अर्थ है अपनी रचनात्मक यात्रा के खास चित्र चुनकर नाम सहित प्रस्तुत करना!",
      ur: "گیلری سجانے کا مطلب اپنے تخلیقی سفر کی بہترین تصویریں چن کر پیش کرنا ہے!",
      es: "¡Curar significa elegir obras especiales, ponerles título y presentar tu viaje!",
      fr: "Curater, c'est choisir des œuvres fortes, les titrer et montrer ton parcours !",
    },
  },
];

export type ArtsStampSpec = {
  id: ArtsStampId;
  emoji: string;
  starter: boolean;
  label: Localized7;
};

export const ARTS_STAMPS: ArtsStampSpec[] = [
  {
    id: "star",
    emoji: "⭐",
    starter: true,
    label: {
      en: "Golden Star",
      bn: "সোনালি তারা",
      ar: "نجمة ذهبية",
      hi: "सुनहरा तारा",
      ur: "سنہرا ستارہ",
      es: "Estrella dorada",
      fr: "Étoile dorée",
    },
  },
  {
    id: "flower",
    emoji: "🌸",
    starter: true,
    label: {
      en: "Blossom",
      bn: "ফুল",
      ar: "زهرة",
      hi: "फूल",
      ur: "پھول",
      es: "Flor",
      fr: "Fleur",
    },
  },
  {
    id: "heart",
    emoji: "💖",
    starter: true,
    label: {
      en: "Heart",
      bn: "হৃদয়",
      ar: "قلب",
      hi: "दिल",
      ur: "دل",
      es: "Corazón",
      fr: "Cœur",
    },
  },
  {
    id: "music-note",
    emoji: "🎵",
    starter: true,
    label: {
      en: "Music Note",
      bn: "সুরের স্বর",
      ar: "نغمة موسيقية",
      hi: "संगीत स्वर",
      ur: "موسیقی سر",
      es: "Nota musical",
      fr: "Note de musique",
    },
  },
  {
    id: "lotus",
    emoji: "🪷",
    starter: false,
    label: {
      en: "Alpana Lotus",
      bn: "আলপনা পদ্ম",
      ar: "لوتس الألبانا",
      hi: "अल्पना कमल",
      ur: "الپنا کنول",
      es: "Loto Alpana",
      fr: "Lotus Alpana",
    },
  },
  {
    id: "djembe",
    emoji: "🪘",
    starter: false,
    label: {
      en: "Rhythm Drum",
      bn: "ছন্দের ড্রাম",
      ar: "طبلة الإيقاع",
      hi: "ताल ढोल",
      ur: "تال ڈھول",
      es: "Tambor rítmico",
      fr: "Tambour rythmé",
    },
  },
  {
    id: "lantern",
    emoji: "🏮",
    starter: false,
    label: {
      en: "Festival Lantern",
      bn: "উৎসব ফানুস",
      ar: "فانوس الاحتفال",
      hi: "उत्सव लालटेन",
      ur: "جشن فانوس",
      es: "Farol festivo",
      fr: "Lanterne de fête",
    },
  },
  {
    id: "butterfly-gem",
    emoji: "🦋",
    starter: false,
    label: {
      en: "Mirror Butterfly",
      bn: "প্রতিসম প্রজাপতি",
      ar: "فراشة متناظرة",
      hi: "समरूप तितली",
      ur: "متناسب تتلی",
      es: "Mariposa espejo",
      fr: "Papillon miroir",
    },
  },
];

export type ArtsBadgeSpec = {
  id: ArtsBadgeId;
  emoji: string;
  title: Localized7;
  desc: Localized7;
};

export const ARTS_BADGES: ArtsBadgeSpec[] = [
  {
    id: "first-canvas",
    emoji: "🖌️",
    title: {
      en: "First Canvas",
      bn: "প্রথম ক্যানভাস",
      ar: "اللوحة الأولى",
      hi: "पहला कैनवास",
      ur: "پہلا کینواس",
      es: "Primer lienzo",
      fr: "Première toile",
    },
    desc: {
      en: "Save your first artwork to My Gallery.",
      bn: "আমার গ্যালারিতে তোমার প্রথম ছবি সংরক্ষণ করো।",
      ar: "احفظ أول عمل فني لك في معرضي.",
      hi: "मेरी गैलरी में अपनी पहली कलाकृति सहेजें।",
      ur: "میری گیلری میں اپنا پہلا فن پارہ محفوظ کریں۔",
      es: "Guarda tu primera obra en Mi galería.",
      fr: "Enregistre ta première œuvre dans Ma galerie.",
    },
  },
  {
    id: "color-alchemist",
    emoji: "🧪",
    title: {
      en: "Color Alchemist",
      bn: "রঙের জাদুকর",
      ar: "خيميائي الألوان",
      hi: "रंग कीमियागर",
      ur: "رنگوں کا ماہر",
      es: "Alquimista del color",
      fr: "Alchimiste des couleurs",
    },
    desc: {
      en: "Discover 6 different color mixes in the Cauldron.",
      bn: "রঙ মেশানো পাত্রে ৬টি ভিন্ন নতুন রঙ আবিষ্কার করো।",
      ar: "اكتشف ٦ خلطات ألوان مختلفة في المختبر.",
      hi: "मिक्सिंग लैब में 6 अलग-अलग रंगों के मिश्रण खोजें।",
      ur: "مکسنگ لیب میں 6 مختلف رنگوں کے ملاپ دریافت کریں۔",
      es: "Descubre 6 mezclas de colores distintas.",
      fr: "Découvre 6 mélanges de couleurs différents.",
    },
  },
  {
    id: "melody-maker",
    emoji: "🎶",
    title: {
      en: "Melody Maker",
      bn: "সুর স্রষ্টা",
      ar: "صانع الألحان",
      hi: "धुन निर्माता",
      ur: "دھن ساز",
      es: "Creador de melodías",
      fr: "Créateur de mélodies",
    },
    desc: {
      en: "Complete 2 Guided Songs in Follow Me mode.",
      bn: "অনুসরণ মোডে ২টি গানের সুর সম্পূর্ণ বাজাও।",
      ar: "أكمل أغنيتين في وضع اتبعني.",
      hi: "फ़ॉलो मी मोड में 2 निर्देशित गीत पूरे करें।",
      ur: "فالو می موڈ میں 2 رہنمائی شدہ گیت مکمل کریں۔",
      es: "Completa 2 canciones guiadas.",
      fr: "Termine 2 chansons guidées.",
    },
  },
  {
    id: "rhythm-keeper",
    emoji: "🥁",
    title: {
      en: "Rhythm Keeper",
      bn: "ছন্দের কারিগর",
      ar: "حارس الإيقاع",
      hi: "ताल रक्षक",
      ur: "تال کا ماہر",
      es: "Guardián del ritmo",
      fr: "Gardien du rythme",
    },
    desc: {
      en: "Explore cultural beats or complete an Arts & Music Quest.",
      bn: "বিশ্বের ছন্দ অন্বেষণ করো বা শিল্প-সংগীত কুইজ সমাধান করো।",
      ar: "استكشف الإيقاعات العالمية أو حلّ تحدياً موسيقياً.",
      hi: "सांस्कृतिक ताल आज़माएँ या कला-संगीत प्रश्न हल करें।",
      ur: "ثقافتی تال آزمائیں یا آرٹس و موسیقی سوال حل کریں۔",
      es: "Explora ritmos del mundo o resuelve una misión.",
      fr: "Explore des rythmes du monde ou réussis une quête.",
    },
  },
  {
    id: "ear-star",
    emoji: "👂",
    title: {
      en: "Golden Ear",
      bn: "সুরেলা কান",
      ar: "الأذن الذهبية",
      hi: "सुनहरा कान",
      ur: "سنہری کان",
      es: "Oído dorado",
      fr: "Oreille d'or",
    },
    desc: {
      en: "Reach an Ear Echo streak of 3 in a row.",
      bn: "সুর শুনে চেনার খেলায় টানা ৩ বার সঠিক উত্তর দাও।",
      ar: "حقق سلسلة من ٣ إجابات صحيحة في تحدي الصدى.",
      hi: "सुनकर दोहराने के खेल में लगातार 3 सही उत्तर दें।",
      ur: "سن کر دہرانے کے کھیل میں لگاتار 3 درست جواب دیں۔",
      es: "Logra una racha de 3 en Eco del oído.",
      fr: "Réussis une série de 3 dans Écho musical.",
    },
  },
  {
    id: "symmetry-artist",
    emoji: "💠",
    title: {
      en: "Symmetry Artist",
      bn: "প্রতিসাম্য শিল্পী",
      ar: "فنان التناظر",
      hi: "समरूपता कलाकार",
      ur: "تناظر کا فنکار",
      es: "Artista simétrico",
      fr: "Artiste de symétrie",
    },
    desc: {
      en: "Save a Symmetry or Paint-to-Sound canvas creation.",
      bn: "প্রতিসাম্য বা সুরের ক্যানভাসে আঁকা একটি ছবি সংরক্ষণ করো।",
      ar: "احفظ لوحة تناظر أو لوحة رسم صوتي.",
      hi: "समरूपता या पेंट-टू-साउंड कैनवास कला सहेजें।",
      ur: "تناظر یا پینٹ ٹو ساؤنڈ کینواس آرٹ محفوظ کریں۔",
      es: "Guarda una obra en el lienzo simétrico.",
      fr: "Enregistre une création sur la toile symétrique.",
    },
  },
  {
    id: "global-explorer",
    emoji: "🌍",
    title: {
      en: "Global Explorer",
      bn: "বিশ্ব সংস্কৃতি অভিযাত্রী",
      ar: "مستكشف الثقافات",
      hi: "विश्व संस्कृति यात्री",
      ur: "عالمی ثقافت کا مسافر",
      es: "Explorador global",
      fr: "Explorateur du monde",
    },
    desc: {
      en: "Explore 3 Global Arts & Music Traditions.",
      bn: "বিশ্বের ৩টি শিল্প ও সংগীত ঐতিহ্য ঘুরে দেখো।",
      ar: "استكشف ٣ تقاليد فنية وموسيقية عالمية.",
      hi: "3 विश्व कला और संगीत परंपराओं को जानें।",
      ur: "3 عالمی فن و موسیقی روایات کو جانیں۔",
      es: "Explora 3 tradiciones de arte y música del mundo.",
      fr: "Explore 3 traditions d'art et de musique du monde.",
    },
  },
  {
    id: "gallery-curator",
    emoji: "🖼️",
    title: {
      en: "Gallery Curator",
      bn: "গ্যালারি কিউরেটর",
      ar: "منسق المعرض",
      hi: "गैलरी क्यूरेटर",
      ur: "گیلری کیوریٹر",
      es: "Curador de galería",
      fr: "Conservateur de galerie",
    },
    desc: {
      en: "Curate 4 artworks in My Gallery.",
      bn: "আমার গ্যালারিতে ৪টি শিল্পকর্ম সংগ্রহ ও সাজিয়ে রাখো।",
      ar: "اجمع ٤ أعمال فنية في معرضي.",
      hi: "मेरी गैलरी में 4 कलाकृतियाँ संजोएँ।",
      ur: "میری گیلری میں 4 فن پارے محفوظ کریں۔",
      es: "Reúne 4 obras en Mi galería.",
      fr: "Rassemble 4 œuvres dans Ma galerie.",
    },
  },
];

export type DailyPromptSpec = {
  id: string;
  emoji: string;
  title: Localized7;
  prompt: Localized7;
  suggestedTab: "coloring" | "mixing" | "music" | "missions";
};

export const DAILY_PROMPTS: DailyPromptSpec[] = [
  {
    id: "dp-mandala",
    emoji: "🪷",
    title: {
      en: "Alpana Lotus Spark",
      bn: "আলপনা পদ্ম প্রেরণা",
      ar: "شرارة لوتس الألبانا",
      hi: "अल्पना कमल प्रेरणा",
      ur: "الپنا کنول تحریک",
      es: "Chispa Loto Alpana",
      fr: "Étincelle Lotus Alpana",
    },
    prompt: {
      en: "Switch to 8-Way Mandala and draw a blooming lotus in cool blues and warm gold!",
      bn: "৮-মুখী মণ্ডল মোডে গিয়ে নীল আর সোনালি রঙে একটি ফুটন্ত পদ্ম আঁকো!",
      ar: "جرّب وضع الماندالا الثماني وارسم زهرة لوتس بالأزرق والذهبي!",
      hi: "8-तरफ़ा मंडला मोड में नीले और सुनहरे रंग से खिलता कमल बनाएँ!",
      ur: "8 رخہ منڈلا موڈ میں نیلے اور سنہری رنگ سے کھلتا کنول بنائیں!",
      es: "¡Usa el modo Mandala de 8 lados y dibuja un loto azul y dorado!",
      fr: "Passe en Mandala 8 axes et dessine un lotus bleu et or !",
    },
    suggestedTab: "coloring",
  },
  {
    id: "dp-sunset",
    emoji: "🌅",
    title: {
      en: "Sunset Cauldron",
      bn: "সূর্যাস্তের রঙ মেশানো",
      ar: "قدر ألوان الغروب",
      hi: "सूर्यास्त रंग मिश्रण",
      ur: "غروبِ آفتاب کے رنگ",
      es: "Caldero de atardecer",
      fr: "Chaudron du crépuscule",
    },
    prompt: {
      en: "Mix Orange, Pink, and Maroon in the Color Cauldron, then paint the Smiling Sun!",
      bn: "রঙের পাত্রে কমলা, গোলাপি ও মেরুন তৈরি করে হাসিমুখ সূর্য রাঙিয়ে দাও!",
      ar: "امزج البرتقالي والوردي والعنابي في المختبر ثم لوّن الشمس المبتسمة!",
      hi: "मिक्सिंग लैब में नारंगी, गुलाबी और मैरून बनाकर सूरज को रंगें!",
      ur: "لیب میں نارنجی، گلابی اور مرون بنا کر مسکراتا سورج رنگیں!",
      es: "¡Mezcla Naranja, Rosa y Granate, y luego colorea el Sol!",
      fr: "Mélange Orange, Rose et Bordeaux, puis colorie le Soleil !",
    },
    suggestedTab: "mixing",
  },
  {
    id: "dp-sakura",
    emoji: "🌸",
    title: {
      en: "Spring Sakura Melody",
      bn: "বসন্তের সাকুরা সুর",
      ar: "لحن الساكورا الربيعي",
      hi: "वसंत साकुरा धुन",
      ur: "بہار کی ساکورا دھن",
      es: "Melodía Sakura",
      fr: "Mélodie Sakura",
    },
    prompt: {
      en: "Choose the Kalimba timbre and play 'Sakura Blossom' in Pentatonic mode!",
      bn: "কালিম্বা যন্ত্র বেছে নিয়ে পেন্টাটোনিক মোডে 'সাকুরা ফুলের সুর' বাজাও!",
      ar: "اختر صوت الكاليمبا واعزف لحن الساكورا بالسلم الخماسي!",
      hi: "कलिम्बा चुनें और पेंटाटोनिक मोड में 'साकुरा' धुन बजाएँ!",
      ur: "کلمبا چنیں اور پینٹاٹونک موڈ میں 'ساکورا' دھن بجائیں!",
      es: "¡Elige Kalimba y toca 'Flor de Sakura' en modo pentatónico!",
      fr: "Choisis le timbre Kalimba et joue « Fleur de Sakura » en pentatonique !",
    },
    suggestedTab: "music",
  },
  {
    id: "dp-synesthesia",
    emoji: "🎼",
    title: {
      en: "Paint a Song",
      bn: "রঙ দিয়ে গান আঁকো",
      ar: "ارسم أغنية بالألوان",
      hi: "रंगों से गीत रचें",
      ur: "رنگوں سے گیت بنائیں",
      es: "Pinta una canción",
      fr: "Peins une chanson",
    },
    prompt: {
      en: "Turn on Musical Brush in the Canvas and draw rolling hills, then press Play Painting!",
      bn: "মিউজিক্যাল ব্রাশ চালু করে ঢেউ খেলানো পাহাড় আঁকো, তারপর সুর শোনো!",
      ar: "فعّل الفرشاة الموسيقية وارسم تلالاً متموجة ثم استمع للوحتك!",
      hi: "म्यूज़िकल ब्रश चालू करके लहरदार पहाड़ बनाएँ और प्ले दबाएँ!",
      ur: "میوزیکل برش آن کر کے لہراتی پہاڑیاں بنائیں اور چلائیں!",
      es: "¡Activa el pincel musical, dibuja colinas y escucha tu pintura!",
      fr: "Active le pinceau musical, dessine des collines et écoute ta toile !",
    },
    suggestedTab: "coloring",
  },
  {
    id: "dp-djembe",
    emoji: "🪘",
    title: {
      en: "Djembe Circle",
      bn: "জেম্বে ছন্দের আসর",
      ar: "حلقة إيقاع الجيمبي",
      hi: "जेम्बे ताल मंडल",
      ur: "جیمبے تال محفل",
      es: "Círculo de Djembe",
      fr: "Cercle de Djembé",
    },
    prompt: {
      en: "Load the Djembe Pulse rhythm preset and add your own Wood Clave beats!",
      bn: "জেম্বে পালস ছন্দ চালিয়ে তাতে তোমার নিজের ক্লাভে বিট যোগ করো!",
      ar: "شغّل إيقاع الجيمبي وأضف عليه ضربات الكلافي الخاصة بك!",
      hi: "जेम्बे ताल चलाएँ और उसमें अपनी क्लावे बीट्स जोड़ें!",
      ur: "جیمبے تال چلائیں اور اس میں اپنی کلاوے بیٹس شامل کریں!",
      es: "¡Carga el ritmo Djembe y añade tus propios golpes de Clave!",
      fr: "Charge le rythme Djembé et ajoute tes propres coups de Claves !",
    },
    suggestedTab: "music",
  },
  {
    id: "dp-world",
    emoji: "🌍",
    title: {
      en: "World Studio Tour",
      bn: "বিশ্ব শিল্প ভ্রমণ",
      ar: "جولة الفنون العالمية",
      hi: "विश्व कला यात्रा",
      ur: "عالمی فن کا سفر",
      es: "Gira artística mundial",
      fr: "Tour du monde des arts",
    },
    prompt: {
      en: "Visit Global Arts & Badges to hear a cultural groove from Bengal, Japan, or Latin America!",
      bn: "বিশ্ব সংস্কৃতি ট্যাবে গিয়ে বাংলা, জাপান বা লাতিন আমেরিকার ছন্দ শোনো!",
      ar: "زر قسم الثقافات واستمع إلى إيقاعات البنغال أو اليابان أو أمريكا اللاتينية!",
      hi: "विश्व कला टैब में जाकर बंगाल, जापान या लैटिन अमेरिका की ताल सुनें!",
      ur: "عالمی فنون ٹیب میں جا کر بنگال، جاپان یا لاطینی امریکہ کی تال سنیں!",
      es: "¡Visita Tradiciones del mundo y escucha ritmos de otros países!",
      fr: "Visite les Traditions du monde et écoute un rythme d'ailleurs !",
    },
    suggestedTab: "missions",
  },
  {
    id: "dp-ear",
    emoji: "👂",
    title: {
      en: "Inner Hearing Challenge",
      bn: "সুর শুনে চেনার চ্যালেঞ্জ",
      ar: "تحدي السمع الموسيقي",
      hi: "सुर पहचान चुनौती",
      ur: "سر پہچان چیلنج",
      es: "Reto de oído musical",
      fr: "Défi d'écoute musicale",
    },
    prompt: {
      en: "Listen carefully to the Ear Echo melody and echo back 3 times in a row!",
      bn: "মন দিয়ে সুর শুনে পরপর ৩ বার সঠিকভাবে বাজিয়ে দেখাও!",
      ar: "استمع جيداً لنغمة الصدى وأعد عزفها ٣ مرات متتالية!",
      hi: "ध्यान से सुर सुनें और लगातार 3 बार सही धुन दोहराएँ!",
      ur: "غور سے سر سنیں اور لگاتار 3 بار درست دھن دہرائیں!",
      es: "¡Escucha con atención y repite 3 melodías seguidas en Eco!",
      fr: "Écoute bien et reproduis 3 mélodies d'affilée dans Écho musical !",
    },
    suggestedTab: "music",
  },
];
