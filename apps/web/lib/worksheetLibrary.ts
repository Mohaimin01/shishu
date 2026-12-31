"use client";

import type { PreschoolLang, PreschoolLocalized } from "@/lib/preschoolI18n";
import {
  PRESCHOOL_ARABIC_ALPHABET,
  PRESCHOOL_ENGLISH_ALPHABET,
  PRESCHOOL_NUMBERS_1_TO_20,
  PRESCHOOL_SHAPES_DATA,
  PRESCHOOL_COLORS_DATA,
  WORD_HUNT_BANKS,
  FILLER_BY_LANG,
  segmentGraphemes,
  type PreschoolShapeId,
  type PreschoolColorId,
} from "@/lib/preschoolData";

export type WorksheetCategoryId =
  | "english-alphabet"
  | "bangla-script"
  | "arabic-script"
  | "numbers-counting"
  | "word-search"
  | "cut-and-glue"
  | "drawing-coloring"
  | "patterns-logic"
  | "fine-motor"
  | "everyday-stem";

export type WorksheetDifficulty = "easy" | "medium" | "challenge";

export type WorksheetSubtype =
  // English / Bangla / Arabic
  | "en-trace"
  | "en-find"
  | "en-match-case"
  | "en-missing"
  | "en-sound"
  | "bn-trace"
  | "bn-group"
  | "bn-find"
  | "bn-missing"
  | "ar-trace"
  | "ar-pair"
  | "ar-find"
  | "ar-missing"
  | "ar-harakat"
  // Numbers & Counting
  | "num-trace"
  | "num-count-circle"
  | "num-count-match"
  | "num-missing"
  | "num-add"
  | "num-sub"
  | "num-compare"
  | "num-tenframe"
  // Word search
  | "word-search"
  // Cut & Glue
  | "cut-shapes"
  | "cut-animals"
  | "cut-size"
  | "cut-pattern"
  // Drawing & Coloring
  | "color-scene"
  | "trace-draw"
  | "color-by-num"
  | "symmetry-draw"
  // Patterns & Logic
  | "pattern-complete"
  | "odd-one-out"
  | "shadow-match"
  | "category-sort"
  // Fine Motor
  | "line-trace"
  | "maze"
  | "dot-to-dot"
  | "toddler-road"
  // Everyday STEM, Money & Routines
  | "stem-cycle"
  | "stem-money"
  | "stem-time"
  | "stem-habits";

export type WorksheetEntry = {
  id: string;
  category: WorksheetCategoryId;
  subtype: WorksheetSubtype;
  difficulty: WorksheetDifficulty;
  ageRange: "2-4" | "3-5" | "4-6" | "5-7";
  seed: number;
  index: number;
  hasAnswerKey: boolean;
  /** Primary short badge shown in cards (e.g. "A", "ক", "ب", "7", "AB") */
  badge: string;
  /** Accent hex color for library card header */
  accent: string;
  /** Title & instruction templates resolved in all 14 languages */
  title: PreschoolLocalized;
  instruction: PreschoolLocalized;
  guardianTip: PreschoolLocalized;
  /** Optional variant parameters consumed by MegaWorksheetSvg */
  paramA?: string | number;
  paramB?: string | number;
  paramC?: string | number;
};

export type WorksheetCategoryMeta = {
  id: WorksheetCategoryId;
  emoji: string;
  accent: string;
  bgClass: string;
  ringClass: string;
  label: PreschoolLocalized;
  shortDesc: PreschoolLocalized;
  guardianTip: PreschoolLocalized;
  linkedModule?: "letters" | "numbers" | "shapes" | "coloring" | "patterns" | "wordhunt";
};

function L14(
  en: string,
  bn: string,
  ar: string,
  hi: string,
  ur: string,
  es: string,
  fr: string,
  de: string,
  pt: string,
  ru: string,
  tr: string,
  id: string,
  zh: string,
  ja: string,
): PreschoolLocalized {
  return { en, bn, ar, hi, ur, es, fr, de, pt, ru, tr, id, zh, ja };
}

