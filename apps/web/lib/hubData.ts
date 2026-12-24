"use client";

import type { HubLang, FullLocalized } from "@/lib/hubI18n";

// ---------- 1. PRESCHOOL FOUNDATIONS ----------

export type ScriptLetter = {
  id: string;
  char: string;
  name: string;
  phonics: string;
  word: string;
  meaning: FullLocalized;
  emoji: string;
};

export const ENGLISH_ALPHABET: ScriptLetter[] = [
  { id: "en-A", char: "A", name: "A", phonics: "/æ/ as in Apple", word: "Apple", emoji: "🍎", meaning: { en: "Apple", bn: "আপেল", ar: "تفاحة", hi: "सेब", ur: "سیب", es: "Manzana", fr: "Pomme" } },
  { id: "en-B", char: "B", name: "B", phonics: "/b/ as in Ball", word: "Ball", emoji: "⚽", meaning: { en: "Ball", bn: "বল", ar: "كرة", hi: "गेंद", ur: "گیند", es: "Pelota", fr: "Ballon" } },
  { id: "en-C", char: "C", name: "C", phonics: "/k/ as in Cat", word: "Cat", emoji: "🐱", meaning: { en: "Cat", bn: "বিড়াল", ar: "قطة", hi: "बिल्ली", ur: "بلی", es: "Gato", fr: "Chat" } },
  { id: "en-D", char: "D", name: "D", phonics: "/d/ as in Duck", word: "Duck", emoji: "🦆", meaning: { en: "Duck", bn: "হাঁস", ar: "بطة", hi: "बत्तख", ur: "بطخ", es: "Pato", fr: "Canard" } },
  { id: "en-E", char: "E", name: "E", phonics: "/ɛ/ as in Elephant", word: "Elephant", emoji: "🐘", meaning: { en: "Elephant", bn: "হাতি", ar: "فيل", hi: "हाथी", ur: "ہاتھی", es: "Elefante", fr: "Éléphant" } },
  { id: "en-F", char: "F", name: "F", phonics: "/f/ as in Fish", word: "Fish", emoji: "🐟", meaning: { en: "Fish", bn: "মাছ", ar: "سمكة", hi: "मछली", ur: "مچھلی", es: "Pez", fr: "Poisson" } },
  { id: "en-G", char: "G", name: "G", phonics: "/g/ as in Grapes", word: "Grapes", emoji: "🍇", meaning: { en: "Grapes", bn: "আঙুর", ar: "عنب", hi: "अंगूर", ur: "انگور", es: "Uvas", fr: "Raisin" } },
  { id: "en-H", char: "H", name: "H", phonics: "/h/ as in House", word: "House", emoji: "🏠", meaning: { en: "House", bn: "বাড়ি", ar: "بيت", hi: "घर", ur: "گھر", es: "Casa", fr: "Maison" } },
  { id: "en-I", char: "I", name: "I", phonics: "/ɪ/ as in Igloo", word: "Igloo", emoji: "🧊", meaning: { en: "Ice", bn: "বরফ", ar: "ثلج", hi: "बर्फ़", ur: "برف", es: "Hielo", fr: "Glace" } },
  { id: "en-J", char: "J", name: "J", phonics: "/dʒ/ as in Juice", word: "Juice", emoji: "🧃", meaning: { en: "Juice", bn: "রস", ar: "عصير", hi: "जूस", ur: "جوس", es: "Jugo", fr: "Jus" } },
  { id: "en-K", char: "K", name: "K", phonics: "/k/ as in Kite", word: "Kite", emoji: "🪁", meaning: { en: "Kite", bn: "ঘুড়ি", ar: "طائرة ورقية", hi: "पतंग", ur: "پتنگ", es: "Cometa", fr: "Cerf-volant" } },
  { id: "en-L", char: "L", name: "L", phonics: "/l/ as in Leaf", word: "Leaf", emoji: "🍃", meaning: { en: "Leaf", bn: "পাতা", ar: "ورقة", hi: "पत्ता", ur: "پتا", es: "Hoja", fr: "Feuille" } },
  { id: "en-M", char: "M", name: "M", phonics: "/m/ as in Moon", word: "Moon", emoji: "🌙", meaning: { en: "Moon", bn: "চাঁদ", ar: "قمر", hi: "चाँद", ur: "چاند", es: "Luna", fr: "Lune" } },
  { id: "en-N", char: "N", name: "N", phonics: "/n/ as in Nest", word: "Nest", emoji: "🪹", meaning: { en: "Nest", bn: "পাখির বাসা", ar: "عش", hi: "घोंसला", ur: "گھونسلہ", es: "Nido", fr: "Nid" } },
  { id: "en-O", char: "O", name: "O", phonics: "/ɒ/ as in Orange", word: "Orange", emoji: "🍊", meaning: { en: "Orange", bn: "কমলা", ar: "برتقالة", hi: "संतरा", ur: "مالٹا", es: "Naranja", fr: "Orange" } },
  { id: "en-P", char: "P", name: "P", phonics: "/p/ as in Pencil", word: "Pencil", emoji: "✏️", meaning: { en: "Pencil", bn: "পেনসিল", ar: "قلم", hi: "पेंसिल", ur: "پنسل", es: "Lápiz", fr: "Crayon" } },
  { id: "en-Q", char: "Q", name: "Q", phonics: "/kw/ as in Queen", word: "Queen", emoji: "👑", meaning: { en: "Crown", bn: "মুকুট", ar: "تاج", hi: "ताज", ur: "تاج", es: "Corona", fr: "Couronne" } },
  { id: "en-R", char: "R", name: "R", phonics: "/r/ as in Rainbow", word: "Rainbow", emoji: "🌈", meaning: { en: "Rainbow", bn: "রঙধনু", ar: "قوس قزح", hi: "इंद्रधनुष", ur: "قوسِ قزح", es: "Arcoíris", fr: "Arc-en-ciel" } },
  { id: "en-S", char: "S", name: "S", phonics: "/s/ as in Sun", word: "Sun", emoji: "☀️", meaning: { en: "Sun", bn: "সূর্য", ar: "شمس", hi: "सूरज", ur: "سورج", es: "Sol", fr: "Soleil" } },
  { id: "en-T", char: "T", name: "T", phonics: "/t/ as in Tree", word: "Tree", emoji: "🌳", meaning: { en: "Tree", bn: "গাছ", ar: "شجرة", hi: "पेड़", ur: "درخت", es: "Árbol", fr: "Arbre" } },
  { id: "en-U", char: "U", name: "U", phonics: "/ʌ/ as in Umbrella", word: "Umbrella", emoji: "☂️", meaning: { en: "Umbrella", bn: "ছাতা", ar: "مظلة", hi: "छाता", ur: "چھتری", es: "Paraguas", fr: "Parapluie" } },
  { id: "en-V", char: "V", name: "V", phonics: "/v/ as in Violin", word: "Violin", emoji: "🎻", meaning: { en: "Violin", bn: "বেহালা", ar: "كمان", hi: "वायलिन", ur: "وائلن", es: "Violín", fr: "Violon" } },
  { id: "en-W", char: "W", name: "W", phonics: "/w/ as in Water", word: "Water", emoji: "💧", meaning: { en: "Water", bn: "পানি", ar: "ماء", hi: "पानी", ur: "پانی", es: "Agua", fr: "Eau" } },
  { id: "en-X", char: "X", name: "X", phonics: "/ks/ as in Xylophone", word: "Xylophone", emoji: "🎵", meaning: { en: "Music", bn: "সুর", ar: "موسيقى", hi: "संगीत", ur: "موسیقی", es: "Música", fr: "Musique" } },
  { id: "en-Y", char: "Y", name: "Y", phonics: "/j/ as in Yarn", word: "Yarn", emoji: "🧶", meaning: { en: "Yarn", bn: "সুতা", ar: "خيط", hi: "ऊन", ur: "دھاگہ", es: "Hilo", fr: "Fil" } },
  { id: "en-Z", char: "Z", name: "Z", phonics: "/z/ as in Zebra", word: "Zebra", emoji: "🦓", meaning: { en: "Zebra", bn: "জেব্রা", ar: "حمار وحشي", hi: "ज़ेबरा", ur: "زیبرا", es: "Cebra", fr: "Zèbre" } },
];

