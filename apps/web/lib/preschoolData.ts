"use client";

import type { CountingIconType } from "@/lib/hubData";
import {
  isPreschoolRtl,
  tPreschool,
  type PreschoolLang,
  type PreschoolLocalized,
} from "@/lib/preschoolI18n";

export type PreschoolModuleId =
  | "letters"
  | "numbers"
  | "shapes"
  | "coloring"
  | "patterns"
  | "wordhunt";

export const PRESCHOOL_MODULES: {
  id: PreschoolModuleId;
  emoji: string;
  tabKey:
    | "tabLetters"
    | "tabNumbers"
    | "tabShapesColors"
    | "tabColoring"
    | "tabPatterns"
    | "tabWordHunt";
}[] = [
  { id: "letters", emoji: "🔤", tabKey: "tabLetters" },
  { id: "numbers", emoji: "🔢", tabKey: "tabNumbers" },
  { id: "shapes", emoji: "🔷", tabKey: "tabShapesColors" },
  { id: "coloring", emoji: "🎨", tabKey: "tabColoring" },
  { id: "patterns", emoji: "🧩", tabKey: "tabPatterns" },
  { id: "wordhunt", emoji: "🔍", tabKey: "tabWordHunt" },
];

// ---------- 1. ALPHABETS (ENGLISH A-Z, BANGLA অ-ঙ, ARABIC أ-ي) ----------

export type PreschoolScriptId = "en" | "bn" | "ar";

export type PreschoolLetter = {
  id: string;
  char: string;
  name: string;
  phonicsCue: PreschoolLocalized;
  word: string;
  meaning: PreschoolLocalized;
  emoji: string;
};

function makeSoundCue(sound: string, word: string, meaning: PreschoolLocalized): PreschoolLocalized {
  return {
    en: `Sounds like "${sound}" in ${word}`,
    bn: `"${sound}" — ${word} (${meaning.bn})`,
    ar: `صوت "${sound}" مثل ${word} (${meaning.ar})`,
    hi: `"${sound}" जैसे ${word} (${meaning.hi})`,
    ur: `"${sound}" جیسے ${word} (${meaning.ur})`,
    es: `Suena "${sound}" como ${word} (${meaning.es})`,
    fr: `Son « ${sound} » comme ${word} (${meaning.fr})`,
    de: `Klingt "${sound}" wie ${word} (${meaning.de})`,
    pt: `Som "${sound}" como ${word} (${meaning.pt})`,
    ru: `Звук «${sound}» как ${word} (${meaning.ru})`,
    tr: `${word} (${meaning.tr}) gibi "${sound}" sesi`,
    id: `Bunyi "${sound}" seperti ${word} (${meaning.id})`,
    zh: `发 "${sound}" 音，如 ${word}（${meaning.zh}）`,
    ja: `「${sound}」のおと・${word}（${meaning.ja}）`,
  };
}

function makeLetter(
  id: string,
  char: string,
  name: string,
  sound: string,
  word: string,
  emoji: string,
  meaning: PreschoolLocalized,
): PreschoolLetter {
  return {
    id,
    char,
    name,
    word,
    emoji,
    meaning,
    phonicsCue: makeSoundCue(sound, word, meaning),
  };
}

export const PRESCHOOL_ENGLISH_ALPHABET: PreschoolLetter[] = [
  makeLetter("en-A", "A", "A", "æ", "Apple", "🍎", { en: "Apple", bn: "আপেল", ar: "تفاحة", hi: "सेब", ur: "سیب", es: "Manzana", fr: "Pomme", de: "Apfel", pt: "Maçã", ru: "Яблоко", tr: "Elma", id: "Apel", zh: "苹果", ja: "りんご" }),
  makeLetter("en-B", "B", "B", "b", "Ball", "⚽", { en: "Ball", bn: "বল", ar: "كرة", hi: "गेंद", ur: "گیند", es: "Pelota", fr: "Ballon", de: "Ball", pt: "Bola", ru: "Мяч", tr: "Top", id: "Bola", zh: "球", ja: "ボール" }),
  makeLetter("en-C", "C", "C", "k", "Cat", "🐱", { en: "Cat", bn: "বিড়াল", ar: "قطة", hi: "बिल्ली", ur: "بلی", es: "Gato", fr: "Chat", de: "Katze", pt: "Gato", ru: "Кот", tr: "Kedi", id: "Kucing", zh: "小猫", ja: "ねこ" }),
  makeLetter("en-D", "D", "D", "d", "Duck", "🦆", { en: "Duck", bn: "হাঁস", ar: "بطة", hi: "बत्तख", ur: "بطخ", es: "Pato", fr: "Canard", de: "Ente", pt: "Pato", ru: "Утка", tr: "Ördek", id: "Bebek", zh: "鸭子", ja: "あひる" }),
  makeLetter("en-E", "E", "E", "ɛ", "Elephant", "🐘", { en: "Elephant", bn: "হাতি", ar: "فيل", hi: "हाथी", ur: "ہاتھی", es: "Elefante", fr: "Éléphant", de: "Elefant", pt: "Elefante", ru: "Слон", tr: "Fil", id: "Gajah", zh: "大象", ja: "ぞう" }),
  makeLetter("en-F", "F", "F", "f", "Fish", "🐟", { en: "Fish", bn: "মাছ", ar: "سمكة", hi: "मछली", ur: "مچھلی", es: "Pez", fr: "Poisson", de: "Fisch", pt: "Peixe", ru: "Рыба", tr: "Balık", id: "Ikan", zh: "小鱼", ja: "さかな" }),
  makeLetter("en-G", "G", "G", "g", "Grapes", "🍇", { en: "Grapes", bn: "আঙুর", ar: "عنب", hi: "अंगूर", ur: "انگور", es: "Uvas", fr: "Raisin", de: "Trauben", pt: "Uvas", ru: "Виноград", tr: "Üzüm", id: "Anggur", zh: "葡萄", ja: "ぶどう" }),
  makeLetter("en-H", "H", "H", "h", "House", "🏠", { en: "House", bn: "বাড়ি", ar: "بيت", hi: "घर", ur: "گھر", es: "Casa", fr: "Maison", de: "Haus", pt: "Casa", ru: "Дом", tr: "Ev", id: "Rumah", zh: "房子", ja: "いえ" }),
  makeLetter("en-I", "I", "I", "ɪ", "Igloo", "🧊", { en: "Ice", bn: "বরফ", ar: "ثلج", hi: "बर्फ़", ur: "برف", es: "Hielo", fr: "Glace", de: "Eis", pt: "Gelo", ru: "Лёд", tr: "Buz", id: "Es", zh: "冰块", ja: "こおり" }),
  makeLetter("en-J", "J", "J", "dʒ", "Juice", "🧃", { en: "Juice", bn: "রস", ar: "عصير", hi: "जूस", ur: "جوس", es: "Jugo", fr: "Jus", de: "Saft", pt: "Suco", ru: "Сок", tr: "Meyve suyu", id: "Jus", zh: "果汁", ja: "ジュース" }),
  makeLetter("en-K", "K", "K", "k", "Kite", "🪁", { en: "Kite", bn: "ঘুড়ি", ar: "طائرة ورقية", hi: "पतंग", ur: "پتنگ", es: "Cometa", fr: "Cerf-volant", de: "Drachen", pt: "Pipa", ru: "Воздушный змей", tr: "Uçurtma", id: "Layangan", zh: "风筝", ja: "たこ" }),
  makeLetter("en-L", "L", "L", "l", "Leaf", "🍃", { en: "Leaf", bn: "পাতা", ar: "ورقة", hi: "पत्ता", ur: "پتا", es: "Hoja", fr: "Feuille", de: "Blatt", pt: "Folha", ru: "Лист", tr: "Yaprak", id: "Daun", zh: "树叶", ja: "はっぱ" }),
  makeLetter("en-M", "M", "M", "m", "Moon", "🌙", { en: "Moon", bn: "চাঁদ", ar: "قمر", hi: "चाँद", ur: "چاند", es: "Luna", fr: "Lune", de: "Mond", pt: "Lua", ru: "Луна", tr: "Ay", id: "Bulan", zh: "月亮", ja: "つき" }),
  makeLetter("en-N", "N", "N", "n", "Nest", "🪹", { en: "Nest", bn: "পাখির বাসা", ar: "عش", hi: "घोंसला", ur: "گھونسلہ", es: "Nido", fr: "Nid", de: "Nest", pt: "Ninho", ru: "Гнездо", tr: "Yuva", id: "Sarang", zh: "鸟窝", ja: "す" }),
  makeLetter("en-O", "O", "O", "ɒ", "Orange", "🍊", { en: "Orange", bn: "কমলা", ar: "برتقالة", hi: "संतरा", ur: "مالٹا", es: "Naranja", fr: "Orange", de: "Orange", pt: "Laranja", ru: "Апельсин", tr: "Portakal", id: "Jeruk", zh: "橙子", ja: "みかん" }),
  makeLetter("en-P", "P", "P", "p", "Pencil", "✏️", { en: "Pencil", bn: "পেনসিল", ar: "قلم", hi: "पेंसिल", ur: "پنسل", es: "Lápiz", fr: "Crayon", de: "Bleistift", pt: "Lápis", ru: "Карандаш", tr: "Kalem", id: "Pensil", zh: "铅笔", ja: "えんぴつ" }),
  makeLetter("en-Q", "Q", "Q", "kw", "Queen", "👑", { en: "Crown", bn: "মুকুট", ar: "تاج", hi: "ताज", ur: "تاج", es: "Corona", fr: "Couronne", de: "Krone", pt: "Coroa", ru: "Корона", tr: "Taç", id: "Mahkota", zh: "皇冠", ja: "おうかん" }),
  makeLetter("en-R", "R", "R", "r", "Rainbow", "🌈", { en: "Rainbow", bn: "রঙধনু", ar: "قوس قزح", hi: "इंद्रधनुष", ur: "قوسِ قزح", es: "Arcoíris", fr: "Arc-en-ciel", de: "Regenbogen", pt: "Arc-íris", ru: "Радуга", tr: "Gökkuşağı", id: "Pelangi", zh: "彩虹", ja: "にじ" }),
  makeLetter("en-S", "S", "S", "s", "Sun", "☀️", { en: "Sun", bn: "সূর্য", ar: "شمس", hi: "सूरज", ur: "سورج", es: "Sol", fr: "Soleil", de: "Sonne", pt: "Sol", ru: "Солнце", tr: "Güneş", id: "Matahari", zh: "太阳", ja: "たいよう" }),
  makeLetter("en-T", "T", "T", "t", "Tree", "🌳", { en: "Tree", bn: "গাছ", ar: "شجرة", hi: "पेड़", ur: "درخت", es: "Árbol", fr: "Arbre", de: "Baum", pt: "Árvore", ru: "Дерево", tr: "Ağaç", id: "Pohon", zh: "大树", ja: "き" }),
  makeLetter("en-U", "U", "U", "ʌ", "Umbrella", "☂️", { en: "Umbrella", bn: "ছাতা", ar: "مظلة", hi: "छाता", ur: "چھتری", es: "Paraguas", fr: "Parapluie", de: "Regenschirm", pt: "Guarda-chuva", ru: "Зонт", tr: "Şemsiye", id: "Payung", zh: "雨伞", ja: "かさ" }),
  makeLetter("en-V", "V", "V", "v", "Violin", "🎻", { en: "Violin", bn: "বেহালা", ar: "كمان", hi: "वायलिन", ur: "وائلن", es: "Violín", fr: "Violon", de: "Geige", pt: "Violino", ru: "Скрипка", tr: "Keman", id: "Biola", zh: "小提琴", ja: "バイオリン" }),
  makeLetter("en-W", "W", "W", "w", "Water", "💧", { en: "Water", bn: "পানি", ar: "ماء", hi: "पानी", ur: "پانی", es: "Agua", fr: "Eau", de: "Wasser", pt: "Água", ru: "Вода", tr: "Su", id: "Air", zh: "水滴", ja: "みず" }),
  makeLetter("en-X", "X", "X", "ks", "Xylophone", "🎵", { en: "Music", bn: "সুর", ar: "موسيقى", hi: "संगीत", ur: "موسیقی", es: "Música", fr: "Musique", de: "Musik", pt: "Música", ru: "Музыка", tr: "Müzik", id: "Musik", zh: "音乐", ja: "おんがく" }),
  makeLetter("en-Y", "Y", "Y", "j", "Yarn", "🧶", { en: "Yarn", bn: "সুতা", ar: "خيط", hi: "ऊन", ur: "دھاگہ", es: "Hilo", fr: "Fil", de: "Wolle", pt: "Fio", ru: "Нить", tr: "İplik", id: "Benang", zh: "毛线", ja: "けいと" }),
  makeLetter("en-Z", "Z", "Z", "z", "Zebra", "🦓", { en: "Zebra", bn: "জেব্রা", ar: "حمار وحشي", hi: "ज़ेबरा", ur: "زیبرا", es: "Cebra", fr: "Zèbre", de: "Zebra", pt: "Zebra", ru: "Зебра", tr: "Zebra", id: "Zebra", zh: "斑马", ja: "しまうま" }),
];

export const PRESCHOOL_BANGLA_ALPHABET: PreschoolLetter[] = [
  makeLetter("bn-অ", "অ", "স্বরে অ", "ô", "অজগর", "🐍", { en: "Python", bn: "অজগর", ar: "ثعبان", hi: "अजगर", ur: "اژدہا", es: "Pitón", fr: "Python", de: "Python", pt: "Píton", ru: "Питон", tr: "Piton", id: "Piton", zh: "蟒蛇", ja: "にしきへび" }),
  makeLetter("bn-আ", "আ", "স্বরে আ", "ā", "আম", "🥭", { en: "Mango", bn: "আম", ar: "مانجو", hi: "आम", ur: "آم", es: "Mango", fr: "Mangue", de: "Mango", pt: "Manga", ru: "Манго", tr: "Mango", id: "Mangga", zh: "芒果", ja: "マンゴー" }),
  makeLetter("bn-ই", "ই", "হ্রস্ব ই", "i", "ইলিশ", "🐟", { en: "Hilsa fish", bn: "ইলিশ", ar: "سمك هيلسا", hi: "हिलसा मछली", ur: "ہلسا مچھلی", es: "Pez hilsa", fr: "Poisson hilsa", de: "Hilsa-Fisch", pt: "Peixe hilsa", ru: "Рыба хильса", tr: "Hilsa balığı", id: "Ikan hilsa", zh: "鲥鱼", ja: "ヒルサざかな" }),
  makeLetter("bn-ঈ", "ঈ", "দীর্ঘ ঈ", "ī", "ঈগল", "🦅", { en: "Eagle", bn: "ঈগল", ar: "نسر", hi: "बाज़", ur: "عقاب", es: "Águila", fr: "Aigle", de: "Adler", pt: "Águia", ru: "Орёл", tr: "Kartal", id: "Elang", zh: "老鹰", ja: "わし" }),
  makeLetter("bn-উ", "উ", "হ্রস্ব উ", "u", "উট", "🐪", { en: "Camel", bn: "উট", ar: "جمل", hi: "ऊँट", ur: "اونٹ", es: "Camello", fr: "Chameau", de: "Kamel", pt: "Camelo", ru: "Верблюд", tr: "Deve", id: "Unta", zh: "骆驼", ja: "らくだ" }),
  makeLetter("bn-ঊ", "ঊ", "দীর্ঘ ঊ", "ū", "ঊর্মি", "🌊", { en: "Wave", bn: "ঊর্মি", ar: "موجة", hi: "लहर", ur: "لہر", es: "Ola", fr: "Vague", de: "Welle", pt: "Onda", ru: "Волна", tr: "Dalga", id: "Ombak", zh: "海浪", ja: "なみ" }),
  makeLetter("bn-ঋ", "ঋ", "ঋ", "ri", "ঋতু", "🌦️", { en: "Season", bn: "ঋতু", ar: "فصل", hi: "ऋतु", ur: "موسم", es: "Estación", fr: "Saison", de: "Jahreszeit", pt: "Estação", ru: "Время года", tr: "Mevsim", id: "Musim", zh: "季节", ja: "きせつ" }),
  makeLetter("bn-এ", "এ", "এ", "e", "একতারা", "🎸", { en: "Ektara", bn: "একতারা", ar: "آلة إكتارا", hi: "इकतारा", ur: "اکتارا", es: "Ektara", fr: "Ektara", de: "Ektara", pt: "Ektara", ru: "Эктара", tr: "Ektara", id: "Ektara", zh: "单弦琴", ja: "エクタラ" }),
  makeLetter("bn-ঐ", "ঐ", "ঐ", "oi", "ঐরাবত", "🐘", { en: "Elephant", bn: "ঐরাবত", ar: "فيل", hi: "ऐरावत", ur: "ہاتھی", es: "Elefante", fr: "Éléphant", de: "Elefant", pt: "Elefante", ru: "Слон", tr: "Fil", id: "Gajah", zh: "大象", ja: "ぞう" }),
  makeLetter("bn-ও", "ও", "ও", "o", "ওলকপি", "🥬", { en: "Kohlrabi", bn: "ওলকপি", ar: "لفت", hi: "गांठगोभी", ur: "شلجم", es: "Colinabo", fr: "Chou-rave", de: "Kohlrabi", pt: "Couve-rábano", ru: "Кольраби", tr: "Alabaş", id: "Kolrabi", zh: "苤蓝", ja: "コールラビ" }),
  makeLetter("bn-ঔ", "ঔ", "ঔ", "ou", "ঔষধ", "🌿", { en: "Medicine", bn: "ঔষধ", ar: "دواء", hi: "औषधि", ur: "دوا", es: "Medicina", fr: "Remède", de: "Medizin", pt: "Remédio", ru: "Лекарство", tr: "İlaç", id: "Obat", zh: "药草", ja: "くすり" }),
  makeLetter("bn-ক", "ক", "ক", "kô", "কলম", "🖊️", { en: "Pen", bn: "কলম", ar: "قلم", hi: "कलम", ur: "قلم", es: "Bolígrafo", fr: "Stylo", de: "Stift", pt: "Caneta", ru: "Ручка", tr: "Kalem", id: "Pena", zh: "钢笔", ja: "ペン" }),
  makeLetter("bn-খ", "খ", "খ", "khô", "খরগোশ", "🐇", { en: "Rabbit", bn: "খরগোশ", ar: "أرنب", hi: "खरगोश", ur: "خرگوش", es: "Conejo", fr: "Lapin", de: "Hase", pt: "Coelho", ru: "Кролик", tr: "Tavşan", id: "Kelinci", zh: "兔子", ja: "うさぎ" }),
  makeLetter("bn-গ", "গ", "গ", "gô", "গাছ", "🌳", { en: "Tree", bn: "গাছ", ar: "شجرة", hi: "पेड़", ur: "درخت", es: "Árbol", fr: "Arbre", de: "Baum", pt: "Árvore", ru: "Дерево", tr: "Ağaç", id: "Pohon", zh: "大树", ja: "き" }),
  makeLetter("bn-ঘ", "ঘ", "ঘ", "ghô", "ঘড়ি", "⏰", { en: "Clock", bn: "ঘড়ি", ar: "ساعة", hi: "घड़ी", ur: "گھڑی", es: "Reloj", fr: "Horloge", de: "Uhr", pt: "Relógio", ru: "Часы", tr: "Saat", id: "Jam", zh: "时钟", ja: "とけい" }),
  makeLetter("bn-ঙ", "ঙ", "ঙ", "ngô", "ব্যাঙ", "🐸", { en: "Frog", bn: "ব্যাঙ", ar: "ضفدع", hi: "मेंढक", ur: "مینڈک", es: "Rana", fr: "Grenouille", de: "Frosch", pt: "Sapo", ru: "Лягушка", tr: "Kurbağa", id: "Katak", zh: "青蛙", ja: "かえる" }),
];