/** Deterministic PRNG (Mulberry32) so every worksheet ID renders identically everywhere. */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const rng = createSeededRng(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const WORKSHEET_CATEGORIES: WorksheetCategoryMeta[] = [
  {
    id: "english-alphabet",
    emoji: "🔤",
    accent: "#2A9D8F",
    bgClass: "bg-[#EFFAF7]",
    ringClass: "ring-[#2A9D8F]/35",
    linkedModule: "letters",
    label: L14("English Alphabet", "ইংরেজি বর্ণমালা", "الأبجدية الإنجليزية", "अंग्रेज़ी वर्णमाला", "انگریزی حروف", "Alfabeto inglés", "Alphabet anglais", "Englisches Alphabet", "Alfabeto inglês", "Английский алфавит", "İngilizce Alfabe", "Alfabet Inggris", "英文字母", "英語アルファベット"),
    shortDesc: L14("Tracing A–Z, letter hunt, matching & missing letters", "A–Z লেখা, বর্ণ খোঁজা, মিলানো ও ফাঁকা ঘর পূরণ", "تتبع الحروف والبحث والمطابقة", "A–Z लिखना, अक्षर खोज और मिलान", "A–Z ٹریسنگ، حروف کی تلاش اور ملاپ", "Trazo A–Z, buscar y unir letras", "Tracé A–Z, chasse et associations", "A–Z nachspuren, finden & zuordnen", "Traçar A–Z, encontrar e ligar", "Прописи A–Z, поиск и пары букв", "A–Z yazma, bulma ve eşleştirme", "Menebalkan A–Z, cari & cocokkan", "A–Z 描红、找字母与配对", "A–Z なぞり・さがし・つなぎ"),
    guardianTip: L14("Say the letter sound aloud together before tracing. Let your child trace once with a finger first.", "লেখার আগে অক্ষরের শব্দ একসাথে বলুন। প্রথমে আঙুল দিয়ে একবার অনুশীলন করতে দিন।", "انطق صوت الحرف معاً قبل التتبع، ودع طفلك يتتبعه بإصبعه أولاً.", "लिखने से पहले अक्षर की ध्वनि साथ बोलें। पहले उंगली से लिखने का अभ्यास कराएँ।", "لکھنے سے پہلے حرف کی آواز ساتھ بولیں۔ پہلے انگلی سے ٹریس کروائیں۔", "Pronuncien el sonido juntos antes de trazar. Primero practiquen con el dedo.", "Prononcez le son ensemble avant de tracer. Commencez avec le doigt.", "Sprecht den Laut gemeinsam vor dem Nachspuren. Erst mit dem Finger üben.", "Diga o som da letra junto antes de traçar. Comece passando o dedo.", "Произнесите звук вместе перед обводкой. Сначала проведите пальцем.", "Çizmeden önce harf sesini birlikte söyleyin. Önce parmakla deneyin.", "Ucapkan bunyi huruf bersama sebelum menebalkan. Mulai dengan jari.", "描红前先一起读出字母发音，先用手指描一遍。", "なぞる前に音を一緒に言ってみましょう。まず指でなぞります。"),
  },
  {
    id: "bangla-script",
    emoji: "অ",
    accent: "#6B9080",
    bgClass: "bg-[#F3FAF6]",
    ringClass: "ring-[#6B9080]/35",
    linkedModule: "letters",
    label: L14("Bangla Script", "বাংলা বর্ণমালা", "الحروف البنغالية", "बांग्ला वर्णमाला", "بنگلہ حروف", "Escritura bengalí", "Écriture bengali", "Bengalische Schrift", "Escrita bengali", "Бенгальский алфавит", "Bengalce Alfabe", "Huruf Bengali", "孟加拉语字母", "ベンガル文字"),
    shortDesc: L14("Full স্বরবর্ণ & ব্যঞ্জনবর্ণ tracing, groups & hunts", "সম্পূর্ণ স্বরবর্ণ ও ব্যঞ্জনবর্ণ লেখা, দল ও বর্ণ খোঁজা", "تتبع حروف البنغالية كاملة والبحث عنها", "सभी स्वर और व्यंजन का अभ्यास", "تمام حروف کی ٹریسنگ اور مشق", "Trazo completo de vocales y consonantes", "Tracé complet des voyelles et consonnes", "Alle Vokale & Konsonanten üben", "Traçado completo de vogais e consoantes", "Все гласные и согласные бенгали", "Tüm sesli ve sessiz harf alıştırmaları", "Latihan lengkap huruf vokal & konsonan", "完整元音与辅音描红练习", "母音・子音の全なぞり練習"),
    guardianTip: L14("Point to the top bar (মাত্রা) gently—Bangla letters love hanging cleanly from the line.", "উপরের মাত্রার দিকে আস্তে দেখান—বাংলা বর্ণগুলো মাত্রা থেকে সুন্দর করে ঝুলে থাকে।", "أشر بلطف إلى الخط العلوي (ماترا) فالحروف البنغالية تتدلى منه.", "ऊपर की रेखा (मात्रा) की ओर धीरे से इशारा करें—वर्ण उससे जुड़कर बनते हैं।", "اوپر والی لکیر (ماترا) کی طرف آہستہ سے اشارہ کریں۔", "Señalen la línea superior (matra): las letras bengalíes cuelgan de ella.", "Montrez doucement la barre du haut (matra) qui porte les lettres.", "Zeigen Sie auf die obere Linie (Matra), an der die Buchstaben hängen.", "Mostre a linha superior (matra) onde as letras se apoiam.", "Покажите верхнюю линию (матру), на которой держатся буквы.", "Harflerin üstündeki düz çizgiyi (matra) nazikçe gösterin.", "Tunjukkan garis atas (matra) tempat huruf Bengali menggantung.", "轻轻指出顶线（matra），孟加拉字母都整齐地挂在上面。", "上の線（マトラ）をやさしく指さして、ぶら下がる形を見せましょう。"),
  },
  {
    id: "arabic-script",
    emoji: "أ",
    accent: "#457B9D",
    bgClass: "bg-[#F0F7FF]",
    ringClass: "ring-[#457B9D]/35",
    linkedModule: "letters",
    label: L14("Arabic Script", "আরবি বর্ণমালা", "الحروف العربية", "अरबी वर्णमाला", "عربی حروف", "Escritura árabe", "Écriture arabe", "Arabische Schrift", "Escrita árabe", "Арабский алфавит", "Arapça Alfabe", "Huruf Arab", "阿拉伯语字母", "アラビア文字"),
    shortDesc: L14("All 28 letters أ–ي, RTL tracing, pairs & harakat", "সব ২৮টি আরবি বর্ণ أ–ي, ডান থেকে বামে লেখা ও হরকত", "جميع الحروف ٢٨ من أ إلى ي مع الحركات", "सभी 28 अक्षर أ–ي, लिखना व हरकत", "تمام 28 حروف أ–ي، ٹریسنگ اور حرکات", "Las 28 letras أ–ي de derecha a izquierda", "Les 28 lettres أ–ي de droite à gauche", "Alle 28 Buchstaben أ–ي rechts-nach-links", "Todas as 28 letras أ–ي da direita à esquerda", "Все 28 букв أ–ي справа налево", "Sağdan sola 28 Arapça harf و hareke", "28 huruf Arab أ–ي dari kanan ke kiri", "全部28个字母 أ–ي 从右到左描红", "全28文字 أ–ي の右から左なぞり"),
    guardianTip: L14("Always guide your child from right to left. Count the dots above or below each letter like little stars.", "সবসময় ডান থেকে বামে লিখতে উৎসাহ দিন। বর্ণের উপর বা নিচের নুকতাগুলো তারার মতো গুনে নিন।", "وجّه طفلك دائماً من اليمين إلى اليسار، وعدّ النقاط فوق الحرف أو تحته.", "बच्चे को हमेशा दाएँ से बाएँ लिखने दें और ऊपर-नीचे के नुक्ते गिनें।", "بچے کو ہمیشہ دائیں سے بائیں لکھوائیں اور نقطے ستاروں کی طرح گنیں۔", "Guía siempre de derecha a izquierda y cuenten los puntos juntos.", "Guidez toujours de droite à gauche et comptez les points ensemble.", "Führen Sie immer von rechts nach links und zählen Sie die Punkte.", "Guie sempre da direita para a esquerda e contem os pontos juntos.", "Всегда ведите руку справа налево и считайте точки над буквами.", "Her zaman sağdan sola yönlendirin ve noktaları yıldız gibi sayın.", "Selalu bimbing dari kanan ke kiri dan hitung titiknya bersama.", "始终引导孩子从右向左书写，像数星星一样数字母的点。", "いつも右から左へ導き、点を星のように一緒に数えましょう。"),
  },
  {
    id: "numbers-counting",
    emoji: "🔢",
    accent: "#E76F51",
    bgClass: "bg-[#FFF5F0]",
    ringClass: "ring-[#E76F51]/35",
    linkedModule: "numbers",
    label: L14("Numbers & Counting", "সংখ্যা ও গণনা", "الأرقام والعد", "संख्याएँ और गिनती", "اعداد اور گنتی", "Números y conteo", "Nombres et comptage", "Zahlen & Zählen", "Números e contagem", "Цифры и счёт", "Sayılar ve Sayma", "Angka & Berhitung", "数字与计数", "かずとカウント"),
    shortDesc: L14("Trace 1–20, count & match, add/sub, compare & ten-frames", "১–২০ লেখা, গণনা, যোগ-বিয়োগ, তুলনা ও টেন-ফ্রেম", "تتبع ١–٢٠ والعد والجمع والطرح والمقارنة", "1–20 लिखना, गिनती, जोड़-घटाव और तुलना", "1–20 ٹریسنگ، گنتی، جمع تفریق اور موازنہ", "Trazo 1–20, contar, sumar, restar y comparar", "Tracé 1–20, compter, additionner et comparer", "1–20 üben, zählen, rechnen & vergleichen", "Traçar 1–20, contar, somar e comparar", "Счёт 1–20, сложение, вычитание и сравнение", "1–20 yazma, sayma, toplama-çıkarma", "Menulis 1–20, hitung, tambah-kurang", "1–20 描红、点数、加减与比较", "1–20 なぞり・数え・たしひき"),
    guardianTip: L14("Touch each picture one by one as you count aloud so your child links each number to one real object.", "গণনা করার সময় প্রতিটি ছবিতে আঙুল ছুঁয়ে বলুন, এতে সংখ্যার ধারণা মজবুত হয়।", "المس كل صورة واحدة تلو الأخرى أثناء العد ليربط الطفل الرقم بالكمية.", "गिनते समय हर चित्र को उंगली से छूकर गिनें ताकि संख्या की समझ पक्की हो।", "گنتے وقت ہر تصویر کو انگلی سے چھو کر شمار کریں۔", "Toquen cada dibujo al contar para unir número y cantidad.", "Touchez chaque image en comptant pour relier chiffre et quantité.", "Tippt beim Zählen jedes Bild einzeln an.", "Toque em cada figura enquanto conta em voz alta.", "Касайтесь каждой картинки при счёте вслух.", "Sayarken her resme tek tek dokunarak sayı kavramını güçlendirin.", "Sentuh tiap gambar saat berhitung agar anak paham jumlahnya.", "边大声数边用手指逐个轻点图案，建立数与量的对应。", "1つずつ指で触れながら声に出して数えましょう。"),
  },
  {
    id: "word-search",
    emoji: "🔍",
    accent: "#264653",
    bgClass: "bg-[#F0F4F5]",
    ringClass: "ring-[#264653]/30",
    linkedModule: "wordhunt",
    label: L14("Word Search", "শব্দ খোঁজা", "البحث عن الكلمات", "शब्द खोज", "الفاظ کی تلاش", "Sopa de letras", "Mots mêlés", "Wortsuche", "Caça-palavras", "Поиск слов", "Kelime Avı", "Cari Kata", "寻字游戏", "ことばさがし"),
    shortDesc: L14("120 unique seeded puzzles in 6 themes & 14 languages", "৬টি বিষয় ও ১৪ ভাষায় ১২০টি অনন্য শব্দ খোঁজা ধাঁধা", "١٢٠ لغزاً فريداً في ٦ مواضيع و١٤ لغة", "6 विषयों व 14 भाषाओं में 120 पहेलियाँ", "6 موضوعات اور 14 زبانوں میں 120 پہیلیاں", "120 sopas únicas en 6 temas y 14 idiomas", "120 grilles uniques en 6 thèmes et 14 langues", "120 einzigartige Rätsel in 6 Themen", "120 caça-palavras únicos em 6 temas", "120 уникальных филвордов по 6 темам", "6 temada ve 14 dilde 120 benzersiz bulmaca", "120 teka-teki unik dalam 6 tema & 14 bahasa", "6 大主题 14 种语言的 120 张原创寻字谜题", "6テーマ・14言語の120パズル"),
    guardianTip: L14("Look for the first letter of each word together—finger-scanning across rows builds early reading eyes.", "প্রতিটি শব্দের প্রথম অক্ষর একসাথে খুঁজুন—আঙুল বুলিয়ে খোঁজা পড়ার দক্ষতা বাড়ায়।", "ابحثوا معاً عن الحرف الأول من كل كلمة لتطوير مهارة القراءة المبكرة.", "हर शब्द का पहला अक्षर साथ खोजें—यह शुरुआती पढ़ने में मदद करता है।", "ہر لفظ کا پہلا حرف ساتھ تلاش کریں۔", "Busquen primero la letra inicial de cada palabra.", "Cherchez d'abord la première lettre de chaque mot ensemble.", "Sucht gemeinsam zuerst den Anfangsbuchstaben jedes Wortes.", "Procurem primeiro a letra inicial de cada palavra.", "Сначала ищите первую букву каждого слова вместе.", "Önce her kelimenin ilk harfini birlikte bulun.", "Cari huruf pertama setiap kata bersama-sama.", "先一起找出每个词的首字母，一行行扫视能锻炼早期阅读力。", "まず最初の文字を一緒に探してみましょう。"),
  },
  {
    id: "cut-and-glue",
    emoji: "✂️",
    accent: "#9B5DE5",
    bgClass: "bg-[#F7F2FF]",
    ringClass: "ring-[#9B5DE5]/30",
    linkedModule: "patterns",
    label: L14("Cut & Glue", "কাটো ও লাগাও", "قص ولصق", "काटो और चिपकाओ", "کاٹیں اور چپکائیں", "Recortar y pegar", "Découper et coller", "Ausschneiden & Kleben", "Recortar e colar", "Вырезай и клей", "Kes ve Yapıştır", "Gunting & Tempel", "剪贴手工", "きってはる"),
    shortDesc: L14("Shapes, animals, size order & sequence cut-out boards", "আকৃতি, প্রাণী, ছোট-বড় ক্রম ও ছন্দের কাটা-লাগানো বোর্ড", "لوحات قص ولصق للأشكال والحيوانات والأحجام", "आकार, जानवर, क्रम और पैटर्न बोर्ड", "اشکال، جانور اور ترتیب کے کٹ اینڈ گلو بورڈ", "Tableros para recortar formas, animales y tamaños", "Planches de formes, animaux et tailles à coller", "Formen, Tiere & Größen zum Ausschneiden", "Quadros de formas, animais e tamanhos", "Карточки форм, животных и размеров", "Şekil, hayvan ve boyut kes-yapıştır panoları", "Papan gunting tempel bentuk, hewan & ukuran", "形状、动物、大小排序与规律剪贴板", "かたち・どうぶつ・おおきさ工作"),
    guardianTip: L14("Use child-safe blunt scissors and supervise cutting. Turn the paper—not the wrist—while cutting curves.", "শিশুদের উপযোগী ভোঁতা কাঁচি ব্যবহার করুন ও পাশে থাকুন। বাঁক কাটার সময় হাত নয়, কাগজ ঘোরান।", "استخدم مقصاً آمناً للأطفال وأشرف على القص مع تدوير الورقة.", "बच्चों की सुरक्षित कैंची से निगरानी में कटवाएँ। मोड़ पर कागज़ घुमाएँ।", "بچوں کے لیے محفوظ قینچی استعمال کریں اور نگرانی کریں۔", "Usen tijeras infantiles con supervisión y giren el papel en las curvas.", "Utilisez des ciseaux adaptés sous surveillance et tournez la feuille.", "Nur mit Kinderschere unter Aufsicht schneiden; beim Kurvenschneiden das Papier drehen.", "Use tesoura sem ponta com supervisão e gire o papel nas curvas.", "Используйте детские ножницы под присмотром; поворачивайте лист.", "Çocuk makasıyla gözetim altında kesin; kavislerde kağıdı çevirin.", "Gunakan gunting aman anak dan putar kertas saat menggunting lekukan.", "请使用儿童安全剪刀并陪同指导，剪曲线时转动纸张而非手腕。", "子ども用ばさみを見守りながら使い、カーブでは紙を回しましょう。"),
  },
  {
    id: "drawing-coloring",
    emoji: "🎨",
    accent: "#EC7D88",
    bgClass: "bg-[#FFF3F4]",
    ringClass: "ring-[#EC7D88]/35",
    linkedModule: "coloring",
    label: L14("Drawing & Coloring", "আঁকা ও রং করা", "الرسم والتلوين", "चित्रकारी और रंग", "ڈرائنگ اور رنگ", "Dibujo y colorear", "Dessin et coloriage", "Malen & Zeichnen", "Desenho e pintura", "Рисование и раскраски", "Çizim ve Boyama", "Menggambar & Mewarnai", "绘画与涂色", "おえかきとぬりえ"),
    shortDesc: L14("Scenes, trace-and-draw, color by number & symmetry", "ছবি রং করা, দাগ ধরে আঁকা, সংখ্যায় রং ও প্রতিসাম্য", "مشاهد للتلوين وتتبع الرسم والتلوين بالأرقام", "दृश्य, ट्रेस-ड्रॉ, नंबर से रंग और समरूपता", "مناظر، ٹریس ڈرائنگ، نمبر کلرنگ اور سمٹری", "Escenas, trazar, colorear por número y simetría", "Scènes, tracé, coloriage codé et symétrie", "Szenen, Nachzeichnen, Malen nach Zahlen", "Cenas, traçar, colorir por número e simetria", "Раскраски, по номерам и симметрия", "Sahneler, sayıyla boyama ve simetri", "Adegan, jiplak, warna angka & simetri", "主题涂色、描线学画、数字填色与对称画", "ぬりえ・なぞりがき・対称アート"),
    guardianTip: L14("Any color is welcome! Ask why they picked a color—creative stories matter more than staying inside lines.", "যেকোনো রংই সুন্দর! কেন সেই রং বেছে নিল জিজ্ঞেস করুন—সৃজনশীলতা দাগের ভেতর থাকার চেয়েও বড়।", "أي لون رائع! اسأل طفلك عن سبب اختياره فالإبداع أهم من الحدود.", "कोई भी रंग अच्छा है! पूछें उन्होंने वह रंग क्यों चुना।", "کوئی بھی رنگ خوبصورت ہے! تخلیقی کہانی لکیروں سے زیادہ اہم ہے۔", "¡Cualquier color vale! Pregunten por qué lo eligió.", "Toutes les couleurs sont permises ! L'imagination compte plus que les contours.", "Jede Farbe ist toll! Fragt nach der Geschichte hinter dem Bild.", "Qualquer cor vale! Pergunte a história por trás da escolha.", "Любой цвет хорош! Главное — фантазия и история.", "Her renk harika! Çizgi taşmasından çok hayal gücü önemlidir.", "Warna apa saja boleh! Imajinasi lebih penting dari garis.", "什么颜色都可以！问问孩子为什么选它，创意比不出线更重要。", "どんな色でも大丈夫！選んだ理由を聞いてみましょう。"),
  },
  {
    id: "patterns-logic",
    emoji: "🧩",
    accent: "#F4A261",
    bgClass: "bg-[#FFF9EB]",
    ringClass: "ring-[#F4A261]/40",
    linkedModule: "patterns",
    label: L14("Patterns & Logic", "ছন্দ ও যুক্তি", "الأنماط والمنطق", "पैटर्न और तर्क", "پیٹرن اور منطق", "Patrones y lógica", "Suites et logique", "Muster & Logik", "Padrões e lógica", "Узоры и логика", "Örüntü ve Mantık", "Pola & Logika", "规律与逻辑", "パターンとろんり"),
    shortDesc: L14("Sequences, odd-one-out, shadow match & sorting", "ধারা পূরণ, ভিন্নটি খোঁজা, ছায়া মিলানো ও সাজানো", "الأنماط والمختلف ومطابقة الظل والتصنيف", "पैटर्न, अलग चुनना, छाया मिलान व छँटाई", "تسلسل، مختلف تلاش، سائے کا ملاپ اور چھانٹنا", "Secuencias, intruso, sombras y clasificación", "Suites, intrus, ombres et classement", "Musterfolgen, Ausreißer, Schatten & Sortieren", "Sequências, diferente, sombras e classificação", "Последовательности, лишнее, тени и сортировка", "Örüntü, farklı olanı bul, gölge eşleme", "Urutan pola, cari berbeda, bayangan", "规律续接、找不同、影子配对与分类", "ならびかた・なかまはずれ・かげ"),
    guardianTip: L14("Chant the pattern aloud like a song—\"circle, square, circle, square… what comes next?\"", "ছন্দটা গানের মতো করে বলুন—“বৃত্ত, বর্গ, বৃত্ত, বর্গ… এরপর কী?”", "ردّد النمط بصوت عالٍ كالأغنية: دائرة، مربع، دائرة، مربع… ما التالي؟", "पैटर्न को गीत की तरह बोलें—“गोला, चौकोर, गोला, चौकोर… अगला क्या?”", "پیٹرن کو گانے کی طرح ساتھ پڑھیں اور اگلی شکل پوچھیں۔", "Canten el patrón como una canción: «círculo, cuadrado… ¿qué sigue?»", "Chantez la suite comme une chanson : « rond, carré… que vient-il ? »", "Sprecht das Muster rhythmisch wie ein Lied mit!", "Cante o padrão como uma música: o que vem depois?", "Пропойте узор как песенку: «круг, квадрат… что дальше?»", "Örüntüyü şarkı gibi yüksek sesle tekrarlayın.", "Nyanyikan polanya seperti lagu agar mudah ditebak.", "像唱歌一样大声念出规律：“圆、方、圆、方……下一个是谁？”", "うたみたいにリズムよく読んで「つぎはなあに？」と聞きましょう。"),
  },
  {
    id: "fine-motor",
    emoji: "✏️",
    accent: "#3A86FF",
    bgClass: "bg-[#EEF5FF]",
    ringClass: "ring-[#3A86FF]/30",
    label: L14("Lines, Mazes & Dots", "রেখা, গোলকধাঁধা ও বিন্দু", "الخطوط والمتاهات والنقاط", "रेखाएँ, भूलभुलैया व बिंदु", "لکیریں، بھول بھلیاں اور نقطے", "Trazos, laberintos y puntos", "Lignes, labyrinthes et points", "Linien, Labyrinthe & Punkte", "Linhas, labirintos e pontos", "Линии, лабиринты и точки", "Çizgiler, Labirent ve Noktalar", "Garis, Labirin & Titik", "线条、迷宫与连点", "せん・めいろ・てんつなぎ"),
    shortDesc: L14("Pre-writing strokes, path mazes, dot-to-dot & toddler roads", "লেখার প্রস্তুতি রেখা, গোলকধাঁধা, বিন্দু যুক্ত করা ও রাস্তা", "خطوط ما قبل الكتابة ومتاهات وتوصيل النقاط", "प्री-राइटिंग रेखाएँ, भूलभुलैया और बिंदु जोड़ना", "لکھائی کی تیاری، بھول بھلیاں اور نقطے جوڑنا", "Trazos previos, laberintos y unir puntos", "Graphisme, labyrinthes et points à relier", "Schwungübungen, Labyrinthe & Punkte verbinden", "Traços iniciais, labirintos e ligar pontos", "Линии, лабиринты и соедини точки", "Yazı öncesi çizgiler, labirent ve nokta birleştirme", "Garis awal, labirin & sambung titik", "控笔线条、趣味迷宫、连点画与宽路练习", "運筆せん・めいろ・てんつなぎ"),
    guardianTip: L14("Keep pencil grip relaxed. Thick crayons or markers make wide tracing roads joyful for little hands.", "পেন্সিল ধরা সহজ ও ঢিলেঢালা রাখুন। ছোট হাতের জন্য মোটা ক্রেয়ন বেশি আরামদায়ক।", "أبقِ قبضة القلم مريحة؛ الألوان الشمعية السميكة أسهل للأيدي الصغيرة.", "पेंसिल हल्के से पकड़वाएँ। मोटे क्रेयॉन छोटे हाथों के लिए आरामदायक होते हैं।", "پنسل آرام سے پکڑوائیں؛ موٹے کریون چھوٹے ہاتھوں کے لیے بہترین ہیں۔", "Mantengan el agarre relajado. Los crayones gruesos ayudan mucho.", "Gardez une prise souple ; les gros crayons sont parfaits pour débuter.", "Lockere Stifthaltung! Dicke Wachsmalstifte sind ideal für kleine Hände.", "Pegada leve no lápis! Giz de cera grosso facilita muito.", "Держите карандаш свободно; толстые мелки удобны для малышей.", "Kalemi sıkmadan tutsun; kalın pastel boyalar küçük eller için idealdir.", "Biarkan pegangan pensil santai; krayon tebal lebih nyaman.", "保持握笔放松，粗蜡笔或马克笔更适合小手练习。", "鉛筆は力を抜いて持ちましょう。太めのクレヨンがおすすめです。"),
  },
  {
    id: "everyday-stem",
    emoji: "🌍",
    accent: "#2E8B57",
    bgClass: "bg-[#F1F9F3]",
    ringClass: "ring-[#2E8B57]/30",
    label: L14("Science, Money & Time", "বিজ্ঞান, টাকা ও সময়", "العلوم والمال والوقت", "विज्ञान, पैसे और समय", "سائنس، پیسہ اور وقت", "Ciencia, dinero y tiempo", "Sciences, argent et heure", "Wissen, Geld & Uhrzeit", "Ciências, dinheiro e tempo", "Наука, деньги и время", "Bilim, Para ve Zaman", "Sains, Uang & Waktu", "科学、金钱与时间", "かがく・おかね・じかん"),
    shortDesc: L14("Life cycles, coins & saving, clocks, routines & habits", "জীবনচক্র, মুদ্রা ও সঞ্চয়, ঘড়ি, রুটিন ও সুঅভ্যাস", "دورات الحياة والعملات والساعة والروتين اليومي", "जीवन चक्र, सिक्के, घड़ी और अच्छी आदतें", "زندگی کا چکر، سکے، گھڑی اور اچھی عادتیں", "Ciclos, monedas, reloj y hábitos diarios", "Cycles, pièces, horloge et routines", "Lebenszyklen, Münzen, Uhr & Gewohnheiten", "Ciclos, moedas, relógio e rotina", "Циклы жизни, монеты, часы и привычки", "Yaşam döngüsü, madeni para, saat ve alışkanlıklar", "Siklus hidup, koin, jam & kebiasaan baik", "生命周期、认识钱币、时钟与日常好习惯", "しぜん・おかね・とけい・せいかつ"),
    guardianTip: L14("Connect the sheet to real life right away: look at a plant outside, real coins in a jar, or the wall clock.", "ওয়ার্কশিটটি বাস্তব জীবনের সাথে মেলান—বাইরের গাছ, আসল কয়েন বা দেয়ালের ঘড়ি দেখান।", "اربط الورقة بالحياة الواقعية: نبتة في الخارج أو عملات أو ساعة الحائط.", "शीट को असली जीवन से जोड़ें—पौधा, असली सिक्के या दीवार की घड़ी दिखाएँ।", "اس شیٹ کو روزمرہ زندگی کے پودوں، سکوں اور گھڑی سے جوڑیں۔", "Conéctenlo con la vida real: una planta, monedas o el reloj de pared.", "Reliez la fiche au quotidien : une plante, des pièces ou l'horloge.", "Verbindet das Blatt mit dem Alltag: Pflanze, Münzen oder Wanduhr.", "Ligue a folha à vida real: uma planta, moedas ou relógio.", "Свяжите лист с жизнью: посмотрите на растение, монеты или часы.", "Çalışmayı gerçek hayatla bağlayın: bitki, bozuk para veya duvar saati.", "Hubungkan dengan kehidupan nyata: tanaman, koin, atau jam dinding.", "把练习和生活连起来：观察植物、数真硬币、看看墙上的时钟。", "外の植物や本物のコイン、時計と結びつけて楽しんでください。"),
  },
];

export const WORKSHEET_CATEGORY_MAP: Record<WorksheetCategoryId, WorksheetCategoryMeta> =
  Object.fromEntries(WORKSHEET_CATEGORIES.map((c) => [c.id, c])) as Record<
    WorksheetCategoryId,
    WorksheetCategoryMeta
  >;

// ---------- COMPLETE BANGLA ALPHABET (50 letters: 11 vowels + 39 consonants) ----------
export type ScriptLetterEntry = {
  char: string;
  name: string;
  word: string;
  emoji: string;
  kind?: "vowel" | "consonant";
};

export const FULL_BANGLA_ALPHABET: ScriptLetterEntry[] = [
  // 11 স্বরবর্ণ
  { char: "অ", name: "অ", word: "অজগর", emoji: "🐍", kind: "vowel" },
  { char: "আ", name: "আ", word: "আম", emoji: "🥭", kind: "vowel" },
  { char: "ই", name: "ই", word: "ইলিশ", emoji: "🐟", kind: "vowel" },
  { char: "ঈ", name: "ঈ", word: "ঈগল", emoji: "🦅", kind: "vowel" },
  { char: "উ", name: "উ", word: "উট", emoji: "🐪", kind: "vowel" },
  { char: "ঊ", name: "ঊ", word: "ঊষা", emoji: "🌅", kind: "vowel" },
  { char: "ঋ", name: "ঋ", word: "ঋতু", emoji: "🌦️", kind: "vowel" },
  { char: "এ", name: "এ", word: "একতারা", emoji: "🎸", kind: "vowel" },
  { char: "ঐ", name: "ঐ", word: "ঐরাবত", emoji: "🐘", kind: "vowel" },
  { char: "ও", name: "ও", word: "ওল", emoji: "🥔", kind: "vowel" },
  { char: "ঔ", name: "ঔ", word: "ঔষধ", emoji: "💊", kind: "vowel" },
  // 39 ব্যঞ্জনবর্ণ
  { char: "ক", name: "ক", word: "কলা", emoji: "🍌", kind: "consonant" },
  { char: "খ", name: "খ", word: "খরগোশ", emoji: "🐇", kind: "consonant" },
  { char: "গ", name: "গ", word: "গরু", emoji: "🐄", kind: "consonant" },
  { char: "ঘ", name: "ঘ", word: "ঘড়ি", emoji: "⏰", kind: "consonant" },
  { char: "ঙ", name: "ঙ", word: "ব্যাঙ", emoji: "🐸", kind: "consonant" },
  { char: "চ", name: "চ", word: "চাঁদ", emoji: "🌙", kind: "consonant" },
  { char: "ছ", name: "ছ", word: "ছাতা", emoji: "☂️", kind: "consonant" },
  { char: "জ", name: "জ", word: "জাহাজ", emoji: "🚢", kind: "consonant" },
  { char: "ঝ", name: "ঝ", word: "ঝুড়ি", emoji: "🧺", kind: "consonant" },
  { char: "ঞ", name: "ঞ", word: "মিঞা", emoji: "🐱", kind: "consonant" },
  { char: "ট", name: "ট", word: "টমেটো", emoji: "🍅", kind: "consonant" },
  { char: "ঠ", name: "ঠ", word: "ঠেলাগাড়ি", emoji: "🛒", kind: "consonant" },
  { char: "ড", name: "ড", word: "ডাব", emoji: "🥥", kind: "consonant" },
  { char: "ঢ", name: "ঢ", word: "ঢাক", emoji: "🥁", kind: "consonant" },
  { char: "ণ", name: "ণ", word: "হরিণ", emoji: "🦌", kind: "consonant" },
  { char: "ত", name: "ত", word: "তারা", emoji: "⭐", kind: "consonant" },
  { char: "থ", name: "থ", word: "থালা", emoji: "🍽️", kind: "consonant" },
  { char: "দ", name: "দ", word: "দোয়েল", emoji: "🐦", kind: "consonant" },
  { char: "ধ", name: "ধ", word: "ধান", emoji: "🌾", kind: "consonant" },
  { char: "ন", name: "ন", word: "নৌকা", emoji: "⛵", kind: "consonant" },
  { char: "প", name: "প", word: "পাখি", emoji: "🐥", kind: "consonant" },
  { char: "ফ", name: "ফ", word: "ফুল", emoji: "🌸", kind: "consonant" },
  { char: "ব", name: "ব", word: "বই", emoji: "📖", kind: "consonant" },
  { char: "ভ", name: "ভ", word: "ভালুক", emoji: "🐻", kind: "consonant" },
  { char: "ম", name: "ম", word: "মাছ", emoji: "🐟", kind: "consonant" },
  { char: "য", name: "য", word: "যাত্রা", emoji: "🚶", kind: "consonant" },
  { char: "র", name: "র", word: "রংধনু", emoji: "🌈", kind: "consonant" },
  { char: "ল", name: "ল", word: "লাটিম", emoji: "🪀", kind: "consonant" },
  { char: "শ", name: "শ", word: "শাপলা", emoji: "🪷", kind: "consonant" },
  { char: "ষ", name: "ষ", word: "ষাঁড়", emoji: "🐂", kind: "consonant" },
  { char: "স", name: "স", word: "সূর্য", emoji: "☀️", kind: "consonant" },
  { char: "হ", name: "হ", word: "হাতি", emoji: "🐘", kind: "consonant" },
  { char: "ড়", name: "ড়", word: "ঘোড়া", emoji: "🐎", kind: "consonant" },
  { char: "ঢ়", name: "ঢ়", word: "আষাঢ়", emoji: "🌧️", kind: "consonant" },
  { char: "য়", name: "য়", word: "পায়রা", emoji: "🕊️", kind: "consonant" },
  { char: "ৎ", name: "ৎ", word: "মৎস্য", emoji: "🐠", kind: "consonant" },
  { char: "ং", name: "ং", word: "রং", emoji: "🎨", kind: "consonant" },
  { char: "ঃ", name: "ঃ", word: "দুঃখ", emoji: "😢", kind: "consonant" },
  { char: "ঁ", name: "ঁ", word: "চাঁদ", emoji: "🌙", kind: "consonant" },
];

// ---------- EXPANDED DRAWING & COLORING CATALOG (25 scenes) ----------
export const COLOR_SCENE_IDS = [
  "rocket", "elephant", "sun", "sailboat", "butterfly",
  "garden", "house", "fish", "tree", "flower",
  "rainbow", "castle", "train", "star", "bird",
  "apple", "car", "moon", "cat", "turtle",
  "kite", "cloud", "balloon", "mushroom", "crown",
] as const;

export const COLOR_SCENE_EMOJIS: Record<(typeof COLOR_SCENE_IDS)[number], string> = {
  rocket: "🚀", elephant: "🐘", sun: "☀️", sailboat: "⛵", butterfly: "🦋",
  garden: "🌷", house: "🏠", fish: "🐟", tree: "🌳", flower: "🌸",
  rainbow: "🌈", castle: "🏰", train: "🚂", star: "⭐", bird: "🐦",
  apple: "🍎", car: "🚗", moon: "🌙", cat: "🐱", turtle: "🐢",
  kite: "🪁", cloud: "☁️", balloon: "🎈", mushroom: "🍄", crown: "👑",
};

// ---------- EXPANDED WORD SEARCH THEMES (6 themes × 20 seeded puzzles = 120!) ----------
export type MegaWordSearchTheme =
  | "animals"
  | "nature"
  | "food"
  | "colors"
  | "body"
  | "home";

const EXTRA_WORD_BANKS: Record<"colors" | "body" | "home", Record<PreschoolLang, string[]>> = {
  colors: {
    en: ["RED", "BLUE", "PINK", "GOLD", "CYAN", "LIME", "GRAY", "TEAL"],
    bn: ["লাল", "নীল", "সবুজ", "হলুদ", "সাদা", "কালো"],
    ar: ["أحمر", "أزرق", "أخضر", "أصفر", "أبيض", "أسود"],
    hi: ["लाल", "नीला", "हरा", "पीला", "काला", "सफेद"],
    ur: ["لال", "نیلا", "ہرا", "پیلا", "کالا", "سفید"],
    es: ["ROJO", "AZUL", "ROSA", "GRIS", "VERDE", "CAFE"],
    fr: ["BLEU", "ROSE", "VERT", "GRIS", "NOIR", "BRUN"],
    de: ["ROT", "BLAU", "GRÜN", "GELB", "ROSA", "GRAU"],
    pt: ["AZUL", "ROSA", "ROXO", "VERDE", "PRETO", "CINZA"],
    ru: ["СИНИЙ", "БЕЛЫЙ", "АЛЫЙ", "СЕРЫЙ", "ОХРА", "РОЗА"],
    tr: ["MAVİ", "SARI", "MOR", "GRİ", "YEŞİL", "PEMBE"],
    id: ["BIRU", "MERAH", "HIJAU", "UNGU", "PUTIH", "HITAM"],
    zh: ["红色", "蓝色", "绿色", "黄色", "白色", "粉色"],
    ja: ["あか", "あお", "きいろ", "みどり", "しろ", "くろ"],
  },
  body: {
    en: ["EYE", "EAR", "NOSE", "HAND", "FOOT", "ARM", "LEG", "KNEE"],
    bn: ["চোখ", "কান", "নাক", "হাত", "পা", "মুখ"],
    ar: ["عين", "أذن", "أنف", "يد", "قدم", "رأس"],
    hi: ["आँख", "कान", "नाक", "हाथ", "पैर", "मुँह"],
    ur: ["آنکھ", "کان", "ناک", "ہاتھ", "پاؤں", "سر"],
    es: ["OJO", "MANO", "PIE", "BOCA", "DEDO", "PELO"],
    fr: ["OEIL", "MAIN", "PIED", "NEZ", "BRAS", "TETE"],
    de: ["AUGE", "OHR", "NASE", "HAND", "FUSS", "ARM"],
    pt: ["OLHO", "MÃO", "PÉ", "BOCA", "DEDO", "NARIZ"],
    ru: ["ГЛАЗ", "УХО", "НОС", "РУКА", "НОГА", "РОТ"],
    tr: ["GÖZ", "EL", "AYAK", "KOL", "BURUN", "KULAK"],
    id: ["MATA", "KAKI", "JARI", "DAGU", "PIPI", "BAHU"],
    zh: ["眼睛", "耳朵", "鼻子", "小手", "小脚", "嘴巴"],
    ja: ["め", "みみ", "はな", "て", "あし", "くち"],
  },
  home: {
    en: ["BED", "CUP", "DOOR", "LAMP", "BOOK", "RUG", "SOFA", "BOWL"],
    bn: ["ঘর", "বই", "খালা", "দরজা", "বাটি", "থালা"],
    ar: ["باب", "سرير", "كوب", "كتاب", "كرسي", "بيت"],
    hi: ["घर", "दरवाजा", "कप", "किताब", "थाली", "पलंग"],
    ur: ["گھر", "دروازہ", "کپ", "کتاب", "کرسی", "میز"],
    es: ["CASA", "CAMA", "MESA", "TAZA", "SILLA", "LIBRO"],
    fr: ["LIT", "BOL", "CASA", "LAMPE", "LIVRE", "TABLE"],
    de: ["BETT", "TÜR", "TISCH", "BUCH", "SOFA", "LAMPE"],
    pt: ["CASA", "CAMA", "MESA", "COPO", "PORTA", "LIVRO"],
    ru: ["ДОМ", "СТОЛ", "СТУЛ", "ОКНО", "КНИГА", "ЛАМПА"],
    tr: ["EV", "MASA", "KAPI", "KİTAP", "HALI", "YATAK"],
    id: ["MEJA", "KURSI", "PINTU", "BUKU", "KASUR", "LAMPU"],
    zh: ["房子", "床铺", "杯子", "书本", "台灯", "大门"],
    ja: ["いえ", "いす", "ドア", "ほん", "ベッド", "かぎ"],
  },
};

export function getMegaWordList(theme: MegaWordSearchTheme, lang: PreschoolLang): string[] {
  if (theme === "colors" || theme === "body" || theme === "home") {
    return EXTRA_WORD_BANKS[theme][lang] ?? EXTRA_WORD_BANKS[theme].en;
  }
  return WORD_HUNT_BANKS[theme][lang] ?? WORD_HUNT_BANKS[theme].en;
}

export type MegaGridPlacement = {
  word: string;
  cells: { r: number; c: number }[];
};

export type MegaWordGrid = {
  size: number;
  cells: string[][];
  placements: MegaGridPlacement[];
};

export function buildSeededWordSearch(
  theme: MegaWordSearchTheme,
  lang: PreschoolLang,
  seed: number,
  difficulty: WorksheetDifficulty,
): MegaWordGrid {
  const size = difficulty === "easy" ? 5 : difficulty === "medium" ? 6 : 7;
  const targetCount = difficulty === "easy" ? 3 : difficulty === "medium" ? 4 : 5;
  const bank = seededShuffle(getMegaWordList(theme, lang), seed);
  const filler = FILLER_BY_LANG[lang] ?? FILLER_BY_LANG.en;
  const rng = createSeededRng(seed + 101);
  const grid: string[][] = Array.from({ length: size }, () => Array.from({ length: size }, () => ""));
  const placements: MegaGridPlacement[] = [];

  const dirs: [number, number][] =
    difficulty === "easy"
      ? [[0, 1], [1, 0]]
      : [[0, 1], [1, 0], [1, 1], [0, -1]];

  for (const word of bank) {
    if (placements.length >= targetCount) break;
    const gs = segmentGraphemes(word);
    if (gs.length === 0 || gs.length > size) continue;

    let placed = false;
    for (let attempt = 0; attempt < 60 && !placed; attempt++) {
      const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
      const r0 = Math.floor(rng() * size);
      const c0 = Math.floor(rng() * size);
      const rEnd = r0 + dr * (gs.length - 1);
      const cEnd = c0 + dc * (gs.length - 1);
      if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue;

      let fits = true;
      for (let i = 0; i < gs.length; i++) {
        const cur = grid[r0 + dr * i][c0 + dc * i];
        if (cur !== "" && cur !== gs[i]) {
          fits = false;
          break;
        }
      }
      if (!fits) continue;

      const cells: { r: number; c: number }[] = [];
      for (let i = 0; i < gs.length; i++) {
        const r = r0 + dr * i;
        const c = c0 + dc * i;
        grid[r][c] = gs[i];
        cells.push({ r, c });
      }
      placements.push({ word, cells });
      placed = true;
    }
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === "") {
        grid[r][c] = filler[Math.floor(rng() * filler.length)];
      }
    }
  }

  return { size, cells: grid, placements };
}