export const BANGLA_ALPHABET: ScriptLetter[] = [
  { id: "bn-অ", char: "অ", name: "স্বরে অ", phonics: "ô (অজগর)", word: "অজগর", emoji: "🐍", meaning: { en: "Python", bn: "অজগর", ar: "ثعبان", hi: "अजगर", ur: "اژدہا", es: "Pitón", fr: "Python" } },
  { id: "bn-আ", char: "আ", name: "স্বরে আ", phonics: "ā (আম)", word: "আম", emoji: "🥭", meaning: { en: "Mango", bn: "আম", ar: "مانجو", hi: "आम", ur: "آم", es: "Mango", fr: "Mangue" } },
  { id: "bn-ই", char: "ই", name: "হ্রস্ব ই", phonics: "i (ইলিশ)", word: "ইলিশ", emoji: "🐟", meaning: { en: "Hilsa fish", bn: "ইলিশ", ar: "سمك هيلسا", hi: "हिलसा मछली", ur: "ہلسا مچھلی", es: "Pez hilsa", fr: "Poisson hilsa" } },
  { id: "bn-ঈ", char: "ঈ", name: "দীর্ঘ ঈ", phonics: "ī (ঈগল)", word: "ঈগল", emoji: "🦅", meaning: { en: "Eagle", bn: "ঈগল", ar: "نسر", hi: "बाज़", ur: "عقاب", es: "Águila", fr: "Aigle" } },
  { id: "bn-উ", char: "উ", name: "হ্রস্ব উ", phonics: "u (উট)", word: "উট", emoji: "🐪", meaning: { en: "Camel", bn: "উট", ar: "جمل", hi: "ऊँट", ur: "اونٹ", es: "Camello", fr: "Chameau" } },
  { id: "bn-ঊ", char: "ঊ", name: "দীর্ঘ ঊ", phonics: "ū (ঊর্মি)", word: "ঊর্মি", emoji: "🌊", meaning: { en: "Wave", bn: "ঊর্মি", ar: "موجة", hi: "लहर", ur: "لہر", es: "Ola", fr: "Vague" } },
  { id: "bn-ঋ", char: "ঋ", name: "ঋ", phonics: "ri (ঋতু)", word: "ঋতু", emoji: "🌦️", meaning: { en: "Season", bn: "ঋতু", ar: "فصل", hi: "ऋतु", ur: "موسم", es: "Estación", fr: "Saison" } },
  { id: "bn-এ", char: "এ", name: "এ", phonics: "e (একতারা)", word: "একতারা", emoji: "🎸", meaning: { en: "Ektara", bn: "একতারা", ar: "آلة إكتارا", hi: "इकतारा", ur: "اکتارا", es: "Ektara", fr: "Ektara" } },
  { id: "bn-ঐ", char: "ঐ", name: "ঐ", phonics: "oi (ঐরাবত)", word: "ঐরাবত", emoji: "🐘", meaning: { en: "Elephant", bn: "ঐরাবত", ar: "فيل", hi: "ऐरावत", ur: "ہاتھی", es: "Elefante", fr: "Éléphant" } },
  { id: "bn-ও", char: "ও", name: "ও", phonics: "o (ওল)", word: "ওলকপি", emoji: "🥬", meaning: { en: "Kohlrabi", bn: "ওলকপি", ar: "لفت", hi: "गांठगोभी", ur: "شلجم", es: "Colinabo", fr: "Chou-rave" } },
  { id: "bn-ঔ", char: "ঔ", name: "ঔ", phonics: "ou (ঔষধ)", word: "ঔষধ", emoji: "🌿", meaning: { en: "Medicine", bn: "ঔষধ", ar: "دواء", hi: "औषधि", ur: "دوا", es: "Medicina", fr: "Remède" } },
  { id: "bn-ক", char: "ক", name: "ক", phonics: "kô (কলম)", word: "কলম", emoji: "🖊️", meaning: { en: "Pen", bn: "কলম", ar: "قلم", hi: "कलम", ur: "قلم", es: "Bolígrafo", fr: "Stylo" } },
  { id: "bn-খ", char: "খ", name: "খ", phonics: "khô (খরগোশ)", word: "খরগোশ", emoji: "🐇", meaning: { en: "Rabbit", bn: "খরগোশ", ar: "أرنب", hi: "खरगोश", ur: "خرگوش", es: "Conejo", fr: "Lapin" } },
  { id: "bn-গ", char: "গ", name: "গ", phonics: "gô (গরু)", word: "গাছ", emoji: "🌳", meaning: { en: "Tree", bn: "গাছ", ar: "شجرة", hi: "पेड़", ur: "درخت", es: "Árbol", fr: "Arbre" } },
  { id: "bn-ঘ", char: "ঘ", name: "ঘ", phonics: "ghô (ঘড়ি)", word: "ঘড়ি", emoji: "⏰", meaning: { en: "Clock", bn: "ঘড়ি", ar: "ساعة", hi: "घड़ी", ur: "گھڑی", es: "Reloj", fr: "Horloge" } },
  { id: "bn-ঙ", char: "ঙ", name: "ঙ", phonics: "ngô (ব্যাঙ)", word: "ব্যাঙ", emoji: "🐸", meaning: { en: "Frog", bn: "ব্যাঙ", ar: "ضفدع", hi: "मेंढक", ur: "مینڈک", es: "Rana", fr: "Grenouille" } },
];

export const ARABIC_ALPHABET: ScriptLetter[] = [
  { id: "ar-ا", char: "أ", name: "Alif (ألف)", phonics: "a / ā", word: "أرنب", emoji: "🐇", meaning: { en: "Rabbit", bn: "খরগোশ", ar: "أرنب", hi: "खरगोश", ur: "خرگوش", es: "Conejo", fr: "Lapin" } },
  { id: "ar-ب", char: "ب", name: "Ba (باء)", phonics: "b", word: "بطة", emoji: "🦆", meaning: { en: "Duck", bn: "হাঁস", ar: "بطة", hi: "बत्तख", ur: "بطخ", es: "Pato", fr: "Canard" } },
  { id: "ar-ت", char: "ت", name: "Ta (تاء)", phonics: "t", word: "تفاحة", emoji: "🍎", meaning: { en: "Apple", bn: "আপেল", ar: "تفاحة", hi: "सेब", ur: "سیب", es: "Manzana", fr: "Pomme" } },
  { id: "ar-ث", char: "ث", name: "Tha (ثاء)", phonics: "th", word: "ثعلب", emoji: "🦊", meaning: { en: "Fox", bn: "শিয়াল", ar: "ثعلب", hi: "लोमड़ी", ur: "لومڑی", es: "Zorro", fr: "Renard" } },
  { id: "ar-ج", char: "ج", name: "Jim (جيم)", phonics: "j", word: "جمل", emoji: "🐪", meaning: { en: "Camel", bn: "উট", ar: "جمل", hi: "ऊँट", ur: "اونٹ", es: "Camello", fr: "Chameau" } },
  { id: "ar-ح", char: "ح", name: "Ha (حاء)", phonics: "ḥ", word: "حصان", emoji: "🐴", meaning: { en: "Horse", bn: "ঘোড়া", ar: "حصان", hi: "घोड़ा", ur: "گھوڑا", es: "Caballo", fr: "Cheval" } },
  { id: "ar-خ", char: "خ", name: "Kha (خاء)", phonics: "kh", word: "خروف", emoji: "🐑", meaning: { en: "Sheep", bn: "ভেড়া", ar: "خروف", hi: "भेड़", ur: "بھیڑ", es: "Oveja", fr: "Mouton" } },
  { id: "ar-د", char: "د", name: "Dal (دال)", phonics: "d", word: "دب", emoji: "🐻", meaning: { en: "Bear", bn: "ভালুক", ar: "دب", hi: "भालू", ur: "ریچھ", es: "Oso", fr: "Ours" } },
  { id: "ar-ذ", char: "ذ", name: "Dhal (ذال)", phonics: "dh", word: "ذرة", emoji: "🌽", meaning: { en: "Corn", bn: "ভুট্টা", ar: "ذرة", hi: "मक्का", ur: "مکئی", es: "Maíz", fr: "Maïs" } },
  { id: "ar-ر", char: "ر", name: "Ra (راء)", phonics: "r", word: "رمان", emoji: "🌺", meaning: { en: "Pomegranate", bn: "ডালিম", ar: "رمان", hi: "अनार", ur: "انار", es: "Granada", fr: "Grenade" } },
  { id: "ar-ز", char: "ز", name: "Zay (زاي)", phonics: "z", word: "زرافة", emoji: "🦒", meaning: { en: "Giraffe", bn: "জিরাফ", ar: "زرافة", hi: "जिराफ़", ur: "زرافہ", es: "Jirafa", fr: "Girafe" } },
  { id: "ar-س", char: "س", name: "Sin (سين)", phonics: "s", word: "سمكة", emoji: "🐟", meaning: { en: "Fish", bn: "মাছ", ar: "سمكة", hi: "मछली", ur: "مچھلی", es: "Pez", fr: "Poisson" } },
  { id: "ar-ش", char: "ش", name: "Shin (شين)", phonics: "sh", word: "شمس", emoji: "☀️", meaning: { en: "Sun", bn: "সূর্য", ar: "شمس", hi: "सूरज", ur: "سورج", es: "Sol", fr: "Soleil" } },
  { id: "ar-ص", char: "ص", name: "Sad (صاد)", phonics: "ṣ", word: "صاروخ", emoji: "🚀", meaning: { en: "Rocket", bn: "রকেট", ar: "صاروخ", hi: "रॉकेट", ur: "راکٹ", es: "Cohete", fr: "Fusée" } },
  { id: "ar-ض", char: "ض", name: "Dad (ضاد)", phonics: "ḍ", word: "ضفدع", emoji: "🐸", meaning: { en: "Frog", bn: "ব্যাঙ", ar: "ضفدع", hi: "मेंढक", ur: "مینڈک", es: "Rana", fr: "Grenouille" } },
  { id: "ar-ط", char: "ط", name: "Ta (طاء)", phonics: "ṭ", word: "طائر", emoji: "🐦", meaning: { en: "Bird", bn: "পাখি", ar: "طائر", hi: "पक्षी", ur: "پرندہ", es: "Pájaro", fr: "Oiseau" } },
  { id: "ar-ظ", char: "ظ", name: "Zha (ظاء)", phonics: "ẓ", word: "ظرف", emoji: "✉️", meaning: { en: "Envelope", bn: "খাম", ar: "ظرف", hi: "लिफ़ाफ़ा", ur: "لفافہ", es: "Sobre", fr: "Enveloppe" } },
  { id: "ar-ع", char: "ع", name: "Ayn (عين)", phonics: "ʿ", word: "عنب", emoji: "🍇", meaning: { en: "Grapes", bn: "আঙুর", ar: "عنب", hi: "अंगूर", ur: "انگور", es: "Uvas", fr: "Raisin" } },
  { id: "ar-غ", char: "غ", name: "Ghayn (غين)", phonics: "gh", word: "غيمة", emoji: "☁️", meaning: { en: "Cloud", bn: "মেঘ", ar: "غيمة", hi: "बादल", ur: "بادل", es: "Nube", fr: "Nuage" } },
  { id: "ar-ف", char: "ف", name: "Fa (فاء)", phonics: "f", word: "فراشة", emoji: "🦋", meaning: { en: "Butterfly", bn: "প্রজাপতি", ar: "فراشة", hi: "तितली", ur: "تتلی", es: "Mariposa", fr: "Papillon" } },
  { id: "ar-ق", char: "ق", name: "Qaf (قاف)", phonics: "q", word: "قمر", emoji: "🌙", meaning: { en: "Moon", bn: "চাঁদ", ar: "قمر", hi: "चाँद", ur: "چاند", es: "Luna", fr: "Lune" } },
  { id: "ar-ك", char: "ك", name: "Kaf (كاف)", phonics: "k", word: "كتاب", emoji: "📖", meaning: { en: "Book", bn: "বই", ar: "كتاب", hi: "किताब", ur: "کتاب", es: "Libro", fr: "Livre" } },
  { id: "ar-ل", char: "ل", name: "Lam (لام)", phonics: "l", word: "ليمون", emoji: "🍋", meaning: { en: "Lemon", bn: "লেবু", ar: "ليمون", hi: "नींबू", ur: "لیموں", es: "Limón", fr: "Citron" } },
  { id: "ar-م", char: "م", name: "Mim (ميم)", phonics: "m", word: "ماء", emoji: "💧", meaning: { en: "Water", bn: "পানি", ar: "ماء", hi: "पानी", ur: "پانی", es: "Agua", fr: "Eau" } },
  { id: "ar-ن", char: "ن", name: "Nun (نون)", phonics: "n", word: "نجمة", emoji: "⭐", meaning: { en: "Star", bn: "তারা", ar: "نجمة", hi: "तारा", ur: "ستارہ", es: "Estrella", fr: "Étoile" } },
  { id: "ar-ه", char: "ه", name: "Ha (هاء)", phonics: "h", word: "هدية", emoji: "🎁", meaning: { en: "Gift", bn: "উপহার", ar: "هدية", hi: "उपहार", ur: "تحفہ", es: "Regalo", fr: "Cadeau" } },
  { id: "ar-و", char: "و", name: "Waw (واو)", phonics: "w / ū", word: "وردة", emoji: "🌸", meaning: { en: "Flower", bn: "ফুল", ar: "وردة", hi: "फूल", ur: "پھول", es: "Flor", fr: "Fleur" } },
  { id: "ar-ي", char: "ي", name: "Ya (ياء)", phonics: "y / ī", word: "يد", emoji: "✋", meaning: { en: "Hand", bn: "হাত", ar: "يد", hi: "हाथ", ur: "ہاتھ", es: "Mano", fr: "Main" } },
];

