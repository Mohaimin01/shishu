"use client";

export type ExploreLang = "en" | "bn" | "ar" | "hi" | "ur" | "es" | "fr";

export type LangInfo = {
  code: ExploreLang;
  native: string;
  flag: string;
  dir: "ltr" | "rtl";
};

export const EXPLORE_LANGS: LangInfo[] = [
  { code: "en", native: "English", flag: "🇬🇧", dir: "ltr" },
  { code: "bn", native: "বাংলা (BD)", flag: "🇧🇩", dir: "ltr" },
  { code: "ar", native: "العربية", flag: "🇸🇦", dir: "rtl" },
  { code: "hi", native: "हिन्दी", flag: "🇮🇳", dir: "ltr" },
  { code: "ur", native: "اردو", flag: "🇵🇰", dir: "rtl" },
  { code: "es", native: "Español", flag: "🇪🇸", dir: "ltr" },
  { code: "fr", native: "Français", flag: "🇫🇷", dir: "ltr" },
];

export function isRtl(lang: ExploreLang): boolean {
  return lang === "ar" || lang === "ur";
}

export type Localized<T = string> = { en: T; bn: T } & Partial<Record<ExploreLang, T>>;

/** Return the localized value for the chosen language, falling back gracefully to English. */
export function L<T = string>(obj: Localized<T>, lang: ExploreLang): T {
  return obj[lang] ?? obj.en;
}

/** Optional class helper for Bengali script font rendering. */
export function scriptClass(text: string): string {
  if (/[\u0980-\u09FF]/.test(text)) return "font-bengali";
  if (/[\u0600-\u06FF]/.test(text)) return "font-arabic";
  if (/[\u0900-\u097F]/.test(text)) return "font-devanagari";
  return "";
}

export type ExploreModule =
  | "solar-system"
  | "earth"
  | "moon"
  | "rockets"
  | "maps"
  | "shapes"
  | "chemistry"
  | "physics"
  | "biology"
  | "maths"
  | "gears"
  | "engine"
  | "car-builder";

export type ExploreQuizQuestion = {
  q: Localized;
  options: Localized[];
  answerIndex: number;
  why: Localized;
  emoji: string;
};

export type ModuleMeta = {
  id: ExploreModule;
  emoji: string;
  accent: string;
  title: Localized;
  tagline: Localized;
  question: Localized;
  intro: Localized;
  quiz: ExploreQuizQuestion[];
};

export const EXPLORE_UI = {
  hubTitle: {
    en: "3D Wonder Lab",
    bn: "৩ডি শেখার জগত",
    ar: "مختبر العجائب ثلاثي الأبعاد",
    hi: "3D वंडर लैब",
    ur: "تھری ڈی ونڈر لیب",
    es: "Laboratorio 3D",
    fr: "Labo 3D",
  },
  hubTagline: {
    en: "Spin planets, watch the Moon change, and turn 3D shapes — offline & ad-free.",
    bn: "গ্রহ ঘোরাও, চাঁদের রূপ দেখো, ৩ডি আকৃতি নিয়ে খেলো — ইন্টারনেট ছাড়াই, বিজ্ঞাপনমুক্ত।",
    ar: "أدِر الكواكب وشاهد القمر يتغير والعب بالأشكال ثلاثية الأبعاد — بدون إعلانات.",
    hi: "ग्रहों को घुमाओ, चाँद बदलते देखो और 3D आकृतियों से सीखो — ऑफ़लाइन और बिना विज्ञापन।",
    ur: "سیارے گھمائیں، چاند بدلتے دیکھیں اور تھری ڈی اشکال سے سیکھیں — اشتہارات کے بغیر۔",
    es: "Gira planetas, observa la Luna y explora formas 3D — sin conexión y sin anuncios.",
    fr: "Fais tourner les planètes, observe la Lune et explore la 3D — hors ligne et sans pub.",
  },
  exploreNow: {
    en: "Play now",
    bn: "খেলি",
    ar: "ابدأ الآن",
    hi: "अभी खेलें",
    ur: "ابھی کھیلیں",
    es: "Jugar",
    fr: "Jouer",
  },
  allTopics: {
    en: "All topics",
    bn: "সব বিষয়",
    ar: "كل المواضيع",
    hi: "सभी विषय",
    ur: "تمام موضوعات",
    es: "Temas",
    fr: "Sujets",
  },
  home: {
    en: "Home",
    bn: "হোম",
    ar: "الرئيسية",
    hi: "होम",
    ur: "ہوم",
    es: "Inicio",
    fr: "Accueil",
  },
  garden: {
    en: "Seed Garden",
    bn: "বীজের বাগান",
    ar: "حديقة البذور",
    hi: "बीज बगीचा",
    ur: "بیج کا باغ",
    es: "Jardín",
    fr: "Jardin",
  },
  listen: {
    en: "Listen",
    bn: "শোনো",
    ar: "استمع",
    hi: "सुनें",
    ur: "سنیں",
    es: "Escuchar",
    fr: "Écouter",
  },
  stop: {
    en: "Stop",
    bn: "থামাও",
    ar: "إيقاف",
    hi: "रोकें",
    ur: "روکیں",
    es: "Detener",
    fr: "Arrêter",
  },
  readToMe: {
    en: "Read to me",
    bn: "পড়ে শোনাও",
    ar: "اقرأ لي",
    hi: "मुझे सुनाएं",
    ur: "پڑھ کر سنائیں",
    es: "Léemelo",
    fr: "Lis-moi",
  },
  pause: {
    en: "Pause",
    bn: "থামাও",
    ar: "إيقاف مؤقت",
    hi: "रोकें",
    ur: "وقفہ",
    es: "Pausa",
    fr: "Pause",
  },
  play: {
    en: "Play",
    bn: "চালাও",
    ar: "تشغيل",
    hi: "चलाएं",
    ur: "چلائیں",
    es: "Reproducir",
    fr: "Lire",
  },
  resetView: {
    en: "See all",
    bn: "সব দেখো",
    ar: "عرض الكل",
    hi: "सब देखें",
    ur: "سب دیکھیں",
    es: "Ver todo",
    fr: "Tout voir",
  },
  showNames: {
    en: "Names",
    bn: "নাম",
    ar: "الأسماء",
    hi: "नाम",
    ur: "نام",
    es: "Nombres",
    fr: "Noms",
  },
  orbitLines: {
    en: "Orbits",
    bn: "কক্ষপথ",
    ar: "المدارات",
    hi: "कक्षाएँ",
    ur: "مدار",
    es: "Órbitas",
    fr: "Orbites",
  },
  speed: {
    en: "Speed",
    bn: "গতি",
    ar: "السرعة",
    hi: "गति",
    ur: "رفتار",
    es: "Velocidad",
    fr: "Vitesse",
  },
  quickQuiz: {
    en: "Quick quiz",
    bn: "ছোট্ট কুইজ",
    ar: "اختبار سريع",
    hi: "छोटा क्विज़",
    ur: "مختصر کوئز",
    es: "Quiz rápido",
    fr: "Quiz rapide",
  },
  close: {
    en: "Close",
    bn: "বন্ধ",
    ar: "إغلاق",
    hi: "बंद करें",
    ur: "بند کریں",
    es: "Cerrar",
    fr: "Fermer",
  },
  next: {
    en: "Next",
    bn: "পরেরটি",
    ar: "التالي",
    hi: "अगला",
    ur: "اگلا",
    es: "Siguiente",
    fr: "Suivant",
  },
  tryAgain: {
    en: "Try again",
    bn: "আবার চেষ্টা",
    ar: "حاول مرة أخرى",
    hi: "फिर कोशिश करें",
    ur: "دوبارہ کوشش کریں",
    es: "Otra vez",
    fr: "Réessayer",
  },
  almost: {
    en: "Almost! The answer is",
    bn: "প্রায় হয়েছে! উত্তরটি হলো",
    ar: "قريب جداً! الإجابة هي",
    hi: "लगभग सही! उत्तर है",
    ur: "قریب تھا! صحیح جواب ہے",
    es: "¡Casi! La respuesta es",
    fr: "Presque ! La réponse est",
  },
  great: {
    en: "Wonderful!",
    bn: "দারুণ হয়েছে!",
    ar: "رائع!",
    hi: "शाबाश!",
    ur: "بہت خوب!",
    es: "¡Genial!",
    fr: "Bravo !",
  },
  quizDone: {
    en: "You nailed it!",
    bn: "তুমি দারুণ শিখেছ!",
    ar: "أحسنت!",
    hi: "आपने बहुत अच्छा किया!",
    ur: "آپ نے کمال کر دیا!",
    es: "¡Lo lograste!",
    fr: "Tu as réussi !",
  },
  oneDay: { en: "One day", bn: "একদিন", ar: "يوم واحد", hi: "एक दिन", ur: "ایک دن", es: "Un día", fr: "Un jour" },
  oneYear: { en: "One year", bn: "এক বছর", ar: "سنة واحدة", hi: "एक साल", ur: "ایک سال", es: "Un año", fr: "Un an" },
  distance: { en: "From the Sun", bn: "সূর্য থেকে দূরত্ব", ar: "البعد عن الشمس", hi: "सूर्य से दूरी", ur: "سورج سے فاصلہ", es: "Del Sol", fr: "Du Soleil" },
  moons: { en: "Moons", bn: "চাঁদ", ar: "الأقمار", hi: "चाँद", ur: "چاند", es: "Lunas", fr: "Lunes" },
  watchMoon: { en: "Zoom to Moon", bn: "চাঁদের কাছে যাও", ar: "قرّب إلى القمر", hi: "चाँद देखें", ur: "چاند دیکھیں", es: "Ver la Luna", fr: "Voir la Lune" },
  scaleNote: {
    en: "Sizes & distances are simplified so every planet fits on screen.",
    bn: "সব গ্রহ একসাথে দেখানোর জন্য আকার ও দূরত্ব সহজ করা হয়েছে।",
    ar: "الأحجام والمسافات مبسطة لتظهر جميع الكواكب معاً.",
    hi: "आकार और दूरियाँ सरल हैं ताकि हर ग्रह स्क्रीन पर दिखे।",
    ur: "سائز اور فاصلے آسان بنائے گئے ہیں تاکہ سب سیارے نظر آئیں۔",
    es: "Los tamaños y distancias están simplificados para ver todos los planetas.",
    fr: "Les tailles et distances sont simplifiées pour voir toutes les planètes.",
  },
  moveMoon: {
    en: "Move the Moon around Earth",
    bn: "পৃথিবীর চারপাশে চাঁদ ঘোরাও",
    ar: "حرّك القمر حول الأرض",
    hi: "चाँद को पृथ्वी के चारों ओर घुमाएँ",
    ur: "چاند کو زمین کے گرد گھمائیں",
    es: "Mueve la Luna alrededor de la Tierra",
    fr: "Déplace la Lune autour de la Terre",
  },
  fromEarth: {
    en: "From Earth",
    bn: "পৃথিবী থেকে দেখতে",
    ar: "من الأرض",
    hi: "पृथ्वी से दिखता है",
    ur: "زمین سے نظر آتا ہے",
    es: "Desde la Tierra",
    fr: "Depuis la Terre",
  },
  lit: { en: "lit", bn: "আলোকিত", ar: "مضاء", hi: "रोशन", ur: "روشن", es: "iluminado", fr: "éclairé" },
  wireframe: { en: "Edges", bn: "রেখাচিত্র", ar: "الحواف", hi: "किनारे", ur: "کنارے", es: "Bordes", fr: "Arêtes" },
  solid: { en: "Solid", bn: "ভরাট", ar: "صلب", hi: "ठोस", ur: "ٹھوس", es: "Sólido", fr: "Solide" },
  faces: { en: "Faces", bn: "তল", ar: "الوجوه", hi: "सतह", ur: "سطحیں", es: "Caras", fr: "Faces" },
  edges: { en: "Edges", bn: "ধার", ar: "الحواف", hi: "किनारे", ur: "کنارے", es: "Aristas", fr: "Arêtes" },
  vertices: { en: "Corners", bn: "কোণ", ar: "الزوايا", hi: "कोने", ur: "کونے", es: "Vértices", fr: "Sommets" },
  realWorld: {
    en: "In real life",
    bn: "চারপাশে দেখা যায়",
    ar: "في الحياة اليومية",
    hi: "असली जीवन में",
    ur: "روزمرہ زندگی میں",
    es: "En la vida real",
    fr: "Dans la vie réelle",
  },
  equator: { en: "Equator", bn: "নিরক্ষরেখা", ar: "خط الاستواء", hi: "भूमध्य रेखा", ur: "خط استوا", es: "Ecuador", fr: "Équateur" },
  poles: { en: "Poles", bn: "মেরু", ar: "القطبان", hi: "ध्रुव", ur: "قطبین", es: "Polos", fr: "Pôles" },
  climate: { en: "Hot & cold", bn: "গরম ও ঠান্ডা", ar: "حار وبارد", hi: "गर्म और ठंडा", ur: "گرم اور ٹھنڈا", es: "Calor y frío", fr: "Chaud et froid" },
  spin: { en: "Spin", bn: "ঘোরাও", ar: "تدوير", hi: "घुमाएँ", ur: "گھمائیں", es: "Girar", fr: "Tourner" },
} as const satisfies Record<string, Localized>;