export const PRESCHOOL_ARABIC_ALPHABET: PreschoolLetter[] = [
  makeLetter("ar-ا", "أ", "Alif", "a", "أرنب", "🐇", { en: "Rabbit", bn: "খরগোশ", ar: "أرنب", hi: "खरगोश", ur: "خرگوش", es: "Conejo", fr: "Lapin", de: "Hase", pt: "Coelho", ru: "Кролик", tr: "Tavşan", id: "Kelinci", zh: "兔子", ja: "うさぎ" }),
  makeLetter("ar-ب", "ب", "Ba", "b", "بطة", "🦆", { en: "Duck", bn: "হাঁস", ar: "بطة", hi: "बत्तख", ur: "بطخ", es: "Pato", fr: "Canard", de: "Ente", pt: "Pato", ru: "Утка", tr: "Ördek", id: "Bebek", zh: "鸭子", ja: "あひる" }),
  makeLetter("ar-ت", "ت", "Ta", "t", "تفاحة", "🍎", { en: "Apple", bn: "আপেল", ar: "تفاحة", hi: "सेब", ur: "سیب", es: "Manzana", fr: "Pomme", de: "Apfel", pt: "Maçã", ru: "Яблоко", tr: "Elma", id: "Apel", zh: "苹果", ja: "りんご" }),
  makeLetter("ar-ث", "ث", "Tha", "th", "ثعلب", "🦊", { en: "Fox", bn: "শিয়াল", ar: "ثعلب", hi: "लोमड़ी", ur: "لومڑی", es: "Zorro", fr: "Renard", de: "Fuchs", pt: "Raposa", ru: "Лиса", tr: "Tilki", id: "Rubah", zh: "狐狸", ja: "きつね" }),
  makeLetter("ar-ج", "ج", "Jim", "j", "جمل", "🐪", { en: "Camel", bn: "উট", ar: "جمل", hi: "ऊँट", ur: "اونٹ", es: "Camello", fr: "Chameau", de: "Kamel", pt: "Camelo", ru: "Верблюд", tr: "Deve", id: "Unta", zh: "骆驼", ja: "らくだ" }),
  makeLetter("ar-ح", "ح", "Ha", "ḥ", "حصان", "🐴", { en: "Horse", bn: "ঘোড়া", ar: "حصان", hi: "घोड़ा", ur: "گھوڑا", es: "Caballo", fr: "Cheval", de: "Pferd", pt: "Cavalo", ru: "Лошадь", tr: "At", id: "Kuda", zh: "小马", ja: "うま" }),
  makeLetter("ar-خ", "خ", "Kha", "kh", "خروف", "🐑", { en: "Sheep", bn: "ভেড়া", ar: "خروف", hi: "भेड़", ur: "بھیڑ", es: "Oveja", fr: "Mouton", de: "Schaf", pt: "Ovelha", ru: "Овца", tr: "Koyun", id: "Domba", zh: "绵羊", ja: "ひつじ" }),
  makeLetter("ar-د", "د", "Dal", "d", "دب", "🐻", { en: "Bear", bn: "ভালুক", ar: "دب", hi: "भालू", ur: "ریچھ", es: "Oso", fr: "Ours", de: "Bär", pt: "Urso", ru: "Медведь", tr: "Ayı", id: "Beruang", zh: "小熊", ja: "くま" }),
  makeLetter("ar-ذ", "ذ", "Dhal", "dh", "ذرة", "🌽", { en: "Corn", bn: "ভুট্টা", ar: "ذرة", hi: "मक्का", ur: "مکئی", es: "Maíz", fr: "Maïs", de: "Mais", pt: "Milho", ru: "Кукуруза", tr: "Mısır", id: "Jagung", zh: "玉米", ja: "とうもろこし" }),
  makeLetter("ar-ر", "ر", "Ra", "r", "رمان", "🌺", { en: "Pomegranate", bn: "ডালিম", ar: "رمان", hi: "अनार", ur: "انار", es: "Granada", fr: "Grenade", de: "Granatapfel", pt: "Romã", ru: "Гранат", tr: "Nar", id: "Delima", zh: "石榴", ja: "ざくろ" }),
  makeLetter("ar-ز", "ز", "Zay", "z", "زرافة", "🦒", { en: "Giraffe", bn: "জিরাফ", ar: "زرافة", hi: "जिराफ़", ur: "زرافہ", es: "Jirafa", fr: "Girafe", de: "Giraffe", pt: "Girafa", ru: "Жираф", tr: "Zürafa", id: "Jerapah", zh: "长颈鹿", ja: "きりん" }),
  makeLetter("ar-س", "س", "Sin", "s", "سمكة", "🐟", { en: "Fish", bn: "মাছ", ar: "سمكة", hi: "मछली", ur: "مچھلی", es: "Pez", fr: "Poisson", de: "Fisch", pt: "Peixe", ru: "Рыба", tr: "Balık", id: "Ikan", zh: "小鱼", ja: "さかな" }),
  makeLetter("ar-ش", "ش", "Shin", "sh", "شمس", "☀️", { en: "Sun", bn: "সূর্য", ar: "شمس", hi: "सूरज", ur: "سورج", es: "Sol", fr: "Soleil", de: "Sonne", pt: "Sol", ru: "Солнце", tr: "Güneş", id: "Matahari", zh: "太阳", ja: "たいよう" }),
  makeLetter("ar-ص", "ص", "Sad", "ṣ", "صاروخ", "🚀", { en: "Rocket", bn: "রকেট", ar: "صاروخ", hi: "रॉकेट", ur: "راکٹ", es: "Cohete", fr: "Fusée", de: "Rakete", pt: "Foguete", ru: "Ракета", tr: "Roket", id: "Roket", zh: "火箭", ja: "ロケット" }),
  makeLetter("ar-ض", "ض", "Dad", "ḍ", "ضفدع", "🐸", { en: "Frog", bn: "ব্যাঙ", ar: "ضفدع", hi: "मेंढक", ur: "مینڈک", es: "Rana", fr: "Grenouille", de: "Frosch", pt: "Sapo", ru: "Лягушка", tr: "Kurbağa", id: "Katak", zh: "青蛙", ja: "かえる" }),
  makeLetter("ar-ط", "ط", "Ta", "ṭ", "طائر", "🐦", { en: "Bird", bn: "পাখি", ar: "طائر", hi: "पक्षी", ur: "پرندہ", es: "Pájaro", fr: "Oiseau", de: "Vogel", pt: "Pássaro", ru: "Птица", tr: "Kuş", id: "Burung", zh: "小鸟", ja: "とり" }),
  makeLetter("ar-ظ", "ظ", "Zha", "ẓ", "ظرف", "✉️", { en: "Envelope", bn: "খাম", ar: "ظرف", hi: "लिफ़ाफ़ा", ur: "لفافہ", es: "Sobre", fr: "Enveloppe", de: "Briefumschlag", pt: "Envelope", ru: "Конверт", tr: "Zarf", id: "Amplop", zh: "信封", ja: "ふうとう" }),
  makeLetter("ar-ع", "ع", "Ayn", "ʿ", "عنب", "🍇", { en: "Grapes", bn: "আঙুর", ar: "عنب", hi: "अंगूर", ur: "انگور", es: "Uvas", fr: "Raisin", de: "Trauben", pt: "Uvas", ru: "Виноград", tr: "Üzüm", id: "Anggur", zh: "葡萄", ja: "ぶどう" }),
  makeLetter("ar-غ", "غ", "Ghayn", "gh", "غيمة", "☁️", { en: "Cloud", bn: "মেঘ", ar: "غيمة", hi: "बादल", ur: "بادل", es: "Nube", fr: "Nuage", de: "Wolke", pt: "Nuvem", ru: "Облако", tr: "Bulut", id: "Awan", zh: "云朵", ja: "くも" }),
  makeLetter("ar-ف", "ف", "Fa", "f", "فراشة", "🦋", { en: "Butterfly", bn: "প্রজাপতি", ar: "فراشة", hi: "तितली", ur: "تتلی", es: "Mariposa", fr: "Papillon", de: "Schmetterling", pt: "Borboleta", ru: "Бабочка", tr: "Kelebek", id: "Kupu-kupu", zh: "蝴蝶", ja: "ちょう" }),
  makeLetter("ar-ق", "ق", "Qaf", "q", "قمر", "🌙", { en: "Moon", bn: "চাঁদ", ar: "قمر", hi: "चाँद", ur: "چاند", es: "Luna", fr: "Lune", de: "Mond", pt: "Lua", ru: "Луна", tr: "Ay", id: "Bulan", zh: "月亮", ja: "つき" }),
  makeLetter("ar-ك", "ك", "Kaf", "k", "كتاب", "📖", { en: "Book", bn: "বই", ar: "كتاب", hi: "किताब", ur: "کتاب", es: "Libro", fr: "Livre", de: "Buch", pt: "Livro", ru: "Книга", tr: "Kitap", id: "Buku", zh: "书本", ja: "ほん" }),
  makeLetter("ar-ل", "ل", "Lam", "l", "ليمون", "🍋", { en: "Lemon", bn: "লেবু", ar: "ليمون", hi: "नींबू", ur: "لیموں", es: "Limón", fr: "Citron", de: "Zitrone", pt: "Limão", ru: "Лимон", tr: "Limon", id: "Lemon", zh: "柠檬", ja: "レモン" }),
  makeLetter("ar-م", "م", "Mim", "m", "ماء", "💧", { en: "Water", bn: "পানি", ar: "ماء", hi: "पानी", ur: "پانی", es: "Agua", fr: "Eau", de: "Wasser", pt: "Água", ru: "Вода", tr: "Su", id: "Air", zh: "水", ja: "みず" }),
  makeLetter("ar-ن", "ن", "Nun", "n", "نجمة", "⭐", { en: "Star", bn: "তারা", ar: "نجمة", hi: "तारा", ur: "ستارہ", es: "Estrella", fr: "Étoile", de: "Stern", pt: "Estrela", ru: "Звезда", tr: "Yıldız", id: "Bintang", zh: "星星", ja: "ほし" }),
  makeLetter("ar-ه", "ه", "Ha", "h", "هدية", "🎁", { en: "Gift", bn: "উপহার", ar: "هدية", hi: "उपहार", ur: "تحفہ", es: "Regalo", fr: "Cadeau", de: "Geschenk", pt: "Presente", ru: "Подарок", tr: "Hediye", id: "Hadiah", zh: "礼物", ja: "プレゼント" }),
  makeLetter("ar-و", "و", "Waw", "w", "وردة", "🌸", { en: "Flower", bn: "ফুল", ar: "وردة", hi: "फूल", ur: "پھول", es: "Flor", fr: "Fleur", de: "Blume", pt: "Flor", ru: "Цветок", tr: "Çiçek", id: "Bunga", zh: "花朵", ja: "はな" }),
  makeLetter("ar-ي", "ي", "Ya", "y", "يد", "✋", { en: "Hand", bn: "হাত", ar: "يد", hi: "हाथ", ur: "ہاتھ", es: "Mano", fr: "Main", de: "Hand", pt: "Mão", ru: "Рука", tr: "El", id: "Tangan", zh: "小手", ja: "て" }),
];

// ---------- 2. NUMBERS 1-20 & COUNT-MATCH ----------

export type PreschoolNumberEntry = {
  value: number;
  icon: CountingIconType;
  words: PreschoolLocalized;
};

const NUM_ICON_CYCLE: CountingIconType[] = ["star", "apple", "leaf", "fish", "pencil", "flower"];

const PRESCHOOL_NUM_WORDS: PreschoolLocalized[] = [
  { en: "One", bn: "এক (১)", ar: "واحد (١)", hi: "एक (१)", ur: "ایک (۱)", es: "Uno", fr: "Un", de: "Eins", pt: "Um", ru: "Один", tr: "Bir", id: "Satu", zh: "一", ja: "いち" },
  { en: "Two", bn: "দুই (২)", ar: "اثنان (٢)", hi: "दो (२)", ur: "دو (۲)", es: "Dos", fr: "Deux", de: "Zwei", pt: "Dois", ru: "Два", tr: "İki", id: "Dua", zh: "二", ja: "に" },
  { en: "Three", bn: "তিন (৩)", ar: "ثلاثة (٣)", hi: "तीन (३)", ur: "تین (۳)", es: "Tres", fr: "Trois", de: "Drei", pt: "Três", ru: "Три", tr: "Üç", id: "Tiga", zh: "三", ja: "さん" },
  { en: "Four", bn: "চার (৪)", ar: "أربعة (٤)", hi: "चार (४)", ur: "چار (۴)", es: "Cuatro", fr: "Quatre", de: "Vier", pt: "Quatro", ru: "Четыре", tr: "Dört", id: "Empat", zh: "四", ja: "よん" },
  { en: "Five", bn: "পাঁচ (৫)", ar: "خمسة (٥)", hi: "पाँच (५)", ur: "پانچ (۵)", es: "Cinco", fr: "Cinq", de: "Fünf", pt: "Cinco", ru: "Пять", tr: "Beş", id: "Lima", zh: "五", ja: "ご" },
  { en: "Six", bn: "ছয় (৬)", ar: "ستة (٦)", hi: "छह (६)", ur: "چھ (۶)", es: "Seis", fr: "Six", de: "Sechs", pt: "Seis", ru: "Шесть", tr: "Altı", id: "Enam", zh: "六", ja: "ろく" },
  { en: "Seven", bn: "সাত (৭)", ar: "سبعة (٧)", hi: "सात (७)", ur: "سات (۷)", es: "Siete", fr: "Sept", de: "Sieben", pt: "Sete", ru: "Семь", tr: "Yedi", id: "Tujuh", zh: "七", ja: "なな" },
  { en: "Eight", bn: "আট (৮)", ar: "ثمانية (٨)", hi: "आठ (८)", ur: "آٹھ (۸)", es: "Ocho", fr: "Huit", de: "Acht", pt: "Oito", ru: "Восемь", tr: "Sekiz", id: "Delapan", zh: "八", ja: "はち" },
  { en: "Nine", bn: "নয় (৯)", ar: "تسعة (٩)", hi: "नौ (९)", ur: "نو (۹)", es: "Nueve", fr: "Neuf", de: "Neun", pt: "Nove", ru: "Девять", tr: "Dokuz", id: "Sembilan", zh: "九", ja: "きゅう" },
  { en: "Ten", bn: "দশ (১০)", ar: "عشرة (١٠)", hi: "दस (१०)", ur: "دس (۱۰)", es: "Diez", fr: "Dix", de: "Zehn", pt: "Dez", ru: "Десять", tr: "On", id: "Sepuluh", zh: "十", ja: "じゅう" },
  { en: "Eleven", bn: "এগারো (১১)", ar: "أحد عشر (١١)", hi: "ग्यारह (११)", ur: "گیارہ (۱۱)", es: "Once", fr: "Onze", de: "Elf", pt: "Onze", ru: "Одиннадцать", tr: "On bir", id: "Sebelas", zh: "十一", ja: "じゅういち" },
  { en: "Twelve", bn: "বারো (১২)", ar: "اثنا عشر (١٢)", hi: "बारह (१२)", ur: "بارہ (۱۲)", es: "Doce", fr: "Douze", de: "Zwölf", pt: "Doze", ru: "Двенадцать", tr: "On iki", id: "Dua belas", zh: "十二", ja: "じゅうに" },
  { en: "Thirteen", bn: "তেরো (১৩)", ar: "ثلاثة عشر (١٣)", hi: "तेरह (१३)", ur: "تیرہ (۱۳)", es: "Trece", fr: "Treize", de: "Dreizehn", pt: "Treze", ru: "Тринадцать", tr: "On üç", id: "Tiga belas", zh: "十三", ja: "じゅうさん" },
  { en: "Fourteen", bn: "চৌদ্দ (১৪)", ar: "أربعة عشر (١٤)", hi: "चौदह (१४)", ur: "چودہ (۱۴)", es: "Catorce", fr: "Quatorze", de: "Vierzehn", pt: "Catorze", ru: "Четырнадцать", tr: "On dört", id: "Empat belas", zh: "十四", ja: "じゅうよん" },
  { en: "Fifteen", bn: "পনেরো (১৫)", ar: "خمسة عشر (١٥)", hi: "पंद्रह (१५)", ur: "پندرہ (۱۵)", es: "Quince", fr: "Quinze", de: "Fünfzehn", pt: "Quinze", ru: "Пятнадцать", tr: "On beş", id: "Lima belas", zh: "十五", ja: "じゅうご" },
  { en: "Sixteen", bn: "ষোলো (১৬)", ar: "ستة عشر (١٦)", hi: "सोलह (१६)", ur: "سولہ (۱۶)", es: "Dieciséis", fr: "Seize", de: "Sechzehn", pt: "Dezesseis", ru: "Шестнадцать", tr: "On altı", id: "Enam belas", zh: "十六", ja: "じゅうろく" },
  { en: "Seventeen", bn: "সতেরো (১৭)", ar: "سبعة عشر (١٧)", hi: "सत्रह (१७)", ur: "سترہ (۱۷)", es: "Diecisiete", fr: "Dix-sept", de: "Siebzehn", pt: "Dezessete", ru: "Семнадцать", tr: "On yedi", id: "Tujuh belas", zh: "十七", ja: "じゅうなな" },
  { en: "Eighteen", bn: "আঠারো (১৮)", ar: "ثمانية عشر (١٨)", hi: "अठारह (१८)", ur: "اٹھارہ (۱۸)", es: "Dieciocho", fr: "Dix-huit", de: "Achtzehn", pt: "Dezoito", ru: "Восемнадцать", tr: "On sekiz", id: "Delapan belas", zh: "十八", ja: "じゅうはち" },
  { en: "Nineteen", bn: "উনিশ (১৯)", ar: "تسعة عشر (١٩)", hi: "उन्नीस (१९)", ur: "انیس (۱۹)", es: "Diecinueve", fr: "Dix-neuf", de: "Neunzehn", pt: "Dezenove", ru: "Девятнадцать", tr: "On dokuz", id: "Sembilan belas", zh: "十九", ja: "じゅうきゅう" },
  { en: "Twenty", bn: "বিশ (২০)", ar: "عشرون (٢٠)", hi: "बीस (२०)", ur: "بیس (۲۰)", es: "Veinte", fr: "Vingt", de: "Zwanzig", pt: "Vinte", ru: "Двадцать", tr: "Yirmi", id: "Dua puluh", zh: "二十", ja: "にじゅう" },
];

export const PRESCHOOL_NUMBERS_1_TO_20: PreschoolNumberEntry[] = PRESCHOOL_NUM_WORDS.map(
  (words, idx) => ({
    value: idx + 1,
    icon: NUM_ICON_CYCLE[idx % NUM_ICON_CYCLE.length],
    words,
  }),
);

export const NUMBER_TRACE_PRESETS: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export type CountMatchPuzzle = {
  id: string;
  count: number;
  icon: CountingIconType;
  choices: number[];
};

export const COUNT_MATCH_PUZZLES: CountMatchPuzzle[] = [
  { id: "cm-1", count: 3, icon: "star", choices: [2, 3, 4, 5] },
  { id: "cm-2", count: 5, icon: "apple", choices: [4, 5, 6, 7] },
  { id: "cm-3", count: 4, icon: "fish", choices: [3, 4, 6, 2] },
  { id: "cm-4", count: 7, icon: "flower", choices: [5, 6, 7, 8] },
  { id: "cm-5", count: 6, icon: "leaf", choices: [4, 6, 8, 9] },
  { id: "cm-6", count: 8, icon: "pencil", choices: [6, 7, 8, 10] },
];