export type CountingIconType = "star" | "apple" | "leaf" | "fish" | "pencil" | "flower";

export type NumberEntry = {
  value: number;
  icon: CountingIconType;
  words: FullLocalized;
};

const NUM_ICONS: CountingIconType[] = ["star", "apple", "leaf", "fish", "pencil", "flower"];

const NUM_WORDS: FullLocalized[] = [
  { en: "One", bn: "এক (১)", ar: "واحد (١)", hi: "एक (१)", ur: "ایک (۱)", es: "Uno", fr: "Un" },
  { en: "Two", bn: "দুই (২)", ar: "اثنان (٢)", hi: "दो (२)", ur: "دو (۲)", es: "Dos", fr: "Deux" },
  { en: "Three", bn: "তিন (৩)", ar: "ثلاثة (٣)", hi: "तीन (३)", ur: "تین (۳)", es: "Tres", fr: "Trois" },
  { en: "Four", bn: "চার (৪)", ar: "أربعة (٤)", hi: "चार (४)", ur: "چار (۴)", es: "Cuatro", fr: "Quatre" },
  { en: "Five", bn: "পাঁচ (৫)", ar: "خمسة (٥)", hi: "पाँच (५)", ur: "پانچ (۵)", es: "Cinco", fr: "Cinq" },
  { en: "Six", bn: "ছয় (৬)", ar: "ستة (٦)", hi: "छह (६)", ur: "چھ (۶)", es: "Seis", fr: "Six" },
  { en: "Seven", bn: "সাত (৭)", ar: "سبعة (٧)", hi: "सात (७)", ur: "سات (۷)", es: "Siete", fr: "Sept" },
  { en: "Eight", bn: "আট (৮)", ar: "ثمانية (٨)", hi: "आठ (८)", ur: "آٹھ (۸)", es: "Ocho", fr: "Huit" },
  { en: "Nine", bn: "নয় (৯)", ar: "تسعة (٩)", hi: "नौ (९)", ur: "نو (۹)", es: "Nueve", fr: "Neuf" },
  { en: "Ten", bn: "দশ (১০)", ar: "عشرة (١٠)", hi: "दस (१०)", ur: "دس (۱۰)", es: "Diez", fr: "Dix" },
  { en: "Eleven", bn: "এগারো (১১)", ar: "أحد عشر (١١)", hi: "ग्यारह (११)", ur: "گیارہ (۱۱)", es: "Once", fr: "Onze" },
  { en: "Twelve", bn: "বারো (১২)", ar: "اثنا عشر (١٢)", hi: "बारह (१२)", ur: "بارہ (۱۲)", es: "Doce", fr: "Douze" },
  { en: "Thirteen", bn: "তেরো (১৩)", ar: "ثلاثة عشر (١٣)", hi: "तेरह (१३)", ur: "تیرہ (۱۳)", es: "Trece", fr: "Treize" },
  { en: "Fourteen", bn: "চৌদ্দ (১৪)", ar: "أربعة عشر (١٤)", hi: "चौदह (१४)", ur: "چودہ (۱۴)", es: "Catorce", fr: "Quatorze" },
  { en: "Fifteen", bn: "পনেরো (১৫)", ar: "خمسة عشر (١٥)", hi: "पंद्रह (१५)", ur: "پندرہ (۱۵)", es: "Quince", fr: "Quinze" },
  { en: "Sixteen", bn: "ষোলো (১৬)", ar: "ستة عشر (١٦)", hi: "सोलह (१६)", ur: "سولہ (۱۶)", es: "Dieciséis", fr: "Seize" },
  { en: "Seventeen", bn: "সতেরো (১৭)", ar: "سبعة عشر (١٧)", hi: "सत्रह (१७)", ur: "سترہ (۱۷)", es: "Diecisiete", fr: "Dix-sept" },
  { en: "Eighteen", bn: "আঠারো (১৮)", ar: "ثمانية عشر (١٨)", hi: "अठारह (१८)", ur: "اٹھارہ (۱۸)", es: "Dieciocho", fr: "Dix-huit" },
  { en: "Nineteen", bn: "উনিশ (১৯)", ar: "تسعة عشر (١٩)", hi: "उन्नीस (१९)", ur: "انیس (۱۹)", es: "Diecinueve", fr: "Dix-neuf" },
  { en: "Twenty", bn: "বিশ (২০)", ar: "عشرون (٢٠)", hi: "बीस (२०)", ur: "بیس (۲۰)", es: "Veinte", fr: "Vingt" },
].map((w) => ({ en: w.en, bn: w.bn, ar: w.ar, hi: w.hi, ur: w.ur, es: w.es, fr: w.fr }));

export const NUMBERS_1_TO_20: NumberEntry[] = NUM_WORDS.map((words, idx) => ({
  value: idx + 1,
  icon: NUM_ICONS[idx % NUM_ICONS.length],
  words,
}));

export type BasicShape = {
  id: "circle" | "square" | "triangle" | "star" | "heart" | "hexagon";
  sides: number;
  color: string;
  name: FullLocalized;
  desc: FullLocalized;
};