export const EXPLORE_MODULES: ModuleMeta[] = [
  {
    id: "solar-system",
    emoji: "🪐",
    accent: "from-indigo-500/35 via-blue-900/30 to-amber-500/20",
    title: {
      en: "Solar System",
      bn: "সৌরজগৎ",
      ar: "المجموعة الشمسية",
      hi: "सौर मंडल",
      ur: "نظامِ شمسی",
      es: "Sistema Solar",
      fr: "Système solaire",
    },
    tagline: {
      en: "Fly past the Sun, all 8 planets, rings & moons.",
      bn: "সূর্য, ৮টি গ্রহ, বলয় ও চাঁদের কাছ দিয়ে ঘুরে এসো।",
      ar: "حلق حول الشمس والكواكب الثمانية وحلقاتها وأقمارها.",
      hi: "सूर्य, सभी 8 ग्रहों, छल्लों और चाँदों के पास से घूमो।",
      ur: "سورج، آٹھوں سیاروں، حلقوں اور چاندوں کی سیر کریں۔",
      es: "Vuela junto al Sol, los 8 planetas, anillos y lunas.",
      fr: "Survole le Soleil, les 8 planètes, anneaux et lunes.",
    },
    question: {
      en: "Which planets orbit our Sun?",
      bn: "আমাদের সূর্যের চারপাশে কোন কোন গ্রহ ঘোরে?",
      ar: "أي كواكب تدور حول شمسنا؟",
      hi: "हमारे सूर्य की परिक्रमा कौन से ग्रह करते हैं?",
      ur: "کون سے سیارے ہمارے سورج کے گرد گھومتے ہیں؟",
      es: "¿Qué planetas giran alrededor del Sol?",
      fr: "Quelles planètes tournent autour du Soleil ?",
    },
    intro: {
      en: "Eight planets travel around the Sun in paths called orbits. Tap any planet to zoom right in and hear its story.",
      bn: "সূর্যের চারপাশে আটটি গ্রহ নির্দিষ্ট পথে ঘোরে — একে কক্ষপথ বলে। যেকোনো গ্রহে ট্যাপ করে কাছে যাও আর তার গল্প শোনো।",
      ar: "تدور ثمانية كواكب حول الشمس في مسارات تسمى المدارات. اضغط على أي كوكب لتقترب وتسمع قصته.",
      hi: "आठ ग्रह सूर्य के चारों ओर कक्षा नामक मार्गों में घूमते हैं। किसी भी ग्रह पर टैप करके उसकी कहानी सुनें।",
      ur: "آٹھ سیارے سورج کے گرد مداروں میں گھومتے ہیں۔ کسی بھی سیارے پر ٹیپ کریں اور اس کی کہانی سنیں۔",
      es: "Ocho planetas viajan alrededor del Sol en órbitas. Toca cualquiera para acercarte y escuchar su historia.",
      fr: "Huit planètes tournent autour du Soleil sur des orbites. Touche une planète pour écouter son histoire.",
    },
    quiz: [
      {
        emoji: "☀️",
        q: {
          en: "Which star sits at the center of our solar system?",
          bn: "আমাদের সৌরজগতের কেন্দ্রে কোন নক্ষত্রটি আছে?",
          ar: "أي نجم يوجد في مركز مجموعتنا الشمسية؟",
          hi: "हमारे सौर मंडल के केंद्र में कौन सा तारा है?",
          ur: "ہمارے نظامِ شمسی کے مرکز میں کون سا ستارہ ہے؟",
          es: "¿Qué estrella está en el centro de nuestro sistema solar?",
          fr: "Quelle étoile est au centre du système solaire ?",
        },
        options: [
          { en: "The Sun", bn: "সূর্য", ar: "الشمس", hi: "सूर्य", ur: "سورج", es: "El Sol", fr: "Le Soleil" },
          { en: "Mars", bn: "মঙ্গল", ar: "المريخ", hi: "मंगल", ur: "مریخ", es: "Marte", fr: "Mars" },
          { en: "The Moon", bn: "চাঁদ", ar: "القمر", hi: "चाँद", ur: "چاند", es: "La Luna", fr: "La Lune" },
          { en: "Jupiter", bn: "বৃহস্পতি", ar: "المشتري", hi: "बृहस्पति", ur: "مشتری", es: "Júpiter", fr: "Jupiter" },
        ],
        answerIndex: 0,
        why: {
          en: "The Sun is a huge glowing star whose gravity keeps every planet orbiting.",
          bn: "সূর্য একটি বিশাল জ্বলন্ত নক্ষত্র, যার টানে সব গ্রহ চারপাশে ঘোরে।",
          ar: "الشمس نجم عملاق متوهج تحفظ جاذبيته كل الكواكب في مداراتها.",
          hi: "सूर्य एक विशाल चमकता तारा है जिसका गुरुत्वाकर्षण ग्रहों को घुमाता है।",
          ur: "سورج ایک بڑا روشن ستارہ ہے جس کی کشش سیاروں کو مدار میں رکھتی ہے۔",
          es: "El Sol es una estrella gigante cuya gravedad mantiene a los planetas en órbita.",
          fr: "Le Soleil est une étoile géante dont la gravité retient les planètes.",
        },
      },
      {
        emoji: "🪐",
        q: { en: "Which planet is famous for its wide, bright rings?", bn: "বড় ও উজ্জ্বল বলয়ের জন্য কোন গ্রহটি বিখ্যাত?" },
        options: [
          { en: "Venus", bn: "শুক্র", ar: "الزهرة", hi: "शुक्र", ur: "زہرہ", es: "Venus", fr: "Vénus" },
          { en: "Saturn", bn: "শনি", ar: "زحل", hi: "शनि", ur: "زحل", es: "Saturno", fr: "Saturne" },
          { en: "Mercury", bn: "বুধ", ar: "عطارد", hi: "बुध", ur: "عطارد", es: "Mercurio", fr: "Mercure" },
          { en: "Earth", bn: "পৃথিবী", ar: "الأرض", hi: "पृथ्वी", ur: "زمین", es: "Tierra", fr: "Terre" },
        ],
        answerIndex: 1,
        why: {
          en: "Saturn's rings are made of billions of chunks of ice and rock.",
          bn: "শনির বলয় কোটি কোটি বরফ ও পাথরের টুকরো দিয়ে তৈরি।",
        },
      },
      {
        emoji: "🔴",
        q: { en: "Which planet is known as the Red Planet?", bn: "কোন গ্রহকে 'লাল গ্রহ' বলা হয়?" },
        options: [
          { en: "Neptune", bn: "নেপচুন" },
          { en: "Uranus", bn: "ইউরেনাস" },
          { en: "Mars", bn: "মঙ্গল" },
          { en: "Jupiter", bn: "বৃহস্পতি" },
        ],
        answerIndex: 2,
        why: {
          en: "Mars is covered in rusty iron dust that makes it look reddish-orange.",
          bn: "মঙ্গলের মাটিতে মরিচা-ধরা লোহার ধুলো থাকায় একে লালচে দেখায়।",
        },
      },
    ],
  },
  {
    id: "earth",
    emoji: "🌍",
    accent: "from-sky-500/35 via-slate-900/30 to-emerald-500/25",
    title: {
      en: "Day, Night & Earth",
      bn: "দিন, রাত ও পৃথিবী",
      ar: "الليل والنهار والأرض",
      hi: "दिन, रात और पृथ्वी",
      ur: "دن، رات اور زمین",
      es: "Día, noche y la Tierra",
      fr: "Jour, nuit et la Terre",
    },
    tagline: {
      en: "See why half our planet wakes while the other sleeps.",
      bn: "দেখো কেন পৃথিবীর একপাশে দিন আর অন্যপাশে রাত হয়।",
      ar: "شاهد لماذا يكون نصف الأرض نهاراً والنصف الآخر ليلاً.",
      hi: "देखें कि हमारी पृथ्वी के आधे हिस्से में दिन और आधे में रात क्यों होती है।",
      ur: "دیکھیں زمین کے آدھے حصے میں دن اور آدھے میں رات کیوں ہوتی ہے۔",
      es: "Mira por qué medio planeta despierta mientras el otro duerme.",
      fr: "Découvre pourquoi une moitié de la Terre dort pendant que l'autre s'éveille.",
    },
    question: {
      en: "Why do we have day and night?",
      bn: "কেন দিন আর রাত হয়?",
      ar: "لماذا يحدث الليل والنهار؟",
      hi: "दिन और रात क्यों होते हैं?",
      ur: "دن اور رات کیوں ہوتے ہیں؟",
      es: "¿Por qué tenemos día y noche?",
      fr: "Pourquoi avons-nous le jour et la nuit ?",
    },
    intro: {
      en: "Earth spins like a slow top every 24 hours. The side facing the Sun has bright day; the side turned away has starry night with glowing cities.",
      bn: "পৃথিবী প্রতি ২৪ ঘণ্টায় লাটিমের মতো ঘোরে। যে পাশ সূর্যের দিকে থাকে সেখানে দিন, আর উল্টো পাশে তারার রাত হয়।",
      ar: "تدور الأرض كل 24 ساعة. الجانب المواجه للشمس فيه نهار، والآخر فيه ليل مضيء بالمدن.",
      hi: "पृथ्वी हर 24 घंटे में घूमती है। सूर्य की ओर दिन और दूसरी ओर रात होती है।",
      ur: "زمین ہر 24 گھنٹے میں گھومتی ہے۔ سورج کی طرف دن اور دوسری طرف رات ہوتی ہے۔",
      es: "La Tierra gira cada 24 horas: de cara al Sol es de día y al otro lado es de noche.",
      fr: "La Terre tourne en 24 heures : face au Soleil c'est le jour, de l'autre côté la nuit.",
    },
    quiz: [
      {
        emoji: "🌓",
        q: { en: "How long does Earth take to spin once?", bn: "পৃথিবী একবার ঘুরে আসতে কত সময় নেয়?" },
        options: [
          { en: "1 hour", bn: "১ ঘণ্টা" },
          { en: "24 hours (1 day)", bn: "২৪ ঘণ্টা (১ দিন)" },
          { en: "7 days", bn: "৭ দিন" },
          { en: "1 year", bn: "১ বছর" },
        ],
        answerIndex: 1,
        why: {
          en: "One full spin gives us one day and one night — 24 hours!",
          bn: "একবার পুরো ঘুরলেই একটি দিন ও একটি রাত হয় — ২৪ ঘণ্টা!",
        },
      },
      {
        emoji: "🌡️",
        q: { en: "Where on Earth is it usually the warmest?", bn: "পৃথিবীর কোন জায়গায় সাধারণত সবচেয়ে বেশি গরম থাকে?" },
        options: [
          { en: "Near the Equator", bn: "নিরক্ষরেখার কাছে" },
          { en: "North Pole", bn: "উত্তর মেরুতে" },
          { en: "South Pole", bn: "দক্ষিণ মেরুতে" },
          { en: "Deep underground", bn: "মাটির অনেক নিচে" },
        ],
        answerIndex: 0,
        why: {
          en: "The Equator gets the most direct sunlight all year round.",
          bn: "নিরক্ষরেখায় সারা বছর সূর্যের আলো সরাসরি পড়ে।",
        },
      },
      {
        emoji: "🧊",
        q: { en: "Where are Earth's icy cold poles?", bn: "পৃথিবীর বরফ-ঠান্ডা মেরুগুলো কোথায়?" },
        options: [
          { en: "Middle belt", bn: "মাঝখানের রেখায়" },
          { en: "Top and bottom", bn: "একেবারে ওপরে ও নিচে" },
          { en: "Only on the Moon", bn: "শুধু চাঁদে" },
          { en: "Only in oceans", bn: "শুধু সমুদ্রে" },
        ],
        answerIndex: 1,
        why: {
          en: "The North and South Poles receive slanted sunlight, so they stay icy cold.",
          bn: "উত্তর ও দক্ষিণ মেরুতে সূর্যের আলো তির্যকভাবে পড়ে, তাই সেখানে খুব ঠান্ডা।",
        },
      },
    ],
  },
  {
    id: "moon",
    emoji: "🌙",
    accent: "from-violet-500/30 via-indigo-950/35 to-amber-300/20",
    title: {
      en: "The Moon Phases",
      bn: "চাঁদের দশা",
      ar: "أطوار القمر",
      hi: "चाँद की कलाएँ",
      ur: "چاند کے مراحل",
      es: "Fases de la Luna",
      fr: "Phases de la Lune",
    },
    tagline: {
      en: "Slide the Moon around Earth and watch its shape change.",
      bn: "চাঁদকে পৃথিবীর চারপাশে ঘুরিয়ে দেখো কেমন করে আকার বদলায়।",
      ar: "حرّك القمر حول الأرض وشاهد كيف يتغير شكله.",
      hi: "चाँद को पृथ्वी के चारों ओर घुमाएँ और उसका आकार बदलते देखें।",
      ur: "چاند کو زمین کے گرد گھمائیں اور اس کی شکل بدلتے دیکھیں۔",
      es: "Desliza la Luna alrededor de la Tierra y mira cómo cambia.",
      fr: "Déplace la Lune autour de la Terre pour voir ses phases.",
    },
    question: {
      en: "Why does the Moon change shape?",
      bn: "চাঁদের আকার কেন বদলায়?",
      ar: "لماذا يتغير شكل القمر؟",
      hi: "चाँद का आकार क्यों बदलता है?",
      ur: "چاند کی شکل کیوں بدلتی ہے؟",
      es: "¿Por qué cambia de forma la Luna?",
      fr: "Pourquoi la Lune change-t-elle de forme ?",
    },
    intro: {
      en: "The Moon doesn't shine on its own — it reflects sunlight! As it orbits Earth, we see different amounts of its bright sunlit half.",
      bn: "চাঁদের নিজের কোনো আলো নেই — এটি সূর্যের আলো প্রতিফলিত করে। পৃথিবীর চারপাশে ঘোরার সময় আমরা এর আলোকিত অংশের ভিন্ন ভিন্ন পরিমাণ দেখতে পাই।",
      ar: "القمر لا يضيء من تلقاء نفسه بل يعكس ضوء الشمس أثناء دورانه حول الأرض.",
      hi: "चाँद की अपनी रोशनी नहीं होती — वह सूर्य के प्रकाश को परावर्तित करता है।",
      ur: "چاند کی اپنی روشنی نہیں ہوتی، یہ سورج کی روشنی کو منعکس کرتا ہے۔",
      es: "La Luna no brilla sola: refleja la luz del Sol mientras gira alrededor de la Tierra.",
      fr: "La Lune reflète la lumière du Soleil pendant qu'elle tourne autour de la Terre.",
    },
    quiz: [
      {
        emoji: "💡",
        q: { en: "Where does the Moon's light come from?", bn: "চাঁদের আলো কোথা থেকে আসে?" },
        options: [
          { en: "From inside the Moon", bn: "চাঁদের ভেতর থেকে" },
          { en: "Reflected sunlight", bn: "সূর্যের আলো প্রতিফলিত হয়ে" },
          { en: "From Earth's cities", bn: "পৃথিবীর শহরগুলো থেকে" },
          { en: "From lightning", bn: "বজ্রপাত থেকে" },
        ],
        answerIndex: 1,
        why: {
          en: "The Sun shines on the Moon, and the Moon bounces that light to our eyes.",
          bn: "সূর্যের আলো চাঁদের গায়ে পড়ে আমাদের চোখে ফিরে আসে।",
        },
      },
      {
        emoji: "🌕",
        q: { en: "When we see the whole round Moon lit up, it is called:", bn: "যখন আমরা পুরো গোল চাঁদকে আলোকিত দেখি, তাকে কী বলে?" },
        options: [
          { en: "New Moon", bn: "অমাবস্যা" },
          { en: "Crescent", bn: "বাঁকা চাঁদ" },
          { en: "Full Moon", bn: "পূর্ণিমা" },
          { en: "Quarter Moon", bn: "অর্ধচন্দ্র" },
        ],
        answerIndex: 2,
        why: {
          en: "During a Full Moon, Earth is between the Sun and the Moon so the whole face shines.",
          bn: "পূর্ণিমায় পৃথিবী সূর্য ও চাঁদের মাঝে থাকে বলে পুরো মুখটি আলোকিত দেখায়।",
        },
      },
      {
        emoji: "🌑",
        q: { en: "When the Moon is between the Sun and Earth, it looks dark. That's a:", bn: "চাঁদ যখন সূর্য ও পৃথিবীর মাঝে থাকে, তখন তাকে অন্ধকার দেখায়। একে বলে:" },
        options: [
          { en: "New Moon", bn: "অমাবস্যা" },
          { en: "Full Moon", bn: "পূর্ণিমা" },
          { en: "Half Moon", bn: "অর্ধচন্দ্র" },
          { en: "Gibbous Moon", bn: "বড় বাঁকা চাঁদ" },
        ],
        answerIndex: 0,
        why: {
          en: "Its sunlit side faces away from us during a New Moon.",
          bn: "অমাবস্যার সময় চাঁদের আলোকিত দিকটি আমাদের উল্টো দিকে থাকে।",
        },
      },
    ],
  },
  {
    id: "shapes",
    emoji: "🔷",
    accent: "from-cyan-500/30 via-indigo-900/30 to-rose-400/25",
    title: {
      en: "3D Shapes",
      bn: "৩ডি আকৃতি",
      ar: "الأشكال ثلاثية الأبعاد",
      hi: "3D आकृतियाँ",
      ur: "تھری ڈی اشکال",
      es: "Formas 3D",
      fr: "Formes 3D",
    },
    tagline: {
      en: "Spin cubes, pyramids & spheres. Count faces, edges & corners.",
      bn: "ঘনক, পিরামিড ও গোলক ঘুরিয়ে তল, ধার ও কোণ গুনে শেখো।",
      ar: "أدِر المكعبات والأهرامات والكرات وعدّ الوجوه والحواف والزوايا.",
      hi: "घन, पिरामिड और गोले घुमाकर सतह, किनारे और कोने गिनें।",
      ur: "مکعب، اہرام اور گولے گھما کر سطحیں، کنارے اور کونے گنیں۔",
      es: "Gira cubos, pirámides y esferas. Cuenta caras, aristas y vértices.",
      fr: "Fais tourner cubes, pyramides et sphères et compte leurs faces.",
    },
    question: {
      en: "What makes a 3D shape different from flat shapes?",
      bn: "৩ডি আকৃতি চ্যাপ্টা আকৃতি থেকে কীভাবে আলাদা?",
      ar: "ما الذي يميز الشكل ثلاثي الأبعاد عن المسطح؟",
      hi: "3D आकृति समतल आकृति से कैसे अलग होती है?",
      ur: "تھری ڈی شکل چپٹی شکل سے کیسے مختلف ہے؟",
      es: "¿En qué se diferencia una forma 3D de una plana?",
      fr: "En quoi une forme 3D diffère-t-elle d'une forme plate ?",
    },
    intro: {
      en: "3D shapes have depth — you can hold them! Spin each shape around and switch to Edges view to count its faces, edges, and corners.",
      bn: "৩ডি আকৃতির গভীরতা থাকে — এগুলো হাতে ধরা যায়! প্রতিটি আকৃতি ঘুরিয়ে দেখো এবং 'রেখাচিত্র' মোডে তার তল, ধার ও কোণ গণনা করো।",
      ar: "للأشكال ثلاثية الأبعاد عمق يمكنك الإمساك به. أدِر كل شكل لتعد وجوهه وحوافه وزواياه.",
      hi: "3D आकृतियों में गहराई होती है। प्रत्येक आकृति को घुमाकर उसकी सतह, किनारे और कोने गिनें।",
      ur: "تھری ڈی اشکال میں گہرائی ہوتی ہے۔ ہر شکل کو گھما کر اس کی سطحیں، کنارے اور کونے گنیں۔",
      es: "Las formas 3D tienen profundidad. Gíralas para contar sus caras, aristas y vértices.",
      fr: "Les formes 3D ont de la profondeur. Fais-les tourner pour compter faces, arêtes et sommets.",
    },
    quiz: [
      {
        emoji: "🎲",
        q: { en: "How many flat square faces does a Cube have?", bn: "একটি ঘনকের কয়টি বর্গাকার তল থাকে?" },
        options: [
          { en: "4", bn: "৪টি" },
          { en: "6", bn: "৬টি" },
          { en: "8", bn: "৮টি" },
          { en: "12", bn: "১২টি" },
        ],
        answerIndex: 1,
        why: {
          en: "Just like a dice (1 to 6), a cube has 6 equal square faces!",
          bn: "একটি ছক্কার গুটির (১ থেকে ৬) মতো ঘনকের ৬টি সমান বর্গাকার তল থাকে!",
        },
      },
      {
        emoji: "⚽",
        q: { en: "How many corners (vertices) does a Sphere have?", bn: "একটি গোলকের কয়টি কোণ থাকে?" },
        options: [
          { en: "0", bn: "০টি" },
          { en: "1", bn: "১টি" },
          { en: "4", bn: "৪টি" },
          { en: "8", bn: "৮টি" },
        ],
        answerIndex: 0,
        why: {
          en: "A sphere is completely round and smooth — no flat faces, no edges, no corners!",
          bn: "গোলক একদম গোল ও মসৃণ — কোনো তল, ধার বা কোণ নেই!",
        },
      },
      {
        emoji: "🍦",
        q: { en: "Which 3D shape looks like an ice-cream cone or party hat?", bn: "আইসক্রিম কোণ বা জন্মদিনের টুপির মতো দেখতে কোন আকৃতি?" },
        options: [
          { en: "Cube", bn: "ঘনক" },
          { en: "Cylinder", bn: "বেলন" },
          { en: "Cone", bn: "শঙ্কু (কোণ)" },
          { en: "Torus", bn: "বলয় (ডোনাট)" },
        ],
        answerIndex: 2,
        why: {
          en: "A cone has one flat circular base and rises to a single pointy tip!",
          bn: "শঙ্কুর একটি গোল নিচের তল এবং ওপরে একটি সূঁচালো কোণ থাকে!",
        },
      },
    ],
  },
  {
    id: "chemistry",
    emoji: "⚛️",
    accent: "from-purple-500/35 via-indigo-950/35 to-rose-400/20",
    title: {
      en: "Atoms & Molecules",
      bn: "পরমাণু ও অণু",
      ar: "الذرات والجزيئات",
      hi: "परमाणु और अणु",
      ur: "ایٹم اور مالیکیول",
      es: "Átomos y moléculas",
      fr: "Atomes et molécules",
    },
    tagline: {
      en: "See how tiny atoms join to make water, air, and everything around us.",
      bn: "দেখো ছোট ছোট পরমাণু মিলে কীভাবে পানি, বাতাস ও সবকিছু তৈরি করে।",
      ar: "اكتشف كيف تتحد الذرات الصغيرة لتصنع الماء والهواء.",
      hi: "देखें छोटे परमाणु मिलकर पानी, हवा और सब कुछ कैसे बनाते हैं।",
      ur: "دیکھیں چھوٹے ایٹم مل کر پانی اور ہوا کیسے بناتے ہیں۔",
      es: "Mira cómo los átomos forman agua, aire y todo lo que nos rodea.",
      fr: "Découvre comment les atomes forment l'eau, l'air et tout ce qui nous entoure.",
    },
    question: {
      en: "What is everything around us made of?",
      bn: "আমাদের চারপাশের সবকিছু কী দিয়ে তৈরি?",
      ar: "مم يتكون كل شيء حولنا؟",
      hi: "हमारे चारों ओर सब कुछ किससे बना है?",
      ur: "ہمارے اردگرد ہر چیز کس سے بنی ہے؟",
      es: "¿De qué está hecho todo lo que nos rodea?",
      fr: "De quoi est fait tout ce qui nous entoure ?",
    },
    intro: {
      en: "Everything — water, air, rocks, and even you — is built from tiny pieces called atoms. When atoms link together, they form molecules.",
      bn: "পানি, বাতাস, পাথর, এমনকি আমরাও — সবকিছু 'পরমাণু' নামের ছোট কণা দিয়ে তৈরি। পরমাণুগুলো যুক্ত হয়ে অণু বানায়।",
      ar: "كل شيء حولنا مبني من قطع صغيرة تسمى الذرات تتحد لتشكل الجزيئات.",
      hi: "पानी, हवा, पत्थर — सब कुछ परमाणु नामक छोटे कणों से बना है।",
      ur: "پانی، ہوا، پتھر — سب کچھ ایٹم نامی چھوٹے ذرات سے بنا ہے۔",
      es: "Todo está formado por diminutos átomos que se unen para crear moléculas.",
      fr: "Tout est fait de minuscules atomes qui s'assemblent en molécules.",
    },
    quiz: [
      {
        emoji: "💧",
        q: { en: "Which formula means Water?", bn: "কোন সংকেতটি পানিকে বোঝায়?" },
        options: [
          { en: "H₂O", bn: "H₂O" },
          { en: "CO₂", bn: "CO₂" },
          { en: "O₂", bn: "O₂" },
          { en: "CH₄", bn: "CH₄" },
        ],
        answerIndex: 0,
        why: { en: "Water has 2 Hydrogen atoms (H₂) and 1 Oxygen atom (O).", bn: "পানিতে ২টি হাইড্রোজেন (H₂) এবং ১টি অক্সিজেন (O) পরমাণু থাকে।" },
      },
      {
        emoji: "🌿",
        q: { en: "Which gas do plants breathe in to make food?", bn: "গাছ খাবার বানাতে কোন গ্যাস গ্রহণ করে?" },
        options: [
          { en: "Oxygen (O₂)", bn: "অক্সিজেন (O₂)" },
          { en: "Carbon Dioxide (CO₂)", bn: "কার্বন ডাই-অক্সাইড (CO₂)" },
          { en: "Methane (CH₄)", bn: "মিথেন (CH₄)" },
          { en: "Water", bn: "পানি" },
        ],
        answerIndex: 1,
        why: { en: "Plants absorb CO₂ from the air and release fresh Oxygen!", bn: "গাছ বাতাস থেকে CO₂ নেয় এবং আমাদের জন্য অক্সিজেন ছাড়ে!" },
      },
      {
        emoji: "⚛️",
        q: { en: "What orbits around the center of an atom?", bn: "একটি পরমাণুর কেন্দ্রের চারপাশে কী ঘোরে?" },
        options: [
          { en: "Electrons", bn: "ইলেকট্রন" },
          { en: "Rocks", bn: "পাথর" },
          { en: "Clouds", bn: "মেঘ" },
          { en: "Stars", bn: "নক্ষত্র" },
        ],
        answerIndex: 0,
        why: { en: "Tiny electrons zoom around the central nucleus of every atom.", bn: "ছোট ছোট ইলেকট্রন প্রতিটি পরমাণুর কেন্দ্রের চারপাশে দ্রুত ঘোরে।" },
      },
    ],
  },
  {
    id: "physics",
    emoji: "🧲",
    accent: "from-rose-500/30 via-slate-900/35 to-amber-400/20",
    title: {
      en: "Gravity & Pendulum",
      bn: "মাধ্যাকর্ষণ ও দোলক",
      ar: "الجاذبية والبندول",
      hi: "गुरुत्वाकर्षण और पेंडुलम",
      ur: "کششِ ثقل اور پینڈولم",
      es: "Gravedad y péndulo",
      fr: "Gravité et pendule",
    },
    tagline: {
      en: "Compare how fast a pendulum swings on Earth, Moon, Mars & Jupiter.",
      bn: "পৃথিবী, চাঁদ, মঙ্গল ও বৃহস্পতিতে দোলক কত দ্রুত দোলে তা দেখো।",
      ar: "قارن سرعة تأرجح البندول على الأرض والقمر والمريخ والمشتري.",
      hi: "पृथ्वी, चाँद, मंगल और बृहस्पति पर पेंडुलम की गति की तुलना करें।",
      ur: "زمین، چاند، مریخ اور مشتری پر پینڈولم کی رفتار کا موازنہ کریں۔",
      es: "Compara un péndulo en la Tierra, Luna, Marte y Júpiter.",
      fr: "Compare un pendule sur Terre, la Lune, Mars et Jupiter.",
    },
    question: {
      en: "How does gravity change the way things swing?",
      bn: "মাধ্যাকর্ষণ কীভাবে দোলকের গতি বদলে দেয়?",
      ar: "كيف تغيّر الجاذبية حركة التأرجح؟",
      hi: "गुरुत्वाकर्षण झूलने की गति को कैसे बदलता है?",
      ur: "کششِ ثقل جھولنے کی رفتار کیسے بدلتی ہے؟",
      es: "¿Cómo cambia la gravedad el movimiento del péndulo?",
      fr: "Comment la gravité change-t-elle la vitesse du pendule ?",
    },
    intro: {
      en: "Stronger gravity pulls the swinging bob back faster. Try switching from Earth to the Moon or Jupiter and watch the difference!",
      bn: "বেশি মাধ্যাকর্ষণ দোলককে দ্রুত নিচে টেনে আনে। পৃথিবী থেকে চাঁদ বা বৃহস্পতিতে বদলে দেখো কত পার্থক্য হয়!",
      ar: "الجاذبية الأقوى تسحب البندول أسرع. جرّب التبديل بين الأرض والقمر والمشتري!",
      hi: "तेज़ गुरुत्वाकर्षण पेंडुलम को तेज़ी से खींचता है। पृथ्वी से चाँद या बृहस्पति पर बदलकर देखें!",
      ur: "زیادہ کشش پینڈولم کو تیزی سے کھینچتی ہے۔ زمین سے چاند یا مشتری پر بدل کر دیکھیں!",
      es: "Más gravedad hace que el péndulo oscile más rápido. ¡Prueba la Luna y Júpiter!",
      fr: "Plus la gravité est forte, plus le pendule va vite. Essaie la Lune et Jupiter !",
    },
    quiz: [
      {
        emoji: "🌙",
        q: { en: "Where does a pendulum swing the slowest?", bn: "কোন জায়গায় একটি দোলক সবচেয়ে ধীরে দুলবে?" },
        options: [
          { en: "Jupiter", bn: "বৃহস্পতি" },
          { en: "Earth", bn: "পৃথিবী" },
          { en: "The Moon", bn: "চাঁদ" },
          { en: "Mars", bn: "মঙ্গল" },
        ],
        answerIndex: 2,
        why: { en: "The Moon has the weakest gravity here (1.6 m/s²), so swings take longer!", bn: "চাঁদের মাধ্যাকর্ষণ সবচেয়ে কম (১.৬ m/s²), তাই দোলন অনেক ধীর হয়!" },
      },
      {
        emoji: "🟠",
        q: { en: "Which planet pulls things down the hardest?", bn: "কোন গ্রহ জিনিসপত্রকে সবচেয়ে জোরে নিচে টানে?" },
        options: [
          { en: "Jupiter", bn: "বৃহস্পতি" },
          { en: "Moon", bn: "চাঁদ" },
          { en: "Mars", bn: "মঙ্গল" },
          { en: "Earth", bn: "পৃথিবী" },
        ],
        answerIndex: 0,
        why: { en: "Jupiter is gigantic, so its gravity (24.8 m/s²) is much stronger than Earth's.", bn: "বৃহস্পতি অনেক বিশাল বলে এর মাধ্যাকর্ষণ (২৪.৮ m/s²) পৃথিবীর চেয়ে অনেক বেশি।" },
      },
      {
        emoji: "🧵",
        q: { en: "What happens if you make the string longer?", bn: "দোলকের দড়ি লম্বা করলে কী হয়?" },
        options: [
          { en: "It swings slower", bn: "এটি ধীরে দোলে" },
          { en: "It stops forever", bn: "চিরতরে থেমে যায়" },
          { en: "Gravity disappears", bn: "মাধ্যাকর্ষণ চলে যায়" },
          { en: "It floats up", bn: "ওপরে ভেসে ওঠে" },
        ],
        answerIndex: 0,
        why: { en: "A longer pendulum travels a wider arc, so each swing takes more time.", bn: "দড়ি লম্বা হলে পথ বড় হয়, তাই একবার দুলতে বেশি সময় লাগে।" },
      },
    ],
  },
  {
    id: "biology",
    emoji: "🌱",
    accent: "from-emerald-500/35 via-teal-950/35 to-lime-400/20",
    title: {
      en: "Plant Cell",
      bn: "উদ্ভিদ কোষ",
      ar: "الخلية النباتية",
      hi: "पादप कोशिका",
      ur: "پودے کا خلیہ",
      es: "Célula vegetal",
      fr: "Cellule végétale",
    },
    tagline: {
      en: "Look inside a living green plant cell and meet every tiny part.",
      bn: "একটি সবুজ উদ্ভিদ কোষের ভেতরে তাকিয়ে প্রতিটি অংশকে চেনো।",
      ar: "استكشف داخل الخلية النباتية وتعرف على أجزائها.",
      hi: "हरी पादप कोशिका के अंदर झाँककर उसके हर हिस्से को जानें।",
      ur: "پودے کے خلیے کے اندر دیکھیں اور ہر حصے کو جانیں۔",
      es: "Mira dentro de una célula vegetal y conoce sus partes.",
      fr: "Regarde dans une cellule végétale et découvre ses organites.",
    },
    question: {
      en: "What is hidden inside a tiny leaf cell?",
      bn: "একটি ছোট্ট পাতার কোষের ভেতরে কী কী থাকে?",
      ar: "ماذا يوجد داخل خلية الورقة الصغيرة؟",
      hi: "एक छोटी पत्ती की कोशिका के अंदर क्या छिपा है?",
      ur: "پتے کے چھوٹے خلیے کے اندر کیا چھپا ہے؟",
      es: "¿Qué hay dentro de una diminuta célula de hoja?",
      fr: "Que cache une minuscule cellule de feuille ?",
    },
    intro: {
      en: "Every leaf is made of millions of microscopic cells. Each part inside has a special job — making food, storing water, and creating energy.",
      bn: "প্রতিটি পাতা লাখ লাখ ক্ষুদ্র কোষ দিয়ে তৈরি। ভেতরের প্রতিটি অংশের আলাদা কাজ আছে — খাবার তৈরি, পানি জমা রাখা ও শক্তি জোগানো।",
      ar: "كل ورقة مكونة من ملايين الخلايا، ولكل جزء داخلها وظيفة خاصة.",
      hi: "हर पत्ती लाखों छोटी कोशिकाओं से बनी होती है और हर हिस्से का खास काम है।",
      ur: "ہر پتا لاکھوں خلیوں سے بنا ہے اور ہر حصے کا اپنا خاص کام ہے۔",
      es: "Cada hoja tiene millones de células, y cada parte cumple una función especial.",
      fr: "Chaque feuille compte des millions de cellules aux rôles bien précis.",
    },
    quiz: [
      {
        emoji: "🌿",
        q: { en: "Which part turns sunlight into plant food?", bn: "কোন অংশ সূর্যের আলো দিয়ে গাছের খাবার বানায়?" },
        options: [
          { en: "Chloroplast", bn: "ক্লোরোপ্লাস্ট" },
          { en: "Vacuole", bn: "কোষ গহ্বর" },
          { en: "Nucleus", bn: "নিউক্লিয়াস" },
          { en: "Cell Wall", bn: "কোষ প্রাচীর" },
        ],
        answerIndex: 0,
        why: { en: "Chloroplasts contain green chlorophyll to make food using sunlight.", bn: "ক্লোরোপ্লাস্টে সবুজ ক্লোরোফিল থাকে যা সূর্যের আলোয় খাবার বানায়।" },
      },
      {
        emoji: "⚡",
        q: { en: "Which part is the cell's tiny powerhouse?", bn: "কোষের ছোট্ট শক্তিঘর কাকে বলা হয়?" },
        options: [
          { en: "Mitochondria", bn: "মাইটোকন্ড্রিয়া" },
          { en: "Cell Wall", bn: "কোষ প্রাচীর" },
          { en: "Vacuole", bn: "কোষ গহ্বর" },
          { en: "Nucleus", bn: "নিউক্লিয়াস" },
        ],
        answerIndex: 0,
        why: { en: "Mitochondria release usable energy to keep the cell alive and working.", bn: "মাইটোকন্ড্রিয়া কোষকে সচল রাখতে শক্তি তৈরি করে।" },
      },
      {
        emoji: "💧",
        q: { en: "Where does a plant cell store water?", bn: "উদ্ভিদ কোষ কোথায় পানি জমা রাখে?" },
        options: [
          { en: "Vacuole", bn: "কোষ গহ্বর" },
          { en: "Nucleus", bn: "নিউক্লিয়াস" },
          { en: "Mitochondria", bn: "মাইটোকন্ড্রিয়া" },
          { en: "Chloroplast", bn: "ক্লোরোপ্লাস্ট" },
        ],
        answerIndex: 0,
        why: { en: "The large central vacuole acts like a water tank inside the plant cell.", bn: "বড় কোষ গহ্বরটি কোষের ভেতরে পানির ট্যাংকের মতো কাজ করে।" },
      },
    ],
  },
  {
    id: "maths",
    emoji: "➗",
    accent: "from-amber-500/30 via-indigo-950/30 to-sky-400/20",
    title: {
      en: "Fractions & Blocks",
      bn: "ভগ্নাংশ ও গণিত",
      ar: "الكسور والمكعبات",
      hi: "भिन्न और ब्लॉक",
      ur: "کسر اور بلاکس",
      es: "Fracciones y bloques",
      fr: "Fractions et blocs",
    },
    tagline: {
      en: "See fractions, decimals & percentages as 3D blocks you control.",
      bn: "৩ডি ব্লকের সাহায্যে ভগ্নাংশ, দশমিক ও শতকরা সহজে বুঝে নাও।",
      ar: "شاهد الكسور والأعداد العشرية والنسب المئوية كمكعبات ثلاثية الأبعاد.",
      hi: "3D ब्लॉकों से भिन्न, दशमलव और प्रतिशत को आसानी से समझें।",
      ur: "تھری ڈی بلاکس سے کسر، اعشاریہ اور فیصد کو آسانی سے سمجھیں۔",
      es: "Visualiza fracciones, decimales y porcentajes como bloques 3D.",
      fr: "Visualise fractions, décimaux et pourcentages en blocs 3D.",
    },
    question: {
      en: "How do fractions, decimals, and percentages connect?",
      bn: "ভগ্নাংশ, দশমিক ও শতকরার মধ্যে সম্পর্ক কী?",
      ar: "كيف ترتبط الكسور والأعداد العشرية والنسب المئوية؟",
      hi: "भिन्न, दशमलव और प्रतिशत आपस में कैसे जुड़े हैं?",
      ur: "کسر، اعشاریہ اور فیصد کا آپس میں کیا تعلق ہے؟",
      es: "¿Cómo se conectan las fracciones, decimales y porcentajes?",
      fr: "Quel lien entre fractions, décimaux et pourcentages ?",
    },
    intro: {
      en: "All three describe the same part of a whole! Change the number of pieces and watch the fraction, decimal, and percent update together.",
      bn: "তিনটিই একই পূর্ণ বস্তুর অংশ বোঝায়! ভাগের সংখ্যা বদলে দেখো কীভাবে ভগ্নাংশ, দশমিক ও শতকরা একসাথে বদলে যায়।",
      ar: "الثلاثة تصف نفس الجزء من الكل. غيّر عدد القطع وشاهدها تتحدث معاً.",
      hi: "तीनों एक ही पूर्ण के हिस्से को दर्शाते हैं। टुकड़े बदलें और तीनों को साथ बदलते देखें।",
      ur: "تینوں ایک ہی کل کے حصے کو ظاہر کرتے ہیں۔ ٹکڑے بدلیں اور سب کو بدلتے دیکھیں۔",
      es: "Los tres describen la misma parte de un todo. ¡Cambia las piezas y míralos juntos!",
      fr: "Les trois décrivent la même part d'un tout. Change les parts pour voir le lien !",
    },
    quiz: [
      {
        emoji: "½",
        q: { en: "What is 1/2 as a percentage?", bn: "১/২ মানে শতকরা কত শতাংশ?" },
        options: [
          { en: "25%", bn: "২৫%" },
          { en: "50%", bn: "৫০%" },
          { en: "75%", bn: "৭৫%" },
          { en: "100%", bn: "১০০%" },
        ],
        answerIndex: 1,
        why: { en: "Half of 100 is 50 — so 1/2 = 0.50 = 50%!", bn: "১০০ এর অর্ধেক হলো ৫০ — তাই ১/২ = ০.৫০ = ৫০%!" },
      },
      {
        emoji: "¾",
        q: { en: "What is 3/4 as a decimal?", bn: "৩/৪ দশমিকে কত হয়?" },
        options: [
          { en: "0.25", bn: "০.২৫" },
          { en: "0.50", bn: "০.৫০" },
          { en: "0.75", bn: "০.৭৫" },
          { en: "0.80", bn: "০.৮০" },
        ],
        answerIndex: 2,
        why: { en: "Three quarters equals 0.75, or 75%!", bn: "চার ভাগের তিন ভাগ মানে ০.৭৫ বা ৭৫%!" },
      },
      {
        emoji: "¼",
        q: { en: "If you split a bar into 4 equal pieces and take 1, you have:", bn: "একটি বারকে ৪ ভাগ করে ১ ভাগ নিলে কত হবে?" },
        options: [
          { en: "1/4 (25%)", bn: "১/৪ (২৫%)" },
          { en: "1/2 (50%)", bn: "১/২ (৫০%)" },
          { en: "3/4 (75%)", bn: "৩/৪ (৭৫%)" },
          { en: "1/8 (12%)", bn: "১/৮ (১২%)" },
        ],
        answerIndex: 0,
        why: { en: "1 out of 4 equal pieces is one quarter (1/4 = 25%).", bn: "৪টি সমান ভাগের ১টি মানে এক-চতুর্থাংশ (১/৪ = ২৫%)।" },
      },
    ],
  },
  {
    id: "rockets",
    emoji: "🚀",
    accent: "from-orange-500/35 via-indigo-950/35 to-rose-500/25",
    title: { en: "Rockets & Launchpad", bn: "রকেট ও উৎক্ষেপণ", ar: "الصواريخ ومنصة الإطلاق", hi: "रॉकेट और लॉन्चपैड", ur: "راکٹ اور لانچ پیڈ", es: "Cohetes", fr: "Fusées" },
    tagline: { en: "Inspect every stage of a real rocket and launch it into space!", bn: "রকেটের প্রতিটি অংশ চেনো এবং মহাকাশে উৎক্ষেপণ করো!", ar: "تعرّف على أجزاء الصاروخ وأطلقه إلى الفضاء!", hi: "रॉकेट के हर हिस्से को जानो और अंतरिक्ष में लॉन्च करो!", ur: "راکٹ کے ہر حصے کو جانیں اور خلا میں لانچ کریں!", es: "¡Explora cada etapa de un cohete y lánzalo!", fr: "Explore chaque étage d'une fusée et lance-la !" },
    question: { en: "How do rockets reach outer space?", bn: "রকেট কীভাবে মহাকাশে পৌঁছায়?", ar: "كيف تصل الصواريخ إلى الفضاء؟", hi: "रॉकेट अंतरिक्ष में कैसे पहुँचते हैं?", ur: "راکٹ خلا میں کیسے پہنچتے ہیں؟", es: "¿Cómo llegan los cohetes al espacio?", fr: "Comment les fusées atteignent-elles l'espace ?" },
    intro: { en: "Rockets push hot gas downward very fast, lifting heavy capsules high above Earth. Tap each part, then press Launch!", bn: "রকেট নিচে প্রচণ্ড বেগে গরম গ্যাস ছাড়ে, ফলে তা আকাশে উঠে যায়। প্রতিটি অংশ দেখে 'উৎক্ষেপণ!' বোতামে চাপো!" },
    quiz: [
      { emoji: "🧑‍🚀", q: { en: "Where do astronauts ride during launch?", bn: "উৎক্ষেপণের সময় মহাকাশচারীরা কোথায় বসেন?" }, options: [{ en: "Crew Capsule", bn: "ক্যাপসুল" }, { en: "Engine Nozzle", bn: "ইঞ্জিন" }, { en: "Grid Fins", bn: "ফিন" }, { en: "Launch Tower", bn: "লঞ্চ টাওয়ার" }], answerIndex: 0, why: { en: "The capsule protects astronauts and brings them safely back to Earth.", bn: "ক্যাপসুল মহাকাশচারীদের নিরাপদে রাখে এবং পৃথিবীতে ফিরিয়ে আনে।" } },
      { emoji: "🔥", q: { en: "Which direction do rocket engines push exhaust gas?", bn: "রকেটের ইঞ্জিন কোন দিকে গরম গ্যাস ছাড়ে?" }, options: [{ en: "Downward", bn: "নিচের দিকে" }, { en: "Upward", bn: "ওপরের দিকে" }, { en: "Only sideways", bn: "শুধু পাশে" }, { en: "Nowhere", bn: "কোথাও না" }], answerIndex: 0, why: { en: "Pushing gas downward creates an equal upward force (thrust)!", bn: "নিচের দিকে গ্যাস ছাড়লে রকেটের ওপরের দিকে ধাক্কা (থ্রাস্ট) তৈরি হয়!" } },
      { emoji: "📐", q: { en: "What helps steer and steady a rocket?", bn: "রকেটকে সোজা রাখতে ও পথ দেখাতে কী সাহায্য করে?" }, options: [{ en: "Fins", bn: "পাখনা (ফিন)" }, { en: "Mirrors", bn: "আয়না" }, { en: "Wheels", bn: "চাকা" }, { en: "Parachutes only", bn: "শুধু প্যারাশুট" }], answerIndex: 0, why: { en: "Fins keep the rocket balanced as it flies through air.", bn: "বাতাসের মধ্য দিয়ে ওড়ার সময় ফিন রকেটকে ভারসাম্যে রাখে।" } },
    ],
  },
  {
    id: "maps",
    emoji: "🗺️",
    accent: "from-teal-500/35 via-sky-950/35 to-emerald-400/20",
    title: { en: "Globe & World Map", bn: "গ্লোব ও মানচিত্র", ar: "الكرة الأرضية والخريطة", hi: "ग्लोब और विश्व मानचित्र", ur: "گلوب اور دنیا کا نقشہ", es: "Globo y mapa", fr: "Globe et carte" },
    tagline: { en: "Switch between a 3D spinning globe and a flat map of continents.", bn: "৩ডি গ্লোব থেকে চ্যাপ্টা মানচিত্রে বদলে মহাদেশগুলো চেনো।", ar: "بدّل بين الكرة الأرضية ثلاثية الأبعاد والخريطة المسطحة.", hi: "3D ग्लोब और समतल नक्शे के बीच बदलकर महाद्वीप जानें।", ur: "تھری ڈی گلوب اور ہموار نقشے میں بدل کر براعظم جانیں۔", es: "Cambia entre el globo 3D y un mapa plano.", fr: "Passe du globe 3D à une carte plate des continents." },
    question: { en: "How does a round Earth become a flat map?", bn: "গোল পৃথিবী কীভাবে চ্যাপ্টা মানচিত্রে পরিণত হয়?", ar: "كيف تتحول الأرض الكروية إلى خريطة مسطحة؟", hi: "गोल पृथ्वी समतल मानचित्र कैसे बनती है?", ur: "گول زمین ہموار نقشہ کیسے بنتی ہے؟", es: "¿Cómo se convierte una Tierra redonda en mapa plano?", fr: "Comment une Terre ronde devient-elle une carte plate ?" },
    intro: { en: "Earth is a 3D sphere, and flattening it onto paper lets us see every continent at once!", bn: "পৃথিবী একটি গোলক; কাগজে ছড়িয়ে দিলে আমরা সব মহাদেশ একসাথে দেখতে পাই!" },
    quiz: [
      { emoji: "🐅", q: { en: "Which continent is the largest and home to Bangladesh?", bn: "কোনটি সবচেয়ে বড় মহাদেশ এবং বাংলাদেশ কোথায় অবস্থিত?" }, options: [{ en: "Asia", bn: "এশিয়া" }, { en: "Europe", bn: "ইউরোপ" }, { en: "Australia", bn: "অস্ট্রেলিয়া" }, { en: "Africa", bn: "আফ্রিকা" }], answerIndex: 0, why: { en: "Asia is the largest continent on Earth.", bn: "এশিয়া পৃথিবীর সবচেয়ে বড় মহাদেশ।" } },
      { emoji: "🦘", q: { en: "Which is the smallest continent?", bn: "কোনটি সবচেয়ে ছোট মহাদেশ?" }, options: [{ en: "Australia", bn: "অস্ট্রেলিয়া" }, { en: "Asia", bn: "এশিয়া" }, { en: "Africa", bn: "আফ্রিকা" }, { en: "North America", bn: "উত্তর আমেরিকা" }], answerIndex: 0, why: { en: "Australia is the smallest continent, famous for kangaroos!", bn: "অস্ট্রেলিয়া সবচেয়ে ছোট মহাদেশ, ক্যাঙ্গারুর জন্য বিখ্যাত!" } },
      { emoji: "🦁", q: { en: "Where are the Sahara Desert and Nile River?", bn: "সাহারা মরুভূমি ও নীল নদ কোথায় অবস্থিত?" }, options: [{ en: "Africa", bn: "আফ্রিকা" }, { en: "Europe", bn: "ইউরোপ" }, { en: "Australia", bn: "অস্ট্রেলিয়া" }, { en: "South America", bn: "দক্ষিণ আমেরিকা" }], answerIndex: 0, why: { en: "Both the Sahara and the Nile are in Africa.", bn: "সাহারা মরুভূমি ও নীল নদ উভয়ই আফ্রিকায়।" } },
    ],
  },
  {
    id: "gears",
    emoji: "⚙️",
    accent: "from-amber-500/35 via-slate-900/35 to-sky-500/20",
    title: { en: "How Gears Work", bn: "গিয়ার কীভাবে কাজ করে", ar: "كيف تعمل التروس", hi: "गियर कैसे काम करते हैं", ur: "گیئر کیسے کام کرتے ہیں", es: "Cómo funcionan los engranajes", fr: "Comment marchent les engrenages" },
    tagline: { en: "Change gear teeth to feel real speed vs. torque trade-offs!", bn: "গিয়ারের দাঁত বদলে গতি ও শক্তির (টর্ক) পার্থক্য হাতে-কলমে দেখো!", ar: "غيّر أسنان التروس لتشاهد السرعة والقوة.", hi: "गियर के दाँत बदलकर गति और ताकत का अंतर देखें।", ur: "گیئر کے دانت بدل کر رفتار اور طاقت کا فرق دیکھیں۔", es: "Cambia los dientes y mira la velocidad frente al torque.", fr: "Change les dents pour voir vitesse et couple." },
    question: { en: "Why do bicycles and cars need different gear sizes?", bn: "সাইকেল ও গাড়িতে ভিন্ন আকারের গিয়ার কেন লাগে?", ar: "لماذا تحتاج الدراجات والسيارات إلى تروس مختلفة؟", hi: "साइकिल और कारों को अलग-अलग गियर क्यों चाहिए?", ur: "سائیکل اور گاڑیوں کو مختلف گیئر کیوں چاہئیں؟", es: "¿Por qué los coches necesitan engranajes de varios tamaños?", fr: "Pourquoi faut-il différentes tailles d'engrenages ?" },
    intro: { en: "Small gear turning a big gear gives more strength (torque) for climbing hills; big gear turning a small gear gives more speed!", bn: "ছোট গিয়ার বড় গিয়ারকে ঘোরালে বেশি শক্তি (টর্ক) পাওয়া যায়; বড় গিয়ার ছোট গিয়ারকে ঘোরালে বেশি গতি পাওয়া যায়!" },
    quiz: [
      { emoji: "🔄", q: { en: "When two meshed gears touch, which way do they spin?", bn: "দুটি গিয়ার একে অপরের সাথে লাগানো থাকলে কোন দিকে ঘোরে?" }, options: [{ en: "Opposite directions", bn: "বিপরীত দিকে" }, { en: "Same direction", bn: "একই দিকে" }, { en: "They stop", bn: "থেমে যায়" }, { en: "Up and down", bn: "ওপর-নিচে" }], answerIndex: 0, why: { en: "Meshed teeth always turn the neighboring gear in the opposite direction!", bn: "দাঁতগুলো আটকে থাকার কারণে পাশের গিয়ার সবসময় উল্টো দিকে ঘোরে!" } },
      { emoji: "⛰️", q: { en: "To climb a steep hill with more strength, you want:", bn: "খাড়া পাহাড়ে উঠতে বেশি শক্তির জন্য কী দরকার?" }, options: [{ en: "Small gear driving a big gear", bn: "ছোট গিয়ার বড় গিয়ারকে ঘোরাবে" }, { en: "Big gear driving a tiny gear", bn: "বড় গিয়ার ছোট গিয়ারকে ঘোরাবে" }, { en: "No gears", bn: "কোনো গিয়ার না" }, { en: "Square wheels", bn: "চারকোনা চাকা" }], answerIndex: 0, why: { en: "A larger output gear multiplies torque to make climbing easier.", bn: "বড় আউটপুট গিয়ার শক্তি (টর্ক) বাড়িয়ে দেয়।" } },
      { emoji: "🏎️", q: { en: "For top speed on a flat road, you want:", bn: "সমান রাস্তায় বেশি গতির জন্য কী দরকার?" }, options: [{ en: "Big gear driving a smaller gear", bn: "বড় গিয়ার ছোট গিয়ারকে ঘোরাবে" }, { en: "Small gear driving a huge gear", bn: "ছোট গিয়ার বিশাল গিয়ারকে ঘোরাবে" }, { en: "One gear stuck", bn: "আটকানো গিয়ার" }, { en: "Only brakes", bn: "শুধু ব্রেক" }], answerIndex: 0, why: { en: "Each turn of the big gear spins the small gear multiple times!", bn: "বড় গিয়ার একবার ঘুরলেই ছোট গিয়ার অনেকবার ঘুরে যায়!" } },
    ],
  },
  {
    id: "engine",
    emoji: "🔥",
    accent: "from-orange-500/30 via-slate-900/40 to-amber-500/20",
    title: { en: "How an Engine Works", bn: "ইঞ্জিন কীভাবে কাজ করে", ar: "كيف يعمل المحرك", hi: "इंजन कैसे काम करता है", ur: "انجن کیسے کام کرتا ہے", es: "Cómo funciona un motor", fr: "Comment marche un moteur" },
    tagline: { en: "Watch a real 4-stroke piston cycle: Intake, Compress, Power, Exhaust.", bn: "৪-স্ট্রোক ইঞ্জিনের পিস্টন কীভাবে শক্তি বানায় তা জীবন্ত দেখো।", ar: "شاهد دورة المحرك رباعي الأشواط داخل الأسطوانة.", hi: "असली 4-स्ट्रोक इंजन चक्र लाइव देखें।", ur: "4-اسٹروک انجن کا پسٹن چکر لائیو دیکھیں۔", es: "Mira el ciclo de 4 tiempos en vivo.", fr: "Observe le cycle 4 temps d'un moteur en direct." },
    question: { en: "How does a car engine turn fuel into motion?", bn: "গাড়ির ইঞ্জিন কীভাবে জ্বালানিকে গতিতে বদলায়?", ar: "كيف يحول محرك السيارة الوقود إلى حركة؟", hi: "कार का इंजन ईंधन को गति में कैसे बदलता है?", ur: "کار کا انجن ایندھن کو حرکت میں کیسے بدلتا ہے؟", es: "¿Cómo convierte un motor el combustible en movimiento?", fr: "Comment un moteur transforme-t-il le carburant en mouvement ?" },
    intro: { en: "Inside each cylinder, a piston moves up and down in four rhythmic beats — turning tiny sparks into spinning wheels!", bn: "সিলিন্ডারের ভেতর পিস্টন ৪টি ছন্দে ওঠানামা করে — ছোট স্ফুলিঙ্গ থেকে গাড়ির চাকা ঘোরায়!" },
    quiz: [
      { emoji: "⚡", q: { en: "Which stroke creates the push that turns the wheels?", bn: "কোন স্ট্রোক চাকা ঘোরানোর আসল শক্তি দেয়?" }, options: [{ en: "Power stroke", bn: "পাওয়ার স্ট্রোক" }, { en: "Intake stroke", bn: "ইনটেক স্ট্রোক" }, { en: "Exhaust stroke", bn: "এক্সহস্ট স্ট্রোক" }, { en: "Rest stroke", bn: "বিশ্রাম স্ট্রোক" }], answerIndex: 0, why: { en: "The spark ignites the compressed gas during the Power stroke.", bn: "পাওয়ার স্ট্রোকে স্পার্ক প্লাগের আগুনে গ্যাস পিস্টনকে জোরে নিচে ঠেলে দেয়।" } },
      { emoji: "🔄", q: { en: "What turns the piston's up-and-down motion into spinning motion?", bn: "পিস্টনের ওঠানামা গতিকে কে ঘূর্ণন গতিতে বদলায়?" }, options: [{ en: "Crankshaft", bn: "ক্র্যাঙ্কশ্যাফ্ট" }, { en: "Steering wheel", bn: "স্টিয়ারিং হুইল" }, { en: "Bumper", bn: "বাম্পার" }, { en: "Seatbelt", bn: "সিটবেল্ট" }], answerIndex: 0, why: { en: "The connecting rod and crankshaft convert linear motion to rotation!", bn: "কানেক্টিং রড ও ক্র্যাঙ্কশ্যাফ্ট সোজা গতিকে ঘূর্ণন গতিতে বদলে দেয়।" } },
      { emoji: "💨", q: { en: "What happens during the Exhaust stroke?", bn: "এক্সহস্ট স্ট্রোকে কী ঘটে?" }, options: [{ en: "Used gas is pushed out", bn: "ব্যবহৃত ধোঁয়া বের করে দেয়" }, { en: "New fuel enters", bn: "নতুন জ্বালানি ঢোকে" }, { en: "Spark fires", bn: "আগুন জ্বলে" }, { en: "Car parks", bn: "গাড়ি থামে" }], answerIndex: 0, why: { en: "The piston rises to clear the cylinder for the next fresh cycle.", bn: "পিস্টন ওপরে উঠে পরের চক্রের জন্য সিলিন্ডার পরিষ্কার করে।" } },
    ],
  },
  {
    id: "car-builder",
    emoji: "🚗",
    accent: "from-sky-500/35 via-indigo-900/35 to-emerald-400/25",
    title: { en: "Car Assembly Studio", bn: "গাড়ি তৈরির ওয়ার্কশপ", ar: "ورشة تركيب السيارات", hi: "कार असेंबली स्टूडियो", ur: "کار اسمبلی اسٹوڈیو", es: "Taller de coches 3D", fr: "Atelier auto 3D" },
    tagline: { en: "Build your own 3D car with EV, Hybrid, V4 or V8 engines & gears!", bn: "ইঞ্জিন, গিয়ার, চাকা ও রঙ বেছে নিজের ৩ডি গাড়ি বানাও!", ar: "صمّم سيارتك ثلاثية الأبعاد باختيار المحرك والتروس والعجلات.", hi: "इंजन, गियर और पहिए चुनकर अपनी 3D कार बनाएँ।", ur: "انجن، گیئر اور پہیے چن کر اپنی تھری ڈی کار بنائیں۔", es: "Construye tu coche 3D con motores y cajas de cambio.", fr: "Assemble ta propre voiture 3D avec moteur et boîte de vitesses." },
    question: { en: "How do body shape, engine, and gears affect a car?", bn: "বডি, ইঞ্জিন আর গিয়ার কীভাবে গাড়ির গতি ও দক্ষতা বদলায়?", ar: "كيف يؤثر الهيكل والمحرك والتروس على أداء السيارة؟", hi: "बॉडी, इंजन और गियर कार के प्रदर्शन को कैसे बदलते हैं?", ur: "باڈی، انجن اور گیئر گاڑی کی کارکردگی کیسے بدلتے ہیں؟", es: "¿Cómo afectan el diseño, el motor y los engranajes?", fr: "Comment carrosserie, moteur et vitesses changent-ils la voiture ?" },
    intro: { en: "Mix and match body styles, engines, gearboxes, tires, and paint — then watch top speed, acceleration, and eco efficiency change live!", bn: "ইঞ্জিন, গিয়ারবক্স, চাকা আর রঙ বদলে দেখো সর্বোচ্চ গতি ও দক্ষতা কীভাবে সাথে সাথে বদলে যায়!" },
    quiz: [
      { emoji: "⚡", q: { en: "Which engine type is the cleanest & most efficient?", bn: "কোন ইঞ্জিনটি সবচেয়ে পরিবেশবান্ধব ও দক্ষ?" }, options: [{ en: "Electric (EV)", bn: "ইলেকট্রিক (EV)" }, { en: "V8 Muscle", bn: "V8 মাসল" }, { en: "Heavy Steam", bn: "ভারী বাষ্পীয়" }, { en: "None", bn: "কোনোটি না" }], answerIndex: 0, why: { en: "Electric motors convert almost all stored energy directly into motion with zero tailpipe smoke!", bn: "ইলেকট্রিক মোটর ধোঁয়া ছাড়াই প্রায় সব বিদ্যুৎ শক্তিকে গতিতে বদলে দেয়।" } },
      { emoji: "🏎️", q: { en: "Which body shape slices through air the best?", bn: "কোন গাড়ির আকার বাতাসকে সবচেয়ে সহজে কেটে চলে?" }, options: [{ en: "Low Sport Coupe", bn: "নিচু স্পোর্টস কার" }, { en: "Tall Box Pickup", bn: "উঁচু পিকআপ" }, { en: "Giant Bus", bn: "বিশাল বাস" }, { en: "Brick", bn: "ইটের মতো" }], answerIndex: 0, why: { en: "Aerodynamic low shapes reduce wind drag for faster, smoother driving!", bn: "নিচু ও মসৃণ আকার বাতাসের বাধা কমিয়ে দেয়।" } },
      { emoji: "🛞", q: { en: "Which tires are best for muddy forest tracks?", bn: "কাদা বা উঁচুনিচু রাস্তার জন্য কোন চাকা সবচেয়ে ভালো?" }, options: [{ en: "Wide Off-Road tires", bn: "অফ-রোড চাকা" }, { en: "Smooth thin wheels", bn: "পাতলা মসৃণ চাকা" }, { en: "No tires", bn: "চাকা ছাড়া" }, { en: "Glass wheels", bn: "কাঁচের চাকা" }], answerIndex: 0, why: { en: "Rugged off-road tires give better grip on dirt, mud, and rocks!", bn: "অফ-রোড চাকা মাটি ও পাথরের রাস্তায় ভালো গ্রিপ দেয়।" } },
    ],
  },
];