// ---------- SEEDED MAZE GENERATOR (recursive backtracker, guaranteed solvable) ----------
export type MazeData = {
  cols: number;
  rows: number;
  /** Walls bitmask per cell: 1=N, 2=E, 4=S, 8=W */
  walls: number[][];
  /** Shortest path cells from (0,0) to (rows-1, cols-1) */
  solution: [number, number][];
};

export function buildSeededMaze(seed: number, cols: number, rows: number): MazeData {
  const rng = createSeededRng(seed);
  const walls = Array.from({ length: rows }, () => Array.from({ length: cols }, () => 15));
  const visited = Array.from({ length: rows }, () => Array.from({ length: cols }, () => false));
  const stack: [number, number][] = [[0, 0]];
  visited[0][0] = true;

  const dirs: [number, number, number, number][] = [
    [-1, 0, 1, 4], // N
    [0, 1, 2, 8],  // E
    [1, 0, 4, 1],  // S
    [0, -1, 8, 2], // W
  ];

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const options = dirs.filter(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      return nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc];
    });
    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const [dr, dc, bit, opp] = options[Math.floor(rng() * options.length)];
    const nr = r + dr;
    const nc = c + dc;
    walls[r][c] &= ~bit;
    walls[nr][nc] &= ~opp;
    visited[nr][nc] = true;
    stack.push([nr, nc]);
  }

  // BFS shortest path for answer key
  const parent = new Map<string, string | null>();
  const q: [number, number][] = [[0, 0]];
  parent.set("0,0", null);
  const goalKey = `${rows - 1},${cols - 1}`;
  while (q.length > 0) {
    const [r, c] = q.shift()!;
    const key = `${r},${c}`;
    if (key === goalKey) break;
    for (const [dr, dc, bit] of dirs) {
      if ((walls[r][c] & bit) !== 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      const nKey = `${nr},${nc}`;
      if (!parent.has(nKey)) {
        parent.set(nKey, key);
        q.push([nr, nc]);
      }
    }
  }
  const solution: [number, number][] = [];
  let cur: string | null = goalKey;
  while (cur) {
    const [rs, cs] = cur.split(",");
    solution.unshift([Number(rs), Number(cs)]);
    cur = parent.get(cur) ?? null;
  }

  return { cols, rows, walls, solution };
}