export const PRESCHOOL_SHAPES: BasicShape[] = [
  { id: "circle", sides: 0, color: "#E76F51", name: { en: "Circle", bn: "বৃত্ত", ar: "دائرة", hi: "वृत्त", ur: "دائرہ", es: "Círculo", fr: "Cercle" }, desc: { en: "Round with zero corners, like the full moon.", bn: "গোল এবং কোনো কোণ নেই, পূর্ণিমার চাঁদের মতো।", ar: "مستديرة بلا زوايا مثل القمر.", hi: "गोल और बिना कोनों के, चाँद जैसा।", ur: "گول اور بغیر کونوں کے، چاند جیسا۔", es: "Redondo y sin esquinas, como la luna.", fr: "Rond sans coin, comme la lune." } },
  { id: "square", sides: 4, color: "#2A9D8F", name: { en: "Square", bn: "বর্গক্ষেত্র", ar: "مربع", hi: "वर्ग", ur: "مربع", es: "Cuadrado", fr: "Carré" }, desc: { en: "Four equal straight sides and four corners.", bn: "চারটি সমান বাহু ও চারটি কোণ।", ar: "أربعة أضلاع متساوية وأربع زوايا.", hi: "चार बराबर भुजाएँ और चार कोने।", ur: "چار برابر اضلاع اور چار کونے۔", es: "Cuatro lados iguales y cuatro esquinas.", fr: "Quatre côtés égaux et quatre coins." } },
  { id: "triangle", sides: 3, color: "#E9C46A", name: { en: "Triangle", bn: "ত্রিভুজ", ar: "مثلث", hi: "त्रिभुज", ur: "مثلث", es: "Triángulo", fr: "Triangle" }, desc: { en: "Three sides and three pointy corners, like a sail.", bn: "তিনটি বাহু ও তিনটি কোণ, পালতোলা নৌকার মতো।", ar: "ثلاثة أضلاع وثلاث زوايا مثل الشراع.", hi: "तीन भुजाएँ और तीन कोने।", ur: "تین اضلاع اور تین کونے۔", es: "Tres lados y tres puntas.", fr: "Trois côtés et trois sommets." } },
  { id: "star", sides: 5, color: "#F4A261", name: { en: "Star", bn: "তারা", ar: "نجمة", hi: "तारा", ur: "ستارہ", es: "Estrella", fr: "Étoile" }, desc: { en: "Five bright points shining in the night sky.", bn: "রাতের আকাশে ঝিকিমিকি পাঁচ কোণা তারা।", ar: "خمسة رؤوس تلمع في السماء.", hi: "पाँच चमकदार कोने जो आकाश में चमकते हैं।", ur: "پانچ چمکدار کونے جو آسمان میں چمکتے ہیں۔", es: "Cinco puntas que brillan en el cielo.", fr: "Cinq branches qui brillent dans le ciel." } },
  { id: "heart", sides: 0, color: "#E56B6F", name: { en: "Heart", bn: "হৃদয়", ar: "قلب", hi: "दिल", ur: "دل", es: "Corazón", fr: "Cœur" }, desc: { en: "Two curved tops meeting at a gentle point.", bn: "ভালোবাসার চিহ্ন — দুটি সুন্দর বাঁক।", ar: "شكل جميل يدل على المحبة.", hi: "प्यार और देखभाल का आकार।", ur: "محبت اور اپنائیت کی شکل۔", es: "Dos curvas suaves que se unen.", fr: "Deux courbes douces qui se rejoignent." } },
  { id: "hexagon", sides: 6, color: "#457B9D", name: { en: "Hexagon", bn: "ষড়ভুজ", ar: "سداسي", hi: "षट्भुज", ur: "مسدس", es: "Hexágono", fr: "Hexagone" }, desc: { en: "Six neat sides, just like a bee's honeycomb!", bn: "ছয়টি বাহু — মৌমাছির মৌচাকের ঘরের মতো!", ar: "ستة أضلاع مثل خلية النحل!", hi: "छह भुजाएँ, मधुमक्खी के छत्ते जैसी!", ur: "چھ اضلاع، شہد کی مکھی کے چھتے کی طرح!", es: "Seis lados, ¡como un panal de abejas!", fr: "Six côtés, comme une alvéole d'abeille !" } },
];

export type ColorSwatch = {
  id: string;
  hex: string;
  name: FullLocalized;
  example: FullLocalized;
};

export const PRESCHOOL_COLORS: ColorSwatch[] = [
  { id: "red", hex: "#E63946", name: { en: "Red", bn: "লাল", ar: "أحمر", hi: "लाल", ur: "لال", es: "Rojo", fr: "Rouge" }, example: { en: "Apple & Strawberry", bn: "আপেল ও স্ট্রবেরি", ar: "تفاحة وفراولة", hi: "सेब और स्ट्रॉबेरी", ur: "سیب اور اسٹرابیری", es: "Manzana y fresa", fr: "Pomme et fraise" } },
  { id: "blue", hex: "#2A6F97", name: { en: "Blue", bn: "নীল", ar: "أزرق", hi: "नीला", ur: "نیلا", es: "Azul", fr: "Bleu" }, example: { en: "Sky & Ocean", bn: "আকাশ ও সমুদ্র", ar: "السماء والبحر", hi: "आसमान और सागर", ur: "آسمان اور سمندر", es: "Cielo y mar", fr: "Ciel et océan" } },
  { id: "yellow", hex: "#F4C430", name: { en: "Yellow", bn: "হলুদ", ar: "أصفر", hi: "पीला", ur: "پیلا", es: "Amarillo", fr: "Jaune" }, example: { en: "Sun & Banana", bn: "সূর্য ও কলা", ar: "شمس وموزة", hi: "सूरज और केला", ur: "سورج اور کیلا", es: "Sol y plátano", fr: "Soleil et banane" } },
  { id: "green", hex: "#3A9D5D", name: { en: "Green", bn: "সবুজ", ar: "أخضر", hi: "हरा", ur: "سبز", es: "Verde", fr: "Vert" }, example: { en: "Leaf & Frog", bn: "পাতা ও ব্যাঙ", ar: "ورقة وضفدع", hi: "पत्ता और मेंढक", ur: "پتا اور مینڈک", es: "Hoja y rana", fr: "Feuille et grenouille" } },
  { id: "orange", hex: "#F77F00", name: { en: "Orange", bn: "কমলা", ar: "برتقالي", hi: "नारंगी", ur: "نارنجی", es: "Naranja", fr: "Orange" }, example: { en: "Carrot & Orange", bn: "গাজর ও কমলা", ar: "جزر وبرتقال", hi: "गाजर और संतरा", ur: "گاجر اور مالٹا", es: "Zanahoria y naranja", fr: "Carotte et orange" } },
  { id: "purple", hex: "#8338EC", name: { en: "Purple", bn: "বেগুনি", ar: "بنفسجي", hi: "बैंगनी", ur: "جامنی", es: "Morado", fr: "Violet" }, example: { en: "Grapes & Plum", bn: "আঙুর ও জাম", ar: "عنب وبرقوق", hi: "अंगूर और बेर", ur: "انگور اور آلو بخارا", es: "Uvas y ciruela", fr: "Raisin et prune" } },
];

export type PatternPuzzle = {
  id: string;
  sequence: string[];
  options: string[];
  answerIndex: number;
  hint: FullLocalized;
};

export const PATTERN_PUZZLES: PatternPuzzle[] = [
  { id: "pat-1", sequence: ["🍎", "🍌", "🍎", "🍌", "🍎", "?"], options: ["🍌", "🍎", "🍇", "🍊"], answerIndex: 0, hint: { en: "Red apple, yellow banana — it alternates ABAB!", bn: "আপেল, কলা, আপেল, কলা — পালাক্রমে আসছে!", ar: "تفاحة ثم موزة بالتناوب!", hi: "सेब और केला बारी-बारी से आते हैं!", ur: "سیب اور کیلا باری باری آتے ہیں!", es: "¡Manzana y plátano se alternan!", fr: "Pomme et banane alternent !" } },
  { id: "pat-2", sequence: ["⭐", "⭐", "🌙", "⭐", "⭐", "?"], options: ["☀️", "🌙", "⭐", "☁️"], answerIndex: 1, hint: { en: "Two stars then one moon: AAB pattern!", bn: "দুটি তারা, তারপর একটি চাঁদ!", ar: "نجمتان ثم قمر واحد!", hi: "दो तारे और फिर एक चाँद!", ur: "دو ستارے اور پھر ایک چاند!", es: "¡Dos estrellas y luego una luna!", fr: "Deux étoiles puis une lune !" } },
  { id: "pat-3", sequence: ["🐸", "🐟", "🦋", "🐸", "🐟", "?"], options: ["🐟", "🐸", "🦋", "🐢"], answerIndex: 2, hint: { en: "Frog, fish, butterfly — three-step cycle!", bn: "ব্যাঙ, মাছ, প্রজাপতি — তিনটি করে ঘুরছে!", ar: "ضفدع، سمكة، فراشة — دورة من ثلاثة!", hi: "मेंढक, मछली, तितली — तीन का क्रम!", ur: "مینڈک، مچھلی، تتلی — تین کا سلسلہ!", es: "Rana, pez, mariposa — ¡ciclo de tres!", fr: "Grenouille, poisson, papillon !" } },
  { id: "pat-4", sequence: ["🔴", "🔵", "🔴", "🔵", "🔴", "?"], options: ["🟢", "🟡", "🔵", "🟣"], answerIndex: 2, hint: { en: "Red, blue, red, blue — next is blue!", bn: "লাল, নীল, লাল, নীল — এরপর নীল!", ar: "أحمر، أزرق، أحمر، أزرق!", hi: "लाल, नीला — अगला नीला!", ur: "لال، نیلا — اگلا نیلا!", es: "Rojo, azul, rojo, azul...", fr: "Rouge, bleu, rouge, bleu..." } },
  { id: "pat-5", sequence: ["🌱", "🌿", "🌳", "🌱", "🌿", "?"], options: ["🌱", "🌳", "🍂", "🌸"], answerIndex: 1, hint: { en: "Sprout, plant, big tree — how nature grows!", bn: "চারা, গাছ, বড় গাছ — প্রকৃতির বেড়ে ওঠা!", ar: "بذرة، نبتة، شجرة كبيرة!", hi: "अंकुर, पौधा, बड़ा पेड़!", ur: "کونپل، پودا، بڑا درخت!", es: "¡Brote, planta, árbol grande!", fr: "Pousse, plante, grand arbre !" } },
  { id: "pat-6", sequence: ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "?"], options: ["7️⃣", "6️⃣", "8️⃣", "5️⃣"], answerIndex: 1, hint: { en: "Counting up by one each step: 5 + 1 = 6!", bn: "প্রতি ধাপে ১ করে বাড়ছে: ৫ + ১ = ৬!", ar: "نعدّ تصاعدياً بزيادة واحد!", hi: "हर कदम पर 1 बढ़ रहा है!", ur: "ہر قدم پر 1 کا اضافہ ہو رہا ہے!", es: "Sumamos uno en cada paso: ¡6!", fr: "On ajoute un à chaque étape : 6 !" } },
];

// ---------- 2. LANGUAGE LEARNING (7-LANGUAGE VOCABULARY) ----------

export type VocabTheme = "animals" | "nature" | "food" | "everyday" | "numbers" | "greetings";