export type PlanetId =
  | "sun"
  | "mercury"
  | "venus"
  | "earth"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";

export type PlanetSpec = {
  id: PlanetId;
  emoji: string;
  name: Localized;
  color: string;
  radius: number;
  orbit: number;
  speed: number;
  tilt: number;
  spinSpeed: number;
  hasRing?: boolean;
  ringInner?: number;
  ringOuter?: number;
  hasMoon?: boolean;
  tagline: Localized;
  facts: { en: string[]; bn: string[] } & Partial<Record<ExploreLang, string[]>>;
  stats: {
    day: Localized;
    year: Localized;
    distance: Localized;
    moons: string;
  };
};

export const PLANETS: PlanetSpec[] = [
  {
    id: "sun",
    emoji: "☀️",
    name: { en: "Sun", bn: "সূর্য", ar: "الشمس", hi: "सूर्य", ur: "سورج", es: "Sol", fr: "Soleil" },
    color: "#ffd34d",
    radius: 3.1,
    orbit: 0,
    speed: 0,
    tilt: 0.12,
    spinSpeed: 0.12,
    tagline: { en: "Our glowing star", bn: "আমাদের জ্বলন্ত নক্ষত্র" },
    facts: {
      en: [
        "The Sun is a huge ball of hot glowing gas — a star!",
        "Its light takes about 8 minutes to reach Earth.",
        "Over one million Earths could fit inside the Sun.",
      ],
      bn: [
        "সূর্য উত্তপ্ত জ্বলন্ত গ্যাসের এক বিশাল গোলক — একটি নক্ষত্র!",
        "সূর্যের আলো পৃথিবীতে পৌঁছাতে প্রায় ৮ মিনিট সময় লাগে।",
        "সূর্যের ভেতর দশ লাখেরও বেশি পৃথিবী ঢুকে যেতে পারে।",
      ],
    },
    stats: { day: { en: "~25 days", bn: "~২৫ দিন" }, year: { en: "—", bn: "—" }, distance: { en: "Center", bn: "কেন্দ্রে" }, moons: "0" },
  },
  {
    id: "mercury",
    emoji: "🪨",
    name: { en: "Mercury", bn: "বুধ", ar: "عطارد", hi: "बुध", ur: "عطارد", es: "Mercurio", fr: "Mercure" },
    color: "#a8a29e",
    radius: 0.48,
    orbit: 5.5,
    speed: 1.6,
    tilt: 0.03,
    spinSpeed: 0.25,
    tagline: { en: "Smallest & fastest planet", bn: "সবচেয়ে ছোট ও দ্রুত গ্রহ" },
    facts: {
      en: ["Mercury zips around the Sun faster than any other planet.", "It is covered in craters, a bit like our Moon.", "Days are super hot, nights are freezing cold!"],
      bn: ["সব গ্রহের চেয়ে বুধ সবচেয়ে দ্রুত সূর্যের চারপাশে ঘোরে।", "এর গায়ে আমাদের চাঁদের মতো অনেক গর্ত আছে।", "দিনে ভীষণ গরম, আর রাতে বরফের মতো ঠান্ডা!"],
    },
    stats: { day: { en: "59 days", bn: "৫৯ দিন" }, year: { en: "88 days", bn: "৮৮ দিন" }, distance: { en: "58M km", bn: "৫.৮ কোটি কিমি" }, moons: "0" },
  },
  {
    id: "venus",
    emoji: "🟡",
    name: { en: "Venus", bn: "শুক্র", ar: "الزهرة", hi: "शुक्र", ur: "زہرہ", es: "Venus", fr: "Vénus" },
    color: "#eab308",
    radius: 0.78,
    orbit: 7.8,
    speed: 1.18,
    tilt: 3.09,
    spinSpeed: -0.1,
    tagline: { en: "Hottest bright planet", bn: "সবচেয়ে উজ্জ্বল ও গরম গ্রহ" },
    facts: {
      en: ["Thick golden clouds trap heat, making Venus the hottest planet.", "It shines so brightly we call it the Morning or Evening Star.", "Venus spins backwards compared to most planets!"],
      bn: ["ঘন সোনালি মেঘ তাপ আটকে রাখায় শুক্র সবচেয়ে গরম গ্রহ।", "এটি এত উজ্জ্বল যে একে শুকতারা বা সন্ধ্যাতারা বলা হয়।", "বেশিরভাগ গ্রহের উল্টো দিকে ঘোরে শুক্র!"],
    },
    stats: { day: { en: "243 days", bn: "২৪৩ দিন" }, year: { en: "225 days", bn: "২২৫ দিন" }, distance: { en: "108M km", bn: "১০.৮ কোটি কিমি" }, moons: "0" },
  },
  {
    id: "earth",
    emoji: "🌍",
    name: { en: "Earth", bn: "পৃথিবী", ar: "الأرض", hi: "पृथ्वी", ur: "زمین", es: "Tierra", fr: "Terre" },
    color: "#38bdf8",
    radius: 0.88,
    orbit: 10.6,
    speed: 1.0,
    tilt: 0.41,
    spinSpeed: 0.8,
    hasMoon: true,
    tagline: { en: "Our living blue home", bn: "আমাদের জীবন্ত নীল ঘর" },
    facts: {
      en: ["Earth is the only known planet with liquid oceans and life.", "Its air blanket protects us and keeps temperatures gentle.", "It has one faithful Moon that lights our night sky."],
      bn: ["পৃথিবীই একমাত্র জানা গ্রহ যেখানে মহাসাগর ও প্রাণ আছে।", "এর বায়ুমণ্ডল আমাদের রক্ষা করে এবং তাপমাত্রা আরামদায়ক রাখে।", "এর একটি সুন্দর চাঁদ আছে, যা রাতের আকাশ আলোকিত করে।"],
    },
    stats: { day: { en: "24 hours", bn: "২৪ ঘণ্টা" }, year: { en: "365 days", bn: "৩৬৫ দিন" }, distance: { en: "150M km", bn: "১৫ কোটি কিমি" }, moons: "1" },
  },
  {
    id: "mars",
    emoji: "🔴",
    name: { en: "Mars", bn: "মঙ্গল", ar: "المريخ", hi: "मंगल", ur: "مریخ", es: "Marte", fr: "Mars" },
    color: "#ef4444",
    radius: 0.62,
    orbit: 13.4,
    speed: 0.78,
    tilt: 0.44,
    spinSpeed: 0.76,
    tagline: { en: "The dusty Red Planet", bn: "ধুলোময় লাল গ্রহ" },
    facts: {
      en: ["Iron rust in its soil gives Mars its famous red glow.", "It has the tallest volcano in the solar system — Olympus Mons!", "Robots called rovers are exploring Mars right now."],
      bn: ["মাটিতে লোহার মরিচা থাকায় মঙ্গলকে লাল দেখায়।", "সৌরজগতের সবচেয়ে উঁচু আগ্নেয়গিরি 'অলিম্পাস মনস' এখানেই!", "এখন রোবট রোভার মঙ্গলের মাটি ঘুরে দেখছে।"],
    },
    stats: { day: { en: "24.6 hours", bn: "২৪.৬ ঘণ্টা" }, year: { en: "687 days", bn: "৬৮৭ দিন" }, distance: { en: "228M km", bn: "২২.৮ কোটি কিমি" }, moons: "2" },
  },
  {
    id: "jupiter",
    emoji: "🟠",
    name: { en: "Jupiter", bn: "বৃহস্পতি", ar: "المشتري", hi: "बृहस्पति", ur: "مشتری", es: "Júpiter", fr: "Jupiter" },
    color: "#f59e0b",
    radius: 1.95,
    orbit: 18.0,
    speed: 0.48,
    tilt: 0.05,
    spinSpeed: 1.6,
    tagline: { en: "The giant gas king", bn: "সবচেয়ে বড় গ্যাসের গ্রহ" },
    facts: {
      en: ["Jupiter is the biggest planet — bigger than all others combined!", "The Great Red Spot is a giant storm bigger than Earth.", "It spins so fast that one day lasts under 10 hours."],
      bn: ["বৃহস্পতি সবচেয়ে বড় গ্রহ — বাকি সব গ্রহের চেয়েও বড়!", "এর 'গ্রেট রেড স্পট' হলো পৃথিবীর চেয়েও বড় একটি ঝড়।", "এটি এত দ্রুত ঘোরে যে এখানে একদিন ১০ ঘণ্টারও কম!"],
    },
    stats: { day: { en: "10 hours", bn: "১০ ঘণ্টা" }, year: { en: "12 years", bn: "১২ বছর" }, distance: { en: "778M km", bn: "৭৭.৮ কোটি কিমি" }, moons: "95" },
  },
  {
    id: "saturn",
    emoji: "🪐",
    name: { en: "Saturn", bn: "শনি", ar: "زحل", hi: "शनि", ur: "زحل", es: "Saturno", fr: "Saturne" },
    color: "#facc15",
    radius: 1.62,
    orbit: 23.4,
    speed: 0.36,
    tilt: 0.47,
    spinSpeed: 1.45,
    hasRing: true,
    ringInner: 2.05,
    ringOuter: 3.45,
    tagline: { en: "Jewel of the rings", bn: "বলয়ের রাণী গ্রহ" },
    facts: {
      en: ["Saturn's stunning rings are made of sparkling ice and rock.", "It is so light that if you had a giant bathtub, it would float!", "Its largest moon, Titan, has thick orange clouds."],
      bn: ["শনির অসাধারণ বলয়গুলো ঝিকমিকে বরফ ও পাথরে তৈরি।", "এটি এত হালকা যে বিশাল পানির পাত্রে রাখলে ভেসে থাকবে!", "এর সবচেয়ে বড় চাঁদ টাইটানে ঘন কমলা মেঘ আছে।"],
    },
    stats: { day: { en: "10.7 hours", bn: "১০.৭ ঘণ্টা" }, year: { en: "29 years", bn: "২৯ বছর" }, distance: { en: "1.4B km", bn: "১৪০ কোটি কিমি" }, moons: "146" },
  },
  {
    id: "uranus",
    emoji: "🩵",
    name: { en: "Uranus", bn: "ইউরেনাস", ar: "أورانوس", hi: "अरुण", ur: "یورینس", es: "Urano", fr: "Uranus" },
    color: "#67e8f9",
    radius: 1.15,
    orbit: 28.0,
    speed: 0.26,
    tilt: 1.71,
    spinSpeed: -1.1,
    hasRing: true,
    ringInner: 1.48,
    ringOuter: 1.88,
    tagline: { en: "The sideways ice giant", bn: "কাত হয়ে ঘোরা বরফ-গ্রহ" },
    facts: {
      en: ["Uranus tilts completely on its side, rolling around the Sun!", "Methane gas gives it a calm pale-blue color.", "It is super cold and has faint, narrow rings."],
      bn: ["ইউরেনাস একপাশে পুরো কাত হয়ে সূর্যের চারপাশে গড়িয়ে চলে!", "মিথেন গ্যাসের কারণে এর রঙ শান্ত হালকা নীল।", "এটি খুব ঠান্ডা এবং এর সরু, হালকা বলয় আছে।"],
    },
    stats: { day: { en: "17 hours", bn: "১৭ ঘণ্টা" }, year: { en: "84 years", bn: "৮৪ বছর" }, distance: { en: "2.9B km", bn: "২৯০ কোটি কিমি" }, moons: "28" },
  },
  {
    id: "neptune",
    emoji: "🔵",
    name: { en: "Neptune", bn: "নেপচুন", ar: "نبتون", hi: "वरुण", ur: "نیپچون", es: "Neptuno", fr: "Neptune" },
    color: "#60a5fa",
    radius: 1.12,
    orbit: 32.0,
    speed: 0.2,
    tilt: 0.49,
    spinSpeed: 1.15,
    tagline: { en: "Windy deep-blue giant", bn: "ঝড়ো গাঢ়-নীল গ্রহ" },
    facts: {
      en: ["Neptune is the farthest planet from the Sun — dark and icy.", "It has the fastest supersonic winds in the solar system!", "One year on Neptune lasts 165 Earth years."],
      bn: ["নেপচুন সূর্য থেকে সবচেয়ে দূরের গ্রহ — অন্ধকার ও বরফে ঢাকা।", "এখানে সৌরজগতের সবচেয়ে তীব্র বাতাস বয়ে যায়!", "নেপচুনের এক বছর পৃথিবীর ১৬৫ বছরের সমান।"],
    },
    stats: { day: { en: "16 hours", bn: "১৬ ঘণ্টা" }, year: { en: "165 years", bn: "১৬৫ বছর" }, distance: { en: "4.5B km", bn: "৪৫০ কোটি কিমি" }, moons: "16" },
  },
];