// ---------- 3. SHAPES & COLORS ----------

export type PreschoolShapeId =
  | "circle"
  | "triangle"
  | "square"
  | "star"
  | "heart"
  | "oval"
  | "rectangle"
  | "diamond";

export type PreschoolShape = {
  id: PreschoolShapeId;
  sides: number;
  color: string;
  name: PreschoolLocalized;
  desc: PreschoolLocalized;
};

export function formatPreschoolSides(sides: number, lang: PreschoolLang): string {
  if (sides <= 0) return tPreschool("curvedShape", lang);
  return tPreschool("sidesLabel", lang).replace("{n}", String(sides));
}

export const PRESCHOOL_SHAPES_DATA: PreschoolShape[] = [
  {
    id: "circle",
    sides: 0,
    color: "#E76F51",
    name: { en: "Circle", bn: "বৃত্ত", ar: "دائرة", hi: "वृत्त", ur: "دائرہ", es: "Círculo", fr: "Cercle", de: "Kreis", pt: "Círculo", ru: "Круг", tr: "Daire", id: "Lingkaran", zh: "圆形", ja: "まる" },
    desc: { en: "Round and smooth with zero corners, like the full moon.", bn: "গোল এবং কোনো কোণ নেই, পূর্ণিমার চাঁদের মতো।", ar: "مستديرة وناعمة بلا زوايا مثل القمر.", hi: "गोल और बिना कोनों के, पूरे चाँद जैसा।", ur: "گول اور بغیر کونوں کے، پورے چاند جیسا۔", es: "Redondo y suave sin esquinas, como la luna.", fr: "Rond et doux sans coin, comme la lune.", de: "Rund und glatt ohne Ecken, wie der Vollmond.", pt: "Redondo e suave sem cantos, como a lua cheia.", ru: "Ровный и гладкий без углов, как полная луна.", tr: "Köşesiz ve yuvarlak, dolunay gibi.", id: "Bulat dan halus tanpa sudut, seperti bulan purnama.", zh: "圆圆滑滑没有角，像满月一样。", ja: "かどのないまるいかたち、まんげつみたい。" },
  },
  {
    id: "triangle",
    sides: 3,
    color: "#E9C46A",
    name: { en: "Triangle", bn: "ত্রিভুজ", ar: "مثلث", hi: "त्रिभुज", ur: "مثلث", es: "Triángulo", fr: "Triangle", de: "Dreieck", pt: "Triângulo", ru: "Треугольник", tr: "Üçgen", id: "Segitiga", zh: "三角形", ja: "さんかく" },
    desc: { en: "Three straight sides and three pointy corners, like a sail.", bn: "তিনটি সোজা বাহু ও তিনটি কোণ, পালতোলা নৌকার মতো।", ar: "ثلاثة أضلاع مستقيمة وثلاث زوايا مثل الشراع.", hi: "तीन सीधी भुजाएँ और तीन कोने, नाव की पाल जैसा।", ur: "تین سیدھے اضلاع اور تین کونے، بادبان جیسا۔", es: "Tres lados rectos y tres puntas, como una vela.", fr: "Trois côtés droits et trois sommets, comme une voile.", de: "Drei gerade Seiten und drei Ecken, wie ein Segel.", pt: "Três lados retos e três pontas, como uma vela.", ru: "Три прямые стороны и три угла, как парус.", tr: "Üç düz kenar ve üç köşe, yelken gibi.", id: "Tiga sisi lurus dan tiga sudut, seperti layar perahu.", zh: "三条直边和三个尖角，像小船帆一样。", ja: "まっすぐな3ほんのへんと3つのかど。" },
  },
  {
    id: "square",
    sides: 4,
    color: "#2A9D8F",
    name: { en: "Square", bn: "বর্গক্ষেত্র", ar: "مربع", hi: "वर्ग", ur: "مربع", es: "Cuadrado", fr: "Carré", de: "Quadrat", pt: "Quadrado", ru: "Квадрат", tr: "Kare", id: "Persegi", zh: "正方形", ja: "しかく" },
    desc: { en: "Four equal straight sides and four neat corners.", bn: "চারটি সমান সোজা বাহু ও চারটি সুন্দর কোণ।", ar: "أربعة أضلاع متساوية وأربع زوايا منتظمة.", hi: "चार बराबर सीधी भुजाएँ और चार सुंदर कोने।", ur: "چار برابر سیدھے اضلاع اور چار کونے۔", es: "Cuatro lados iguales y cuatro esquinas.", fr: "Quatre côtés égaux et quatre coins droits.", de: "Vier gleich lange Seiten und vier Ecken.", pt: "Quatro lados iguais e quatro cantos retos.", ru: "Четыре равные стороны и четыре прямых угла.", tr: "Dört eşit kenar ve dört düzgün köşe.", id: "Empat sisi sama panjang dan empat sudut rapi.", zh: "四条一样长的直边和四个方正的角。", ja: "おなじながさの4ほんのへん。" },
  },
  {
    id: "star",
    sides: 5,
    color: "#F4A261",
    name: { en: "Star", bn: "তারা", ar: "نجمة", hi: "तारा", ur: "ستارہ", es: "Estrella", fr: "Étoile", de: "Stern", pt: "Estrela", ru: "Звезда", tr: "Yıldız", id: "Bintang", zh: "星形", ja: "ほしがた" },
    desc: { en: "Five bright points twinkling high in the night sky.", bn: "রাতের আকাশে ঝিকিমিকি পাঁচ কোণা তারা।", ar: "خمسة رؤوس مضيئة تلمع في سماء الليل.", hi: "रात के आकाश में चमकने वाले पाँच कोने।", ur: "رات کے آسمان میں چمکتے پانچ کونے۔", es: "Cinco puntas que brillan en el cielo nocturno.", fr: "Cinq branches qui brillent dans le ciel de nuit.", de: "Fünf strahlende Spitzen am Nachthimmel.", pt: "Cinco pontas brilhando no céu da noite.", ru: "Пять ярких лучей, сияющих в ночном небе.", tr: "Gece gökyüzünde parlayan beş uçlu şekil.", id: "Lima ujung bersinar di langit malam.", zh: "五个闪亮尖角，像夜空中的星星。", ja: "よぞらにきらめく5つのとんがり。" },
  },
  {
    id: "heart",
    sides: 0,
    color: "#E56B6F",
    name: { en: "Heart", bn: "হৃদয়", ar: "قلب", hi: "दिल", ur: "دل", es: "Corazón", fr: "Cœur", de: "Herz", pt: "Coração", ru: "Сердце", tr: "Kalp", id: "Hati", zh: "心形", ja: "ハート" },
    desc: { en: "Two gentle curves meeting together in a loving shape.", bn: "ভালোবাসার চিহ্ন — দুটি কোমল বাঁকের মিলন।", ar: "منحنيان لطيفان يلتقيان في شكل يدل على المحبة.", hi: "दो प्यारे मोड़ जो स्नेह का आकार बनाते हैं।", ur: "دو نرم خم جو محبت کی شکل بناتے ہیں۔", es: "Dos curvas suaves que se unen con cariño.", fr: "Deux courbes douces réunies avec tendresse.", de: "Zwei sanfte Bögen, die sich unten treffen.", pt: "Duas curvas suaves que se encontram com carinho.", ru: "Две плавные дуги, соединяющиеся в форме сердца.", tr: "Sevgiyi anlatan iki yumuşak kıvrım.", id: "Dua lengkungan lembut yang bertemu dengan hangat.", zh: "两道温柔的弧线汇聚成温暖的心形。", ja: "やさしいふたつのカーブがあわさったかたち。" },
  },
  {
    id: "oval",
    sides: 0,
    color: "#457B9D",
    name: { en: "Oval", bn: "ডিম্বাকৃতি", ar: "بيضاوي", hi: "अंडाकार", ur: "بیضوی", es: "Óvalo", fr: "Ovale", de: "Oval", pt: "Oval", ru: "Овал", tr: "Oval", id: "Lonjong", zh: "椭圆形", ja: "だえん" },
    desc: { en: "A stretched circle shaped just like a bird's egg.", bn: "একটু লম্বাটে গোল — পাখির ডিমের মতো!", ar: "دائرة ممدودة تشبه شكل البيضة تماماً.", hi: "थोड़ा लंबा गोला, बिल्कुल अंडे जैसा!", ur: "ہلکا لمبا دائرہ، بالکل انڈے جیسا!", es: "Un círculo alargado, igual que un huevo.", fr: "Un cercle allongé, tout comme un œuf.", de: "Ein langgezogener Kreis, genau wie ein Ei.", pt: "Um círculo alongado, igualzinho a um ovo.", ru: "Вытянутый круг, совсем как яйцо.", tr: "Uzamış bir daire, tıpkı bir yumurta gibi.", id: "Lingkaran memanjang, persis seperti telur.", zh: "拉长一点的圆形，就像一颗小鸟蛋！", ja: "すこしながいまる、たまごみたいだね。" },
  },
  {
    id: "rectangle",
    sides: 4,
    color: "#6B9080",
    name: { en: "Rectangle", bn: "আয়তক্ষেত্র", ar: "مستطيل", hi: "आयत", ur: "مستطیل", es: "Rectángulo", fr: "Rectangle", de: "Rechteck", pt: "Retângulo", ru: "Прямоугольник", tr: "Dikdörtgen", id: "Persegi panjang", zh: "长方形", ja: "ながしかく" },
    desc: { en: "Two long sides and two short sides, like a picture book.", bn: "দুটি লম্বা বাহু ও দুটি ছোট বাহু — ছবির বইয়ের মতো!", ar: "ضلعان طويلان وضلعان قصيران مثل الكتاب.", hi: "दो लंबी और दो छोटी भुजाएँ, किताब जैसी!", ur: "دو لمبے اور دو چھوٹے اضلاع، کتاب جیسا!", es: "Dos lados largos y dos cortos, como un libro.", fr: "Deux grands côtés et deux petits, comme un livre.", de: "Zwei lange und zwei kurze Seiten, wie ein Buch.", pt: "Dois lados longos e dois curtos, como um livro.", ru: "Две длинные и две короткие стороны, как книга.", tr: "İki uzun ve iki kısa kenar, bir kitap gibi.", id: "Dua sisi panjang dan dua sisi pendek, seperti buku.", zh: "两条长边和两条短边，像一本绘本一样！", ja: "ながいへん2ほんとみじかいへん2ほん。" },
  },
  {
    id: "diamond",
    sides: 4,
    color: "#8338EC",
    name: { en: "Diamond", bn: "বরফি / রম্বস", ar: "معيّن", hi: "हीरा आकार", ur: "ہیرے کی شکل", es: "Rombo", fr: "Losange", de: "Raute", pt: "Losango", ru: "Ромб", tr: "Elmas", id: "Belah ketupat", zh: "菱形", ja: "ひしがた" },
    desc: { en: "Four slanted equal sides floating like a colorful kite.", bn: "চারটি হেলানো সমান বাহু — আকাশের ঘুড়ির মতো!", ar: "أربعة أضلاع مائلة متساوية مثل الطائرة الورقية.", hi: "चार तिरछी बराबर भुजाएँ, रंगीन पतंग जैसी!", ur: "چار ترچھے برابر اضلاع، رنگین پتنگ جیسا!", es: "Cuatro lados inclinados iguales, como una cometa.", fr: "Quatre côtés inclinés égaux, comme un cerf-volant.", de: "Vier schräge Seiten, wie ein bunter Drachen.", pt: "Quatro lados inclinados iguais, como uma pipa.", ru: "Четыре наклонные стороны, как воздушный змей.", tr: "Uçurtma gibi dört eşit eğik kenar.", id: "Empat sisi miring sama panjang, seperti layangan.", zh: "四条斜斜的等长边，像飞翔的风筝。", ja: "ななめの4ほんのへん、たこあげみたい。" },
  },
];

export type PreschoolColorId =
  | "red"
  | "blue"
  | "yellow"
  | "green"
  | "orange"
  | "purple"
  | "pink"
  | "brown";

export type PreschoolColor = {
  id: PreschoolColorId;
  hex: string;
  name: PreschoolLocalized;
  example: PreschoolLocalized;
};

export const PRESCHOOL_COLORS_DATA: PreschoolColor[] = [
  {
    id: "red",
    hex: "#E63946",
    name: { en: "Red", bn: "লাল", ar: "أحمر", hi: "लाल", ur: "لال", es: "Rojo", fr: "Rouge", de: "Rot", pt: "Vermelho", ru: "Красный", tr: "Kırmızı", id: "Merah", zh: "红色", ja: "あか" },
    example: { en: "Apple & Ladybug", bn: "আপেল ও লাল পোকা", ar: "تفاحة وخنفساء", hi: "सेब और लेडीबग", ur: "سیب اور لیڈی بگ", es: "Manzana y mariquita", fr: "Pomme et coccinelle", de: "Apfel & Marienkäfer", pt: "Maçã e joaninha", ru: "Яблоко и божья коровка", tr: "Elma ve uğur böceği", id: "Apel & kepik", zh: "苹果和七星瓢虫", ja: "りんご・てんとうむし" },
  },
  {
    id: "blue",
    hex: "#2A6F97",
    name: { en: "Blue", bn: "নীল", ar: "أزرق", hi: "नीला", ur: "نیلا", es: "Azul", fr: "Bleu", de: "Blau", pt: "Azul", ru: "Синий", tr: "Mavi", id: "Biru", zh: "蓝色", ja: "あお" },
    example: { en: "Sky & Whale", bn: "আকাশ ও তিমি", ar: "السماء والحوت", hi: "आसमान और व्हेल", ur: "آسمان اور وہیل", es: "Cielo y ballena", fr: "Ciel et baleine", de: "Himmel & Wal", pt: "Céu e baleia", ru: "Небо и кит", tr: "Gökyüzü ve balina", id: "Langit & paus", zh: "蓝天和鲸鱼", ja: "そら・くじら" },
  },
  {
    id: "yellow",
    hex: "#F4C430",
    name: { en: "Yellow", bn: "হলুদ", ar: "أصفر", hi: "पीला", ur: "پیلا", es: "Amarillo", fr: "Jaune", de: "Gelb", pt: "Amarelo", ru: "Жёлтый", tr: "Sarı", id: "Kuning", zh: "黄色", ja: "きいろ" },
    example: { en: "Sun & Banana", bn: "সূর্য ও কলা", ar: "شمس وموزة", hi: "सूरज और केला", ur: "سورج اور کیلا", es: "Sol y plátano", fr: "Soleil et banane", de: "Sonne & Banane", pt: "Sol e banana", ru: "Солнце и банан", tr: "Güneş ve muz", id: "Matahari & pisang", zh: "太阳和香蕉", ja: "たいよう・バナナ" },
  },
  {
    id: "green",
    hex: "#3A9D5D",
    name: { en: "Green", bn: "সবুজ", ar: "أخضر", hi: "हरा", ur: "سبز", es: "Verde", fr: "Vert", de: "Grün", pt: "Verde", ru: "Зелёный", tr: "Yeşil", id: "Hijau", zh: "绿色", ja: "みどり" },
    example: { en: "Leaf & Frog", bn: "পাতা ও ব্যাঙ", ar: "ورقة وضفدع", hi: "पत्ता और मेंढक", ur: "پتا اور مینڈک", es: "Hoja y rana", fr: "Feuille et grenouille", de: "Blatt & Frosch", pt: "Folha e sapo", ru: "Лист и лягушка", tr: "Yaprak ve kurbağa", id: "Daun & katak", zh: "树叶和青蛙", ja: "はっぱ・かえる" },
  },
  {
    id: "orange",
    hex: "#F77F00",
    name: { en: "Orange", bn: "কমলা", ar: "برتقالي", hi: "नारंगी", ur: "نارنجی", es: "Naranja", fr: "Orange", de: "Orange", pt: "Laranja", ru: "Оранжевый", tr: "Turuncu", id: "Jingga", zh: "橙色", ja: "オレンジ" },
    example: { en: "Carrot & Orange", bn: "গাজর ও কমলা", ar: "جزر وبرتقال", hi: "गाजर और संतरा", ur: "گاجر اور مالٹا", es: "Zanahoria y naranja", fr: "Carotte et orange", de: "Karotte & Orange", pt: "Cenoura e laranja", ru: "Морковь и апельсин", tr: "Havuç ve portakal", id: "Wortel & jeruk", zh: "胡萝卜和橙子", ja: "にんじん・みかん" },
  },
  {
    id: "purple",
    hex: "#8338EC",
    name: { en: "Purple", bn: "বেগুনি", ar: "بنفسجي", hi: "बैंगनी", ur: "جامنی", es: "Morado", fr: "Violet", de: "Lila", pt: "Roxo", ru: "Фиолетовый", tr: "Mor", id: "Ungu", zh: "紫色", ja: "むらさき" },
    example: { en: "Grapes & Plum", bn: "আঙুর ও জাম", ar: "عنب وبرقوق", hi: "अंगूर और बेर", ur: "انگور اور آلو بخارا", es: "Uvas y ciruela", fr: "Raisin et prune", de: "Trauben & Pflaume", pt: "Uvas e ameixa", ru: "Виноград и слива", tr: "Üzüm ve erik", id: "Anggur & plum", zh: "葡萄和李子", ja: "ぶどう・プラム" },
  },
  {
    id: "pink",
    hex: "#EC7D88",
    name: { en: "Pink", bn: "গোলাপি", ar: "وردي", hi: "गुलाबी", ur: "گلابی", es: "Rosa", fr: "Rose", de: "Rosa", pt: "Rosa", ru: "Розовый", tr: "Pembe", id: "Merah muda", zh: "粉色", ja: "ピンク" },
    example: { en: "Blossom & Flamingo", bn: "গোলাপি ফুল ও পাখি", ar: "زهرة وفلامنغو", hi: "फूल और फ्लेमिंगो", ur: "پھول اور فلیمنگو", es: "Flor y flamenco", fr: "Fleur et flamant", de: "Blüte & Flamingo", pt: "Flor e flamingo", ru: "Цветок и фламинго", tr: "Çiçek ve flamingo", id: "Bunga & flamingo", zh: "花朵和火烈鸟", ja: "さくら・フラミンゴ" },
  },
  {
    id: "brown",
    hex: "#8D5B4C",
    name: { en: "Brown", bn: "বাদামি", ar: "بني", hi: "भूरा", ur: "بھورا", es: "Marrón", fr: "Marron", de: "Braun", pt: "Marrom", ru: "Коричневый", tr: "Kahverengi", id: "Cokelat", zh: "棕色", ja: "ちゃいろ" },
    example: { en: "Bear & Tree Trunk", bn: "ভালুক ও গাছের গুঁড়ি", ar: "دب وجذع شجرة", hi: "भालू और पेड़ का तना", ur: "ریچھ اور درخت کا تنا", es: "Oso y tronco", fr: "Ours et tronc", de: "Bär & Baumstamm", pt: "Urso e tronco", ru: "Медведь и ствол", tr: "Ayı ve ağaç gövdesi", id: "Beruang & batang pohon", zh: "小熊和树干", ja: "くま・きのみき" },
  },
];

export type ColorSortItem = {
  id: string;
  emoji: string;
  colorId: PreschoolColorId;
  decoyColorId: PreschoolColorId;
  label: PreschoolLocalized;
};