export const VOCAB_THEMES: { id: VocabTheme; emoji: string; label: FullLocalized }[] = [
  { id: "animals", emoji: "🐘", label: { en: "Animals", bn: "প্রাণী", ar: "الحيوانات", hi: "जानवर", ur: "جانور", es: "Animales", fr: "Animaux" } },
  { id: "nature", emoji: "🌿", label: { en: "Nature", bn: "প্রকৃতি", ar: "الطبيعة", hi: "प्रकृति", ur: "قدرت", es: "Naturaleza", fr: "Nature" } },
  { id: "food", emoji: "🥭", label: { en: "Food & Drink", bn: "খাবার ও পানীয়", ar: "الطعام والشراب", hi: "भोजन और पेय", ur: "کھانا اور پینا", es: "Comida", fr: "Nourriture" } },
  { id: "everyday", emoji: "🏠", label: { en: "Everyday", bn: "নিত্যদিন", ar: "الحياة اليومية", hi: "रोज़मर्रा", ur: "روزمرہ", es: "Vida diaria", fr: "Quotidien" } },
  { id: "numbers", emoji: "🔢", label: { en: "Numbers", bn: "সংখ্যা", ar: "الأرقام", hi: "संख्याएँ", ur: "اعداد", es: "Números", fr: "Nombres" } },
  { id: "greetings", emoji: "👋", label: { en: "Greetings", bn: "শুভেচ্ছা", ar: "التحيات", hi: "अभिवादन", ur: "سلام و آداب", es: "Saludos", fr: "Salutations" } },
];

export type VocabCard = {
  id: string;
  theme: VocabTheme;
  emoji: string;
  words: FullLocalized;
};

export const VOCAB_CARDS: VocabCard[] = [
  // Animals
  { id: "v-cat", theme: "animals", emoji: "🐱", words: { en: "Cat", bn: "বিড়াল", ar: "قطة", hi: "बिल्ली", ur: "بلی", es: "Gato", fr: "Chat" } },
  { id: "v-bird", theme: "animals", emoji: "🐦", words: { en: "Bird", bn: "পাখি", ar: "طائر", hi: "पक्षी", ur: "پرندہ", es: "Pájaro", fr: "Oiseau" } },
  { id: "v-fish", theme: "animals", emoji: "🐟", words: { en: "Fish", bn: "মাছ", ar: "سمكة", hi: "मछली", ur: "مچھلی", es: "Pez", fr: "Poisson" } },
  { id: "v-elephant", theme: "animals", emoji: "🐘", words: { en: "Elephant", bn: "হাতি", ar: "فيل", hi: "हाथी", ur: "ہاتھی", es: "Elefante", fr: "Éléphant" } },
  { id: "v-butterfly", theme: "animals", emoji: "🦋", words: { en: "Butterfly", bn: "প্রজাপতি", ar: "فراشة", hi: "तितली", ur: "تتلی", es: "Mariposa", fr: "Papillon" } },
  { id: "v-rabbit", theme: "animals", emoji: "🐇", words: { en: "Rabbit", bn: "খরগোশ", ar: "أرنب", hi: "खरगोश", ur: "خرگوش", es: "Conejo", fr: "Lapin" } },
  // Nature
  { id: "v-sun", theme: "nature", emoji: "☀️", words: { en: "Sun", bn: "সূর্য", ar: "شمس", hi: "सूरज", ur: "سورج", es: "Sol", fr: "Soleil" } },
  { id: "v-moon", theme: "nature", emoji: "🌙", words: { en: "Moon", bn: "চাঁদ", ar: "قمر", hi: "चाँद", ur: "چاند", es: "Luna", fr: "Lune" } },
  { id: "v-tree", theme: "nature", emoji: "🌳", words: { en: "Tree", bn: "গাছ", ar: "شجرة", hi: "पेड़", ur: "درخت", es: "Árbol", fr: "Arbre" } },
  { id: "v-flower", theme: "nature", emoji: "🌸", words: { en: "Flower", bn: "ফুল", ar: "زهرة", hi: "फूल", ur: "پھول", es: "Flor", fr: "Fleur" } },
  { id: "v-rain", theme: "nature", emoji: "🌧️", words: { en: "Rain", bn: "বৃষ্টি", ar: "مطر", hi: "बारिश", ur: "بارش", es: "Lluvia", fr: "Pluie" } },
  { id: "v-river", theme: "nature", emoji: "🌊", words: { en: "River", bn: "নদী", ar: "نهر", hi: "नदी", ur: "دریا", es: "Río", fr: "Rivière" } },
  // Food
  { id: "v-water", theme: "food", emoji: "💧", words: { en: "Water", bn: "পানি", ar: "ماء", hi: "पानी", ur: "پانی", es: "Agua", fr: "Eau" } },
  { id: "v-apple", theme: "food", emoji: "🍎", words: { en: "Apple", bn: "আপেল", ar: "تفاحة", hi: "सेब", ur: "سیب", es: "Manzana", fr: "Pomme" } },
  { id: "v-mango", theme: "food", emoji: "🥭", words: { en: "Mango", bn: "আম", ar: "مانجو", hi: "आम", ur: "آم", es: "Mango", fr: "Mangue" } },
  { id: "v-milk", theme: "food", emoji: "🥛", words: { en: "Milk", bn: "দুধ", ar: "حليب", hi: "दूध", ur: "دودھ", es: "Leche", fr: "Lait" } },
  { id: "v-bread", theme: "food", emoji: "🍞", words: { en: "Bread", bn: "রুটি", ar: "خبز", hi: "रोटी", ur: "روٹی", es: "Pan", fr: "Pain" } },
  { id: "v-rice", theme: "food", emoji: "🍚", words: { en: "Rice", bn: "ভাত", ar: "أرز", hi: "चावल", ur: "چاول", es: "Arroz", fr: "Riz" } },
  // Everyday
  { id: "v-home", theme: "everyday", emoji: "🏠", words: { en: "Home", bn: "বাড়ি", ar: "بيت", hi: "घर", ur: "گھر", es: "Casa", fr: "Maison" } },
  { id: "v-book", theme: "everyday", emoji: "📖", words: { en: "Book", bn: "বই", ar: "كتاب", hi: "किताब", ur: "کتاب", es: "Libro", fr: "Livre" } },
  { id: "v-pencil", theme: "everyday", emoji: "✏️", words: { en: "Pencil", bn: "পেনসিল", ar: "قلم", hi: "पेंसिल", ur: "پنسل", es: "Lápiz", fr: "Crayon" } },
  { id: "v-clock", theme: "everyday", emoji: "⏰", words: { en: "Clock", bn: "ঘড়ি", ar: "ساعة", hi: "घड़ी", ur: "گھڑی", es: "Reloj", fr: "Horloge" } },
  { id: "v-boat", theme: "everyday", emoji: "⛵", words: { en: "Boat", bn: "নৌকা", ar: "قارب", hi: "नाव", ur: "کشتی", es: "Barco", fr: "Bateau" } },
  { id: "v-star", theme: "everyday", emoji: "⭐", words: { en: "Star", bn: "তারা", ar: "نجمة", hi: "तारा", ur: "ستارہ", es: "Estrella", fr: "Étoile" } },
  // Numbers
  { id: "v-one", theme: "numbers", emoji: "1️⃣", words: { en: "One", bn: "এক", ar: "واحد", hi: "एक", ur: "ایک", es: "Uno", fr: "Un" } },
  { id: "v-two", theme: "numbers", emoji: "2️⃣", words: { en: "Two", bn: "দুই", ar: "اثنان", hi: "दो", ur: "دو", es: "Dos", fr: "Deux" } },
  { id: "v-three", theme: "numbers", emoji: "3️⃣", words: { en: "Three", bn: "তিন", ar: "ثلاثة", hi: "तीन", ur: "تین", es: "Tres", fr: "Trois" } },
  { id: "v-four", theme: "numbers", emoji: "4️⃣", words: { en: "Four", bn: "চার", ar: "أربعة", hi: "चार", ur: "چار", es: "Cuatro", fr: "Quatre" } },
  { id: "v-five", theme: "numbers", emoji: "5️⃣", words: { en: "Five", bn: "পাঁচ", ar: "خمسة", hi: "पाँच", ur: "پانچ", es: "Cinco", fr: "Cinq" } },
  { id: "v-ten", theme: "numbers", emoji: "🔟", words: { en: "Ten", bn: "দশ", ar: "عشرة", hi: "दस", ur: "دس", es: "Diez", fr: "Dix" } },
  // Greetings
  { id: "v-hello", theme: "greetings", emoji: "👋", words: { en: "Hello", bn: "হ্যালো / নমস্কার", ar: "مرحباً", hi: "नमस्ते", ur: "السلام علیکم", es: "Hola", fr: "Bonjour" } },
  { id: "v-thanks", theme: "greetings", emoji: "🙏", words: { en: "Thank you", bn: "ধন্যবাদ", ar: "شكراً", hi: "धन्यवाद", ur: "شکریہ", es: "Gracias", fr: "Merci" } },
  { id: "v-please", theme: "greetings", emoji: "😊", words: { en: "Please", bn: "দয়া করে", ar: "من فضلك", hi: "कृपया", ur: "براہِ کرم", es: "Por favor", fr: "S'il vous plaît" } },
  { id: "v-friend", theme: "greetings", emoji: "🤝", words: { en: "Friend", bn: "বন্ধু", ar: "صديق", hi: "दोस्त", ur: "دوست", es: "Amigo", fr: "Ami" } },
  { id: "v-goodmorning", theme: "greetings", emoji: "🌅", words: { en: "Good morning", bn: "সুপ্রভাত", ar: "صباح الخير", hi: "सुप्रभात", ur: "صبح بخیر", es: "Buenos días", fr: "Bonjour" } },
  { id: "v-goodbye", theme: "greetings", emoji: "🌟", words: { en: "See you soon", bn: "আবার দেখা হবে", ar: "إلى اللقاء", hi: "फिर मिलेंगे", ur: "پھر ملیں گے", es: "Hasta pronto", fr: "À bientôt" } },
];