export type ShapeId = "cube" | "sphere" | "cylinder" | "cone" | "pyramid" | "torus" | "prism";

export type ShapeSpec = {
  id: ShapeId;
  emoji: string;
  name: Localized;
  faces: string;
  edges: string;
  vertices: string;
  color: string;
  desc: Localized;
  examples: Localized;
};

export const SHAPES: ShapeSpec[] = [
  {
    id: "cube",
    emoji: "🎲",
    name: { en: "Cube", bn: "ঘনক", ar: "مكعب", hi: "घन", ur: "مکعب", es: "Cubo", fr: "Cube" },
    faces: "6",
    edges: "12",
    vertices: "8",
    color: "#4DA8DA",
    desc: { en: "Every face is an equal square, and every corner meets at a neat right angle.", bn: "এর ৬টি তলই সমান বর্গাকার, এবং প্রতিটি কোণ সমকোণে মিলিত হয়।" },
    examples: { en: "Dice, gift box, Rubik's cube", bn: "ছক্কার গুটি, উপহারের বাক্স, রুবিকস কিউব" },
  },
  {
    id: "sphere",
    emoji: "⚽",
    name: { en: "Sphere", bn: "গোলক", ar: "كرة", hi: "गोला", ur: "گولا", es: "Esfera", fr: "Sphère" },
    faces: "1*",
    edges: "0",
    vertices: "0",
    color: "#F0A54B",
    desc: { en: "Perfectly round in every direction! It rolls smoothly and has no corners.", bn: "সব দিক থেকে একদম গোল! এটি সহজে গড়িয়ে চলে এবং কোনো কোণ নেই।" },
    examples: { en: "Football, globe, orange", bn: "ফুটবল, গ্লোব, কমলা" },
  },
  {
    id: "cylinder",
    emoji: "🥫",
    name: { en: "Cylinder", bn: "বেলন", ar: "أسطوانة", hi: "बेलन", ur: "بیلن", es: "Cilindro", fr: "Cylindre" },
    faces: "3",
    edges: "2",
    vertices: "0",
    color: "#45C49E",
    desc: { en: "Two flat circular ends joined by one smooth curved wall.", bn: "দুই পাশে দুটি গোল তল আর মাঝে একটি মসৃণ বাঁকা দেয়াল।" },
    examples: { en: "Tin can, drum, water bottle", bn: "টিনের কৌটা, ঢোল, পানির বোতল" },
  },
  {
    id: "cone",
    emoji: "🍦",
    name: { en: "Cone", bn: "শঙ্কু", ar: "مخروط", hi: "शंकु", ur: "مخروط", es: "Cono", fr: "Cône" },
    faces: "2",
    edges: "1",
    vertices: "1",
    color: "#EC7D88",
    desc: { en: "A flat circular base that smoothly narrows up to a single pointy tip.", bn: "নিচে একটি গোল তল, যা ওপরে গিয়ে একটি সূঁচালো বিন্দুতে মিলেছে।" },
    examples: { en: "Ice-cream cone, party hat", bn: "আইসক্রিম কোণ, জন্মদিনের টুপি" },
  },
  {
    id: "pyramid",
    emoji: "🔺",
    name: { en: "Pyramid", bn: "পিরামিড", ar: "هرم", hi: "पिरामिड", ur: "اہرام", es: "Pirámide", fr: "Pyramide" },
    faces: "5",
    edges: "8",
    vertices: "5",
    color: "#F2C957",
    desc: { en: "A square base with four triangle walls that meet at the top peak.", bn: "নিচে বর্গাকার তল এবং চারটি ত্রিভুজাকার দেয়াল ওপরে এক চূড়ায় মিলেছে।" },
    examples: { en: "Egypt's pyramids, tent", bn: "মিশরের পিরামিড, তাঁবু" },
  },
  {
    id: "prism",
    emoji: "⛺",
    name: { en: "Triangular Prism", bn: "ত্রিভুজ প্রিজম", ar: "منشور ثلاثي", hi: "त्रिकोणीय प्रिज्म", ur: "مثلث منشور", es: "Prisma triangular", fr: "Prisme triangulaire" },
    faces: "5",
    edges: "9",
    vertices: "6",
    color: "#9B8AF0",
    desc: { en: "Two triangle ends connected by three rectangular sides.", bn: "দুই পাশে দুটি ত্রিভুজ এবং মাঝে তিনটি আয়তাকার তল।" },
    examples: { en: "Camping tent, glass prism, roof", bn: "তাঁবু, কাঁচের প্রিজম, বাড়ির চাল" },
  },
  {
    id: "torus",
    emoji: "🍩",
    name: { en: "Torus", bn: "বলয় (ডোনাট)", ar: "حلقة", hi: "टोरस", ur: "حلقہ", es: "Toro", fr: "Tore" },
    faces: "1*",
    edges: "0",
    vertices: "0",
    color: "#E87FB3",
    desc: { en: "A ring-like 3D shape with a hole right through the middle.", bn: "মাঝখানে ছিদ্র থাকা আংটি বা ডোনাটের মতো গোল ৩ডি আকৃতি।" },
    examples: { en: "Donut, swim ring, bangle", bn: "ডোনাট, সাঁতারের রিং, চুড়ি" },
  },
];