export const COLOR_SORT_ITEMS: ColorSortItem[] = [
  {
    id: "cs-apple",
    emoji: "🍎",
    colorId: "red",
    decoyColorId: "blue",
    label: { en: "Apple", bn: "আপেল", ar: "تفاحة", hi: "सेब", ur: "سیب", es: "Manzana", fr: "Pomme", de: "Apfel", pt: "Maçã", ru: "Яблоко", tr: "Elma", id: "Apel", zh: "苹果", ja: "りんご" },
  },
  {
    id: "cs-banana",
    emoji: "🍌",
    colorId: "yellow",
    decoyColorId: "purple",
    label: { en: "Banana", bn: "কলা", ar: "موزة", hi: "केला", ur: "کیلا", es: "Plátano", fr: "Banane", de: "Banane", pt: "Banana", ru: "Банан", tr: "Muz", id: "Pisang", zh: "香蕉", ja: "バナナ" },
  },
  {
    id: "cs-frog",
    emoji: "🐸",
    colorId: "green",
    decoyColorId: "orange",
    label: { en: "Frog", bn: "ব্যাঙ", ar: "ضفدع", hi: "मेंढक", ur: "مینڈک", es: "Rana", fr: "Grenouille", de: "Frosch", pt: "Sapo", ru: "Лягушка", tr: "Kurbağa", id: "Katak", zh: "青蛙", ja: "かえる" },
  },
  {
    id: "cs-whale",
    emoji: "🐳",
    colorId: "blue",
    decoyColorId: "red",
    label: { en: "Whale", bn: "তিমি", ar: "حوت", hi: "व्हेल", ur: "وہیل", es: "Ballena", fr: "Baleine", de: "Wal", pt: "Baleia", ru: "Кит", tr: "Balina", id: "Paus", zh: "鲸鱼", ja: "くじら" },
  },
  {
    id: "cs-carrot",
    emoji: "🥕",
    colorId: "orange",
    decoyColorId: "green",
    label: { en: "Carrot", bn: "গাজর", ar: "جزرة", hi: "गाजर", ur: "گاجر", es: "Zanahoria", fr: "Carotte", de: "Karotte", pt: "Cenoura", ru: "Морковь", tr: "Havuç", id: "Wortel", zh: "胡萝卜", ja: "にんじん" },
  },
  {
    id: "cs-grapes",
    emoji: "🍇",
    colorId: "purple",
    decoyColorId: "yellow",
    label: { en: "Grapes", bn: "আঙুর", ar: "عنب", hi: "अंगूर", ur: "انگور", es: "Uvas", fr: "Raisin", de: "Trauben", pt: "Uvas", ru: "Виноград", tr: "Üzüm", id: "Anggur", zh: "葡萄", ja: "ぶどう" },
  },
  {
    id: "cs-flower",
    emoji: "🌸",
    colorId: "pink",
    decoyColorId: "brown",
    label: { en: "Blossom", bn: "ফুল", ar: "زهرة", hi: "फूल", ur: "پھول", es: "Flor", fr: "Fleur", de: "Blüte", pt: "Flor", ru: "Цветок", tr: "Çiçek", id: "Bunga", zh: "花朵", ja: "さくら" },
  },
  {
    id: "cs-bear",
    emoji: "🐻",
    colorId: "brown",
    decoyColorId: "pink",
    label: { en: "Bear", bn: "ভালুক", ar: "دب", hi: "भालू", ur: "ریچھ", es: "Oso", fr: "Ours", de: "Bär", pt: "Urso", ru: "Медведь", tr: "Ayı", id: "Beruang", zh: "小熊", ja: "くま" },
  },
];

// ---------- 4. COLORING TEMPLATES & TRACE-DRAW SHAPES ----------

export type PreschoolColoringId =
  | "rocket"
  | "elephant"
  | "sun"
  | "sailboat"
  | "butterfly"
  | "garden";

export type PreschoolColoringMeta = {
  id: PreschoolColoringId;
  emoji: string;
  title: PreschoolLocalized;
  prompt: PreschoolLocalized;
};

export const PRESCHOOL_COLORING_TEMPLATES: PreschoolColoringMeta[] = [
  {
    id: "rocket",
    emoji: "🚀",
    title: { en: "Space Rocket", bn: "মহাকাশ রকেট", ar: "صاروخ الفضاء", hi: "अंतरिक्ष रॉकेट", ur: "خلائی راکٹ", es: "Cohete espacial", fr: "Fusée spatiale", de: "Weltraumrakete", pt: "Foguete Espacial", ru: "Космическая ракета", tr: "Uzay Roketi", id: "Roket Luar Angkasa", zh: "太空火箭", ja: "うちゅうロケット" },
    prompt: { en: "Color the nose, window, wings and bright rocket flame!", bn: "রকেটের মাথা, জানালা, ডানা আর আগুনের শিখায় রঙ ভরো!", ar: "لوّن مقدمة الصاروخ والنافذة والأجنحة واللهب!", hi: "रॉकेट की नोक, खिड़की, पंख और लौ में रंग भरें!", ur: "راکٹ کے اگلے حصے، کھڑکی، پروں اور شعلے میں رنگ بھریں!", es: "¡Colorea la punta, ventana, alas y llama del cohete!", fr: "Colorie le nez, le hublot, les ailes et la flamme !", de: "Male Spitze, Fenster, Flügel und Raketenflamme bunt an!", pt: "Pinte a ponta, a janela, as asas e a chama do foguete!", ru: "Раскрась нос, иллюминатор, крылья и яркое пламя ракеты!", tr: "Roketin ucunu, penceresini, kanatlarını ve alevini boya!", id: "Warnai moncong, jendela, sayap, dan api roket!", zh: "给火箭头、舷窗、机翼和火焰涂上颜色吧！", ja: "ロケットのさき、まど、つばさ、ほのおをぬろう！" },
  },
  {
    id: "elephant",
    emoji: "🐘",
    title: { en: "Friendly Elephant", bn: "মিষ্টি হাতি", ar: "فيل لطيف", hi: "प्यारा हाथी", ur: "پیارا ہاتھی", es: "Elefante amigo", fr: "Éléphant gentil", de: "Lieber Elefant", pt: "Elefante Amigo", ru: "Добрый слоник", tr: "Sevimli Fil", id: "Gajah Ramah", zh: "可爱大象", ja: "やさしいぞう" },
    prompt: { en: "Give our happy elephant a colorful blanket and big ear!", bn: "মিষ্টি হাতির পিঠের চাদর আর বড় কানে তোমার প্রিয় রঙ দাও!", ar: "لوّن غطاء الفيل الجميل وأذنه الكبيرة!", hi: "प्यारे हाथी की चादर और बड़े कान में रंग भरें!", ur: "پیارے ہاتھی کی چادر اور بڑے کان میں رنگ بھریں!", es: "¡Dale a nuestro elefante una manta colorida!", fr: "Offre à l'éléphant une couverture pleine de couleurs !", de: "Gib dem lieben Elefanten eine bunte Decke!", pt: "Dê ao elefante uma manta bem colorida!", ru: "Раскрась доброму слонику яркую попону и большое ушко!", tr: "Sevimli filin örtüsünü ve büyük kulağını boya!", id: "Beri selimut warna-warni untuk gajah yang ramah!", zh: "给快乐的小象涂上彩色的毯子和大耳朵吧！", ja: "やさしいぞうさんのしきものとおおきなおみみをぬろう！" },
  },
  {
    id: "sun",
    emoji: "☀️",
    title: { en: "Smiling Sun", bn: "হাসিমুখ সূর্য", ar: "شمس مبتسمة", hi: "मुस्कुराता सूरज", ur: "مسکراتا سورج", es: "Sol sonriente", fr: "Soleil souriant", de: "Lachende Sonne", pt: "Sol Sorridente", ru: "Улыбающееся солнце", tr: "Gülen Güneş", id: "Matahari Tersenyum", zh: "微笑太阳", ja: "にこにこたいよう" },
    prompt: { en: "Make the sunbeams shine yellow and color the fluffy clouds!", bn: "সূর্যের রশ্মিগুলো হলুদ করো আর তুলতুলে মেঘে রঙ ভরো!", ar: "اجعل أشعة الشمس صفراء ولوّن الغيوم اللطيفة!", hi: "सूरज की किरणों को पीला करें और बादलों में रंग भरें!", ur: "سورج کی کرنوں کو پیلا کریں اور بادلوں میں رنگ بھریں!", es: "¡Haz brillar el sol amarillo y colorea las nubes!", fr: "Fais briller le soleil en jaune et colorie les nuages !", de: "Lass die Sonnenstrahlen gelb leuchten und male die Wolken!", pt: "Faça os raios brilharem de amarelo e pinte as nuvens!", ru: "Сделай лучики золотыми и раскрась пушистые облака!", tr: "Güneş ışınlarını sarıya boya ve yumuşak bulutları renklendir!", id: "Buat sinar matahari kuning cerah dan warnai awannya!", zh: "让太阳光芒闪闪发光，再给蓬松的云朵涂色！", ja: "おひさまをきいろくして、ふわふわのくももぬろう！" },
  },
  {
    id: "sailboat",
    emoji: "⛵",
    title: { en: "River Sailboat", bn: "নদীর পালতোলা নৌকা", ar: "قارب شراعي", hi: "पाल वाली नाव", ur: "بادبانی کشتی", es: "Velero en el río", fr: "Voilier sur la rivière", de: "Segelboot auf dem Fluss", pt: "Barco a Vela", ru: "Парусник на реке", tr: "Nehir Yelkenlisi", id: "Perahu Layar", zh: "小帆船", ja: "かわのヨット" },
    prompt: { en: "Color the sails, boat hull, flag and gentle river waves!", bn: "নৌকার পাল, খোল, পতাকা আর নদীর ঢেউয়ে রঙ করো!", ar: "لوّن الأشرعة والقارب والعلم وأمواج النهر الهادئة!", hi: "नाव के पाल, पतवार, झंडे और नदी की लहरों को रंगें!", ur: "کشتی کے بادبان، جھنڈے اور دریا کی لہروں میں رنگ بھریں!", es: "¡Colorea las velas, el casco, la bandera y las olas!", fr: "Colorie les voiles, la coque, le drapeau et les vagues !", de: "Male Segel, Boot, Flagge und sanfte Flusswellen aus!", pt: "Pinte as velas, o barco, a bandeira e as ondas do rio!", ru: "Раскрась паруса, корпус, флажок и тихие речные волны!", tr: "Yelkenleri, tekneyi, bayrağı ve nehir dalgalarını boya!", id: "Warnai layar, badan perahu, bendera, dan ombak sungai!", zh: "给船帆、船身、小旗子和河水波浪涂上颜色！", ja: "ほ・ふね・はた・かわのなみをきれいにぬろう！" },
  },
  {
    id: "butterfly",
    emoji: "🦋",
    title: { en: "Garden Butterfly", bn: "বাগানের প্রজাপতি", ar: "فراشة الحديقة", hi: "बगीचे की तितली", ur: "باغ کی تتلی", es: "Mariposa del jardín", fr: "Papillon du jardin", de: "Garten-Schmetterling", pt: "Borboleta do Jardim", ru: "Садовая бабочка", tr: "Bahçe Kelebeği", id: "Kupu-Kupu Taman", zh: "花园蝴蝶", ja: "おにわのちょうちょ" },
    prompt: { en: "Tap both wings and bright spots with cheerful garden colors!", bn: "প্রজাপতির ডানা আর গোল দাগগুলোতে বাগানের উজ্জ্বল রঙ দাও!", ar: "لوّن الجناحين والنقاط بألوان الحديقة المبهجة!", hi: "तितली के पंखों और धब्बों को सुंदर रंगों से सजाएँ!", ur: "تتلی کے پروں اور دھبوں کو خوبصورت رنگوں سے سجائیں!", es: "¡Pinta las alas y lunares con colores alegres!", fr: "Colorie les ailes et les pois avec des couleurs joyeuses !", de: "Bemale beide Flügel und die Punkte mit fröhlichen Farben!", pt: "Pinte as asas e as bolinhas com cores alegres de jardim!", ru: "Укрась крылышки и пятнышки яркими садовыми красками!", tr: "Kanatları ve benekleri neşeli bahçe renkleriyle boya!", id: "Warnai sayap dan bintiknya dengan warna taman yang ceria!", zh: "用欢快的花园色彩点亮蝴蝶的翅膀和圆点！", ja: "はねともようをたのしいおはなのいろでぬろう！" },
  },
  {
    id: "garden",
    emoji: "🌻",
    title: { en: "Flower Garden", bn: "ফুলের বাগান", ar: "حديقة الزهور", hi: "फूलों का बगीचा", ur: "پھولوں کا باغ", es: "Jardín de flores", fr: "Jardin de fleurs", de: "Blumengarten", pt: "Jardim de Flores", ru: "Цветочный сад", tr: "Çiçek Bahçesi", id: "Taman Bunga", zh: "花园花朵", ja: "おはなばたけ" },
    prompt: { en: "Color the petals, leaves, stem and flower pot!", bn: "ফুলের পাপড়ি, পাতা, ডাঁটা আর টবটি রঙিন করে তোলো!", ar: "لوّن البتلات والأوراق والساق وأصيص الزهور!", hi: "पंखुड़ियों, पत्तियों, तने और गमले में रंग भरें!", ur: "پتیوں، تنے، پھول کی پنکھڑیوں اور گملے میں رنگ بھریں!", es: "¡Colorea los pétalos, las hojas, el tallo y la maceta!", fr: "Colorie les pétales, les feuilles, la tige et le pot !", de: "Male Blütenblätter, Blätter, Stiel und Blumentopf bunt!", pt: "Pinte as pétalas, folhas, caule e o vaso da flor!", ru: "Раскрась лепестки, листья, стебелёк и цветочный горшок!", tr: "Taç yaprakları, yaprakları, sapı ve saksıyı boya!", id: "Warnai kelopak, daun, batang, dan pot bunganya!", zh: "给花瓣、绿叶、花茎和小花盆涂上颜色！", ja: "はなびら・はっぱ・くき・うえきばちをぬろう！" },
  },
];

export type TraceDrawShapeId = "star" | "heart" | "house" | "flower";

export type TraceDrawShape = {
  id: TraceDrawShapeId;
  emoji: string;
  title: PreschoolLocalized;
  prompt: PreschoolLocalized;
};

export const TRACE_DRAW_SHAPES: TraceDrawShape[] = [
  {
    id: "star",
    emoji: "⭐",
    title: { en: "Star", bn: "তারা", ar: "نجمة", hi: "तारा", ur: "ستارہ", es: "Estrella", fr: "Étoile", de: "Stern", pt: "Estrela", ru: "Звезда", tr: "Yıldız", id: "Bintang", zh: "星星", ja: "ほし" },
    prompt: { en: "Follow the five points to draw a shining star!", bn: "পাঁচটি কোণা মিলিয়ে ঝকঝকে তারা আঁকো!", ar: "اتبع النقاط الخمس لرسم نجمة لامعة!", hi: "पाँच कोनों को मिलाकर चमकता तारा बनाएँ!", ur: "پانچ کونوں کو ملا کر چمکتا ستارہ بنائیں!", es: "¡Une las cinco puntas para dibujar una estrella!", fr: "Suis les cinq branches pour dessiner une étoile !", de: "Folge den fünf Spitzen für einen leuchtenden Stern!", pt: "Siga as cinco pontas para desenhar uma estrela!", ru: "Соедини пять лучиков, чтобы нарисовать звезду!", tr: "Parlak bir yıldız çizmek için beş ucu takip et!", id: "Ikuti lima ujung untuk menggambar bintang!", zh: "沿着五个角描出一颗闪亮的星星！", ja: "5つのとんがりをなぞってほしをかこう！" },
  },
  {
    id: "heart",
    emoji: "❤️",
    title: { en: "Heart", bn: "হৃদয়", ar: "قلب", hi: "दिल", ur: "دل", es: "Corazón", fr: "Cœur", de: "Herz", pt: "Coração", ru: "Сердечко", tr: "Kalp", id: "Hati", zh: "爱心", ja: "ハート" },
    prompt: { en: "Trace the smooth curves to make a friendly heart!", bn: "সুন্দর বাঁক ধরে একটি হৃদয় আঁকো!", ar: "تتبع المنحنيات اللطيفة لرسم قلب جميل!", hi: "सुंदर मोड़ पर चलकर प्यारा दिल बनाएँ!", ur: "نرم گولائی پر چل کر پیارا دل بنائیں!", es: "¡Traza las curvas suaves para hacer un corazón!", fr: "Trace les douces courbes pour dessiner un cœur !", de: "Spure die sanften Bögen für ein schönes Herz nach!", pt: "Cubra as curvas suaves para fazer um coração!", ru: "Обведи плавные линии, чтобы получилось сердечко!", tr: "Sevimli bir kalp çizmek için kıvrımların üzerinden geç!", id: "Tebalkan lengkungan halus untuk menggambar hati!", zh: "顺着圆滑的弧线描出一颗小爱心！", ja: "やさしいカーブをなぞってハートをかこう！" },
  },
  {
    id: "house",
    emoji: "🏠",
    title: { en: "House", bn: "বাড়ি", ar: "بيت", hi: "घर", ur: "گھر", es: "Casa", fr: "Maison", de: "Haus", pt: "Casa", ru: "Домик", tr: "Ev", id: "Rumah", zh: "小房子", ja: "おうち" },
    prompt: { en: "Draw the triangle roof and cozy square walls!", bn: "ত্রিভুজ চাল আর বর্গাকার দেয়াল এঁকে বাড়ি তৈরি করো!", ar: "ارسم السقف المثلث والجدران المربعة للبيت!", hi: "त्रिकोण छत और चौकोर दीवारें बनाकर घर पूरा करें!", ur: "تکونی چھت اور چوکور دیواریں بنا کر گھر مکمل کریں!", es: "¡Dibuja el techo triangular y las paredes de la casa!", fr: "Dessine le toit pointu et les murs de la maison !", de: "Zeichne das dreieckige Dach und die Hauswände!", pt: "Desenhe o telhado e as paredes da casinha!", ru: "Нарисуй треугольную крышу и стены уютного домика!", tr: "Üçgen çatıyı ve kare duvarları çiz!", id: "Gambar atap segitiga dan dinding rumah yang nyaman!", zh: "描出三角形屋顶和方正的墙壁，画出小房子！", ja: "さんかくのやねとしかくのかべをなぞろう！" },
  },
  {
    id: "flower",
    emoji: "🌸",
    title: { en: "Flower", bn: "ফুল", ar: "زهرة", hi: "फूल", ur: "پھول", es: "Flor", fr: "Fleur", de: "Blume", pt: "Flor", ru: "Цветок", tr: "Çiçek", id: "Bunga", zh: "花朵", ja: "おはな" },
    prompt: { en: "Trace the petals around the round flower center!", bn: "মাঝের গোল বৃত্তের চারপাশে পাপড়িগুলো আঁকো!", ar: "تتبع البتلات حول مركز الزهرة الدائري!", hi: "फूल के गोल केंद्र के चारों ओर पंखुड़ियाँ बनाएँ!", ur: "پھول کے گول مرکز کے گرد پنکھڑیاں بنائیں!", es: "¡Traza los pétalos alrededor del centro de la flor!", fr: "Trace les pétales tout autour du cœur de la fleur !", de: "Spure die Blütenblätter rund um die Blütenmitte nach!", pt: "Cubra as pétalas ao redor do centro da flor!", ru: "Обведи лепестки вокруг круглой серединки цветка!", tr: "Çiçeğin ortasının etrafındaki yaprakları çiz!", id: "Tebalkan kelopak di sekitar bagian tengah bunga!", zh: "绕着花心描出圆圆的花瓣！", ja: "まんなかのまるのまわりにはなびらをなぞろう！" },
  },
];