// ---------- 3. ARTS & MUSIC STUDIO ----------

export type ColoringTemplateId = "rocket" | "elephant" | "sun" | "sailboat" | "butterfly" | "garden";

export type ColoringTemplateMeta = {
  id: ColoringTemplateId;
  emoji: string;
  title: FullLocalized;
  regions: string[];
};

export const COLORING_TEMPLATES: ColoringTemplateMeta[] = [
  { id: "rocket", emoji: "🚀", title: { en: "Space Rocket", bn: "মহাকাশ রকেট", ar: "صاروخ الفضاء", hi: "अंतरिक्ष रॉकेट", ur: "خلائی راکٹ", es: "Cohete espacial", fr: "Fusée spatiale" }, regions: ["nose", "body", "window", "wingLeft", "wingRight", "flame"] },
  { id: "elephant", emoji: "🐘", title: { en: "Friendly Elephant", bn: "মিষ্টি হাতি", ar: "فيل لطيف", hi: "प्यारा हाथी", ur: "پیارا ہاتھی", es: "Elefante amigo", fr: "Éléphant gentil" }, regions: ["body", "ear", "head", "trunk", "blanket"] },
  { id: "sun", emoji: "☀️", title: { en: "Smiling Sun", bn: "হাসিমুখ সূর্য", ar: "شمس مبتسمة", hi: "मुस्कुराता सूरज", ur: "مسکراتا سورج", es: "Sol sonriente", fr: "Soleil souriant" }, regions: ["core", "rays", "cloudLeft", "cloudRight"] },
  { id: "sailboat", emoji: "⛵", title: { en: "River Sailboat", bn: "নদীর পালতোলা নৌকা", ar: "قارب شراعي", hi: "पाल वाली नाव", ur: "بادبانی کشتی", es: "Velero en el río", fr: "Voilier sur la rivière" }, regions: ["hull", "sailMain", "sailFront", "flag", "wave"] },
  { id: "butterfly", emoji: "🦋", title: { en: "Garden Butterfly", bn: "বাগানের প্রজাপতি", ar: "فراشة الحديقة", hi: "बगीचे की तितली", ur: "باغ کی تتلی", es: "Mariposa del jardín", fr: "Papillon du jardin" }, regions: ["wingTop", "wingBottom", "spots", "body"] },
  { id: "garden", emoji: "🌻", title: { en: "Flower Garden", bn: "ফুলের বাগান", ar: "حديقة الزهور", hi: "फूलों का बगीचा", ur: "پھولوں کا باغ", es: "Jardín de flores", fr: "Jardin de fleurs" }, regions: ["petals", "center", "stem", "leafLeft", "leafRight", "pot"] },
];