export function moonPhaseInfo(angleRad: number): {
  name: Localized;
  illumination: number;
  emoji: string;
} {
  const norm = (((angleRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2);
  const illumination = Math.round(((1 - Math.cos(norm * Math.PI * 2)) / 2) * 100);
  if (norm < 0.06 || norm >= 0.94)
    return { name: { en: "New Moon", bn: "অমাবস্যা", ar: "محاق", hi: "अमावस्या", ur: "نیا چاند", es: "Luna nueva", fr: "Nouvelle lune" }, illumination, emoji: "🌑" };
  if (norm < 0.21)
    return { name: { en: "Waxing Crescent", bn: "শুক্ল বাঁকা চাঁদ", ar: "هلال متزايد", hi: "शुक्ल पक्ष चाँद", ur: "بڑھتا ہلال", es: "Cuarto creciente", fr: "Premier croissant" }, illumination, emoji: "🌒" };
  if (norm < 0.30)
    return { name: { en: "First Quarter", bn: "প্রথম অর্ধচন্দ্র", ar: "التربيع الأول", hi: "प्रथम चतुर्थांश", ur: "پہلی تہائی", es: "Cuarto creciente", fr: "Premier quartier" }, illumination, emoji: "🌓" };
  if (norm < 0.45)
    return { name: { en: "Waxing Gibbous", bn: "শুক্ল বড় চাঁদ", ar: "أحدب متزايد", hi: "शुक्ल बड़ा चाँद", ur: "بڑھتا چاند", es: "Gibosa creciente", fr: "Gibbeuse croissante" }, illumination, emoji: "🌔" };
  if (norm < 0.56)
    return { name: { en: "Full Moon", bn: "পূর্ণিমা", ar: "بدر", hi: "पूर्णिमा", ur: "پورا چاند", es: "Luna llena", fr: "Pleine lune" }, illumination, emoji: "🌕" };
  if (norm < 0.71)
    return { name: { en: "Waning Gibbous", bn: "কৃষ্ণ বড় চাঁদ", ar: "أحدب متناقص", hi: "कृष्ण बड़ा चाँद", ur: "گھٹتا چاند", es: "Gibosa menguante", fr: "Gibbeuse décroissante" }, illumination, emoji: "🌖" };
  if (norm < 0.80)
    return { name: { en: "Last Quarter", bn: "শেষ অর্ধচন্দ্র", ar: "التربيع الأخير", hi: "अंतिम चतुर्थांश", ur: "آخری تہائی", es: "Cuarto menguante", fr: "Dernier quartier" }, illumination, emoji: "🌗" };
  return { name: { en: "Waning Crescent", bn: "কৃষ্ণ বাঁকা চাঁদ", ar: "هلال متناقص", hi: "कृष्ण पक्ष चाँद", ur: "گھٹتا ہلال", es: "Luna menguante", fr: "Dernier croissant" }, illumination, emoji: "🌘" };
}
