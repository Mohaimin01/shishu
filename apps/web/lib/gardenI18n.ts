import type { UiLang } from "./gardenStore";

/** Bengali first. Short, kind sentences — never blame, never a red X. */
const S = {
  title: { bn: "বীজের বাগান", en: "Seed Garden" },
  tagline: { bn: "শেখো, মনে রাখো, বাগান বড় হোক", en: "Learn, remember, watch your garden grow" },
  seeds: { bn: "বীজ", en: "seeds" },
  language: { bn: "ভাষা", en: "Languages" },
  science: { bn: "বিজ্ঞান", en: "Science" },
  arts: { bn: "শিল্প", en: "Arts" },
  start: { bn: "খেলি", en: "Play" },
  roundsLeft: { bn: "আজকের লক্ষ্য", en: "Daily goal" },
  thirsty: { bn: "পানি চায়", en: "need water" },
  rest: { bn: "আজ বাগান বিশ্রাম নিচ্ছে 🌙 কাল আবার দেখা হবে।", en: "The garden is resting tonight 🌙 See you tomorrow." },
  goalReached: { bn: "আজকের লক্ষ্য পূর্ণ হয়েছে! 🎉 চাইলে আরও খেলতে পারো।", en: "Daily goal reached! 🎉 Keep playing whenever you like." },
  iLearn: { bn: "আমি শিখছি", en: "I am learning" },
  growTip: { bn: "মনে রাখলে চারা বড় হয় — যখন খুশি খেলো!", en: "Plants grow when you remember — play as much as you like!" },
  listen: { bn: "শোনো…", en: "Listen…" },
  tapRight: { bn: "ঠিক উত্তরটি ছোঁও", en: "Tap the right one" },
  aliens: {
    bn: ["চমৎকার!", "দারুণ!", "ঠিক বলেছ!", "খুব ভালো!"],
    en: ["Great!", "Wonderful!", "You got it!", "Well done!"],
  },
  almost: { bn: "প্রায় হয়েছে! উত্তরটি হলো", en: "Almost! The answer is" },
  next: { bn: "পরেরটি", en: "Next" },
  meet: { bn: "নতুন শব্দ!", en: "A new one!" },
  done: { bn: "রাউন্ড শেষ!", en: "Round complete!" },
  earned: { bn: "বীজ পেলে", en: "seeds earned" },
  remembered: { bn: "মনে রেখেছ", en: "remembered" },
  learned: { bn: "আজ যা শিখলে", en: "Today you learned" },
  again: { bn: "আরেক রাউন্ড", en: "Another round" },
  garden: { bn: "বাগানে ফিরি", en: "Back to the garden" },
  close: { bn: "বন্ধ", en: "Close" },
  loading: { bn: "বাগান সাজানো হচ্ছে…", en: "Preparing the garden…" },
  noVoice: { bn: "এই ফোনে এই ভাষার কণ্ঠ নেই, তাই শুধু ছবি আর লেখা দেখানো হচ্ছে।", en: "This phone has no voice for this language, so we show pictures and words." },
  stages: {
    bn: ["বীজ", "চারা", "গাছ", "ফুল", "বড় গাছ"],
    en: ["seed", "sprout", "plant", "flower", "tree"],
  },
  quizNeed: { bn: "বাগান খুলতে ইন্টারনেট লাগবে (প্রথমবার)।", en: "The first visit needs internet to load the garden." },
  hear: { bn: "শোনো", en: "Hear" },
  parentRounds: { bn: "দিনে কয়টি রাউন্ড", en: "Rounds per day" },
} as const;

export type Key = keyof typeof S;
export function t(key: Key, lang: UiLang): string {
  const v = S[key][lang];
  return Array.isArray(v) ? v[0] : (v as string);
}
export function tList(key: Key, lang: UiLang): string[] {
  const v = S[key][lang];
  return Array.isArray(v) ? [...v] : [v as string];
}