export const ARTS_PALETTE = [
  "#E63946", "#F77F00", "#F4C430", "#3A9D5D", "#2A9D8F",
  "#2A6F97", "#8338EC", "#EC7D88", "#D4A373", "#FFFFFF",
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
    a: { hex: "#E63946", name: { en: "Red", bn: "লাল", ar: "أحمر", hi: "लाल", ur: "لال", es: "Rojo", fr: "Rouge" } },
    b: { hex: "#F4C430", name: { en: "Yellow", bn: "হলুদ", ar: "أصفر", hi: "पीला", ur: "پیلا", es: "Amarillo", fr: "Jaune" } },
    result: { hex: "#F77F00", name: { en: "Orange", bn: "কমলা", ar: "برتقالي", hi: "नारंगी", ur: "نارنجی", es: "Naranja", fr: "Orange" } },
    fact: { en: "Red + Yellow makes bright sunset Orange!", bn: "লাল + হলুদ মিশিয়ে তৈরি হয় উজ্জ্বল কমলা!", ar: "الأحمر + الأصفر يصنعان البرتقالي!", hi: "लाल + पीला मिलकर नारंगी बनाते हैं!", ur: "لال + پیلا مل کر نارنجی بناتے ہیں!", es: "¡Rojo + Amarillo forman Naranja!", fr: "Rouge + Jaune font Orange !" },
  },
  {
    id: "mix-green",
    a: { hex: "#2A6F97", name: { en: "Blue", bn: "নীল", ar: "أزرق", hi: "नीला", ur: "نیلا", es: "Azul", fr: "Bleu" } },
    b: { hex: "#F4C430", name: { en: "Yellow", bn: "হলুদ", ar: "أصفر", hi: "पीला", ur: "پیلا", es: "Amarillo", fr: "Jaune" } },
    result: { hex: "#3A9D5D", name: { en: "Green", bn: "সবুজ", ar: "أخضر", hi: "हरा", ur: "سبز", es: "Verde", fr: "Vert" } },
    fact: { en: "Blue + Yellow makes fresh leaf Green!", bn: "নীল + হলুদ মিশিয়ে তৈরি হয় সবুজ!", ar: "الأزرق + الأصفر يصنعان الأخضر!", hi: "नीला + पीला मिलकर हरा बनाते हैं!", ur: "نیلا + پیلا مل کر سبز بناتے ہیں!", es: "¡Azul + Amarillo forman Verde!", fr: "Bleu + Jaune font Vert !" },
  },
  {
    id: "mix-purple",
    a: { hex: "#E63946", name: { en: "Red", bn: "লাল", ar: "أحمر", hi: "लाल", ur: "لال", es: "Rojo", fr: "Rouge" } },
    b: { hex: "#2A6F97", name: { en: "Blue", bn: "নীল", ar: "أزرق", hi: "नीला", ur: "نیلا", es: "Azul", fr: "Bleu" } },
    result: { hex: "#8338EC", name: { en: "Purple", bn: "বেগুনি", ar: "بنفسجي", hi: "बैंगनी", ur: "جامنی", es: "Morado", fr: "Violet" } },
    fact: { en: "Red + Blue makes royal Purple!", bn: "লাল + নীল মিশিয়ে তৈরি হয় বেগুনি!", ar: "الأحمر + الأزرق يصنعان البنفسجي!", hi: "लाल + नीला मिलकर बैंगनी बनाते हैं!", ur: "لال + نیلا مل کر جامنی بناتے ہیں!", es: "¡Rojo + Azul forman Morado!", fr: "Rouge + Bleu font Violet !" },
  },
  {
    id: "mix-pink",
    a: { hex: "#E63946", name: { en: "Red", bn: "লাল", ar: "أحمر", hi: "लाल", ur: "لال", es: "Rojo", fr: "Rouge" } },
    b: { hex: "#FFFFFF", name: { en: "White", bn: "সাদা", ar: "أبيض", hi: "सफ़ेद", ur: "سفید", es: "Blanco", fr: "Blanc" } },
    result: { hex: "#F29CA3", name: { en: "Pink", bn: "গোলাপি", ar: "وردي", hi: "गुलाबी", ur: "گلابی", es: "Rosa", fr: "Rose" } },
    fact: { en: "Adding White softens Red into blossom Pink!", bn: "সাদা মেশালে লাল রঙ নরম গোলাপি হয়!", ar: "إضافة الأبيض تجعل الأحمر وردياً!", hi: "सफ़ेद मिलाने से लाल गुलाबी बन जाता है!", ur: "سفید ملانے سے لال گلابی ہو جاتا ہے!", es: "¡El blanco suaviza el rojo en Rosa!", fr: "Le blanc adoucit le rouge en Rose !" },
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

export const MELODIES: { id: string; title: FullLocalized; notes: number[] }[] = [
  { id: "twinkle", title: { en: "Twinkle Star", bn: "তারা ঝিলমিল", ar: "نجمة صغيرة", hi: "ट्विंकल स्टार", ur: "چمکتا ستارہ", es: "Estrellita", fr: "Petite étoile" }, notes: [0, 0, 4, 4, 5, 5, 4] },
  { id: "scale", title: { en: "Happy Scale", bn: "সুরের সিঁড়ি", ar: "سلم سعيد", hi: "सुरों की सीढ़ी", ur: "سروں کی سیڑھی", es: "Escala alegre", fr: "Gamme joyeuse" }, notes: [0, 1, 2, 3, 4, 5, 6, 7] },
];

// ---------- 4. KIDS BUSINESS & MONEY ----------

export type ShopStandSpec = {
  id: string;
  emoji: string;
  name: FullLocalized;
  unitCost: number;
  minPrice: number;
  maxPrice: number;
  defaultPrice: number;
  tip: FullLocalized;
};

export const SHOP_STANDS: ShopStandSpec[] = [
  {
    id: "lemonade",
    emoji: "🍋",
    name: { en: "Fresh Lemonade Stand", bn: "তাজা লেবুর শরবতের দোকান", ar: "كشك عصير الليمون", hi: "ताज़ा नींबू पानी स्टॉल", ur: "تازہ لیموں پانی اسٹال", es: "Puesto de limonada", fr: "Stand de citronnade" },
    unitCost: 2,
    minPrice: 2,
    maxPrice: 8,
    defaultPrice: 4,
    tip: { en: "A fair price brings happy neighbors and steady profit!", bn: "ন্যায্য দাম রাখলে বেশি ক্রেতা আসে ও লাভও ভালো হয়!", ar: "السعر العادل يجلب زبائن سعداء وربحاً مستمراً!", hi: "उचित कीमत से खुश ग्राहक और अच्छा मुनाफ़ा मिलता है!", ur: "مناسب قیمت سے خوش گاہک اور اچھا منافع ملتا ہے!", es: "¡Un precio justo atrae vecinos felices y ganancias!", fr: "Un prix juste attire les voisins et assure un bon bénéfice !" },
  },
  {
    id: "mango",
    emoji: "🥭",
    name: { en: "Mango Smoothie Bar", bn: "আমের শরবতের দোকান", ar: "ركن عصير المانجو", hi: "आम लस्सी बार", ur: "آم اسموتھی بار", es: "Barra de mango", fr: "Bar à mangue" },
    unitCost: 3,
    minPrice: 3,
    maxPrice: 10,
    defaultPrice: 5,
    tip: { en: "Fresh fruit costs a bit more, so price above cost to earn profit.", bn: "তাজা ফলের খরচ একটু বেশি, তাই খরচের চেয়ে বেশি দামে বিক্রি করো।", ar: "الفاكهة الطازجة تكلفتها أعلى، لذا بِع بسعر أعلى من التكلفة.", hi: "ताज़े फल की लागत ज़्यादा है, इसलिए लागत से ऊपर दाम रखें।", ur: "تازہ پھل کی لاگت زیادہ ہے، اس لیے لاگت سے زیادہ قیمت رکھیں۔", es: "La fruta fresca cuesta más; vende por encima del costo.", fr: "Les fruits frais coûtent plus cher, vends au-dessus du coût." },
  },
];

export type CoinDenom = { value: number; label: string };
export type CurrencyMode = {
  id: "usd" | "bdt";
  symbol: string;
  name: FullLocalized;
  coins: CoinDenom[];
};

export const CURRENCY_MODES: CurrencyMode[] = [
  {
    id: "usd",
    symbol: "$",
    name: { en: "Dollars ($)", bn: "ডলার ($)", ar: "دولار ($)", hi: "डॉलर ($)", ur: "ڈالر ($)", es: "Dólares ($)", fr: "Dollars ($)" },
    coins: [
      { value: 1, label: "$1" },
      { value: 2, label: "$2" },
      { value: 5, label: "$5" },
      { value: 10, label: "$10" },
    ],
  },
  {
    id: "bdt",
    symbol: "৳",
    name: { en: "Taka (৳)", bn: "টাকা (৳)", ar: "تاكا (৳)", hi: "टका (৳)", ur: "ٹکا (৳)", es: "Taka (৳)", fr: "Taka (৳)" },
    coins: [
      { value: 1, label: "৳1" },
      { value: 2, label: "৳2" },
      { value: 5, label: "৳5" },
      { value: 10, label: "৳10" },
    ],
  },
];

export type NeedsWantsItem = {
  id: string;
  emoji: string;
  kind: "need" | "want";
  label: FullLocalized;
  why: FullLocalized;
};

export const NEEDS_WANTS_ITEMS: NeedsWantsItem[] = [
  { id: "nw-water", emoji: "💧", kind: "need", label: { en: "Clean drinking water", bn: "বিশুদ্ধ খাবার পানি", ar: "ماء شرب نظيف", hi: "साफ़ पीने का पानी", ur: "صاف پینے کا پانی", es: "Agua potable", fr: "Eau potable" }, why: { en: "Our body needs water every single day to stay healthy.", bn: "সুস্থ থাকতে শরীরের প্রতিদিন পানি দরকার।", ar: "جسمنا يحتاج للماء كل يوم لنبقى بصحة جيدة.", hi: "स्वस्थ रहने के लिए हर दिन पानी ज़रूरी है।", ur: "صحت مند رہنے کے لیے روزانہ پانی ضروری ہے۔", es: "Nuestro cuerpo necesita agua todos los días.", fr: "Notre corps a besoin d'eau chaque jour." } },
  { id: "nw-toy", emoji: "🧸", kind: "want", label: { en: "Extra plush toy", bn: "বাড়তি খেলনা", ar: "لعبة إضافية", hi: "अतिरिक्त खिलौना", ur: "اضافی کھلونا", es: "Juguete extra", fr: "Peluche en plus" }, why: { en: "Toys are fun, though we can save up for them after essentials.", bn: "খেলনা মজার, তবে জরুরি জিনিসের পর এটার জন্য জমানো যায়।", ar: "الألعاب ممتعة لكنها رغبة يمكن الادخار لها.", hi: "खिलौने मज़ेदार हैं, पर ये ज़रूरी नहीं हैं।", ur: "کھلونے اچھے ہیں مگر ان کے لیے بچت کی جا سکتی ہے۔", es: "Los juguetes son divertidos, pero son un deseo.", fr: "Les jouets sont sympas, mais c'est une envie." } },
  { id: "nw-food", emoji: "🍚", kind: "need", label: { en: "Nutritious meal", bn: "পুষ্টিকর খাবার", ar: "وجبة صحية", hi: "पौष्टिक भोजन", ur: "صحت بخش کھانا", es: "Comida nutritiva", fr: "Repas sain" }, why: { en: "Healthy food gives us energy to learn and grow.", bn: "ভালো খাবার আমাদের বেড়ে ওঠা ও শেখার শক্তি দেয়।", ar: "الطعام الصحي يمنحنا الطاقة للنمو والتعلّم.", hi: "पौष्टिक भोजन हमें बढ़ने की ऊर्जा देता है।", ur: "صحت بخش غذا ہمیں بڑھنے کی طاقت دیتی ہے۔", es: "La comida sana nos da energía.", fr: "Une alimentation saine nous donne de l'énergie." } },
  { id: "nw-shoes", emoji: "👟", kind: "need", label: { en: "Warm school shoes", bn: "স্কুলের জুতা", ar: "حذاء للمدرسة", hi: "स्कूल के जूते", ur: "اسکول کے جوتے", es: "Zapatos escolares", fr: "Chaussures d'école" }, why: { en: "Shoes protect our feet when walking outside.", bn: "বাইরে হাঁটার সময় জুতা আমাদের পা রক্ষা করে।", ar: "الأحذية تحمي أقدامنا عند المشي.", hi: "जूते चलते समय हमारे पैरों की रक्षा करते हैं।", ur: "جوتے چلتے وقت ہمارے پیروں کی حفاظت کرتے ہیں۔", es: "Los zapatos protegen nuestros pies.", fr: "Les chaussures protègent nos pieds." } },
  { id: "nw-candy", emoji: "🍭", kind: "want", label: { en: "Sparkly lollipop", bn: "রঙিন ললিপপ", ar: "حلوى ملونة", hi: "रंगीन लॉलीपॉप", ur: "رنگین لالی پاپ", es: "Paleta dulce", fr: "Sucette sucrée" }, why: { en: "A sweet treat is a nice occasional want, not a daily need.", bn: "মিষ্টি চকোলেট মাঝে মাঝে শখ হতে পারে, প্রতিদিনের প্রয়োজন নয়।", ar: "الحلوى رغبة لطيفة أحياناً وليست حاجة أساسية.", hi: "मीठी चीज़ कभी-कभार की इच्छा है, ज़रूरत नहीं।", ur: "میٹھی چیز کبھی کبھار کی خواہش ہے، ضرورت نہیں۔", es: "Un dulce es un gusto, no una necesidad.", fr: "Une friandise est une envie, pas un besoin." } },
  { id: "nw-books", emoji: "📚", kind: "need", label: { en: "School notebook", bn: "পড়ার খাতা", ar: "دفتر مدرسي", hi: "पढ़ने की कॉपी", ur: "اسکول کی کاپی", es: "Cuaderno escolar", fr: "Cahier d'école" }, why: { en: "Notebooks help us practice writing and learning.", bn: "খাতা আমাদের লিখতে ও শিখতে সাহায্য করে।", ar: "الدفاتر تساعدنا على الكتابة والتعلّم.", hi: "कॉपी हमें लिखने और सीखने में मदद करती है।", ur: "کاپی ہمیں لکھنے اور سیکھنے میں مدد دیتی ہے۔", es: "Los cuadernos nos ayudan a aprender.", fr: "Les cahiers nous aident à apprendre." } },
];

export type SavingGoal = {
  id: string;
  emoji: string;
  target: number;
  title: FullLocalized;
};

export const SAVING_GOALS: SavingGoal[] = [
  { id: "artbox", emoji: "🎨", target: 15, title: { en: "Watercolor Paint Box", bn: "জলরঙের বাক্স", ar: "علبة ألوان مائية", hi: "वॉटरकलर बॉक्स", ur: "واٹر کلر باکس", es: "Caja de acuarelas", fr: "Boîte d'aquarelle" } },
  { id: "bookset", emoji: "📖", target: 25, title: { en: "Illustrated Story Book", bn: "ছবির গল্পের বই", ar: "كتاب قصص مصورة", hi: "सचित्र कहानी की किताब", ur: "تصویری کہانی کی کتاب", es: "Libro de cuentos", fr: "Livre illustré" } },
  { id: "sciencekit", emoji: "🔬", target: 40, title: { en: "Junior Explorer Kit", bn: "জুনিয়র বিজ্ঞান কিট", ar: "حقيبة المستكشف الصغير", hi: "जूनियर साइंस किट", ur: "جونیئر سائنس کٹ", es: "Kit de ciencia", fr: "Kit d'explorateur" } },
];

export type EthicalScenario = {
  id: string;
  prompt: FullLocalized;
  options: { label: FullLocalized; kind: "wise" | "oops"; feedback: FullLocalized }[];
};

export const ETHICAL_SCENARIOS: EthicalScenario[] = [
  {
    id: "eth-1",
    prompt: {
      en: "A customer accidentally gives you an extra $5 bill at your lemonade stand. What should you do?",
      bn: "একজন ক্রেতা ভুল করে তোমাকে ৫ টাকা বেশি দিয়ে ফেলেছেন। তুমি কী করবে?",
      ar: "أعطاك زبون ٥ دولارات إضافية بالخطأ. ماذا تفعل؟",
      hi: "एक ग्राहक ने गलती से आपको ₹5 ज़्यादा दे दिए। आप क्या करेंगे?",
      ur: "ایک گاہک نے غلطی سے آپ کو 5 روپے زیادہ دے دیے۔ آپ کیا کریں گے؟",
      es: "Un cliente te da $5 extra por error. ¿Qué haces?",
      fr: "Un client te donne 5 $ de trop par erreur. Que fais-tu ?",
    },
    options: [
      {
        label: { en: "Politely return the extra $5 right away", bn: "বিনয়ের সাথে বাড়তি টাকাটা ফিরিয়ে দেব", ar: "أعيد المبلغ الزائد بلطف فوراً", hi: "विनम्रता से अतिरिक्त पैसे तुरंत लौटा दें", ur: "نرمی سے اضافی پیسے فوراً واپس کر دیں", es: "Devolver los $5 extra con amabilidad", fr: "Rendre les 5 $ en trop poliment" },
        kind: "wise",
        feedback: { en: "Honesty builds lifelong trust! Your customers will always love coming back.", bn: "সততা মানুষের বিশ্বাস গড়ে তোলে! ক্রেতারা বারবার ফিরে আসবে।", ar: "الأمانة تبني الثقة دائماً!", hi: "ईमानदारी हमेशा भरोसा बनाती है!", ur: "ایمانداری ہمیشہ اعتماد بناتی ہے!", es: "¡La honestidad construye confianza!", fr: "L'honnêteté construit la confiance !" },
      },
      {
        label: { en: "Keep it quietly without saying anything", bn: "চুপচাপ নিজের কাছে রেখে দেব", ar: "أحتفظ بها دون أن أقول شيئاً", hi: "चुपचाप अपने पास रख लें", ur: "چپ چاپ اپنے پاس رکھ لیں", es: "Guardarlo en silencio", fr: "Le garder sans rien dire" },
        kind: "oops",
        feedback: { en: "Returning a mistake is fair and earns people's respect.", bn: "ভুলটা ধরিয়ে ফিরিয়ে দেওয়াই ন্যায়সংগত ও সম্মানের।", ar: "إعادة الخطأ هي التصرف العادل والمحترم.", hi: "गलती सुधारकर लौटाना ही सही रास्ता है।", ur: "غلطی درست کر کے واپس کرنا ہی بہتر ہے۔", es: "Devolver el error es lo más justo.", fr: "Rendre l'argent est plus juste." },
      },
    ],
  },
  {
    id: "eth-2",
    prompt: {
      en: "Your craft stand earned $20 profit today! How can you plan wisely?",
      bn: "আজ তোমার দোকানে ২০ টাকা লাভ হয়েছে! বুদ্ধিমানের মতো কী করবে?",
      ar: "ربح مشروعك ٢٠ دولاراً اليوم! كيف تخطط بحكمة؟",
      hi: "आज आपकी दुकान ने ₹20 कमाए! समझदारी से क्या करें?",
      ur: "آج آپ کی دکان نے 20 روپے کمائے! سمجھداری سے کیا کریں؟",
      es: "¡Tu puesto ganó $20 hoy! ¿Cómo planear con sabiduría?",
      fr: "Ton stand a gagné 20 $ aujourd'hui ! Comment bien planifier ?",
    },
    options: [
      {
        label: { en: "Save part, restock supplies, and share a little kindness", bn: "কিছু জমাব, দোকানের জিনিস কিনব, আর ভালো কাজে ভাগ দেব", ar: "أدّخر جزءاً، أشتري لوازم جديدة، وأساعد غيري", hi: "कुछ बचाएँ, सामान लें और थोड़ा मदद में बाँटें", ur: "کچھ بچائیں، سامان لیں اور کچھ مدد میں دیں", es: "Ahorrar, reponer insumos y compartir un poco", fr: "Épargner, réapprovisionner et partager un peu" },
        kind: "wise",
        feedback: { en: "Save · Reinvest · Share is the golden rule of happy entrepreneurs!", bn: "সঞ্চয় · পুনরায় বিনিয়োগ · ভাগাভাগি — এটাই সফল উদ্যোক্তার নিয়ম!", ar: "الادخار وإعادة الاستثمار والمشاركة قاعدة ذهبية!", hi: "बचत, दोबारा निवेश और साझा करना सुनहरा नियम है!", ur: "بچت، دوبارہ سرمایہ کاری اور بانٹنا سنہری اصول ہے!", es: "¡Ahorrar, reinvertir y compartir es la regla de oro!", fr: "Épargner, réinvestir et partager : la règle d'or !" },
      },
      {
        label: { en: "Spend every single coin on candy right now", bn: "সব টাকা এখনই চকোলেট কিনে শেষ করব", ar: "أنفق كل النقود على الحلوى حالاً", hi: "अभी सारी कमाई टॉफ़ी पर खर्च कर दें", ur: "ابھی ساری کمائی ٹافیوں پر خرچ کر دیں", es: "Gastar todo en dulces de inmediato", fr: "Tout dépenser en bonbons tout de suite" },
        kind: "oops",
        feedback: { en: "Keeping some savings helps your business stay ready for tomorrow.", bn: "কিছু টাকা জমা রাখলে আগামীকালের জন্য দোকান প্রস্তুত থাকে।", ar: "الادخار يبقي مشروعك جاهزاً للغد.", hi: "कुछ बचत करने से कल के लिए तैयारी रहती है।", ur: "کچھ بچت کل کے لیے تیاری میں مدد دیتی ہے۔", es: "Guardar ahorros prepara tu negocio para mañana.", fr: "Garder de l'épargne prépare demain." },
      },
    ],
  },
];

// ---------- 5. PRINTABLES DATA ----------

export type PrintablePackId =
  | "alphabet"
  | "numbers"
  | "coloring"
  | "cut-glue"
  | "word-search"
  | "science"
  | "business";

export type PrintablePackDef = {
  id: PrintablePackId;
  emoji: string;
  titleKey:
    | "packAlphabet"
    | "packNumbers"
    | "packColoring"
    | "packCutGlue"
    | "packWordSearch"
    | "packScience"
    | "packBusiness";
};

export const PRINTABLE_PACKS: PrintablePackDef[] = [
  { id: "alphabet", emoji: "🔤", titleKey: "packAlphabet" },
  { id: "numbers", emoji: "🔢", titleKey: "packNumbers" },
  { id: "coloring", emoji: "🎨", titleKey: "packColoring" },
  { id: "cut-glue", emoji: "✂️", titleKey: "packCutGlue" },
  { id: "word-search", emoji: "🔍", titleKey: "packWordSearch" },
  { id: "science", emoji: "🪐", titleKey: "packScience" },
  { id: "business", emoji: "🪙", titleKey: "packBusiness" },
];

export type WordSearchThemeId = "animals" | "nature" | "space";

export const WORD_SEARCH_BANKS: Record<WordSearchThemeId, Record<HubLang, string[]>> = {
  animals: {
    en: ["CAT", "FISH", "BIRD", "DUCK", "FROG", "BEAR"],
    bn: ["মাছ", "পাখি", "ব্যাঙ", "হাঁস", "হাতি", "বিড়াল"],
    ar: ["قطة", "سمكة", "طائر", "بطة", "جمل", "دب"],
    hi: ["मछली", "पक्षी", "बिल्ली", "हाथी", "बत्तख", "मेंढक"],
    ur: ["مچھلی", "پرندہ", "بلی", "ہاتھی", "بطخ", "مینڈک"],
    es: ["GATO", "PEZ", "PATO", "RANA", "OSO", "AVE"],
    fr: ["CHAT", "OURS", "LION", "OISEAU", "CANARD", "LAPIN"],
  },
  nature: {
    en: ["SUN", "MOON", "STAR", "TREE", "RAIN", "LEAF"],
    bn: ["সূর্য", "চাঁদ", "তারা", "গাছ", "পাতা", "নদী"],
    ar: ["شمس", "قمر", "نجمة", "شجرة", "مطر", "نهر"],
    hi: ["सूरज", "चाँद", "तारा", "पेड़", "पत्ता", "नदी"],
    ur: ["سورج", "چاند", "ستارہ", "درخت", "پتا", "دریا"],
    es: ["SOL", "LUNA", "FLOR", "HOJA", "MAR", "RIO"],
    fr: ["SOLEIL", "LUNE", "ARBRE", "FLEUR", "PLUIE", "MER"],
  },
  space: {
    en: ["MARS", "EARTH", "ORBIT", "MOON", "SUN", "STAR"],
    bn: ["মঙ্গল", "পৃথিবী", "চাঁদ", "সূর্য", "তারা", "গ্রহ"],
    ar: ["أرض", "قمر", "شمس", "نجم", "كوكب", "فضاء"],
    hi: ["मंगल", "पृथ्वी", "चाँद", "सूरज", "तारा", "ग्रह"],
    ur: ["مریخ", "زمین", "چاند", "سورج", "ستارہ", "سیارہ"],
    es: ["MARTE", "TIERRA", "LUNA", "SOL", "ASTROS", "ORBITA"],
    fr: ["MARS", "TERRE", "LUNE", "SOLEIL", "ETOILE", "ORBITE"],
  },
};