// ---------- 5. PATTERNS & CUT-AND-PLACE PUZZLES ----------

export type PreschoolPatternPuzzle = {
  id: string;
  sequence: string[];
  options: string[];
  answerIndex: number;
  hint: PreschoolLocalized;
};

export const PRESCHOOL_PATTERN_PUZZLES: PreschoolPatternPuzzle[] = [
  {
    id: "pat-1",
    sequence: ["🍎", "🍌", "🍎", "🍌", "🍎", "?"],
    options: ["🍌", "🍎", "🍇", "🍊"],
    answerIndex: 0,
    hint: { en: "Apple, banana, apple, banana — it alternates ABAB!", bn: "আপেল, কলা, আপেল, কলা — পালাক্রমে আসছে!", ar: "تفاحة ثم موزة بالتناوب!", hi: "सेब और केला बारी-बारी से आते हैं!", ur: "سیب اور کیلا باری باری آتے ہیں!", es: "¡Manzana y plátano se alternan!", fr: "Pomme et banane alternent !", de: "Apfel und Banane wechseln sich ab!", pt: "Maçã e banana vão alternando!", ru: "Яблоко и банан чередуются!", tr: "Elma ve muz sırayla geliyor!", id: "Apel dan pisang bergantian!", zh: "苹果、香蕉、苹果、香蕉——交替出现！", ja: "りんご・バナナ・りんご・バナナとくりかえすよ！" },
  },
  {
    id: "pat-2",
    sequence: ["⭐", "⭐", "🌙", "⭐", "⭐", "?"],
    options: ["☀️", "🌙", "⭐", "☁️"],
    answerIndex: 1,
    hint: { en: "Two stars then one moon: AAB pattern!", bn: "দুটি তারা, তারপর একটি চাঁদ!", ar: "نجمتان ثم قمر واحد!", hi: "दो तारे और फिर एक चाँद!", ur: "دو ستارے اور پھر ایک چاند!", es: "¡Dos estrellas y luego una luna!", fr: "Deux étoiles puis une lune !", de: "Zwei Sterne, dann ein Mond!", pt: "Duas estrelas e depois uma lua!", ru: "Две звёздочки, а затем одна луна!", tr: "İki yıldız, sonra bir ay!", id: "Dua bintang lalu satu bulan!", zh: "两颗星星加一个月亮：AAB规律！", ja: "ほし・ほし・つきのじゅんばんだよ！" },
  },
  {
    id: "pat-3",
    sequence: ["🐸", "🐟", "🦋", "🐸", "🐟", "?"],
    options: ["🐟", "🐸", "🦋", "🐢"],
    answerIndex: 2,
    hint: { en: "Frog, fish, butterfly — a three-step cycle!", bn: "ব্যাঙ, মাছ, প্রজাপতি — তিনটি করে ঘুরছে!", ar: "ضفدع، سمكة، فراشة — دورة من ثلاثة!", hi: "मेंढक, मछली, तितली — तीन का क्रम!", ur: "مینڈک، مچھلی، تتلی — تین کا سلسلہ!", es: "Rana, pez, mariposa — ¡ciclo de tres!", fr: "Grenouille, poisson, papillon !", de: "Frosch, Fisch, Schmetterling — Dreier-Muster!", pt: "Sapo, peixe, borboleta — ciclo de três!", ru: "Лягушка, рыбка, бабочка — повтор по три!", tr: "Kurbağa, balık, kelebek — üçlü döngü!", id: "Katak, ikan, kupu-kupu — pola tiga langkah!", zh: "青蛙、小鱼、蝴蝶——三个一循环！", ja: "かえる・さかな・ちょうちょの3つがくりかえすよ！" },
  },
  {
    id: "pat-4",
    sequence: ["🔴", "🔵", "🔴", "🔵", "🔴", "?"],
    options: ["🟢", "🟡", "🔵", "🟣"],
    answerIndex: 2,
    hint: { en: "Red, blue, red, blue — next comes blue!", bn: "লাল, নীল, লাল, নীল — এরপর নীল!", ar: "أحمر، أزرق، أحمر، أزرق!", hi: "लाल, नीला, लाल, नीला — अगला नीला!", ur: "لال، نیلا، لال، نیلا — اگلا نیلا!", es: "Rojo, azul, rojo, azul...", fr: "Rouge, bleu, rouge, bleu...", de: "Rot, Blau, Rot, Blau — jetzt kommt Blau!", pt: "Vermelho, azul, vermelho, azul...", ru: "Красный, синий, красный, синий — дальше синий!", tr: "Kırmızı, mavi, kırmızı, mavi — sıradaki mavi!", id: "Merah, biru, merah, biru — berikutnya biru!", zh: "红、蓝、红、蓝——接下来是蓝色！", ja: "あか・あお・あか・あお、つぎはあお！" },
  },
  {
    id: "pat-5",
    sequence: ["🌱", "🌿", "🌳", "🌱", "🌿", "?"],
    options: ["🌱", "🌳", "🍂", "🌸"],
    answerIndex: 1,
    hint: { en: "Sprout, leafy stem, big tree — how plants grow!", bn: "চারা, পাতাওয়ালা গাছ, বড় গাছ — প্রকৃতির বেড়ে ওঠা!", ar: "بذرة، نبتة، شجرة كبيرة!", hi: "अंकुर, पौधा, बड़ा पेड़!", ur: "کونپل، پودا، بڑا درخت!", es: "¡Brote, planta, árbol grande!", fr: "Pousse, plante, grand arbre !", de: "Keimling, Pflanze, großer Baum!", pt: "Broto, planta, árvore grande!", ru: "Росток, веточка, большое дерево!", tr: "Filiz, bitki, büyük ağaç!", id: "Tunas, tanaman, pohon besar!", zh: "小芽、嫩枝、大树——小树长大的顺序！", ja: "め・わかば・おおきなきのじゅんばんだよ！" },
  },
  {
    id: "pat-6",
    sequence: ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "?"],
    options: ["7️⃣", "6️⃣", "8️⃣", "5️⃣"],
    answerIndex: 1,
    hint: { en: "Counting up by one each step: after 5 comes 6!", bn: "প্রতি ধাপে ১ করে বাড়ছে: ৫-এর পর ৬!", ar: "نعدّ تصاعدياً بزيادة واحد: بعد ٥ يأتي ٦!", hi: "हर कदम पर 1 बढ़ रहा है: 5 के बाद 6!", ur: "ہر قدم پر 1 بڑھ رہا ہے: 5 کے بعد 6!", es: "Sumamos uno en cada paso: ¡6!", fr: "On ajoute un à chaque étape : 6 !", de: "Immer eins weiter zählen: nach 5 kommt 6!", pt: "Contando de um em um: depois do 5 vem o 6!", ru: "Прибавляем по одному: после 5 идёт 6!", tr: "Birer birer sayıyoruz: 5'ten sonra 6 gelir!", id: "Menghitung naik satu per satu: setelah 5 adalah 6!", zh: "每次加一数数：5后面是6！", ja: "1ずつふえているよ：5のつぎは6！" },
  },
];

export type CutPlaceTheme = "shapes" | "animals";

export type CutPlacePiece = {
  id: string;
  visualKey: "circle" | "square" | "triangle" | "star" | "cat" | "fish" | "bird" | "duck";
  color: string;
  emoji: string;
  label: PreschoolLocalized;
};

export type CutPlaceBoard = {
  id: CutPlaceTheme;
  title: PreschoolLocalized;
  pieces: CutPlacePiece[];
  trayOrder: number[];
};

export const CUT_PLACE_BOARDS: CutPlaceBoard[] = [
  {
    id: "shapes",
    title: { en: "Shapes Board", bn: "আকৃতি বোর্ড", ar: "لوحة الأشكال", hi: "आकार बोर्ड", ur: "اشکال بورڈ", es: "Tablero de formas", fr: "Plateau des formes", de: "Formen-Tafel", pt: "Quadro de Formas", ru: "Доска фигур", tr: "Şekil Tahtası", id: "Papan Bentuk", zh: "形状配对板", ja: "かたちボード" },
    trayOrder: [2, 0, 3, 1],
    pieces: [
      { id: "cp-circle", visualKey: "circle", color: "#E76F51", emoji: "🟠", label: PRESCHOOL_SHAPES_DATA[0].name },
      { id: "cp-triangle", visualKey: "triangle", color: "#E9C46A", emoji: "🔺", label: PRESCHOOL_SHAPES_DATA[1].name },
      { id: "cp-square", visualKey: "square", color: "#2A9D8F", emoji: "🟩", label: PRESCHOOL_SHAPES_DATA[2].name },
      { id: "cp-star", visualKey: "star", color: "#F4A261", emoji: "⭐", label: PRESCHOOL_SHAPES_DATA[3].name },
    ],
  },
  {
    id: "animals",
    title: { en: "Animals Board", bn: "প্রাণী বোর্ড", ar: "لوحة الحيوانات", hi: "जानवर बोर्ड", ur: "جانور بورڈ", es: "Tablero de animales", fr: "Plateau des animaux", de: "Tier-Tafel", pt: "Quadro de Animais", ru: "Доска животных", tr: "Hayvan Tahtası", id: "Papan Hewan", zh: "动物配对板", ja: "どうぶつボード" },
    trayOrder: [1, 3, 0, 2],
    pieces: [
      {
        id: "cp-cat",
        visualKey: "cat",
        color: "#F4A261",
        emoji: "🐱",
        label: { en: "Cat", bn: "বিড়াল", ar: "قطة", hi: "बिल्ली", ur: "بلی", es: "Gato", fr: "Chat", de: "Katze", pt: "Gato", ru: "Кот", tr: "Kedi", id: "Kucing", zh: "小猫", ja: "ねこ" },
      },
      {
        id: "cp-fish",
        visualKey: "fish",
        color: "#4DA8DA",
        emoji: "🐟",
        label: { en: "Fish", bn: "মাছ", ar: "سمكة", hi: "मछली", ur: "مچھلی", es: "Pez", fr: "Poisson", de: "Fisch", pt: "Peixe", ru: "Рыба", tr: "Balık", id: "Ikan", zh: "小鱼", ja: "さかな" },
      },
      {
        id: "cp-bird",
        visualKey: "bird",
        color: "#7FA99B",
        emoji: "🐦",
        label: { en: "Bird", bn: "পাখি", ar: "طائر", hi: "पक्षी", ur: "پرندہ", es: "Pájaro", fr: "Oiseau", de: "Vogel", pt: "Pássaro", ru: "Птица", tr: "Kuş", id: "Burung", zh: "小鸟", ja: "とり" },
      },
      {
        id: "cp-duck",
        visualKey: "duck",
        color: "#F4C430",
        emoji: "🦆",
        label: { en: "Duck", bn: "হাঁস", ar: "بطة", hi: "बत्तख", ur: "بطخ", es: "Pato", fr: "Canard", de: "Ente", pt: "Pato", ru: "Утка", tr: "Ördek", id: "Bebek", zh: "鸭子", ja: "あひる" },
      },
    ],
  },
];

// ---------- 6. GRAPHEME-SAFE 6x6 WORD HUNT (14 LANGUAGES x 3 THEMES) ----------

export type PreschoolWordHuntTheme = "animals" | "nature" | "food";

export type WordHuntCard = {
  word: string;
  emoji: string;
};

export const WORD_HUNT_THEMES: {
  id: PreschoolWordHuntTheme;
  emoji: string;
  label: PreschoolLocalized;
}[] = [
  {
    id: "animals",
    emoji: "🐾",
    label: { en: "Animals", bn: "প্রাণী", ar: "الحيوانات", hi: "जानवर", ur: "جانور", es: "Animales", fr: "Animaux", de: "Tiere", pt: "Animais", ru: "Животные", tr: "Hayvanlar", id: "Hewan", zh: "小动物", ja: "どうぶつ" },
  },
  {
    id: "nature",
    emoji: "🌿",
    label: { en: "Nature", bn: "প্রকৃতি", ar: "الطبيعة", hi: "प्रकृति", ur: "قدرت", es: "Naturaleza", fr: "Nature", de: "Natur", pt: "Natureza", ru: "Природа", tr: "Doğa", id: "Alam", zh: "大自然", ja: "しぜん" },
  },
  {
    id: "food",
    emoji: "🍎",
    label: { en: "Food", bn: "খাবার", ar: "الطعام", hi: "भोजन", ur: "کھانا", es: "Comida", fr: "Nourriture", de: "Essen", pt: "Comida", ru: "Еда", tr: "Yiyecek", id: "Makanan", zh: "美食", ja: "たべもの" },
  },
];

export const WORD_HUNT_CARDS: Record<
  PreschoolWordHuntTheme,
  Record<PreschoolLang, WordHuntCard[]>
> = {
  animals: {
    en: [{ word: "CAT", emoji: "🐱" }, { word: "FISH", emoji: "🐟" }, { word: "BIRD", emoji: "🐦" }, { word: "DUCK", emoji: "🦆" }],
    bn: [{ word: "মাছ", emoji: "🐟" }, { word: "পাখি", emoji: "🐦" }, { word: "হাঁস", emoji: "🦆" }, { word: "বিড়াল", emoji: "🐱" }],
    ar: [{ word: "قطة", emoji: "🐱" }, { word: "سمك", emoji: "🐟" }, { word: "طير", emoji: "🐦" }, { word: "بطة", emoji: "🦆" }],
    hi: [{ word: "बिल्ली", emoji: "🐱" }, { word: "मछली", emoji: "🐟" }, { word: "मोर", emoji: "🦚" }, { word: "गाय", emoji: "🐄" }],
    ur: [{ word: "بلی", emoji: "🐱" }, { word: "بطخ", emoji: "🦆" }, { word: "شیر", emoji: "🦁" }, { word: "مور", emoji: "🦚" }],
    es: [{ word: "GATO", emoji: "🐱" }, { word: "PEZ", emoji: "🐟" }, { word: "PATO", emoji: "🦆" }, { word: "OSO", emoji: "🐻" }],
    fr: [{ word: "CHAT", emoji: "🐱" }, { word: "LION", emoji: "🦁" }, { word: "OURS", emoji: "🐻" }, { word: "CERF", emoji: "🦌" }],
    de: [{ word: "KATZE", emoji: "🐱" }, { word: "HUND", emoji: "🐶" }, { word: "FISCH", emoji: "🐟" }, { word: "ENTE", emoji: "🦆" }],
    pt: [{ word: "GATO", emoji: "🐱" }, { word: "PATO", emoji: "🦆" }, { word: "URSO", emoji: "🐻" }, { word: "LEÃO", emoji: "🦁" }],
    ru: [{ word: "КОТ", emoji: "🐱" }, { word: "РЫБА", emoji: "🐟" }, { word: "УТКА", emoji: "🦆" }, { word: "СЛОН", emoji: "🐘" }],
    tr: [{ word: "KEDİ", emoji: "🐱" }, { word: "KUŞ", emoji: "🐦" }, { word: "BALIK", emoji: "🐟" }, { word: "AYI", emoji: "🐻" }],
    id: [{ word: "IKAN", emoji: "🐟" }, { word: "RUSA", emoji: "🦌" }, { word: "KUDA", emoji: "🐴" }, { word: "SAPI", emoji: "🐄" }],
    zh: [{ word: "小猫", emoji: "🐱" }, { word: "小鱼", emoji: "🐟" }, { word: "小鸟", emoji: "🐦" }, { word: "小鸭", emoji: "🦆" }],
    ja: [{ word: "ねこ", emoji: "🐱" }, { word: "いぬ", emoji: "🐶" }, { word: "とり", emoji: "🐦" }, { word: "かめ", emoji: "🐢" }],
  },
  nature: {
    en: [{ word: "SUN", emoji: "☀️" }, { word: "MOON", emoji: "🌙" }, { word: "STAR", emoji: "⭐" }, { word: "TREE", emoji: "🌳" }],
    bn: [{ word: "সূর্য", emoji: "☀️" }, { word: "চাঁদ", emoji: "🌙" }, { word: "তারা", emoji: "⭐" }, { word: "গাছ", emoji: "🌳" }],
    ar: [{ word: "شمس", emoji: "☀️" }, { word: "قمر", emoji: "🌙" }, { word: "نجم", emoji: "⭐" }, { word: "شجر", emoji: "🌳" }],
    hi: [{ word: "सूरज", emoji: "☀️" }, { word: "चाँद", emoji: "🌙" }, { word: "तारा", emoji: "⭐" }, { word: "पेड़", emoji: "🌳" }],
    ur: [{ word: "سورج", emoji: "☀️" }, { word: "چاند", emoji: "🌙" }, { word: "تارا", emoji: "⭐" }, { word: "پھول", emoji: "🌸" }],
    es: [{ word: "SOL", emoji: "☀️" }, { word: "LUNA", emoji: "🌙" }, { word: "FLOR", emoji: "🌸" }, { word: "MAR", emoji: "🌊" }],
    fr: [{ word: "LUNE", emoji: "🌙" }, { word: "MER", emoji: "🌊" }, { word: "CIEL", emoji: "☁️" }, { word: "VENT", emoji: "💨" }],
    de: [{ word: "SONNE", emoji: "☀️" }, { word: "MOND", emoji: "🌙" }, { word: "STERN", emoji: "⭐" }, { word: "BAUM", emoji: "🌳" }],
    pt: [{ word: "SOL", emoji: "☀️" }, { word: "LUA", emoji: "🌙" }, { word: "FLOR", emoji: "🌸" }, { word: "MAR", emoji: "🌊" }],
    ru: [{ word: "ЛУНА", emoji: "🌙" }, { word: "МОРЕ", emoji: "🌊" }, { word: "ЛЕС", emoji: "🌳" }, { word: "НЕБО", emoji: "☁️" }],
    tr: [{ word: "AY", emoji: "🌙" }, { word: "GÜNEŞ", emoji: "☀️" }, { word: "AĞAÇ", emoji: "🌳" }, { word: "DENİZ", emoji: "🌊" }],
    id: [{ word: "LAUT", emoji: "🌊" }, { word: "BULAN", emoji: "🌙" }, { word: "AWAN", emoji: "☁️" }, { word: "DAUN", emoji: "🍃" }],
    zh: [{ word: "太阳", emoji: "☀️" }, { word: "月亮", emoji: "🌙" }, { word: "星星", emoji: "⭐" }, { word: "大树", emoji: "🌳" }],
    ja: [{ word: "そら", emoji: "☁️" }, { word: "つき", emoji: "🌙" }, { word: "ほし", emoji: "⭐" }, { word: "はな", emoji: "🌸" }],
  },
  food: {
    en: [{ word: "MILK", emoji: "🥛" }, { word: "CAKE", emoji: "🍰" }, { word: "RICE", emoji: "🍚" }, { word: "PEAR", emoji: "🍐" }],
    bn: [{ word: "আম", emoji: "🥭" }, { word: "দুধ", emoji: "🥛" }, { word: "রুটি", emoji: "🍞" }, { word: "ভাত", emoji: "🍚" }],
    ar: [{ word: "خبز", emoji: "🍞" }, { word: "حليب", emoji: "🥛" }, { word: "موز", emoji: "🍌" }, { word: "عنب", emoji: "🍇" }],
    hi: [{ word: "आम", emoji: "🥭" }, { word: "दूध", emoji: "🥛" }, { word: "रोटी", emoji: "🍞" }, { word: "सेब", emoji: "🍎" }],
    ur: [{ word: "آم", emoji: "🥭" }, { word: "دودھ", emoji: "🥛" }, { word: "روٹی", emoji: "🍞" }, { word: "سیب", emoji: "🍎" }],
    es: [{ word: "PAN", emoji: "🍞" }, { word: "UVA", emoji: "🍇" }, { word: "PERA", emoji: "🍐" }, { word: "MIEL", emoji: "🍯" }],
    fr: [{ word: "PAIN", emoji: "🍞" }, { word: "LAIT", emoji: "🥛" }, { word: "MIEL", emoji: "🍯" }, { word: "RIZ", emoji: "🍚" }],
    de: [{ word: "BROT", emoji: "🍞" }, { word: "MILCH", emoji: "🥛" }, { word: "OBST", emoji: "🍎" }, { word: "REIS", emoji: "🍚" }],
    pt: [{ word: "PÃO", emoji: "🍞" }, { word: "UVA", emoji: "🍇" }, { word: "MEL", emoji: "🍯" }, { word: "MAÇÃ", emoji: "🍎" }],
    ru: [{ word: "ХЛЕБ", emoji: "🍞" }, { word: "СЫР", emoji: "🧀" }, { word: "МЁД", emoji: "🍯" }, { word: "СУП", emoji: "🍲" }],
    tr: [{ word: "EKMEK", emoji: "🍞" }, { word: "SÜT", emoji: "🥛" }, { word: "ELMA", emoji: "🍎" }, { word: "BAL", emoji: "🍯" }],
    id: [{ word: "ROTI", emoji: "🍞" }, { word: "SUSU", emoji: "🥛" }, { word: "APEL", emoji: "🍎" }, { word: "NASI", emoji: "🍚" }],
    zh: [{ word: "苹果", emoji: "🍎" }, { word: "牛奶", emoji: "🥛" }, { word: "面包", emoji: "🍞" }, { word: "西瓜", emoji: "🍉" }],
    ja: [{ word: "りんご", emoji: "🍎" }, { word: "みかん", emoji: "🍊" }, { word: "ぱん", emoji: "🍞" }, { word: "まめ", emoji: "🫘" }],
  },
};