// ---------- PRE-WRITING LINE PATTERNS ----------
export const LINE_PATTERNS = [
  "straight", "wave", "zigzag", "loops", "bumps",
  "castle", "mountain", "rain", "ladder", "spiral",
] as const;

// ---------- BUILD THE FULL 1,050-WORKSHEET CATALOG ----------
function buildCatalog(): WorksheetEntry[] {
  const list: WorksheetEntry[] = [];
  const push = (entry: Omit<WorksheetEntry, "seed">) => {
    // Stable deterministic seed from id hash
    let h = 2166136261;
    for (let i = 0; i < entry.id.length; i++) {
      h ^= entry.id.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    list.push({ ...entry, seed: (h >>> 0) || 1 });
  };

  // Helper to format title with suffix across all 14 languages
  const withSuffix = (base: PreschoolLocalized, suffix: string): PreschoolLocalized =>
    Object.fromEntries(
      (Object.keys(base) as PreschoolLang[]).map((k) => [k, `${base[k]} ${suffix}`]),
    ) as PreschoolLocalized;

  const enTraceBase = L14("Trace Letter", "বর্ণ লিখুন", "تتبع الحرف", "अक्षर लिखें", "حرف لکھیں", "Traza la letra", "Trace la lettre", "Buchstabe nachspuren", "Trace a letra", "Обведи букву", "Harfi Çiz", "Tebalkan Huruf", "描写字母", "もじをなぞろう");
  const enFindBase = L14("Find Letter", "বর্ণ খুঁজুন", "ابحث عن الحرف", "अक्षर खोजें", "حرف ڈھونڈیں", "Busca la letra", "Trouve la lettre", "Finde Buchstaben", "Ache a letra", "Найди букву", "Harfi Bul", "Cari Huruf", "找字母", "もじさがし");
  const enMatchBase = L14("Uppercase & Lowercase", "বড় ও ছোট হাতের মিল", "مطابقة الكبير والصغير", "बड़े व छोटे अक्षर मिलाएँ", "بڑے اور چھوٹے حروف ملائیں", "Mayúsculas y minúsculas", "Majuscules et minuscules", "Groß- und Kleinbuchstaben", "Maiúsculas e minúsculas", "Заглавные и строчные", "Büyük ve Küçük Harf", "Huruf Besar & Kecil", "大小写配对", "おおもじ・こもじ");
  const enMissBase = L14("Missing Letters", "ফাঁকা বর্ণ পূরণ", "الحروف الناقصة", "छूटे अक्षर भरें", "غائب حروف لکھیں", "Letras que faltan", "Lettres manquantes", "Fehlende Buchstaben", "Letras que faltam", "Пропущенные буквы", "Eksik Harfler", "Huruf yang Hilang", "填空字母", "あなぬきもじ");
  const enSoundBase = L14("Beginning Sound", "শুরুর ধ্বনি", "صوت البداية", "शुरुआती ध्वनि", "شروع کی آواز", "Sonido inicial", "Son initial", "Anlaut", "Som inicial", "Первый звук", "Başlangıç Sesi", "Bunyi Awal", "首音配对", "はじめのおと");

  const traceInstr = L14("Trace the big model and dotted lines cleanly.", "বড় অক্ষর ও ডট-দাগ ধরে সুন্দর করে লিখুন।", "تتبع الحرف الكبير والسطور المنقطة بعناية.", "बड़े अक्षर और बिंदुओं को ध्यान से मिलाएँ।", "بڑے حرف اور نقطوں پر صاف لکھیں۔", "Traza la letra grande y las líneas punteadas.", "Trace la grande lettre et les pointillés.", "Spure den großen Buchstaben und die Linien nach.", "Trace a letra grande e as linhas pontilhadas.", "Обведи большую букву и пунктирные линии.", "Büyük harfi ve noktalı satırları takip et.", "Tebalkan huruf besar dan garis titik-titik.", "沿着大字母和虚线工整描红。", "大きな文字と点線をていねいになぞろう。");
  const findInstr = L14("Circle every matching letter hidden in the grid.", "ছকের মধ্যে লুকানো প্রতিটি মিল অক্ষরে গোল দাগ দিন।", "ضع دائرة حول كل حرف مطابق في الشبكة.", "ग्रिड में छुपे हर समान अक्षर पर गोला लगाएँ।", "گرڈ میں چھپے ہر ملتے حرف پر دائرہ لگائیں۔", "Encierra cada letra igual en la cuadrícula.", "Entoure chaque lettre identique dans la grille.", "Kreise jeden passenden Buchstaben im Gitter ein.", "Circule cada letra igual na grade.", "Обведи каждую нужную букву в сетке.", "Tablodaki eşleşen her harfi daire içine al.", "Lingkari setiap huruf yang sama di kotak.", "圈出表格中隐藏的所有目标字母。", "マスの中に隠れた同じ文字に丸をつけよう。");
  const matchInstr = L14("Draw a line from each big letter to its little twin.", "প্রতিটি বড় বর্ণকে তার ছোট বর্ণের সাথে দাগ দিয়ে মেলান।", "صل كل حرف كبير بنظيره الصغير.", "हर बड़े अक्षर को उसके छोटे साथी से मिलाएँ।", "ہر بڑے حرف کو اس کے چھوٹے حرف سے ملائیں۔", "Une cada letra mayúscula con su minúscula.", "Relie chaque majuscule à sa minuscule.", "Verbinde jeden Groß- mit dem Kleinbuchstaben.", "Ligue cada letra maiúscula à minúscula.", "Соедини каждую заглавную букву со строчной.", "Her büyük harfi küçük eşiyle çizgiyle bağla.", "Tarik garis dari huruf besar ke huruf kecil.", "把每个大写字母连到它的小写伙伴。", "大文字と小文字を線でつなごう。");
  const missingInstr = L14("Write the missing letters to complete the sequence.", "ক্রমটি সম্পূর্ণ করতে ফাঁকা ঘরে সঠিক বর্ণ লিখুন।", "اكتب الحروف الناقصة لإكمال الترتيب.", "क्रम पूरा करने के लिए छूटे हुए अक्षर लिखें।", "ترتیب مکمل کرنے کے لیے خالی خانے بھریں۔", "Escribe las letras que faltan para completar.", "Écris les lettres manquantes pour compléter.", "Schreibe die fehlenden Buchstaben in die Lücken.", "Escreva as letras que faltam na sequência.", "Впиши пропущенные буквы в ряд.", "Sırayı tamamlamak için eksik harfleri yaz.", "Tulis huruf yang hilang agar urutan lengkap.", "填入缺少的字母完成序列。", "あいたところに文字を入れて完成させよう。");
  const soundInstr = L14("Say the picture name aloud and circle its starting letter.", "ছবির নাম জোরে বলুন এবং শুরুর বর্ণে গোল দাগ দিন।", "انطق اسم الصورة وضع دائرة حول حرفها الأول.", "चित्र का नाम बोलें और पहले अक्षर पर गोला लगाएँ।", "تصویر کا نام بولیں اور پہلے حرف پر دائرہ لگائیں۔", "Di el nombre del dibujo y rodea su primera letra.", "Dis le mot et entoure sa première lettre.", "Sag das Wort laut und kreise den Anfangsbuchstaben ein.", "Fale o nome da figura e circule a primeira letra.", "Назови картинку и обведи первую букву.", "Resmin adını söyle ve ilk harfi daire içine al.", "Sebut nama gambar dan lingkari huruf awalnya.", "大声说出图片名称，圈出首字母。", "絵の名前を言って、最初の文字に丸をつけよう。");

  // 1. ENGLISH ALPHABET — 130 sheets (5 × 26)
  PRESCHOOL_ENGLISH_ALPHABET.forEach((l, i) => {
    const d: WorksheetDifficulty = i < 9 ? "easy" : i < 18 ? "medium" : "challenge";
    push({ id: `en-trace-${l.char}`, category: "english-alphabet", subtype: "en-trace", difficulty: d, ageRange: "3-5", index: i + 1, hasAnswerKey: false, badge: l.char, accent: "#2A9D8F", title: withSuffix(enTraceBase, l.char), instruction: traceInstr, guardianTip: l.phonicsCue, paramA: l.char, paramB: l.word, paramC: l.emoji });
    push({ id: `en-find-${l.char}`, category: "english-alphabet", subtype: "en-find", difficulty: d, ageRange: "3-5", index: i + 27, hasAnswerKey: true, badge: l.char, accent: "#2A9D8F", title: withSuffix(enFindBase, l.char), instruction: findInstr, guardianTip: WORKSHEET_CATEGORY_MAP["english-alphabet"].guardianTip, paramA: l.char });
    push({ id: `en-match-${i + 1}`, category: "english-alphabet", subtype: "en-match-case", difficulty: d, ageRange: "4-6", index: i + 53, hasAnswerKey: true, badge: `${l.char}${l.char.toLowerCase()}`, accent: "#2A9D8F", title: withSuffix(enMatchBase, `#${i + 1}`), instruction: matchInstr, guardianTip: WORKSHEET_CATEGORY_MAP["english-alphabet"].guardianTip, paramA: i });
    push({ id: `en-missing-${i + 1}`, category: "english-alphabet", subtype: "en-missing", difficulty: d, ageRange: "4-6", index: i + 79, hasAnswerKey: true, badge: `${l.char}…`, accent: "#2A9D8F", title: withSuffix(enMissBase, `#${i + 1}`), instruction: missingInstr, guardianTip: WORKSHEET_CATEGORY_MAP["english-alphabet"].guardianTip, paramA: i });
    push({ id: `en-sound-${l.char}`, category: "english-alphabet", subtype: "en-sound", difficulty: d, ageRange: "4-6", index: i + 105, hasAnswerKey: true, badge: l.emoji, accent: "#2A9D8F", title: withSuffix(enSoundBase, l.char), instruction: soundInstr, guardianTip: l.phonicsCue, paramA: i });
  });

  // 2. BANGLA SCRIPT — 80 sheets (50 full letters + 10 groups + 10 find + 10 missing)
  const bnTraceBase = L14("Bangla Letter", "বাংলা বর্ণ", "حرف بنغالي", "बांग्ला अक्षर", "بنگلہ حرف", "Letra bengalí", "Lettre bengali", "Bengalisch", "Letra bengali", "Бенгальская буква", "Bengalce Harf", "Huruf Bengali", "孟加拉字母", "ベンガル文字");
  const bnGroupBase = L14("Bangla Group Practice", "বাংলা দল অনুশীলন", "مجموعة بنغالية", "बांग्ला समूह अभ्यास", "بنگلہ گروپ مشق", "Grupo bengalí", "Groupe bengali", "Bengalische Gruppe", "Grupo bengali", "Группа букв", "Bengalce Grup", "Grup Bengali", "孟加拉字母组", "ベンガル文字グループ");
  FULL_BANGLA_ALPHABET.forEach((l, i) => {
    const d: WorksheetDifficulty = i < 11 ? "easy" : i < 32 ? "medium" : "challenge";
    push({ id: `bn-trace-${i + 1}`, category: "bangla-script", subtype: "bn-trace", difficulty: d, ageRange: "3-5", index: i + 1, hasAnswerKey: false, badge: l.char, accent: "#6B9080", title: withSuffix(bnTraceBase, l.char), instruction: traceInstr, guardianTip: WORKSHEET_CATEGORY_MAP["bangla-script"].guardianTip, paramA: i });
  });
  for (let g = 0; g < 10; g++) {
    const d: WorksheetDifficulty = g < 3 ? "easy" : g < 7 ? "medium" : "challenge";
    push({ id: `bn-group-${g + 1}`, category: "bangla-script", subtype: "bn-group", difficulty: d, ageRange: "4-6", index: 51 + g, hasAnswerKey: false, badge: FULL_BANGLA_ALPHABET[(g * 5) % 50].char, accent: "#6B9080", title: withSuffix(bnGroupBase, `#${g + 1}`), instruction: traceInstr, guardianTip: WORKSHEET_CATEGORY_MAP["bangla-script"].guardianTip, paramA: g });
    push({ id: `bn-find-${g + 1}`, category: "bangla-script", subtype: "bn-find", difficulty: d, ageRange: "4-6", index: 61 + g, hasAnswerKey: true, badge: FULL_BANGLA_ALPHABET[(g * 4) % 50].char, accent: "#6B9080", title: withSuffix(enFindBase, FULL_BANGLA_ALPHABET[(g * 4) % 50].char), instruction: findInstr, guardianTip: WORKSHEET_CATEGORY_MAP["bangla-script"].guardianTip, paramA: (g * 4) % 50 });
    push({ id: `bn-missing-${g + 1}`, category: "bangla-script", subtype: "bn-missing", difficulty: d, ageRange: "4-6", index: 71 + g, hasAnswerKey: true, badge: `${FULL_BANGLA_ALPHABET[(g * 4) % 45].char}…`, accent: "#6B9080", title: withSuffix(enMissBase, `BN #${g + 1}`), instruction: missingInstr, guardianTip: WORKSHEET_CATEGORY_MAP["bangla-script"].guardianTip, paramA: g });
  }

  // 3. ARABIC SCRIPT — 80 sheets (28 full trace + 14 pairs + 14 find + 14 missing + 10 harakat)
  const arTraceBase = L14("Arabic Letter", "আরবি বর্ণ", "حرف عربي", "अरबी अक्षर", "عربی حرف", "Letra árabe", "Lettre arabe", "Arabischer Buchstabe", "Letra árabe", "Арабская буква", "Arapça Harf", "Huruf Arab", "阿拉伯字母", "アラビア文字");
  const arPairBase = L14("Arabic Pair Trace", "আরবি জোড়া বর্ণ", "زوج الحروف", "अरबी जोड़ा अभ्यास", "عربی جوڑا مشق", "Pareja árabe", "Paire arabe", "Arabisches Paar", "Par árabe", "Пара букв", "Arapça Çift", "Pasangan Arab", "阿语双字描红", "アラビア2文字");
  const arHarakatBase = L14("Arabic Harakat", "আরবি হরকত অনুশীলন", "الحركات القصيرة", "अरबी हरकत", "عربی حرکات", "Harakat árabe", "Voyelles arabes", "Arabische Vokale", "Harakat árabe", "Огласовки", "Arapça Hareke", "Harakat Arab", "阿语音符", "アラビア母音記号");
  PRESCHOOL_ARABIC_ALPHABET.forEach((l, i) => {
    const d: WorksheetDifficulty = i < 10 ? "easy" : i < 20 ? "medium" : "challenge";
    push({ id: `ar-trace-${i + 1}`, category: "arabic-script", subtype: "ar-trace", difficulty: d, ageRange: "3-5", index: i + 1, hasAnswerKey: false, badge: l.char, accent: "#457B9D", title: withSuffix(arTraceBase, l.char), instruction: traceInstr, guardianTip: WORKSHEET_CATEGORY_MAP["arabic-script"].guardianTip, paramA: i });
  });
  for (let i = 0; i < 14; i++) {
    const d: WorksheetDifficulty = i < 5 ? "easy" : i < 10 ? "medium" : "challenge";
    const a = PRESCHOOL_ARABIC_ALPHABET[i * 2];
    const b = PRESCHOOL_ARABIC_ALPHABET[(i * 2 + 1) % 28];
    push({ id: `ar-pair-${i + 1}`, category: "arabic-script", subtype: "ar-pair", difficulty: d, ageRange: "4-6", index: 29 + i, hasAnswerKey: false, badge: `${a.char}${b.char}`, accent: "#457B9D", title: withSuffix(arPairBase, `${a.char} · ${b.char}`), instruction: traceInstr, guardianTip: WORKSHEET_CATEGORY_MAP["arabic-script"].guardianTip, paramA: i });
    push({ id: `ar-find-${i + 1}`, category: "arabic-script", subtype: "ar-find", difficulty: d, ageRange: "4-6", index: 43 + i, hasAnswerKey: true, badge: a.char, accent: "#457B9D", title: withSuffix(enFindBase, a.char), instruction: findInstr, guardianTip: WORKSHEET_CATEGORY_MAP["arabic-script"].guardianTip, paramA: i * 2 });
    push({ id: `ar-missing-${i + 1}`, category: "arabic-script", subtype: "ar-missing", difficulty: d, ageRange: "4-6", index: 57 + i, hasAnswerKey: true, badge: `${a.char}…`, accent: "#457B9D", title: withSuffix(enMissBase, `AR #${i + 1}`), instruction: missingInstr, guardianTip: WORKSHEET_CATEGORY_MAP["arabic-script"].guardianTip, paramA: i });
  }
  for (let i = 0; i < 10; i++) {
    push({ id: `ar-harakat-${i + 1}`, category: "arabic-script", subtype: "ar-harakat", difficulty: i < 4 ? "easy" : "medium", ageRange: "4-6", index: 71 + i, hasAnswerKey: false, badge: "َ ِ ُ", accent: "#457B9D", title: withSuffix(arHarakatBase, `#${i + 1}`), instruction: traceInstr, guardianTip: WORKSHEET_CATEGORY_MAP["arabic-script"].guardianTip, paramA: i });
  }

  // 4. NUMBERS & COUNTING — 160 sheets (8 subtypes × 20)
  const nTrace = L14("Trace Number", "সংখ্যা লিখুন", "تتبع الرقم", "संख्या लिखें", "نمبر لکھیں", "Traza el número", "Trace le chiffre", "Zahl nachspuren", "Trace o número", "Обведи цифру", "Sayıyı Çiz", "Tebalkan Angka", "描写数字", "すうじなぞり");
  const nCircle = L14("Count & Circle", "গুনুন ও গোল করুন", "عد وضع دائرة", "गिनो और गोला लगाओ", "گنیں اور دائرہ لگائیں", "Cuenta y rodea", "Compte et entoure", "Zähle & kreise ein", "Conte e circule", "Сосчитай и обведи", "Say ve Daireye Al", "Hitung & Lingkari", "点数圈一圈", "かぞえてまる");
  const nMatch = L14("Count & Match", "গুনুন ও মেলান", "عد وصل", "गिनो और मिलाओ", "گنیں اور ملائیں", "Cuenta y une", "Compte et relie", "Zähle & verbinde", "Conte e ligue", "Сосчитай и соедини", "Say ve Eşleştir", "Hitung & Cocokkan", "点数连线", "かぞえてつなごう");
  const nMiss = L14("Missing Numbers", "ফাঁকা সংখ্যা পূরণ", "الأرقام الناقصة", "छूटी संख्याएँ", "غائب اعداد", "Números que faltan", "Nombres manquants", "Fehlende Zahlen", "Números que faltam", "Пропущенные числа", "Eksik Sayılar", "Angka yang Hilang", "填空数字", "ぬけたすうじ");
  const nAdd = L14("Visual Addition", "ছবি দেখে যোগ", "الجمع بالصور", "चित्र देखकर जोड़", "تصویری جمع", "Suma visual", "Addition visuelle", "Bild-Addition", "Soma visual", "Сложение по картинкам", "Görsel Toplama", "Penjumlahan Gambar", "看图加法", "えでみるたしざん");
  const nSub = L14("Visual Subtraction", "ছবি দেখে বিয়োগ", "الطرح بالصور", "चित्र देखकर घटाव", "تصویری تفریق", "Resta visual", "Soustraction visuelle", "Bild-Subtraktion", "Subtração visual", "Вычитание по картинкам", "Görsel Çıkarma", "Pengurangan Gambar", "看图减法", "えでみるひきざん");
  const nCmp = L14("More, Less or Equal", "বেশি, কম না সমান", "أكثر أم أقل أم يساوي", "ज़्यादा, कम या बराबर", "زیادہ، کم یا برابر", "Más, menos o igual", "Plus, moins ou égal", "Mehr, weniger oder gleich", "Mais, menos ou igual", "Больше, меньше, равно", "Çok, Az veya Eşit", "Lebih, Kurang, Sama", "比大小", "おおきい・ちいさい");
  const nTen = L14("Ten-Frame Builder", "টেন-ফ্রেম অনুশীলন", "إطار العشرة", "टेन-फ्रेम", "ٹین فریم", "Marco de diez", "Boîte de dix", "Zehnerfeld", "Quadro de dez", "Десятичная рамка", "Onluk Çerçeve", "Bingkai Sepuluh", "十格阵练习", "10のわく");
  const nInstr = L14("Count slowly and write your answer neatly.", "আস্তে গুনুন এবং পরিষ্কার করে উত্তর লিখুন।", "عد ببطء واكتب الإجابة بوضوح.", "धीरे-धीरे गिनें और साफ़ उत्तर लिखें।", "آہستہ گنیں اور صاف جواب لکھیں۔", "Cuenta despacio y escribe la respuesta.", "Compte doucement et écris la réponse.", "Zähle langsam und schreibe die Antwort auf.", "Conte devagar e escreva a resposta.", "Считай не спеша и запиши ответ.", "Yavaşça say ve cevabı düzgünce yaz.", "Hitung pelan dan tulis jawaban dengan rapi.", "慢慢数一数，工整写下答案。", "ゆっくり数えて答えを書こう。");
  for (let i = 1; i <= 20; i++) {
    const d: WorksheetDifficulty = i <= 7 ? "easy" : i <= 14 ? "medium" : "challenge";
    const numObj = PRESCHOOL_NUMBERS_1_TO_20[i - 1];
    push({ id: `num-trace-${i}`, category: "numbers-counting", subtype: "num-trace", difficulty: d, ageRange: i <= 10 ? "3-5" : "4-6", index: i, hasAnswerKey: false, badge: String(i), accent: "#E76F51", title: withSuffix(nTrace, String(i)), instruction: nInstr, guardianTip: WORKSHEET_CATEGORY_MAP["numbers-counting"].guardianTip, paramA: i, paramB: numObj?.icon ?? "star" });
    push({ id: `num-circle-${i}`, category: "numbers-counting", subtype: "num-count-circle", difficulty: d, ageRange: "3-5", index: 20 + i, hasAnswerKey: true, badge: String(i), accent: "#E76F51", title: withSuffix(nCircle, `#${i}`), instruction: nInstr, guardianTip: WORKSHEET_CATEGORY_MAP["numbers-counting"].guardianTip, paramA: i });
    push({ id: `num-match-${i}`, category: "numbers-counting", subtype: "num-count-match", difficulty: d, ageRange: "3-5", index: 40 + i, hasAnswerKey: true, badge: `${i}↔`, accent: "#E76F51", title: withSuffix(nMatch, `#${i}`), instruction: nInstr, guardianTip: WORKSHEET_CATEGORY_MAP["numbers-counting"].guardianTip, paramA: i });
    push({ id: `num-missing-${i}`, category: "numbers-counting", subtype: "num-missing", difficulty: d, ageRange: "4-6", index: 60 + i, hasAnswerKey: true, badge: `?_`, accent: "#E76F51", title: withSuffix(nMiss, `#${i}`), instruction: nInstr, guardianTip: WORKSHEET_CATEGORY_MAP["numbers-counting"].guardianTip, paramA: i });
    push({ id: `num-add-${i}`, category: "numbers-counting", subtype: "num-add", difficulty: d, ageRange: "4-6", index: 80 + i, hasAnswerKey: true, badge: "+", accent: "#E76F51", title: withSuffix(nAdd, `#${i}`), instruction: nInstr, guardianTip: WORKSHEET_CATEGORY_MAP["numbers-counting"].guardianTip, paramA: i });
    push({ id: `num-sub-${i}`, category: "numbers-counting", subtype: "num-sub", difficulty: d, ageRange: "5-7", index: 100 + i, hasAnswerKey: true, badge: "−", accent: "#E76F51", title: withSuffix(nSub, `#${i}`), instruction: nInstr, guardianTip: WORKSHEET_CATEGORY_MAP["numbers-counting"].guardianTip, paramA: i });
    push({ id: `num-compare-${i}`, category: "numbers-counting", subtype: "num-compare", difficulty: d, ageRange: "4-6", index: 120 + i, hasAnswerKey: true, badge: "<=>", accent: "#E76F51", title: withSuffix(nCmp, `#${i}`), instruction: nInstr, guardianTip: WORKSHEET_CATEGORY_MAP["numbers-counting"].guardianTip, paramA: i });
    push({ id: `num-tenframe-${i}`, category: "numbers-counting", subtype: "num-tenframe", difficulty: d, ageRange: "4-6", index: 140 + i, hasAnswerKey: true, badge: `⊞${i}`, accent: "#E76F51", title: withSuffix(nTen, `#${i}`), instruction: nInstr, guardianTip: WORKSHEET_CATEGORY_MAP["numbers-counting"].guardianTip, paramA: i });
  }

  // 5. WORD SEARCH — 120 sheets (6 themes × 20 seeded puzzles)
  const wsThemes: { id: MegaWordSearchTheme; emoji: string; label: PreschoolLocalized }[] = [
    { id: "animals", emoji: "🐾", label: L14("Animals", "প্রাণী", "حيوانات", "जानवर", "جانور", "Animales", "Animaux", "Tiere", "Animais", "Животные", "Hayvanlar", "Hewan", "动物", "どうぶつ") },
    { id: "nature", emoji: "🌿", label: L14("Nature", "প্রকৃতি", "طبيعة", "प्रकृति", "قدرت", "Naturaleza", "Nature", "Natur", "Natureza", "Природа", "Doğa", "Alam", "自然", "しぜん") },
    { id: "food", emoji: "🍎", label: L14("Food", "খাবার", "طعام", "भोजन", "کھانا", "Comida", "Nourriture", "Essen", "Comida", "Еда", "Yiyecek", "Makanan", "食物", "たべもの") },
    { id: "colors", emoji: "🌈", label: L14("Colors", "রং", "ألوان", "रंग", "رنگ", "Colores", "Couleurs", "Farben", "Cores", "Цвета", "Renkler", "Warna", "颜色", "いろ") },
    { id: "body", emoji: "✋", label: L14("Body Parts", "শরীরের অংশ", "أعضاء الجسم", "शरीर के अंग", "جسم کے حصے", "Cuerpo", "Corps", "Körper", "Corpo", "Тело", "Vücut", "Tubuh", "身体", "からだ") },
    { id: "home", emoji: "🏠", label: L14("My Home", "আমার বাড়ি", "منزلي", "मेरा घर", "میرا گھر", "Hogar", "Maison", "Zuhause", "Casa", "Дом", "Ev", "Rumah", "我的家", "おうち") },
  ];
  const wsInstr = L14("Find and circle every word from the list below.", "নিচের তালিকা থেকে প্রতিটি শব্দ খুঁজে গোল দাগ দিন।", "ابحث وضع دائرة حول كل كلمة من القائمة.", "नीचे दी गई सूची का हर शब्द खोजें और गोला लगाएँ।", "نیچے دی گئی فہرست کا ہر لفظ تلاش کریں۔", "Busca y encierra cada palabra de la lista.", "Trouve et entoure chaque mot de la liste.", "Finde und kreise jedes Wort der Liste ein.", "Encontre e circule cada palavra da lista.", "Найди и обведи каждое слово из списка.", "Aşağıdaki listedeki her kelimeyi bul ve daire içine al.", "Cari dan lingkari setiap kata dalam daftar.", "找出并圈出下方清单中的每个词。", "下のリストのことばを探して丸をつけよう。");
  let wsIdx = 0;
  for (const th of wsThemes) {
    for (let n = 1; n <= 20; n++) {
      wsIdx++;
      const d: WorksheetDifficulty = n <= 7 ? "easy" : n <= 14 ? "medium" : "challenge";
      push({ id: `ws-${th.id}-${n}`, category: "word-search", subtype: "word-search", difficulty: d, ageRange: d === "easy" ? "4-6" : "5-7", index: wsIdx, hasAnswerKey: true, badge: th.emoji, accent: "#264653", title: withSuffix(th.label, `#${n}`), instruction: wsInstr, guardianTip: WORKSHEET_CATEGORY_MAP["word-search"].guardianTip, paramA: th.id, paramB: n });
    }
  }

  // 6. CUT & GLUE — 100 sheets (4 × 25)
  const cgShapes = L14("Cut & Match Shapes", "আকৃতি কাটো ও মেলান", "قص وطابق الأشكال", "आकार काटो और मिलाओ", "اشکال کاٹیں اور ملائیں", "Recorta formas", "Découpe formes", "Formen ausschneiden", "Recorte formas", "Вырежи фигуры", "Şekil Kes-Yapıştır", "Gunting Bentuk", "剪贴形状配对", "かたちきってはる");
  const cgAnimals = L14("Cut & Build Board", "প্রাণী কাটো ও সাজাও", "قص ورتب الصور", "काटो और सजाओ", "کاٹیں اور بنائیں", "Tablero recorta", "Planche à découper", "Ausschneidebrett", "Quadro de recorte", "Вырежи и собери", "Kes ve Diz Panosu", "Papan Gunting", "剪贴拼图板", "きってならべる");
  const cgSize = L14("Size Order Cut-Out", "ছোট থেকে বড় সাজান", "رتّب حسب الحجم", "आकार के क्रम में लगाएँ", "سائز کے مطابق ترتیب", "Orden de tamaño", "Ordre de taille", "Nach Größe ordnen", "Ordem de tamanho", "По размеру", "Boyut Sıralama", "Urutan Ukuran", "大小排序剪贴", "おおきさじゅん");
  const cgPat = L14("Cut & Finish Pattern", "ছন্দ কাটো ও সম্পূর্ণ করো", "قص وأكمل النمط", "पैटर्न पूरा करो", "پیٹرن مکمل کریں", "Completa patrón", "Complète la suite", "Muster fertigkleben", "Complete padrão", "Доклей узор", "Örüntü Tamamla", "Lengkapi Pola", "剪贴规律接龙", "パターンをはろう");
  const cgInstr = L14("Cut along the dashed lines and glue each piece in its matching spot.", "ডট-দাগ বরাবর কেটে প্রতিটি টুকরো সঠিক ঘরে লাগান।", "قص على الخطوط المتقطعة والصق كل قطعة في مكانها.", "बिंदु रेखा पर काटकर सही जगह पर चिपकाएँ।", "ڈاٹ لائن پر کاٹیں اور صحیح جگہ چپکائیں۔", "Recorta por las líneas punteadas y pega cada pieza.", "Découpe sur les pointillés et colle au bon endroit.", "Schneide entlang der Linien aus und klebe richtig ein.", "Recorte nos pontilhados e cole no lugar certo.", "Вырежи по пунктиру и приклей на место.", "Noktalı çizgilerden kesip doğru yere yapıştır.", "Gunting garis putus lalu tempel di tempat yang cocok.", "沿虚线剪开，将每个拼块贴到正确位置。", "点線を切って、ぴったりの場所に貼ろう。");
  for (let i = 1; i <= 25; i++) {
    const d: WorksheetDifficulty = i <= 9 ? "easy" : i <= 17 ? "medium" : "challenge";
    push({ id: `cut-shapes-${i}`, category: "cut-and-glue", subtype: "cut-shapes", difficulty: d, ageRange: "3-5", index: i, hasAnswerKey: true, badge: "🔷", accent: "#9B5DE5", title: withSuffix(cgShapes, `#${i}`), instruction: cgInstr, guardianTip: WORKSHEET_CATEGORY_MAP["cut-and-glue"].guardianTip, paramA: i });
    push({ id: `cut-animals-${i}`, category: "cut-and-glue", subtype: "cut-animals", difficulty: d, ageRange: "3-5", index: 25 + i, hasAnswerKey: true, badge: "🐾", accent: "#9B5DE5", title: withSuffix(cgAnimals, `#${i}`), instruction: cgInstr, guardianTip: WORKSHEET_CATEGORY_MAP["cut-and-glue"].guardianTip, paramA: i });
    push({ id: `cut-size-${i}`, category: "cut-and-glue", subtype: "cut-size", difficulty: d, ageRange: "3-5", index: 50 + i, hasAnswerKey: true, badge: "S·M·L", accent: "#9B5DE5", title: withSuffix(cgSize, `#${i}`), instruction: cgInstr, guardianTip: WORKSHEET_CATEGORY_MAP["cut-and-glue"].guardianTip, paramA: i });
    push({ id: `cut-pattern-${i}`, category: "cut-and-glue", subtype: "cut-pattern", difficulty: d, ageRange: "4-6", index: 75 + i, hasAnswerKey: true, badge: "✂️", accent: "#9B5DE5", title: withSuffix(cgPat, `#${i}`), instruction: cgInstr, guardianTip: WORKSHEET_CATEGORY_MAP["cut-and-glue"].guardianTip, paramA: i });
  }

  // 7. DRAWING & COLORING — 100 sheets (4 × 25)
  const drColor = L14("Color the Scene", "ছবিটি রং করুন", "لوّن المشهد", "चित्र में रंग भरें", "تصویر میں رنگ بھریں", "Colorea la escena", "Colorie la scène", "Bild ausmalen", "Pinte a cena", "Раскрась картинку", "Sahneyi Boya", "Warnai Gambar", "给场景涂色", "ぬりえ");
  const drTrace = L14("Trace & Draw", "দাগ ধরে আঁকুন", "تتبع وارسم", "ट्रेस करके बनाएँ", "ٹریس اور ڈرا", "Traza y dibuja", "Trace et dessine", "Nachzeichnen", "Trace e desenhe", "Обведи и нарисуй", "Çiz ve Boya", "Jiplak & Gambar", "描线学画", "なぞってかこう");
  const drNum = L14("Color by Number", "সংখ্যা দেখে রং", "التلوين بالأرقام", "नंबर से रंग भरें", "نمبر کے مطابق رنگ", "Colorea por número", "Coloriage codé", "Malen nach Zahlen", "Pinte por número", "По номерам", "Sayıyla Boya", "Warna Angka", "数字填色", "すうじぬりえ");
  const drSym = L14("Symmetry Mirror Draw", "অর্ধেক দেখে বাকিটা আঁকুন", "ارسم النصف الآخر", "दूसरा आधा बनाएँ", "دوسرا آدھا بنائیں", "Dibuja la simetría", "Dessine le miroir", "Spiegelbild malen", "Desenhe a simetria", "Дорисуй половину", "Simetri Çiz", "Gambar Simetri", "对称补画", "はんぶんかこう");
  const drInstr = L14("Use your favorite crayons or pencils and enjoy creating!", "পছন্দের ক্রেয়ন বা পেন্সিল দিয়ে মনের মতো আঁকুন ও রং করুন!", "استخدم ألوانك المفضلة واستمتع بالإبداع!", "अपने पसंदीदा रंगों से सुंदर चित्र बनाएँ!", "اپنے پسندیدہ رنگوں سے خوبصورت تصویر بنائیں!", "Usa tus crayones favoritos y disfruta creando.", "Utilise tes crayons préférés et amuse-toi.", "Nutze deine Lieblingsstifte und sei kreativ!", "Use seus lápis favoritos e divirta-se.", "Используй любимые карандаши и твори!", "Sevdiğin boyalarla özgürce çiz ve boya!", "Pakai krayon favoritmu dan berkreasilah!", "拿起喜欢的彩笔尽情创作吧！", "好きなクレヨンで自由に楽しもう！");
  for (let i = 0; i < 25; i++) {
    const scene = COLOR_SCENE_IDS[i];
    const d: WorksheetDifficulty = i < 9 ? "easy" : i < 17 ? "medium" : "challenge";
    push({ id: `color-scene-${scene}`, category: "drawing-coloring", subtype: "color-scene", difficulty: d, ageRange: "2-4", index: i + 1, hasAnswerKey: false, badge: COLOR_SCENE_EMOJIS[scene], accent: "#EC7D88", title: withSuffix(drColor, `${COLOR_SCENE_EMOJIS[scene]} #${i + 1}`), instruction: drInstr, guardianTip: WORKSHEET_CATEGORY_MAP["drawing-coloring"].guardianTip, paramA: scene });
    push({ id: `trace-draw-${i + 1}`, category: "drawing-coloring", subtype: "trace-draw", difficulty: d, ageRange: "3-5", index: 26 + i, hasAnswerKey: false, badge: "✏️", accent: "#EC7D88", title: withSuffix(drTrace, `#${i + 1}`), instruction: drInstr, guardianTip: WORKSHEET_CATEGORY_MAP["drawing-coloring"].guardianTip, paramA: i });
    push({ id: `color-num-${i + 1}`, category: "drawing-coloring", subtype: "color-by-num", difficulty: d, ageRange: "4-6", index: 51 + i, hasAnswerKey: true, badge: "1–4", accent: "#EC7D88", title: withSuffix(drNum, `#${i + 1}`), instruction: drInstr, guardianTip: WORKSHEET_CATEGORY_MAP["drawing-coloring"].guardianTip, paramA: i });
    push({ id: `symmetry-${i + 1}`, category: "drawing-coloring", subtype: "symmetry-draw", difficulty: d, ageRange: "4-6", index: 76 + i, hasAnswerKey: false, badge: "◐", accent: "#EC7D88", title: withSuffix(drSym, `#${i + 1}`), instruction: drInstr, guardianTip: WORKSHEET_CATEGORY_MAP["drawing-coloring"].guardianTip, paramA: i });
  }

  // 8. PATTERNS & LOGIC — 100 sheets (30 patterns + 25 odd-one-out + 25 shadow + 20 sort)
  const ptSeq = L14("What Comes Next?", "এরপর কী আসবে?", "ماذا يأتي بعد ذلك؟", "अगला क्या आएगा?", "اگلا کیا آئے گا؟", "¿Qué sigue?", "Que vient-il ?", "Was kommt danach?", "O que vem depois?", "Что дальше?", "Sıradaki Ne?", "Apa Berikutnya?", "下一个是什么？", "つぎはなあに？");
  const ptOdd = L14("Odd One Out", "ভিন্ন ছবিটি খুঁজুন", "اكتشف المختلف", "अलग चित्र चुनें", "مختلف تصویر ڈھونڈیں", "Encuentra el diferente", "Trouve l'intrus", "Finde den Ausreißer", "Ache o diferente", "Найди лишнее", "Farklı Olanı Bul", "Cari yang Berbeda", "找不同", "なかまはずれ");
  const ptShd = L14("Shadow Match", "ছায়া মেলান", "طابق الظل", "छाया मिलान", "سائے کا ملاپ", "Une la sombra", "Associe l'ombre", "Schatten zuordnen", "Ligue a sombra", "Найди тень", "Gölge Eşleştir", "Cocokkan Bayangan", "影子配对", "かげあわせ");
  const ptCat = L14("Category Sort", "একই দলের ছবি বাছাই", "صنّف الأشياء", "सही समूह छाँटें", "صحیح گروپ چنیں", "Clasifica por grupo", "Classe par groupe", "Nach Gruppe sortieren", "Separe por grupo", "Распредели по группам", "Gruba Göre Ayır", "Kelompokkan", "分类圈一圈", "なかまわけ");
  const ptInstr = L14("Look closely at each row and circle or draw your answer.", "প্রতিটি সারি মনোযোগ দিয়ে দেখুন এবং সঠিক উত্তরটি বেছে নিন।", "انظر جيداً إلى كل صف واختر الإجابة الصحيحة.", "हर पंक्ति को ध्यान से देखें और सही उत्तर चुनें।", "ہر قطار غور سے دیکھیں اور صحیح جواب چنیں۔", "Observa cada fila y encierra tu respuesta.", "Observe bien chaque ligne et entoure ta réponse.", "Schau jede Reihe genau an und wähle die Antwort.", "Observe cada linha e circule a resposta.", "Внимательно посмотри на ряд и отметь ответ.", "Her satıra dikkatlice bak ve cevabı işaretle.", "Lihat tiap baris dengan teliti lalu lingkari jawaban.", "仔细观察每一行，圈出或画出你的答案。", "よく見て答えに丸をつけたり描いたりしよう。");
  for (let i = 1; i <= 30; i++) {
    const d: WorksheetDifficulty = i <= 10 ? "easy" : i <= 20 ? "medium" : "challenge";
    push({ id: `pattern-${i}`, category: "patterns-logic", subtype: "pattern-complete", difficulty: d, ageRange: "3-5", index: i, hasAnswerKey: true, badge: i % 2 ? "AB" : "ABC", accent: "#F4A261", title: withSuffix(ptSeq, `#${i}`), instruction: ptInstr, guardianTip: WORKSHEET_CATEGORY_MAP["patterns-logic"].guardianTip, paramA: i });
  }
  for (let i = 1; i <= 25; i++) {
    const d: WorksheetDifficulty = i <= 9 ? "easy" : i <= 17 ? "medium" : "challenge";
    push({ id: `odd-${i}`, category: "patterns-logic", subtype: "odd-one-out", difficulty: d, ageRange: "3-5", index: 30 + i, hasAnswerKey: true, badge: "≠", accent: "#F4A261", title: withSuffix(ptOdd, `#${i}`), instruction: ptInstr, guardianTip: WORKSHEET_CATEGORY_MAP["patterns-logic"].guardianTip, paramA: i });
    push({ id: `shadow-${i}`, category: "patterns-logic", subtype: "shadow-match", difficulty: d, ageRange: "3-5", index: 55 + i, hasAnswerKey: true, badge: "◼", accent: "#F4A261", title: withSuffix(ptShd, `#${i}`), instruction: ptInstr, guardianTip: WORKSHEET_CATEGORY_MAP["patterns-logic"].guardianTip, paramA: i });
  }
  for (let i = 1; i <= 20; i++) {
    push({ id: `sort-${i}`, category: "patterns-logic", subtype: "category-sort", difficulty: i <= 8 ? "easy" : "medium", ageRange: "4-6", index: 80 + i, hasAnswerKey: true, badge: "🗂️", accent: "#F4A261", title: withSuffix(ptCat, `#${i}`), instruction: ptInstr, guardianTip: WORKSHEET_CATEGORY_MAP["patterns-logic"].guardianTip, paramA: i });
  }

  // 9. FINE MOTOR: LINES, MAZES & DOT-TO-DOT — 100 sheets (4 × 25)
  const fmLine = L14("Line Tracing", "রেখা টানুন", "تتبع الخطوط", "रेखाएँ खींचें", "لکیریں ٹریس کریں", "Traza las líneas", "Trace les lignes", "Linien nachfahren", "Trace as linhas", "Обведи линии", "Çizgi Takibi", "Tebalkan Garis", "线条描红", "せんなぞり");
  const fmMaze = L14("Path Maze", "গোলকধাঁধা", "متاهة", "भूलभुलैया", "بھول بھلیاں", "Laberinto", "Labyrinthe", "Labyrinth", "Labirinto", "Лабиринт", "Labirent", "Labirin", "小迷宫", "めいろ");
  const fmDots = L14("Dot-to-Dot", "বিন্দু যুক্ত করুন", "صل النقاط", "बिंदु मिलाओ", "نقطے ملائیں", "Une los puntos", "Points à relier", "Punkte verbinden", "Ligue os pontos", "Соедини точки", "Nokta Birleştir", "Sambung Titik", "数字连点", "てんつなぎ");
  const fmRoad = L14("Follow the Road", "রাস্তা ধরে চলুন", "اتبع الطريق", "रास्ते पर चलें", "راستے پر چلیں", "Sigue el camino", "Suis la route", "Folge dem Weg", "Siga a estrada", "Иди по дорожке", "Yolu Takip Et", "Ikuti Jalan", "宽路控笔", "みちをたどろう");
  const fmInstr = L14("Keep your pencil on the path from start to finish!", "শুরু থেকে শেষ পর্যন্ত পেন্সিলটি পথের ভেতরে রাখুন!", "ابقِ قلمك على المسار من البداية إلى النهاية!", "शुरू से अंत तक पेंसिल को रास्ते पर रखें!", "شروع سے آخر تک پنسل راستے پر رکھیں!", "Mantén el lápiz en el camino de inicio a fin.", "Garde ton crayon sur le chemin du début à la fin.", "Bleib mit dem Stift vom Start bis zum Ziel auf dem Weg!", "Mantenha o lápis no caminho do início ao fim.", "Веди карандаш по дорожке от старта до финиша!", "Kalemini baştan sona yolda tut!", "Jaga pensil di jalur dari awal sampai akhir!", "沿着路径从起点一直画到终点！", "スタートからゴールまで線の上を通ろう！");
  for (let i = 1; i <= 25; i++) {
    const d: WorksheetDifficulty = i <= 9 ? "easy" : i <= 17 ? "medium" : "challenge";
    push({ id: `line-${i}`, category: "fine-motor", subtype: "line-trace", difficulty: d, ageRange: "2-4", index: i, hasAnswerKey: false, badge: "〰️", accent: "#3A86FF", title: withSuffix(fmLine, `#${i}`), instruction: fmInstr, guardianTip: WORKSHEET_CATEGORY_MAP["fine-motor"].guardianTip, paramA: LINE_PATTERNS[(i - 1) % LINE_PATTERNS.length], paramB: i });
    push({ id: `maze-${i}`, category: "fine-motor", subtype: "maze", difficulty: d, ageRange: d === "easy" ? "3-5" : "4-6", index: 25 + i, hasAnswerKey: true, badge: "🌀", accent: "#3A86FF", title: withSuffix(fmMaze, `#${i}`), instruction: fmInstr, guardianTip: WORKSHEET_CATEGORY_MAP["fine-motor"].guardianTip, paramA: i });
    push({ id: `dots-${i}`, category: "fine-motor", subtype: "dot-to-dot", difficulty: d, ageRange: "4-6", index: 50 + i, hasAnswerKey: true, badge: "1→", accent: "#3A86FF", title: withSuffix(fmDots, `#${i}`), instruction: fmInstr, guardianTip: WORKSHEET_CATEGORY_MAP["fine-motor"].guardianTip, paramA: i });
    push({ id: `road-${i}`, category: "fine-motor", subtype: "toddler-road", difficulty: "easy", ageRange: "2-4", index: 75 + i, hasAnswerKey: false, badge: "🚗", accent: "#3A86FF", title: withSuffix(fmRoad, `#${i}`), instruction: fmInstr, guardianTip: WORKSHEET_CATEGORY_MAP["fine-motor"].guardianTip, paramA: i });
  }

  // 10. EVERYDAY STEM, MONEY & TIME — 80 sheets (4 × 20)
  const stCyc = L14("Nature & Life Cycle", "প্রকৃতি ও জীবনচক্র", "دورة الحياة والطبيعة", "प्रकृति और जीवन चक्र", "فطرت اور زندگی کا چکر", "Naturaleza y ciclo", "Nature et cycles", "Natur & Lebenszyklus", "Natureza e ciclo", "Природа и цикл", "Doğa ve Döngü", "Alam & Siklus", "自然生命周期", "しぜんのしくみ");
  const stMon = L14("Coins & Saving", "মুদ্রা ও সঞ্চয়", "العملات والادخار", "सिक्के और बचत", "سکے اور بچت", "Monedas y ahorro", "Pièces et épargne", "Münzen & Sparen", "Moedas e poupança", "Монеты и копилка", "Para ve Birikim", "Koin & Menabung", "钱币与储蓄", "おかねとちょきん");
  const stTim = L14("Read the Clock", "ঘড়ি দেখা শিখুন", "قراءة الساعة", "घड़ी देखना सीखें", "گھڑی پڑھیں", "Lee el reloj", "Lis l'heure", "Uhr lesen", "Leia o relógio", "Учим время", "Saati Oku", "Baca Jam", "认识时钟", "とけいをよもう");
  const stHab = L14("Daily Good Habits", "দৈনন্দিন সুঅভ্যাস", "العادات اليومية", "अच्छी आदतें", "روزمرہ اچھی عادتیں", "Hábitos diarios", "Bonnes habitudes", "Gute Gewohnheiten", "Bons hábitos", "Полезные привычки", "İyi Alışkanlıklar", "Kebiasaan Baik", "每日好习惯", "いいしゅうかん");
  const stInstr = L14("Talk about each picture together and complete the task.", "প্রতিটি ছবি নিয়ে একসাথে কথা বলুন ও কাজটি শেষ করুন।", "تحدثوا معاً عن كل صورة وأكملوا النشاط.", "हर चित्र के बारे में बात करें और अभ्यास पूरा करें।", "ہر تصویر کے بارے میں بات کریں اور مکمل کریں۔", "Hablen sobre cada dibujo y completen la tarea.", "Parlez de chaque image et terminez l'exercice.", "Sprecht über jedes Bild und löst die Aufgabe.", "Conversem sobre cada imagem e completem.", "Обсудите картинки вместе и выполните задание.", "Her resim hakkında konuşup görevi tamamlayın.", "Bicarakan tiap gambar dan selesaikan latihan.", "一起聊聊每幅图，完成小任务吧。", "絵についてお話しながらやってみよう。");
  for (let i = 1; i <= 20; i++) {
    const d: WorksheetDifficulty = i <= 7 ? "easy" : i <= 14 ? "medium" : "challenge";
    push({ id: `stem-cycle-${i}`, category: "everyday-stem", subtype: "stem-cycle", difficulty: d, ageRange: "4-6", index: i, hasAnswerKey: true, badge: "🌱", accent: "#2E8B57", title: withSuffix(stCyc, `#${i}`), instruction: stInstr, guardianTip: WORKSHEET_CATEGORY_MAP["everyday-stem"].guardianTip, paramA: i });
    push({ id: `stem-money-${i}`, category: "everyday-stem", subtype: "stem-money", difficulty: d, ageRange: "5-7", index: 20 + i, hasAnswerKey: true, badge: "🪙", accent: "#2E8B57", title: withSuffix(stMon, `#${i}`), instruction: stInstr, guardianTip: WORKSHEET_CATEGORY_MAP["everyday-stem"].guardianTip, paramA: i });
    push({ id: `stem-time-${i}`, category: "everyday-stem", subtype: "stem-time", difficulty: d, ageRange: "5-7", index: 40 + i, hasAnswerKey: true, badge: "🕐", accent: "#2E8B57", title: withSuffix(stTim, `#${i}`), instruction: stInstr, guardianTip: WORKSHEET_CATEGORY_MAP["everyday-stem"].guardianTip, paramA: i });
    push({ id: `stem-habits-${i}`, category: "everyday-stem", subtype: "stem-habits", difficulty: d, ageRange: "3-5", index: 60 + i, hasAnswerKey: false, badge: "⭐", accent: "#2E8B57", title: withSuffix(stHab, `#${i}`), instruction: stInstr, guardianTip: WORKSHEET_CATEGORY_MAP["everyday-stem"].guardianTip, paramA: i });
  }

  return list;
}

export const WORKSHEET_LIBRARY: WorksheetEntry[] = buildCatalog();

export const WORKSHEET_COUNTS_BY_CATEGORY: Record<WorksheetCategoryId, number> = (() => {
  const counts = Object.fromEntries(WORKSHEET_CATEGORIES.map((c) => [c.id, 0])) as Record<
    WorksheetCategoryId,
    number
  >;
  for (const w of WORKSHEET_LIBRARY) {
    counts[w.category] = (counts[w.category] ?? 0) + 1;
  }
  return counts;
})();

export const TOTAL_WORKSHEET_COUNT = WORKSHEET_LIBRARY.length;

export function getWorksheetsByCategory(cat: WorksheetCategoryId): WorksheetEntry[] {
  return WORKSHEET_LIBRARY.filter((w) => w.category === cat);
}

export function getWorksheetById(id: string): WorksheetEntry | undefined {
  return WORKSHEET_LIBRARY.find((w) => w.id === id);
}

// Re-export shape/color pools for the SVG renderer
export const SHAPE_IDS: PreschoolShapeId[] = PRESCHOOL_SHAPES_DATA.map((s) => s.id);
export const COLOR_POOL: { id: PreschoolColorId; hex: string }[] = PRESCHOOL_COLORS_DATA.map((c) => ({
  id: c.id,
  hex: c.hex,
}));