export const WORD_HUNT_BANKS: Record<
  PreschoolWordHuntTheme,
  Record<PreschoolLang, string[]>
> = {
  animals: {
    en: WORD_HUNT_CARDS.animals.en.map((c) => c.word),
    bn: WORD_HUNT_CARDS.animals.bn.map((c) => c.word),
    ar: WORD_HUNT_CARDS.animals.ar.map((c) => c.word),
    hi: WORD_HUNT_CARDS.animals.hi.map((c) => c.word),
    ur: WORD_HUNT_CARDS.animals.ur.map((c) => c.word),
    es: WORD_HUNT_CARDS.animals.es.map((c) => c.word),
    fr: WORD_HUNT_CARDS.animals.fr.map((c) => c.word),
    de: WORD_HUNT_CARDS.animals.de.map((c) => c.word),
    pt: WORD_HUNT_CARDS.animals.pt.map((c) => c.word),
    ru: WORD_HUNT_CARDS.animals.ru.map((c) => c.word),
    tr: WORD_HUNT_CARDS.animals.tr.map((c) => c.word),
    id: WORD_HUNT_CARDS.animals.id.map((c) => c.word),
    zh: WORD_HUNT_CARDS.animals.zh.map((c) => c.word),
    ja: WORD_HUNT_CARDS.animals.ja.map((c) => c.word),
  },
  nature: {
    en: WORD_HUNT_CARDS.nature.en.map((c) => c.word),
    bn: WORD_HUNT_CARDS.nature.bn.map((c) => c.word),
    ar: WORD_HUNT_CARDS.nature.ar.map((c) => c.word),
    hi: WORD_HUNT_CARDS.nature.hi.map((c) => c.word),
    ur: WORD_HUNT_CARDS.nature.ur.map((c) => c.word),
    es: WORD_HUNT_CARDS.nature.es.map((c) => c.word),
    fr: WORD_HUNT_CARDS.nature.fr.map((c) => c.word),
    de: WORD_HUNT_CARDS.nature.de.map((c) => c.word),
    pt: WORD_HUNT_CARDS.nature.pt.map((c) => c.word),
    ru: WORD_HUNT_CARDS.nature.ru.map((c) => c.word),
    tr: WORD_HUNT_CARDS.nature.tr.map((c) => c.word),
    id: WORD_HUNT_CARDS.nature.id.map((c) => c.word),
    zh: WORD_HUNT_CARDS.nature.zh.map((c) => c.word),
    ja: WORD_HUNT_CARDS.nature.ja.map((c) => c.word),
  },
  food: {
    en: WORD_HUNT_CARDS.food.en.map((c) => c.word),
    bn: WORD_HUNT_CARDS.food.bn.map((c) => c.word),
    ar: WORD_HUNT_CARDS.food.ar.map((c) => c.word),
    hi: WORD_HUNT_CARDS.food.hi.map((c) => c.word),
    ur: WORD_HUNT_CARDS.food.ur.map((c) => c.word),
    es: WORD_HUNT_CARDS.food.es.map((c) => c.word),
    fr: WORD_HUNT_CARDS.food.fr.map((c) => c.word),
    de: WORD_HUNT_CARDS.food.de.map((c) => c.word),
    pt: WORD_HUNT_CARDS.food.pt.map((c) => c.word),
    ru: WORD_HUNT_CARDS.food.ru.map((c) => c.word),
    tr: WORD_HUNT_CARDS.food.tr.map((c) => c.word),
    id: WORD_HUNT_CARDS.food.id.map((c) => c.word),
    zh: WORD_HUNT_CARDS.food.zh.map((c) => c.word),
    ja: WORD_HUNT_CARDS.food.ja.map((c) => c.word),
  },
};

export const FILLER_BY_LANG: Record<PreschoolLang, string[]> = {
  en: ["A", "B", "C", "D", "E", "G", "H", "L", "M", "N", "O", "R", "S", "T", "U"],
  bn: ["ক", "খ", "গ", "চ", "জ", "ত", "ন", "প", "ব", "ম", "র", "ল", "স", "হ"],
  ar: ["أ", "ب", "ت", "ج", "ح", "د", "ر", "س", "ش", "ع", "ف", "ق", "ك", "ل", "م", "ن"],
  hi: ["क", "ख", "ग", "च", "ज", "त", "न", "प", "ब", "म", "र", "ल", "स", "ह"],
  ur: ["ا", "ب", "پ", "ت", "ج", "د", "ر", "س", "ش", "ع", "ف", "ک", "ل", "م", "ن", "ہ"],
  es: ["A", "C", "E", "I", "L", "M", "N", "O", "R", "S", "T", "U"],
  fr: ["A", "C", "E", "I", "L", "M", "N", "O", "R", "S", "T", "U"],
  de: ["A", "B", "E", "F", "H", "I", "K", "L", "M", "N", "O", "R", "S", "T", "U"],
  pt: ["A", "C", "E", "I", "L", "M", "N", "O", "P", "R", "S", "T", "U"],
  ru: ["А", "Б", "В", "Г", "Д", "Е", "К", "Л", "М", "Н", "О", "П", "Р", "С", "Т"],
  tr: ["A", "B", "D", "E", "G", "İ", "K", "L", "M", "N", "O", "R", "S", "T", "U"],
  id: ["A", "B", "D", "I", "K", "L", "M", "N", "P", "R", "S", "T", "U"],
  zh: ["小", "大", "山", "水", "日", "月", "木", "花", "天", "云", "风", "雨", "田", "果"],
  ja: ["あ", "い", "う", "え", "お", "か", "き", "く", "さ", "し", "す", "た", "な", "は", "ま"],
};

/**
 * Splits text into grapheme clusters so combining vowel signs, matras, and conjuncts
 * across bn, hi, ar, ur, etc. stay intact inside single grid cells.
 */
export function segmentGraphemes(text: string): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(clean), (s) => s.segment);
  }
  const chars = Array.from(clean);
  const clusters: string[] = [];
  const combiningRe =
    /[\u0300-\u036F\u064B-\u065F\u0670\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962-\u0963\u0981-\u0983\u09BC\u09BE-\u09CD\u09D7\u09E2-\u09E3\u200D]/u;
  for (const ch of chars) {
    if (combiningRe.test(ch) && clusters.length > 0) {
      clusters[clusters.length - 1] += ch;
    } else {
      clusters.push(ch);
    }
  }
  return clusters;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type WordHuntPlacement = {
  word: string;
  cells: string[];
  dir: "ltr" | "rtl" | "down";
};

export type WordHuntGridResult = {
  size: number;
  grid: string[][];
  words: string[];
  answerCells: Set<string>;
  placements: WordHuntPlacement[];
  placedCount: number;
};

type CandidateSlot = {
  r: number;
  c: number;
  dr: number;
  dc: number;
  dir: "ltr" | "rtl" | "down";
  overlap: number;
};

function tryPlaceAll(
  items: { raw: string; graphemes: string[] }[],
  index: number,
  grid: (string | null)[][],
  size: number,
  rtl: boolean,
  rand: () => number,
  acc: WordHuntPlacement[],
): boolean {
  if (index >= items.length) return true;

  const item = items[index];
  const g = item.graphemes;
  const horizDc = rtl ? -1 : 1;
  const horizDir: "ltr" | "rtl" = rtl ? "rtl" : "ltr";
  const dirs: { dr: number; dc: number; dir: "ltr" | "rtl" | "down" }[] = [
    { dr: 0, dc: horizDc, dir: horizDir },
    { dr: 1, dc: 0, dir: "down" },
  ];

  const candidates: CandidateSlot[] = [];
  for (const { dr, dc, dir } of dirs) {
    const minR = dr < 0 ? g.length - 1 : 0;
    const maxR = dr > 0 ? size - g.length : size - 1;
    const minC = dc < 0 ? g.length - 1 : 0;
    const maxC = dc > 0 ? size - g.length : size - 1;
    for (let r = minR; r <= maxR; r += 1) {
      for (let c = minC; c <= maxC; c += 1) {
        let fits = true;
        let overlap = 0;
        for (let k = 0; k < g.length; k += 1) {
          const cell = grid[r + dr * k][c + dc * k];
          if (cell !== null) {
            if (cell === g[k]) {
              overlap += 1;
            } else {
              fits = false;
              break;
            }
          }
        }
        if (fits) {
          candidates.push({ r, c, dr, dc, dir, overlap });
        }
      }
    }
  }

  for (let i = candidates.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
  }
  candidates.sort((a, b) => b.overlap - a.overlap);

  for (const chosen of candidates) {
    const written: { rr: number; cc: number }[] = [];
    const cells: string[] = [];
    for (let k = 0; k < g.length; k += 1) {
      const rr = chosen.r + chosen.dr * k;
      const cc = chosen.c + chosen.dc * k;
      if (grid[rr][cc] === null) {
        grid[rr][cc] = g[k];
        written.push({ rr, cc });
      }
      cells.push(`${rr},${cc}`);
    }
    acc.push({ word: item.raw, cells, dir: chosen.dir });

    if (tryPlaceAll(items, index + 1, grid, size, rtl, rand, acc)) {
      return true;
    }

    acc.pop();
    for (const pos of written) {
      grid[pos.rr][pos.cc] = null;
    }
  }

  return false;
}

/**
 * Deterministic 6x6 grapheme-safe Word Hunt generator with backtracking guarantee.
 * Uses RTL horizontal placement [0, -1] for Arabic/Urdu and LTR [0, 1] otherwise, plus vertical [1, 0].
 */
export function buildWordHuntGrid(
  words: string[],
  lang: PreschoolLang,
  size = 6,
): WordHuntGridResult {
  const rtl = isPreschoolRtl(lang);
  const prepared = words
    .map((raw) => ({ raw, graphemes: segmentGraphemes(raw) }))
    .filter((w) => w.graphemes.length > 0 && w.graphemes.length <= size)
    .sort((a, b) => b.graphemes.length - a.graphemes.length);

  const rand = mulberry32(hashSeed(`preschool-wh:${lang}:${size}:${words.join("|")}`));
  const grid: (string | null)[][] = Array.from({ length: size }, () =>
    Array<string | null>(size).fill(null),
  );
  const placements: WordHuntPlacement[] = [];

  tryPlaceAll(prepared, 0, grid, size, rtl, rand, placements);

  const answerCells = new Set<string>();
  for (const p of placements) {
    for (const cellKey of p.cells) {
      answerCells.add(cellKey);
    }
  }

  const fillerPool = [
    ...FILLER_BY_LANG[lang],
    ...prepared.flatMap((w) => w.graphemes),
  ];

  const finalGrid: string[][] = grid.map((row) =>
    row.map((cell) => {
      if (cell !== null) return cell;
      return fillerPool[Math.floor(rand() * fillerPool.length)];
    }),
  );

  return {
    size,
    grid: finalGrid,
    words,
    answerCells,
    placements,
    placedCount: placements.length,
  };
}

// ---------- 7. GUARDIAN GUIDES (ALL 6 MODULES x 14 LANGUAGES) ----------

export type GuardianGuide = {
  goal: PreschoolLocalized;
  howToPlay: PreschoolLocalized;
  prompts: [PreschoolLocalized, PreschoolLocalized];
  offlineIdea: PreschoolLocalized;
};

export const PRESCHOOL_GUARDIAN_GUIDES: Record<PreschoolModuleId, GuardianGuide> = {
  letters: {
    goal: {
      en: "Build early letter recognition, sound awareness, and gentle finger-tracing control across scripts.",
      bn: "সহজ ছন্দ ও আঙুলের চর্চায় বর্ণ চেনা, ধ্বনি বোঝা এবং লেখার হাত তৈরি করা।",
      ar: "تنمية التعرّف المبكر على الحروف وأصواتها والتحكم اللطيف باليد عند التتبع.",
      hi: "अक्षर पहचान, ध्वनि समझ और उँगलियों से लिखने का शुरुआती अभ्यास विकसित करना।",
      ur: "حروف کی پہچان، آواز کی سمجھ اور انگلی سے لکھنے کی ابتدائی مہارت پیدا کرنا۔",
      es: "Desarrollar el reconocimiento de letras, conciencia fonética y trazo suave.",
      fr: "Développer la reconnaissance des lettres, les sons et le geste graphique.",
      de: "Frühe Buchstabenerkennung, Lautbewusstsein und sanfte Schreibmotorik fördern.",
      pt: "Desenvolver reconhecimento de letras, sons e coordenação motora fina.",
      ru: "Развивать узнавание букв, слуховое восприятие звуков и мелкую моторику.",
      tr: "Erken harf tanıma, ses farkındalığı ve ince motor çizim becerisi kazandırmak.",
      id: "Membangun pengenalan huruf dini, bunyi huruf, dan keterampilan menebalkan.",
      zh: "培养早期字母识别、自然发音意识和手部描红控制能力。",
      ja: "文字のかたちと音に親しみ、指先でなぞる力をやさしく育てます。",
    },
    howToPlay: {
      en: "Tap a letter card together, repeat its sound warmly, then switch to Trace Letter and guide one slow stroke at a time.",
      bn: "শিশুর সাথে একটি বর্ণে ট্যাপ করে উচ্চারণ শুনুন, তারপর 'বর্ণ আঁকো' অংশে আস্তে আস্তে দাগ মেলাতে সাহায্য করুন।",
      ar: "اضغطا معاً على بطاقة الحرف ورددا صوته بلطف، ثم انتقلا إلى تتبع الحرف بخط بطيء واحد في كل مرة.",
      hi: "साथ में अक्षर पर टैप कर आवाज़ दोहराएँ, फिर ट्रेसिंग में धीरे-धीरे एक रेखा खींचने में मदद करें।",
      ur: "ساتھ مل کر حرف پر ٹیپ کریں، آواز دہرائیں، پھر پنسل پھیرنے کی مشق میں آہستہ رہنمائی کریں۔",
      es: "Toquen una letra juntos, repitan su sonido y pasen a Trazar letra guiando un trazo lento.",
      fr: "Touchez une lettre ensemble, répétez son son, puis tracez lentement un trait à la fois.",
      de: "Tippt gemeinsam auf einen Buchstaben, sprecht den Laut und spurt ihn langsam nach.",
      pt: "Toquem juntos em uma letra, repitam o som e tracem um risco devagar de cada vez.",
      ru: "Нажмите на букву вместе, повторите звук и аккуратно обведите её в разделе прописи.",
      tr: "Birlikte bir harfe dokunun, sesini tekrarlayın ve yavaşça üzerinden geçin.",
      id: "Ketuk kartu huruf bersama, tirukan bunyinya, lalu tebalkan perlahan satu tarikan.",
      zh: "和孩子一起点击字母听发音，再切换到描红模式，每次慢慢描好一笔。",
      ja: "いっしょに文字をタップして音をまねし、なぞりモードでゆっくり線をひいてみましょう。",
    },
    prompts: [
      {
        en: "Can you point to something in our room that starts with this sound?",
        bn: "আমাদের ঘরে এমন কী আছে যা এই ধ্বনি দিয়ে শুরু হয়?",
        ar: "هل يمكنك الإشارة إلى شيء في غرفتنا يبدأ بهذا الصوت؟",
        hi: "क्या आप कमरे में कोई ऐसी चीज़ दिखा सकते हैं जो इस आवाज़ से शुरू होती हो?",
        ur: "کیا آپ کمرے میں کوئی ایسی چیز دکھا سکتے ہیں جو اس آواز سے شروع ہو؟",
        es: "¿Puedes señalar algo en la habitación que empiece con este sonido?",
        fr: "Peux-tu montrer un objet dans la pièce qui commence par ce son ?",
        de: "Kannst du im Zimmer etwas zeigen, das mit diesem Laut beginnt?",
        pt: "Você consegue apontar algo no quarto que começa com esse som?",
        ru: "Покажешь в комнате предмет, который начинается на этот звук?",
        tr: "Odamızda bu sesle başlayan bir şey gösterebilir misin?",
        id: "Bisakah kamu menunjuk benda di ruangan ini yang dimulai dengan bunyi ini?",
        zh: "你能在房间里找出一个以这个发音开头的东西吗？",
        ja: "おへやのなかで、このおとからはじまるものはどれかな？",
      },
      {
        en: "Does this letter look straight like a stick or curvy like a hug?",
        bn: "এই বর্ণটি কি লাঠির মতো সোজা, নাকি বাঁকানো?",
        ar: "هل هذا الحرف مستقيم أم منحني؟",
        hi: "क्या यह अक्षर सीधा दिखता है या घुमावदार?",
        ur: "کیا یہ حرف سیدھا نظر آتا ہے یا گولائی والا؟",
        es: "¿Esta letra parece recta o tiene curvas suaves?",
        fr: "Cette lettre est-elle droite ou plutôt arrondie ?",
        de: "Sieht dieser Buchstabe gerade oder geschwungen aus?",
        pt: "Essa letra parece retinha ou cheia de curvas?",
        ru: "Эта буква прямая или с плавным изгибом?",
        tr: "Bu harf düz mü görünüyor yoksa kıvrımlı mı?",
        id: "Apakah huruf ini terlihat lurus atau melengkung?",
        zh: "这个字母看起来是直直的，还是弯弯的呀？",
        ja: "このもじはまっすぐかな？それともまるいかな？",
      },
    ],
    offlineIdea: {
      en: "Pour a thin layer of rice or flour on a tray and let your child draw today's letter with one finger.",
      bn: "একটি থালায় পাতলা করে চাল বা আটা ছড়িয়ে আঙুল দিয়ে আজকের বর্ণটি লিখতে দিন।",
      ar: "انثر طبقة رقيقة من الأرز أو الدقيق على صينية ودع طفلك يرسم الحرف بإصبعه.",
      hi: "थाली में थोड़ा आटा या सूजी फैलाकर बच्चे को उँगली से आज का अक्षर लिखने दें।",
      ur: "تھالی میں تھوڑا آٹا یا چاول پھیلا کر بچے کو انگلی سے آج کا حرف لکھنے دیں۔",
      es: "Extiende harina o arroz en una bandeja para que dibuje la letra con el dedo.",
      fr: "Étalez un peu de farine ou de riz sur un plateau pour tracer la lettre au doigt.",
      de: "Verteilt etwas Grieß oder Mehl auf einem Tablett zum Buchstaben-Malen mit dem Finger.",
      pt: "Espalhe um pouco de farinha ou arroz em uma bandeja para desenhar a letra com o dedo.",
      ru: "Насыпьте тонкий слой манки или муки на поднос и нарисуйте букву пальчиком.",
      tr: "Bir tepsiye ince bir tabaka irmik veya un döküp harfi parmağınızla çizin.",
      id: "Taburkan sedikit tepung atau beras di nampan untuk menggambar huruf dengan jari.",
      zh: "在盘子里铺薄薄一层大米或面粉，让孩子用手指画出今天学的字母。",
      ja: "おぼんにお米やこむぎこをうすく広げて、指で文字をかいてみましょう。",
    },
  },
  numbers: {
    goal: {
      en: "Connect spoken number words with 1-to-1 object counting and numeral formation from 1 to 20.",
      bn: "১ থেকে ২০ পর্যন্ত সংখ্যা উচ্চারণ, একটি একটি করে বস্তু গোনা এবং সংখ্যা লেখার দক্ষতা তৈরি করা।",
      ar: "ربط أسماء الأرقام بالعدّ الفردي للأشياء وكتابة الأعداد من ١ إلى ٢٠.",
      hi: "1 से 20 तक एक-एक करके गिनने, संख्या पहचानने और अंक लिखने का अभ्यास कराना।",
      ur: "1 سے 20 تک چیزیں گننے، الفاظ سے جوڑنے اور نمبر لکھنے کی مشق کرانا۔",
      es: "Conectar los números con el conteo uno a uno y el trazo del 1 al 20.",
      fr: "Relier les nombres au dénombrement un par un et au tracé de 1 à 20.",
      de: "Zahlwörter mit Eins-zu-eins-Zählen und dem Schreiben der Zahlen 1–20 verknüpfen.",
      pt: "Ligar os números à contagem um a um e ao traçado de 1 a 20.",
      ru: "Связать счёт предметов по одному с числами и написанием цифр от 1 до 20.",
      tr: "Sayı sözcüklerini bire bir nesne sayma ve 1–20 yazımıyla birleştirmek.",
      id: "Menghubungkan nama angka dengan berhitung satu-satu dan menulis angka 1–20.",
      zh: "将数字读音、逐一对应点数以及1到20的书写联系起来。",
      ja: "かずのことばと「ひとつずつかぞえる」力、1〜20の数字の書き方を結びつけます。",
    },
    howToPlay: {
      en: "Count each icon out loud as your child taps it, then try Count & Match and Trace Number for extra confidence.",
      bn: "শিশু প্রতিটি ছবিতে ট্যাপ করার সাথে সাথে একসাথে গুনুন, এরপর 'গুনে মেলাও' ও 'সংখ্যা আঁকো' চেষ্টা করুন।",
      ar: "عدّ مع طفلك بصوت عالٍ أثناء ضغطه على كل صورة، ثم جربا العدّ والمطابقة وتتبع الرقم.",
      hi: "जब बच्चा चित्र पर टैप करे तो साथ में ज़ोर से गिनें, फिर मिलान और ट्रेसिंग खेलें।",
      ur: "جب بچہ تصویر پر ٹیپ کرے تو ساتھ گنیں، پھر گن کر ملانے اور لکھنے کی مشق کریں۔",
      es: "Cuenten en voz alta al tocar cada dibujo, y luego prueben Cuenta y une y Trazar número.",
      fr: "Comptez à voix haute à chaque touche, puis essayez Compte et associe et Tracer.",
      de: "Zählt laut mit jedem Antippen und probiert danach Zuordnen und Zahl nachspuren.",
      pt: "Contem em voz alta a cada toque e depois experimentem Contar e Combinar e Traçar.",
      ru: "Считайте вслух каждое нажатие, а затем поиграйте в «Посчитай и выбери» и пропись.",
      tr: "Çocuğunuz her dokunduğunda sesli sayın, sonra Say ve Eşleştir ile devam edin.",
      id: "Hitung lantang setiap gambar yang diketuk, lalu coba Hitung & Cocokkan dan Tebalkan Angka.",
      zh: "孩子每点一个图案就一起大声数出来，再去玩“数一数配对”和“描红数字”。",
      ja: "タップするたびに声に出していっしょに数え、あわせあそびやなぞりにも挑戦しましょう。",
    },
    prompts: [
      {
        en: "How many fingers do we need to show this number?",
        bn: "এই সংখ্যাটি দেখাতে আমাদের কয়টি আঙুল লাগবে?",
        ar: "كم إصبعاً نحتاج لإظهار هذا الرقم؟",
        hi: "यह संख्या दिखाने के लिए हमें कितनी उँगलियाँ चाहिए?",
        ur: "یہ نمبر دکھانے کے لیے ہمیں کتنی انگلیاں چاہئیں؟",
        es: "¿Cuántos dedos necesitamos para mostrar este número?",
        fr: "De combien de doigts a-t-on besoin pour montrer ce nombre ?",
        de: "Wie viele Finger brauchen wir für diese Zahl?",
        pt: "De quantos dedos precisamos para mostrar esse número?",
        ru: "Сколько пальчиков нужно, чтобы показать это число?",
        tr: "Bu sayıyı göstermek için kaç parmağımıza ihtiyacımız var?",
        id: "Berapa jari yang kita butuhkan untuk menunjukkan angka ini?",
        zh: "我们需要伸出几根手指来表示这个数字呢？",
        ja: "このかずをゆびであらわすと、なんぼんになるかな？",
      },
      {
        en: "If we add one more apple, how many will we have?",
        bn: "আর একটি যোগ করলে মোট কয়টি হবে?",
        ar: "إذا أضفنا واحدة أخرى، كم سيصبح العدد؟",
        hi: "अगर हम एक और जोड़ दें, तो कुल कितने हो जाएँगे?",
        ur: "اگر ہم ایک اور شامل کریں تو کل کتنے ہو جائیں گے؟",
        es: "Si añadimos uno más, ¿cuántos tendremos?",
        fr: "Si on en ajoute un de plus, combien y en aura-t-il ?",
        de: "Wenn noch eines dazukommt, wie viele sind es dann?",
        pt: "Se colocarmos mais um, quantos teremos?",
        ru: "Если добавить ещё один, сколько получится?",
        tr: "Bir tane daha eklersek kaç tane olur?",
        id: "Kalau ditambah satu lagi, jadi berapa semuanya?",
        zh: "如果再多加一个，一共会有几个呀？",
        ja: "もう1つふえたら、ぜんぶでいくつになるかな？",
      },
    ],
    offlineIdea: {
      en: "Count spoons, socks, or grapes at snack time and group them into little piles of 3 or 5.",
      bn: "নাস্তার সময় চামচ, মোজা বা আঙুর গুনে ৩ বা ৫টি করে ছোট ছোট দল তৈরি করুন।",
      ar: "عدّوا الملاعق أو الجوارب أو حبات العنب في مجموعات من ٣ أو ٥.",
      hi: "नाश्ते के समय चम्मच, मोज़े या अंगूर गिनकर 3 या 5 के छोटे समूह बनाएँ।",
      ur: "ناشتے کے وقت چمچ، موزے یا انگور گن کر 3 یا 5 کے چھوٹے گروپ بنائیں۔",
      es: "Cuenten cucharas, calcetines o uvas en grupos pequeños de 3 o 5.",
      fr: "Comptez des cuillères, chaussettes ou raisins par petits tas de 3 ou 5.",
      de: "Zählt beim Essen Löffel oder Obst und legt kleine 3er- oder 5er-Häufchen.",
      pt: "Contem colheres, meias ou uvas formando grupinhos de 3 ou 5.",
      ru: "Посчитайте ложки, носки или ягоды и разложите их кучками по 3 или 5.",
      tr: "Atıştırmalık zamanında kaşıkları veya meyveleri 3'lü ya da 5'li gruplar halinde sayın.",
      id: "Hitung sendok, kaus kaki, atau buah dan kelompokkan menjadi 3 atau 5 buah.",
      zh: "吃点心或整理衣物时，一起数勺子、袜子或水果，每3个或5个放成一小堆。",
      ja: "おやつのときなどにスプーンやくだものを3つや5つのグループにわけて数えてみましょう。",
    },
  },
  shapes: {
    goal: {
      en: "Notice sides, corners, curves, and everyday color categories through hands-on sorting.",
      bn: "আকৃতির বাহু, কোণ ও বাঁক চেনা এবং রঙ অনুযায়ী বস্তু আলাদা করতে শেখা।",
      ar: "ملاحظة الأضلاع والزوايا والمنحنيات وتصنيف الألوان من خلال اللعب.",
      hi: "आकारों की भुजाएँ, कोने व घुमाव पहचानना और रंग के अनुसार छाँटना सीखना।",
      ur: "اشکال کے اضلاع، کونے اور گولائی پہچاننا اور رنگوں کے مطابق چھانٹنا۔",
      es: "Observar lados, esquinas y curvas, y clasificar colores cotidianos.",
      fr: "Observer côtés, sommets et courbes et trier les couleurs du quotidien.",
      de: "Seiten, Ecken und Rundungen erkennen sowie Alltagsfarben sortieren.",
      pt: "Observar lados, cantos e curvas, e separar cores do dia a dia.",
      ru: "Замечать стороны, углы, изгибы и учиться сортировать предметы по цветам.",
      tr: "Kenarları, köşeleri, eğrileri fark etmek ve günlük renkleri gruplamak.",
      id: "Mengenali sisi, sudut, lengkungan, dan mengelompokkan warna sehari-hari.",
      zh: "观察图形的边、角和弧线，并通过分类游戏认识日常颜色。",
      ja: "かたちのへん・かど・まるみに気づき、いろわけあそびで色の名前を身につけます。",
    },
    howToPlay: {
      en: "Count the shape's sides together with a finger, then play the Color Sort Game and name each picture.",
      bn: "আঙুল দিয়ে আকৃতির বাহুগুলো গুনে দেখুন, তারপর রঙ বাছাই খেলায় ছবির নাম বলুন।",
      ar: "عدّا أضلاع الشكل بالإصبع معاً، ثم العبا فرز الألوان مع تسمية كل صورة.",
      hi: "उँगली से आकार की भुजाएँ गिनें, फिर रंग छाँटने के खेल में हर चित्र का नाम बोलें।",
      ur: "انگلی سے شکل کے اضلاع گنیں، پھر رنگ چھانٹنے کے کھیل میں تصویر کا نام بتائیں۔",
      es: "Cuenten los lados con el dedo y luego jueguen a Clasificar colores nombrando cada dibujo.",
      fr: "Comptez les côtés avec le doigt puis jouez à Trier les couleurs en nommant chaque image.",
      de: "Zählt gemeinsam die Seiten mit dem Finger und spielt danach das Farbensortier-Spiel.",
      pt: "Contem os lados com o dedo e depois joguem Separar Cores nomeando cada figura.",
      ru: "Посчитайте стороны пальчиком, а затем сыграйте в сортировку цветов.",
      tr: "Şeklin kenarlarını parmakla sayın, ardından Renk Ayırma Oyununu oynayın.",
      id: "Hitung sisi bentuk bersama dengan jari, lalu mainkan Permainan Pilah Warna.",
      zh: "用手指一起数出图形有几条边，再去玩颜色分类游戏并说出物品名称。",
      ja: "指でかたちのへんを数えたら、いろわけゲームでえの名前もいってみましょう。",
    },
    prompts: [
      {
        en: "Which shape looks like our kitchen window or a slice of pizza?",
        bn: "কোন আকৃতিটি ঘরের জানালা বা পিৎজার টুকরোর মতো দেখতে?",
        ar: "أي شكل يشبه نافذة المطبخ أو قطعة البيتزا؟",
        hi: "कौन सा आकार खिड़की या पिज़्ज़ा के टुकड़े जैसा दिखता है?",
        ur: "کون سی شکل کھڑکی یا پیزا کے ٹکڑے جیسی لگتی ہے؟",
        es: "¿Qué forma se parece a la ventana o a un trozo de pizza?",
        fr: "Quelle forme ressemble à une fenêtre ou à une part de pizza ?",
        de: "Welche Form sieht aus wie ein Fenster oder ein Pizzastück?",
        pt: "Qual forma parece com a janela ou com uma fatia de pizza?",
        ru: "Какая фигура похожа на окно или кусочек пиццы?",
        tr: "Hangi şekil pencereye ya da bir pizza dilimine benziyor?",
        id: "Bentuk mana yang mirip jendela atau potongan pizza?",
        zh: "哪个形状看起来像窗户或一块披萨呀？",
        ja: "まどやピザのかたちににてるのはどれかな？",
      },
      {
        en: "What other things outside are the same color as this basket?",
        bn: "বাইরে এই ঝুড়ির রঙের মতো আর কী কী জিনিস দেখা যায়?",
        ar: "ما الأشياء الأخرى بالخارج التي لها نفس لون هذه السلة؟",
        hi: "बाहर इस टोकरी के रंग जैसी और कौन-कौन सी चीज़ें होती हैं?",
        ur: "باہر اس ٹوکری کے رنگ جیسی اور کون سی چیزیں ہوتی ہیں؟",
        es: "¿Qué otras cosas afuera tienen el mismo color que esta cesta?",
        fr: "Quelles autres choses dehors ont la même couleur que ce panier ?",
        de: "Welche Dinge draußen haben dieselbe Farbe wie dieser Korb?",
        pt: "Que outras coisas lá fora têm a mesma cor desta cesta?",
        ru: "Какие ещё предметы на улице такого же цвета?",
        tr: "Dışarıda bu sepetle aynı renkte başka neler var?",
        id: "Benda apa saja di luar yang warnanya sama dengan keranjang ini?",
        zh: "外面还有什么东西和这个篮子一样的颜色呢？",
        ja: "おそとにあるもので、このかごとおなじいろのものはあるかな？",
      },
    ],
    offlineIdea: {
      en: "Go on a 2-minute 'Shape & Color Hunt' around the living room to find 1 circle and 1 square.",
      bn: "ঘরের ভেতর ২ মিনিটের 'আকৃতি ও রঙ খোঁজা' খেলুন — ১টি গোল ও ১টি চারকোণা জিনিস খুঁজে বের করুন।",
      ar: "ابحثا معاً في الغرفة لمدة دقيقتين عن شيء دائري وآخر مربع.",
      hi: "कमरे में 2 मिनट की खोज करें और 1 गोल तथा 1 चौकोर चीज़ ढूँढें।",
      ur: "کمرے میں 2 منٹ کا کھیل کھیلیں اور 1 گول اور 1 چوکور چیز ڈھونڈیں۔",
      es: "Hagan una búsqueda de 2 minutos en casa para encontrar 1 círculo y 1 cuadrado.",
      fr: "Faites une chasse de 2 minutes dans le salon pour trouver 1 cercle et 1 carré.",
      de: "Macht eine 2-Minuten-Schatzsuche im Zimmer nach 1 Kreis und 1 Quadrat.",
      pt: "Façam uma caça de 2 minutos na sala para achar 1 círculo e 1 quadrado.",
      ru: "Устройте 2-минутную игру: найдите в комнате один круглый и один квадратный предмет.",
      tr: "Odada 2 dakikalık bir keşif yapıp 1 daire ve 1 kare şekilli eşya bulun.",
      id: "Lakukan pencarian 2 menit di ruang tamu untuk menemukan 1 benda bulat dan 1 persegi.",
      zh: "在客厅玩2分钟“寻宝游戏”，找出1个圆形物品和1个正方形物品。",
      ja: "おへやのなかで2分間の「かたちさがし」をして、まるとしかくを1つずつみつけよう。",
    },
  },
  coloring: {
    goal: {
      en: "Strengthen hand-eye coordination, color choice expression, and pre-writing pencil control.",
      bn: "চোখ ও হাতের সমন্বয়, রঙ বেছে নেওয়ার সৃজনশীলতা এবং পেনসিল ধরার নিয়ন্ত্রণ বাড়ানো।",
      ar: "تقوية التآزر بين العين واليد والتعبير بالألوان والتحكم بالقلم قبل الكتابة.",
      hi: "आँख-हाथ के तालमेल, रंग चुनने की कल्पना और पेंसिल पकड़ने का अभ्यास बढ़ाना।",
      ur: "آنکھ اور ہاتھ کا تال میل، رنگوں کا انتخاب اور پنسل چلانے کی مہارت بہتر بنانا۔",
      es: "Fortalecer la coordinación ojo-mano, la creatividad con colores y el trazo.",
      fr: "Renforcer la coordination œil-main, la créativité et le contrôle du tracé.",
      de: "Hand-Auge-Koordination, Farbfreude und sichere Stifthaltung stärken.",
      pt: "Fortalecer a coordenação olho-mão, criatividade com cores e controle do traço.",
      ru: "Укреплять зрительно-моторную координацию, чувство цвета и подготовку руки к письму.",
      tr: "El-göz koordinasyonunu, renk seçimini ve yazı öncesi kalem kontrolünü güçlendirmek.",
      id: "Melatih koordinasi mata-tangan, kreativitas warna, dan kontrol garis pramenulis.",
      zh: "锻炼手眼协调能力、色彩表达力以及学前控笔基础。",
      ja: "目と手のきょりかん、いろのえらびかた、おえかきのコントロール力を育てます。",
    },
    howToPlay: {
      en: "Let your child pick favorite colors in Tap to Color, then practice smooth outlines in Trace & Draw.",
      bn: "'ট্যাপ করে রঙ করো' অংশে পছন্দের রঙ দিন, তারপর 'দাগ মিলিয়ে আঁকো' অংশে ছবি আঁকার চর্চা করুন।",
      ar: "دع طفلك يختار ألوانه المفضلة في التلوين، ثم يتدرب على رسم الخطوط المنقطة.",
      hi: "बच्चे को अपनी पसंद के रंग भरने दें, फिर ट्रेसिंग में सुंदर आकृतियाँ बनाने का अभ्यास कराएँ।",
      ur: "بچے کو پسند کے رنگ بھرنے دیں، پھر نقطوں پر چل کر تصویر بنانے کی مشق کرائیں۔",
      es: "Deja que elija sus colores en Toca para colorear y luego practique en Trazar y dibujar.",
      fr: "Laissez l'enfant choisir ses couleurs puis s'entraîner aux contours dans Tracer et dessiner.",
      de: "Lasst euer Kind Lieblingsfarben wählen und danach die Umrisse nachspuren.",
      pt: "Deixe a criança escolher as cores favoritas e depois treinar os contornos no desenho.",
      ru: "Дайте ребёнку выбрать любимые цвета для раскраски, а потом обвести контуры.",
      tr: "Çocuğunuzun sevdiği renklerle boyamasına izin verin, sonra çizgilerden geçin.",
      id: "Biarkan anak memilih warna favorit, lalu berlatih menebalkan garis gambar.",
      zh: "让孩子自由挑选喜欢的颜色涂色，再去描线画画里练习平稳勾线。",
      ja: "すきないろでぬりえを楽しんだら、てんせんなぞりで線を描くれんしゅうをしよう。",
    },
    prompts: [
      {
        en: "Tell me a tiny story about your picture — where is it going today?",
        bn: "তোমার আঁকা ছবিটা নিয়ে ছোট্ট একটি গল্প বলো তো — ও কোথায় যাচ্ছে?",
        ar: "احكِ لي قصة قصيرة عن رسمتك — إلى أين تذهب اليوم؟",
        hi: "अपने चित्र की एक छोटी सी कहानी बताओ — यह आज कहाँ जा रहा है?",
        ur: "اپنی تصویر کی ایک چھوٹی سی کہانی سنائیں — یہ آج کہاں جا رہا ہے؟",
        es: "Cuéntame un pequeño cuento sobre tu dibujo: ¿a dónde va hoy?",
        fr: "Raconte-moi une petite histoire sur ton dessin : où va-t-il aujourd'hui ?",
        de: "Erzähl mir eine kleine Geschichte zu deinem Bild — wohin geht es heute?",
        pt: "Me conte uma historinha sobre o seu desenho — para onde ele vai hoje?",
        ru: "Придумай короткую сказку про свой рисунок — куда он сегодня отправляется?",
        tr: "Resminle ilgili küçük bir hikâye anlat — bugün nereye gidiyor?",
        id: "Ceritakan kisah singkat tentang gambarmu — ke mana perginya hari ini?",
        zh: "给我讲一个关于你画的小故事吧——它今天要去哪里呀？",
        ja: "このえのおはなしをきかせて！きょうはどこへいくのかな？",
      },
      {
        en: "Which color makes this part look brightest and happiest?",
        bn: "কোন রঙ দিলে এই অংশটি সবচেয়ে উজ্জ্বল ও সুন্দর দেখাবে?",
        ar: "أي لون يجعل هذا الجزء يبدو أكثر إشراقاً وبهجة؟",
        hi: "कौन सा रंग इस हिस्से को सबसे चमकदार और सुंदर बनाएगा?",
        ur: "کون سا رنگ اس حصے کو سب سے چمکدار اور پیارا بنائے گا؟",
        es: "¿Qué color hace que esta parte brille más?",
        fr: "Quelle couleur rend cette partie la plus joyeuse ?",
        de: "Welche Farbe lässt diesen Teil besonders fröhlich leuchten?",
        pt: "Qual cor deixa essa parte mais alegre e brilhante?",
        ru: "Какой цвет сделает эту часть самой яркой и весёлой?",
        tr: "Hangi renk bu kısmı en parlak ve neşeli gösterir?",
        id: "Warna apa yang membuat bagian ini tampak paling cerah?",
        zh: "哪种颜色会让这一块看起来最亮丽开心呢？",
        ja: "どのいろをぬると、ここがいちばんあかるくたのしそうになるかな？",
      },
    ],
    offlineIdea: {
      en: "Print this coloring sheet and try coloring with crayons, cotton swabs, or leaf rubbings.",
      bn: "রঙের এই শিটটি প্রিন্ট করে প্যাস্টেল রঙ বা পাতার ছাপ দিয়ে ছবিটি সাজান।",
      ar: "اطبع ورقة التلوين وجرّب التلوين بالأقلام الشمعية أو بأوراق الشجر.",
      hi: "इस रंग भरने की शीट को प्रिंट करें और क्रेयॉन या पत्तियों के छाप से सजाएँ।",
      ur: "اس رنگ بھرنے کی شیٹ کو پرنٹ کریں اور کریون یا پتوں کے نشان سے سجائیں۔",
      es: "Imprime esta ficha de colorear y prueben crayones o texturas con hojas.",
      fr: "Imprimez cette fiche de coloriage et essayez crayons ou empreintes de feuilles.",
      de: "Druckt das Ausmalblatt aus und probiert Wachsmalstifte oder Blättermuster.",
      pt: "Imprima esta folha e experimente pintar com giz de cera ou carimbo de folhas.",
      ru: "Распечатайте этот лист и раскрасьте восковыми мелками или штампами из листьев.",
      tr: "Bu boyama sayfasını yazdırıp pastel boya veya yaprak baskısı deneyin.",
      id: "Cetak lembar mewarnai ini dan coba warnai dengan krayon atau cap daun.",
      zh: "把涂色纸打印出来，用蜡笔或树叶拓印一起装饰这幅画。",
      ja: "ぬりえシートを印刷して、クレヨンやはっぱのスタンプでいろをつけてみましょう。",
    },
  },
  patterns: {
    goal: {
      en: "Spot repeating sequences, predict what comes next, and practice visual-spatial matching.",
      bn: "পুনরাবৃত্ত ছন্দ চেনা, এরপর কী আসবে তা অনুমান করা এবং ছবি মিলিয়ে বসানোর দক্ষতা গড়া।",
      ar: "اكتشاف التسلسلات المتكررة وتوقع التالي وممارسة المطابقة البصرية.",
      hi: "दोहराए जाने वाले क्रम को पहचानना, अगला अनुमान लगाना और दृश्य मिलान सीखना।",
      ur: "تکرار والے سلسلے کو سمجھنا، اگلا اندازہ لگانا اور تصویری مطابقت سیکھنا۔",
      es: "Reconocer secuencias, anticipar lo que sigue y emparejar formas.",
      fr: "Repérer des suites logiques, deviner la suite et associer des formes.",
      de: "Wiederkehrende Reihen erkennen, fortsetzen und Formen zuordnen.",
      pt: "Identificar sequências, prever o próximo passo e combinar figuras.",
      ru: "Замечать повторяющиеся узоры, предугадывать следующий шаг и сопоставлять образы.",
      tr: "Tekrarlayan dizileri fark etmek, sonrakini tahmin etmek ve görsel eşleştirme yapmak.",
      id: "Mengenali pola berulang, menebak lanjutan, dan mencocokkan bentuk.",
      zh: "发现重复排列的规律，预测下一个图案，并练习视觉空间配对。",
      ja: "くりかえしのきまりをみつけてつぎをよそうし、おなじかたちをみつける力を育てます。",
    },
    howToPlay: {
      en: "Say the pattern rhythm aloud together ('apple, banana, apple...'), then solve the 2x2 Cut & Place board.",
      bn: "ছন্দটি সুর করে একসাথে বলুন ('আপেল, কলা, আপেল...'), তারপর কাটা ও বসানো বোর্ডটি খেলুন।",
      ar: "رددا النمط بصوت إيقاعي معاً، ثم حلا لوحة المطابقة ٢×٢.",
      hi: "पैटर्न की लय साथ में बोलें ('सेब, केला, सेब...'), फिर 2x2 पहेली बोर्ड पूरा करें।",
      ur: "پیٹرن کی لے ساتھ مل کر بولیں، پھر 2x2 بورڈ پر تصویریں مکمل کریں۔",
      es: "Digan el ritmo en voz alta ('manzana, plátano...') y luego completen el tablero 2x2.",
      fr: "Chantez le rythme ensemble (« pomme, banane... ») puis complétez le plateau 2x2.",
      de: "Sprecht das Muster im Rhythmus mit und löst dann das 2x2-Lege-Puzzle.",
      pt: "Falem o ritmo em voz alta juntos e depois completem o quadro 2x2.",
      ru: "Проговорите ритм узора вслух, а потом соберите доску 2x2.",
      tr: "Örüntüyü ritmik şekilde birlikte söyleyin, sonra 2x2 tahtayı tamamlayın.",
      id: "Ucapkan irama pola bersama-sama, lalu lengkapi papan pasang 2x2.",
      zh: "一起像念儿歌一样读出规律节奏，再去完成下面的2x2配对板。",
      ja: "声に出してリズム（「りんご、バナナ…」）をよんでから、2×2パズルを完成させよう。",
    },
    prompts: [
      {
        en: "Clap the pattern with your hands! What sound comes next?",
        bn: "হাততালি দিয়ে ছন্দটি বাজাও তো — এরপর কী আসবে?",
        ar: "صفّق على إيقاع النمط! ماذا يأتي بعد ذلك؟",
        hi: "ताली बजाकर पैटर्न दोहराओ! अब आगे क्या आएगा?",
        ur: "تالی بجا کر پیٹرن کی لے بنائیں! اس کے بعد کیا آئے گا؟",
        es: "¡Da palmas siguiendo el patrón! ¿Qué viene después?",
        fr: "Tape dans tes mains au rythme de la suite ! Que vient-il après ?",
        de: "Klatsch das Muster mit den Händen! Was kommt danach?",
        pt: "Bata palmas no ritmo do padrão! O que vem depois?",
        ru: "Прохлопай узор ладошками! Что будет следующим?",
        tr: "Örüntüyü ellerinle alkışla! Sırada ne var?",
        id: "Tepuk tangan mengikuti polanya! Apa yang muncul berikutnya?",
        zh: "拍拍手打节拍！接下来该轮到谁啦？",
        ja: "てびょうしでリズムをとってみよう！つぎはどれかな？",
      },
      {
        en: "How did you know this piece fits right in that box?",
        bn: "তুমি কীভাবে বুঝলে এই টুকরোটি ঠিক এই ঘরেই বসবে?",
        ar: "كيف عرفت أن هذه القطعة تناسب هذا المكان؟",
        hi: "आपको कैसे पता चला कि यह टुकड़ा इसी खाने में सही बैठेगा?",
        ur: "آپ کو کیسے پتہ چلا کہ یہ ٹکڑا اسی خانے میں آئے گا؟",
        es: "¿Cómo supiste que esta pieza va justo en ese cuadro?",
        fr: "Comment as-tu su que cette pièce va dans cette case ?",
        de: "Woran hast du erkannt, dass dieses Teil genau hierhin passt?",
        pt: "Como você descobriu que essa peça encaixa nesse quadrinho?",
        ru: "Как ты догадался, что эта карточка подходит именно сюда?",
        tr: "Bu parçanın tam o kutuya uyduğunu nasıl anladın?",
        id: "Bagaimana kamu tahu potongan ini cocok di kotak itu?",
        zh: "你是怎么发现这张小卡片正好配这个格子的呀？",
        ja: "どうしてこのカードがここにぴったりってわかったの？",
      },
    ],
    offlineIdea: {
      en: "Line up alternating forks and spoons on the table and ask your child to place the next one.",
      bn: "টেবিলে একটি চামচ ও একটি কাঁটাচামচ সাজিয়ে পরেরটি শিশুকে রাখতে বলুন।",
      ar: "صفّ الملاعق والشوك بالتناوب على الطاولة واطلب من طفلك وضع القطعة التالية.",
      hi: "मेज़ पर चम्मच और काँटे बारी-बारी से सजाएँ और बच्चे से अगला रखने को कहें।",
      ur: "میز پر چمچ اور کانٹے باری باری رکھیں اور بچے سے اگلا رکھنے کو کہیں۔",
      es: "Alineen cucharas y tenedores alternados en la mesa y deja que coloque el siguiente.",
      fr: "Alignez cuillères et fourchettes en alternance et demandez-lui de poser la suite.",
      de: "Legt Löffel und Gabeln abwechselnd in eine Reihe und lasst euer Kind fortsetzen.",
      pt: "Alinhe colheres e garfos alternados na mesa e peça para continuar a sequência.",
      ru: "Выложите на столе по очереди ложку и вилку и попросите ребёнка продолжить ряд.",
      tr: "Masaya sırayla kaşık ve çatal dizin, sıradakini çocuğunuz koysun.",
      id: "Susun sendok dan garpu bergantian di meja, lalu minta anak menaruh lanjutannya.",
      zh: "在桌子上交替摆放勺子和叉子，让孩子摆出下一个。",
      ja: "テーブルにスプーンとフォークをこうごに並べて、つぎを置いてもらいましょう。",
    },
  },
  wordhunt: {
    goal: {
      en: "Connect familiar pictures with whole-word sight recognition inside a gentle 6x6 grid.",
      bn: "পরিচিত ছবির সাথে সহজ শব্দ মিলিয়ে দেখা এবং ৬×৬ ঘর থেকে অক্ষর খুঁজে বের করা।",
      ar: "ربط الصور المألوفة بالتعرف البصري على الكلمات داخل شبكة لطيفة ٦×٦.",
      hi: "परिचित चित्रों को शब्दों से जोड़ना और 6x6 ग्रिड में शब्द खोजना सीखना।",
      ur: "مانوس تصویروں کو الفاظ کی پہچان سے جوڑنا اور 6x6 خانوں میں لفظ ڈھونڈنا۔",
      es: "Conectar dibujos conocidos con la lectura visual de palabras en una cuadrícula 6x6.",
      fr: "Relier des images connues à la reconnaissance globale des mots dans une grille 6x6.",
      de: "Bekannte Bilder mit dem Erkennen ganzer Wörter in einem klaren 6x6-Gitter verbinden.",
      pt: "Conectar imagens conhecidas ao reconhecimento de palavras em uma grade 6x6.",
      ru: "Соединять знакомые картинки с узнаванием целых слов в удобной сетке 6x6.",
      tr: "Tanıdık resimleri 6x6 tabloda kelime tanıma becerisiyle birleştirmek.",
      id: "Menghubungkan gambar akrab dengan pengenalan kata utuh di kotak 6x6.",
      zh: "在轻松的6x6字母格中把熟悉的图片和整词视觉认读联系起来。",
      ja: "みぢかなイラストとことばをむすびつけ、6×6のマス目から文字をみつける力を育てます。",
    },
    howToPlay: {
      en: "Tap a word card to hear it, look for its first letter in the grid, and use Hint anytime you want a gentle glow.",
      bn: "শব্দ কার্ডে ট্যাপ করে উচ্চারণ শুনুন, গ্রিডে প্রথম অক্ষরটি খুঁজুন — প্রয়োজনে 'ইঙ্গিত' বোতাম ব্যবহার করুন।",
      ar: "اضغط على بطاقة الكلمة لسماعها، وابحث عن حرفها الأول في الشبكة، واستخدم التلميح متى احتجت.",
      hi: "शब्द कार्ड सुनने के लिए टैप करें, ग्रिड में पहला अक्षर ढूँढें और ज़रूरत पड़ने पर संकेत लें।",
      ur: "لفظ سننے کے لیے کارڈ پر ٹیپ کریں، خانوں میں پہلا حرف ڈھونڈیں اور ضرورت پر اشارہ لیں۔",
      es: "Toca una tarjeta para oír la palabra, busca su primera letra y usa Pista si quieres ayuda.",
      fr: "Écoutez un mot, cherchez sa première lettre dans la grille et utilisez Indice au besoin.",
      de: "Tippt ein Wort zum Hören an, sucht den ersten Buchstaben im Gitter und nutzt bei Bedarf den Hinweis.",
      pt: "Toque em um cartão para ouvir a palavra, ache a primeira letra e use a Dica se precisar.",
      ru: "Послушайте слово, найдите его первую букву в сетке и при желании нажмите «Подсказка».",
      tr: "Kelimeyi dinlemek için karta dokunun, ilk harfini tabloda arayın ve gerekirse İpucu alın.",
      id: "Ketuk kartu kata untuk mendengarnya, cari huruf pertamanya, dan gunakan Petunjuk kapan saja.",
      zh: "点击词卡听读音，在方格里找它的第一个字，随时可以点“提示”来帮忙。",
      ja: "ことばカードをきいて、さいしょの文字をマス目からさがしてみよう。ヒントもつかえます。",
    },
    prompts: [
      {
        en: "Which letter does this word start with? Can you spot it in the top rows?",
        bn: "এই শব্দটি কোন অক্ষর দিয়ে শুরু হয়েছে? ওপরের সারিতে খুঁজে পাও কি?",
        ar: "بأي حرف تبدأ هذه الكلمة؟ هل تراها في الصفوف الأولى؟",
        hi: "यह शब्द किस अक्षर से शुरू होता है? क्या वह ऊपर की पंक्तियों में दिख रहा है?",
        ur: "یہ لفظ کس حرف سے شروع ہوتا ہے؟ کیا یہ اوپر کی قطاروں میں نظر آ رہا ہے؟",
        es: "¿Con qué letra empieza esta palabra? ¿La ves arriba?",
        fr: "Par quelle lettre commence ce mot ? La vois-tu en haut ?",
        de: "Mit welchem Buchstaben beginnt dieses Wort? Siehst du ihn oben?",
        pt: "Com qual letra essa palavra começa? Você vê nas linhas de cima?",
        ru: "С какой буквы начинается это слово? Видишь её в верхних строчках?",
        tr: "Bu kelime hangi harfle başlıyor? Üst satırlarda görebiliyor musun?",
        id: "Kata ini dimulai dengan huruf apa? Terlihat di baris atas?",
        zh: "这个词是以哪个字开头的呀？在上面几行能找到吗？",
        ja: "このことばはどの文字からはじまるかな？うえのぎょうにあるかな？",
      },
      {
        en: "Let's read each letter together as you tap across the word!",
        bn: "শব্দের প্রতিটি ঘরে ট্যাপ করার সাথে সাথে চলো একসাথে পড়ি!",
        ar: "لنقرأ كل حرف معاً أثناء ضغطك على الكلمة!",
        hi: "चलो जैसे-जैसे तुम हर अक्षर पर टैप करते हो, हम साथ में पढ़ें!",
        ur: "آئیے جب آپ ہر حرف پر ٹیپ کریں تو ساتھ مل کر پڑھیں!",
        es: "¡Leamos cada letra juntos mientras tocas la palabra!",
        fr: "Lisons chaque lettre ensemble pendant que tu touches le mot !",
        de: "Lesen wir jeden Buchstaben zusammen, während du auf das Wort tippst!",
        pt: "Vamos ler cada letra juntos enquanto você toca na palavra!",
        ru: "Давай читать каждую букву вместе, пока ты нажимаешь на слово!",
        tr: "Kelimenin harflerine dokunurken her harfi birlikte okuyalım!",
        id: "Yuk baca setiap huruf bersama sambil kamu mengetuk katanya!",
        zh: "你点每一个格子的时候，我们一起把字读出来吧！",
        ja: "マス目をタップしながら、いっしょにひと文字ずつよんでみよう！",
      },
    ],
    offlineIdea: {
      en: "Point out 2 short familiar words on a cereal box, book cover, or sign during a walk.",
      bn: "হাঁটার সময় বইয়ের মলাট বা সাইনবোর্ডে ২টি ছোট পরিচিত শব্দ খুঁজে বের করুন।",
      ar: "أشر إلى كلمتين قصيرتين مألوفتين على غلاف كتاب أو علبة أثناء اليوم.",
      hi: "किताब के कवर या डिब्बे पर 2 छोटे जाने-पहचाने शब्द ढूँढने का खेल खेलें।",
      ur: "کتاب کے سرورق یا ڈبے پر 2 چھوٹے مانوس الفاظ ڈھونڈنے کا کھیل کھیلیں۔",
      es: "Busquen 2 palabras cortas conocidas en la portada de un libro o una caja.",
      fr: "Repérez 2 petits mots familiers sur une couverture de livre ou une boîte.",
      de: "Sucht zusammen 2 kurze bekannte Wörter auf einem Buchcover oder einer Packung.",
      pt: "Procurem 2 palavras curtinhas conhecidas na capa de um livro ou caixa.",
      ru: "Найдите 2 коротких знакомых слова на обложке книги или упаковке.",
      tr: "Bir kitap kapağında veya kutunun üzerinde 2 kısa tanıdık kelime bulun.",
      id: "Tunjuk 2 kata pendek yang dikenal pada sampul buku atau kemasan makanan.",
      zh: "散步或看绘本时，一起找出封面或包装盒上的2个常见短词。",
      ja: "絵本のひょうしやお菓子の箱から、知っている短いことばを2つ見つけてみましょう。",
    },
  },
};
