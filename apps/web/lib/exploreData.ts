"use client";

export type ExploreLang = "en" | "bn";
export type ExploreModule =
  | "solar-system"
  | "earth"
  | "moon"
  | "shapes"
  | "chemistry"
  | "physics"
  | "biology"
  | "maths";

export type Bilingual = Record<ExploreLang, string>;

export type ExploreQuizQuestion = {
  q: Bilingual;
  options: Bilingual[];
  answerIndex: number;
  why: Bilingual;
  emoji: string;
};

export type ModuleMeta = {
  id: ExploreModule;
  emoji: string;
  accent: string;
  title: Bilingual;
  tagline: Bilingual;
  question: Bilingual;
  intro: Bilingual;
  quiz: ExploreQuizQuestion[];
};

export const EXPLORE_UI = {
  hubTitle: { en: "3D Wonder Lab", bn: "৩ডি শেখার জগত" },
  hubTagline: {
    en: "Spin planets, watch the Moon change, and turn 3D shapes — offline & ad-free.",
    bn: "গ্রহ ঘোরাও, চাঁদের রূপ দেখো, ৩ডি আকৃতি নিয়ে খেলো — ইন্টারনেট ছাড়াই, বিজ্ঞাপনমুক্ত।",
  },
  exploreNow: { en: "Play now", bn: "খেলি" },
  allTopics: { en: "All topics", bn: "সব বিষয়" },
  home: { en: "Home", bn: "হোম" },
  garden: { en: "Seed Garden", bn: "বীজের বাগান" },
  listen: { en: "Listen", bn: "শোনো" },
  stop: { en: "Stop", bn: "থামাও" },
  readToMe: { en: "Read to me", bn: "পড়ে শোনাও" },
  pause: { en: "Pause", bn: "থামাও" },
  play: { en: "Play", bn: "চালাও" },
  resetView: { en: "See all", bn: "সব দেখো" },
  showNames: { en: "Names", bn: "নাম" },
  orbitLines: { en: "Orbits", bn: "কক্ষপথ" },
  speed: { en: "Speed", bn: "গতি" },
  quickQuiz: { en: "Quick quiz", bn: "ছোট্ট কুইজ" },
  close: { en: "Close", bn: "বন্ধ" },
  next: { en: "Next", bn: "পরেরটি" },
  tryAgain: { en: "Try again", bn: "আবার চেষ্টা" },
  almost: { en: "Almost! The answer is", bn: "প্রায় হয়েছে! উত্তরটি হলো" },
  great: { en: "Wonderful!", bn: "দারুণ হয়েছে!" },
  quizDone: { en: "You nailed it!", bn: "তুমি দারুণ শিখেছ!" },
  bilingualHint: { en: "Switch language anytime", bn: "যেকোনো সময় ভাষা বদলাও" },
  oneDay: { en: "One day", bn: "একদিন" },
  oneYear: { en: "One year", bn: "এক বছর" },
  distance: { en: "From the Sun", bn: "সূর্য থেকে দূরত্ব" },
  moons: { en: "Moons", bn: "চাঁদ" },
  watchMoon: { en: "Zoom to Moon", bn: "চাঁদের কাছে যাও" },
  scaleNote: {
    en: "Sizes & distances are simplified so every planet fits on screen.",
    bn: "সব গ্রহ একসাথে দেখানোর জন্য আকার ও দূরত্ব সহজ করা হয়েছে।",
  },
  moveMoon: { en: "Move the Moon around Earth", bn: "পৃথিবীর চারপাশে চাঁদ ঘোরাও" },
  fromEarth: { en: "From Earth", bn: "পৃথিবী থেকে দেখতে" },
  lit: { en: "lit", bn: "আলোকিত" },
  wireframe: { en: "Edges", bn: "রেখাচিত্র" },
  solid: { en: "Solid", bn: "ভরাট" },
  faces: { en: "Faces", bn: "তল" },
  edges: { en: "Edges", bn: "ধার" },
  vertices: { en: "Corners", bn: "কোণ" },
  realWorld: { en: "In real life", bn: "চারপাশে দেখা যায়" },
  equator: { en: "Equator", bn: "নিরক্ষরেখা" },
  poles: { en: "Poles", bn: "মেরু" },
  climate: { en: "Hot & cold", bn: "গরম ও ঠান্ডা" },
  spin: { en: "Spin", bn: "ঘোরাও" },
  noVoice: {
    en: "Note: This device has no Bangla voice pack installed yet, so read along gently.",
    bn: "নোট: এই ডিভাইসে এখনো বাংলা ভয়েস প্যাক নেই, তাই পড়ে পড়ে শেখো।",
  },
} as const;

export const EXPLORE_MODULES: ModuleMeta[] = [
  {
    id: "solar-system",
    emoji: "🪐",
    accent: "from-indigo-500/35 via-blue-900/30 to-amber-500/20",
    title: { en: "Solar System", bn: "সৌরজগৎ" },
    tagline: {
      en: "Fly past the Sun, all 8 planets, rings & moons.",
      bn: "সূর্য, ৮টি গ্রহ, বলয় ও চাঁদের কাছ দিয়ে ঘুরে এসো।",
    },
    question: {
      en: "Which planets orbit our Sun?",
      bn: "আমাদের সূর্যের চারপাশে কোন কোন গ্রহ ঘোরে?",
    },
    intro: {
      en: "Eight planets travel around the Sun in paths called orbits. Tap any planet to zoom right in and hear its story.",
      bn: "সূর্যের চারপাশে আটটি গ্রহ নির্দিষ্ট পথে ঘোরে — একে কক্ষপথ বলে। যেকোনো গ্রহে ট্যাপ করে কাছে যাও আর তার গল্প শোনো।",
    },
    quiz: [
      {
        emoji: "☀️",
        q: { en: "Which star sits at the center of our solar system?", bn: "আমাদের সৌরজগতের কেন্দ্রে কোন নক্ষত্রটি আছে?" },
        options: [
          { en: "The Sun", bn: "সূর্য" },
          { en: "Mars", bn: "মঙ্গল" },
          { en: "The Moon", bn: "চাঁদ" },
          { en: "Jupiter", bn: "বৃহস্পতি" },
        ],
        answerIndex: 0,
        why: {
          en: "The Sun is a huge glowing star whose gravity keeps every planet orbiting.",
          bn: "সূর্য একটি বিশাল জ্বলন্ত নক্ষত্র, যার টানে সব গ্রহ চারপাশে ঘোরে।",
        },
      },
      {
        emoji: "🪐",
        q: { en: "Which planet is famous for its wide, bright rings?", bn: "বড় ও উজ্জ্বল বলয়ের জন্য কোন গ্রহটি বিখ্যাত?" },
        options: [
          { en: "Venus", bn: "শুক্র" },
          { en: "Saturn", bn: "শনি" },
          { en: "Mercury", bn: "বুধ" },
          { en: "Earth", bn: "পৃথিবী" },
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
    title: { en: "Day, Night & Earth", bn: "দিন, রাত ও পৃথিবী" },
    tagline: {
      en: "See why half our planet wakes while the other sleeps.",
      bn: "দেখো কেন পৃথিবীর একপাশে দিন আর অন্যপাশে রাত হয়।",
    },
    question: {
      en: "Why do we have day and night?",
      bn: "কেন দিন আর রাত হয়?",
    },
    intro: {
      en: "Earth spins like a slow top every 24 hours. The side facing the Sun has bright day; the side turned away has starry night with glowing cities.",
      bn: "পৃথিবী প্রতি ২৪ ঘণ্টায় লাটিমের মতো ঘোরে। যে পাশ সূর্যের দিকে থাকে সেখানে দিন, আর উল্টো পাশে তারার রাত হয়।",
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
    title: { en: "The Moon Phases", bn: "চাঁদের দশা" },
    tagline: {
      en: "Slide the Moon around Earth and watch its shape change.",
      bn: "চাঁদকে পৃথিবীর চারপাশে ঘুরিয়ে দেখো কেমন করে আকার বদলায়।",
    },
    question: {
      en: "Why does the Moon change shape?",
      bn: "চাঁদের আকার কেন বদলায়?",
    },
    intro: {
      en: "The Moon doesn't shine on its own — it reflects sunlight! As it orbits Earth, we see different amounts of its bright sunlit half.",
      bn: "চাঁদের নিজের কোনো আলো নেই — এটি সূর্যের আলো প্রতিফলিত করে। পৃথিবীর চারপাশে ঘোরার সময় আমরা এর আলোকিত অংশের ভিন্ন ভিন্ন পরিমাণ দেখতে পাই।",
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
    title: { en: "3D Shapes", bn: "৩ডি আকৃতি" },
    tagline: {
      en: "Spin cubes, pyramids & spheres. Count faces, edges & corners.",
      bn: "ঘনক, পিরামিড ও গোলক ঘুরিয়ে তল, ধার ও কোণ গুনে শেখো।",
    },
    question: {
      en: "What makes a 3D shape different from flat shapes?",
      bn: "৩ডি আকৃতি চ্যাপ্টা আকৃতি থেকে কীভাবে আলাদা?",
    },
    intro: {
      en: "3D shapes have depth — you can hold them! Spin each shape around and switch to Edges view to count its faces, edges, and corners.",
      bn: "৩ডি আকৃতির গভীরতা থাকে — এগুলো হাতে ধরা যায়! প্রতিটি আকৃতি ঘুরিয়ে দেখো এবং 'কিনারা' মোডে তার তল, ধার ও কোণ গণনা করো।",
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
    title: { en: "Atoms & Molecules", bn: "পরমাণু ও অণু" },
    tagline: {
      en: "See how tiny atoms join to make water, air, and everything around us.",
      bn: "দেখো ছোট ছোট পরমাণু মিলে কীভাবে পানি, বাতাস ও সবকিছু তৈরি করে।",
    },
    question: {
      en: "What is everything around us made of?",
      bn: "আমাদের চারপাশের সবকিছু কী দিয়ে তৈরি?",
    },
    intro: {
      en: "Everything — water, air, rocks, and even you — is built from tiny pieces called atoms. When atoms link together, they form molecules.",
      bn: "পানি, বাতাস, পাথর, এমনকি আমরাও — সবকিছু 'পরমাণু' নামের ছোট কণা দিয়ে তৈরি। পরমাণুগুলো যুক্ত হয়ে অণু বানায়।",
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
        why: {
          en: "Water has 2 Hydrogen atoms (H₂) and 1 Oxygen atom (O).",
          bn: "পানিতে ২টি হাইড্রোজেন (H₂) এবং ১টি অক্সিজেন (O) পরমাণু থাকে।",
        },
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
        why: {
          en: "Plants absorb CO₂ from the air and release fresh Oxygen!",
          bn: "গাছ বাতাস থেকে CO₂ নেয় এবং আমাদের জন্য অক্সিজেন ছাড়ে!",
        },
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
        why: {
          en: "Tiny electrons zoom around the central nucleus of every atom.",
          bn: "ছোট ছোট ইলেকট্রন প্রতিটি পরমাণুর কেন্দ্রের চারপাশে দ্রুত ঘোরে।",
        },
      },
    ],
  },
  {
    id: "physics",
    emoji: "🧲",
    accent: "from-rose-500/30 via-slate-900/35 to-amber-400/20",
    title: { en: "Gravity & Pendulum", bn: "মাধ্যাকর্ষণ ও দোলক" },
    tagline: {
      en: "Compare how fast a pendulum swings on Earth, Moon, Mars & Jupiter.",
      bn: "পৃথিবী, চাঁদ, মঙ্গল ও বৃহস্পতিতে দোলক কত দ্রুত দোলে তা দেখো।",
    },
    question: {
      en: "How does gravity change the way things swing?",
      bn: "মাধ্যাকর্ষণ কীভাবে দোলকের গতি বদলে দেয়?",
    },
    intro: {
      en: "Stronger gravity pulls the swinging bob back faster. Try switching from Earth to the Moon or Jupiter and watch the difference!",
      bn: "বেশি মাধ্যাকর্ষণ দোলককে দ্রুত নিচে টেনে আনে। পৃথিবী থেকে চাঁদ বা বৃহস্পতিতে বদলে দেখো কত পার্থক্য হয়!",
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
        why: {
          en: "The Moon has the weakest gravity here (1.6 m/s²), so swings take longer!",
          bn: "চাঁদের মাধ্যাকর্ষণ সবচেয়ে কম (১.৬ m/s²), তাই দোলন অনেক ধীর হয়!",
        },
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
        why: {
          en: "Jupiter is gigantic, so its gravity (24.8 m/s²) is much stronger than Earth's.",
          bn: "বৃহস্পতি অনেক বিশাল বলে এর মাধ্যাকর্ষণ (২৪.৮ m/s²) পৃথিবীর চেয়ে অনেক বেশি।",
        },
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
        why: {
          en: "A longer pendulum travels a wider arc, so each swing takes more time.",
          bn: "দড়ি লম্বা হলে পথ বড় হয়, তাই একবার দুলতে বেশি সময় লাগে।",
        },
      },
    ],
  },
  {
    id: "biology",
    emoji: "🌱",
    accent: "from-emerald-500/35 via-teal-950/35 to-lime-400/20",
    title: { en: "Plant Cell", bn: "উদ্ভিদ কোষ" },
    tagline: {
      en: "Look inside a living green plant cell and meet every tiny part.",
      bn: "একটি সবুজ উদ্ভিদ কোষের ভেতরে তাকিয়ে প্রতিটি অংশকে চেনো।",
    },
    question: {
      en: "What is hidden inside a tiny leaf cell?",
      bn: "একটি ছোট্ট পাতার কোষের ভেতরে কী কী থাকে?",
    },
    intro: {
      en: "Every leaf is made of millions of microscopic cells. Each part inside has a special job — making food, storing water, and creating energy.",
      bn: "প্রতিটি পাতা লাখ লাখ ক্ষুদ্র কোষ দিয়ে তৈরি। ভেতরের প্রতিটি অংশের আলাদা কাজ আছে — খাবার তৈরি, পানি জমা রাখা ও শক্তি জোগানো।",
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
        why: {
          en: "Chloroplasts contain green chlorophyll to make food using sunlight.",
          bn: "ক্লোরোপ্লাস্টে সবুজ ক্লোরোফিল থাকে যা সূর্যের আলোয় খাবার বানায়।",
        },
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
        why: {
          en: "Mitochondria release usable energy to keep the cell alive and working.",
          bn: "মাইটোকন্ড্রিয়া কোষকে সচল রাখতে শক্তি তৈরি করে।",
        },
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
        why: {
          en: "The large central vacuole acts like a water tank inside the plant cell.",
          bn: "বড় কোষ গহ্বরটি কোষের ভেতরে পানির ট্যাংকের মতো কাজ করে।",
        },
      },
    ],
  },
  {
    id: "maths",
    emoji: "➗",
    accent: "from-amber-500/30 via-indigo-950/30 to-sky-400/20",
    title: { en: "Fractions & Blocks", bn: "ভগ্নাংশ ও গণিত" },
    tagline: {
      en: "See fractions, decimals & percentages as 3D blocks you control.",
      bn: "৩ডি ব্লকের সাহায্যে ভগ্নাংশ, দশমিক ও শতকরা সহজে বুঝে নাও।",
    },
    question: {
      en: "How do fractions, decimals, and percentages connect?",
      bn: "ভগ্নাংশ, দশমিক ও শতকরার মধ্যে সম্পর্ক কী?",
    },
    intro: {
      en: "All three describe the same part of a whole! Change the number of pieces and watch the fraction, decimal, and percent update together.",
      bn: "তিনটিই একই পূর্ণ বস্তুর অংশ বোঝায়! ভাগের সংখ্যা বদলে দেখো কীভাবে ভগ্নাংশ, দশমিক ও শতকরা একসাথে বদলে যায়।",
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
        why: {
          en: "Half of 100 is 50 — so 1/2 = 0.50 = 50%!",
          bn: "১০০ এর অর্ধেক হলো ৫০ — তাই ১/২ = ০.৫০ = ৫০%!",
        },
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
        why: {
          en: "Three quarters equals 0.75, or 75%!",
          bn: "চার ভাগের তিন ভাগ মানে ০.৭৫ বা ৭৫%!",
        },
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
        why: {
          en: "1 out of 4 equal pieces is one quarter (1/4 = 25%).",
          bn: "৪টি সমান ভাগের ১টি মানে এক-চতুর্থাংশ (১/৪ = ২৫%)।",
        },
      },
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
  name: Bilingual;
  color: string;
  radius: number;       // visual radius in scene units
  orbit: number;        // distance from sun (0 for sun)
  speed: number;        // angular speed factor
  tilt: number;         // axial tilt in radians
  spinSpeed: number;
  hasRing?: boolean;
  ringInner?: number;
  ringOuter?: number;
  hasMoon?: boolean;
  tagline: Bilingual;
  facts: Record<ExploreLang, string[]>;
  stats: {
    day: Bilingual;
    year: Bilingual;
    distance: Bilingual;
    moons: string;
  };
};

export const PLANETS: PlanetSpec[] = [
  {
    id: "sun",
    emoji: "☀️",
    name: { en: "Sun", bn: "সূর্য" },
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
    stats: {
      day: { en: "~25 days", bn: "~২৫ দিন" },
      year: { en: "—", bn: "—" },
      distance: { en: "Center", bn: "কেন্দ্রে" },
      moons: "0",
    },
  },
  {
    id: "mercury",
    emoji: "🪨",
    name: { en: "Mercury", bn: "বুধ" },
    color: "#a8a29e",
    radius: 0.48,
    orbit: 5.5,
    speed: 1.6,
    tilt: 0.03,
    spinSpeed: 0.25,
    tagline: { en: "Smallest & fastest planet", bn: "সবচেয়ে ছোট ও দ্রুত গ্রহ" },
    facts: {
      en: [
        "Mercury zips around the Sun faster than any other planet.",
        "It is covered in craters, a bit like our Moon.",
        "Days are super hot, nights are freezing cold!",
      ],
      bn: [
        "সব গ্রহের চেয়ে বুধ সবচেয়ে দ্রুত সূর্যের চারপাশে ঘোরে।",
        "এর গায়ে আমাদের চাঁদের মতো অনেক গর্ত আছে।",
        "দিনে ভীষণ গরম, আর রাতে বরফের মতো ঠান্ডা!",
      ],
    },
    stats: {
      day: { en: "59 days", bn: "৫৯ দিন" },
      year: { en: "88 days", bn: "৮৮ দিন" },
      distance: { en: "58M km", bn: "৫.৮ কোটি কিমি" },
      moons: "0",
    },
  },
  {
    id: "venus",
    emoji: "🟡",
    name: { en: "Venus", bn: "শুক্র" },
    color: "#eab308",
    radius: 0.78,
    orbit: 7.8,
    speed: 1.18,
    tilt: 3.09,
    spinSpeed: -0.1,
    tagline: { en: "Hottest bright planet", bn: "সবচেয়ে উজ্জ্বল ও গরম গ্রহ" },
    facts: {
      en: [
        "Thick golden clouds trap heat, making Venus the hottest planet.",
        "It shines so brightly we call it the Morning or Evening Star.",
        "Venus spins backwards compared to most planets!",
      ],
      bn: [
        "ঘন সোনালি মেঘ তাপ আটকে রাখায় শুক্র সবচেয়ে গরম গ্রহ।",
        "এটি এত উজ্জ্বল যে একে শুকতারা বা সন্ধ্যাতারা বলা হয়।",
        "বেশিরভাগ গ্রহের উল্টো দিকে ঘোরে শুক্র!",
      ],
    },
    stats: {
      day: { en: "243 days", bn: "২৪৩ দিন" },
      year: { en: "225 days", bn: "২২৫ দিন" },
      distance: { en: "108M km", bn: "১০.৮ কোটি কিমি" },
      moons: "0",
    },
  },
  {
    id: "earth",
    emoji: "🌍",
    name: { en: "Earth", bn: "পৃথিবী" },
    color: "#38bdf8",
    radius: 0.88,
    orbit: 10.6,
    speed: 1.0,
    tilt: 0.41,
    spinSpeed: 0.8,
    hasMoon: true,
    tagline: { en: "Our living blue home", bn: "আমাদের জীবন্ত নীল ঘর" },
    facts: {
      en: [
        "Earth is the only known planet with liquid oceans and life.",
        "Its air blanket protects us and keeps temperatures gentle.",
        "It has one faithful Moon that lights our night sky.",
      ],
      bn: [
        "পৃথিবীই একমাত্র জানা গ্রহ যেখানে মহাসাগর ও প্রাণ আছে।",
        "এর বায়ুমণ্ডল আমাদের রক্ষা করে এবং তাপমাত্রা আরামদায়ক রাখে।",
        "এর একটি সুন্দর চাঁদ আছে, যা রাতের আকাশ আলোকিত করে।",
      ],
    },
    stats: {
      day: { en: "24 hours", bn: "২৪ ঘণ্টা" },
      year: { en: "365 days", bn: "৩৬৫ দিন" },
      distance: { en: "150M km", bn: "১৫ কোটি কিমি" },
      moons: "1",
    },
  },
  {
    id: "mars",
    emoji: "🔴",
    name: { en: "Mars", bn: "মঙ্গল" },
    color: "#ef4444",
    radius: 0.62,
    orbit: 13.4,
    speed: 0.78,
    tilt: 0.44,
    spinSpeed: 0.76,
    tagline: { en: "The dusty Red Planet", bn: "ধুলোময় লাল গ্রহ" },
    facts: {
      en: [
        "Iron rust in its soil gives Mars its famous red glow.",
        "It has the tallest volcano in the solar system — Olympus Mons!",
        "Robots called rovers are exploring Mars right now.",
      ],
      bn: [
        "মাটিতে লোহার মরিচা থাকায় মঙ্গলকে লাল দেখায়।",
        "সৌরজগতের সবচেয়ে উঁচু আগ্নেয়গিরি 'অলিম্পাস মনস' এখানেই!",
        "এখন রোবট রোভার মঙ্গলের মাটি ঘুরে দেখছে।",
      ],
    },
    stats: {
      day: { en: "24.6 hours", bn: "২৪.৬ ঘণ্টা" },
      year: { en: "687 days", bn: "৬৮৭ দিন" },
      distance: { en: "228M km", bn: "২২.৮ কোটি কিমি" },
      moons: "2",
    },
  },
  {
    id: "jupiter",
    emoji: "🟠",
    name: { en: "Jupiter", bn: "বৃহস্পতি" },
    color: "#f59e0b",
    radius: 1.95,
    orbit: 18.0,
    speed: 0.48,
    tilt: 0.05,
    spinSpeed: 1.6,
    tagline: { en: "The giant gas king", bn: "সবচেয়ে বড় গ্যাসের গ্রহ" },
    facts: {
      en: [
        "Jupiter is the biggest planet — bigger than all others combined!",
        "The Great Red Spot is a giant storm bigger than Earth.",
        "It spins so fast that one day lasts under 10 hours.",
      ],
      bn: [
        "বৃহস্পতি সবচেয়ে বড় গ্রহ — বাকি সব গ্রহের চেয়েও বড়!",
        "এর 'গ্রেট রেড স্পট' হলো পৃথিবীর চেয়েও বড় একটি ঝড়।",
        "এটি এত দ্রুত ঘোরে যে এখানে একদিন ১০ ঘণ্টারও কম!",
      ],
    },
    stats: {
      day: { en: "10 hours", bn: "১০ ঘণ্টা" },
      year: { en: "12 years", bn: "১২ বছর" },
      distance: { en: "778M km", bn: "৭৭.৮ কোটি কিমি" },
      moons: "95",
    },
  },
  {
    id: "saturn",
    emoji: "🪐",
    name: { en: "Saturn", bn: "শনি" },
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
      en: [
        "Saturn's stunning rings are made of sparkling ice and rock.",
        "It is so light that if you had a giant bathtub, it would float!",
        "Its largest moon, Titan, has thick orange clouds.",
      ],
      bn: [
        "শনির অসাধারণ বলয়গুলো ঝিকমিকে বরফ ও পাথরে তৈরি।",
        "এটি এত হালকা যে বিশাল পানির পাত্রে রাখলে ভেসে থাকবে!",
        "এর সবচেয়ে বড় চাঁদ টাইটানে ঘন কমলা মেঘ আছে।",
      ],
    },
    stats: {
      day: { en: "10.7 hours", bn: "১০.৭ ঘণ্টা" },
      year: { en: "29 years", bn: "২৯ বছর" },
      distance: { en: "1.4B km", bn: "১৪০ কোটি কিমি" },
      moons: "146",
    },
  },
  {
    id: "uranus",
    emoji: "🩵",
    name: { en: "Uranus", bn: "ইউরেনাস" },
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
      en: [
        "Uranus tilts completely on its side, rolling around the Sun!",
        "Methane gas gives it a calm pale-blue color.",
        "It is super cold and has faint, narrow rings.",
      ],
      bn: [
        "ইউরেনাস একপাশে পুরো কাত হয়ে সূর্যের চারপাশে গড়িয়ে চলে!",
        "মিথেন গ্যাসের কারণে এর রঙ শান্ত হালকা নীল।",
        "এটি খুব ঠান্ডা এবং এর সরু, হালকা বলয় আছে।",
      ],
    },
    stats: {
      day: { en: "17 hours", bn: "১৭ ঘণ্টা" },
      year: { en: "84 years", bn: "৮৪ বছর" },
      distance: { en: "2.9B km", bn: "২৯০ কোটি কিমি" },
      moons: "28",
    },
  },
  {
    id: "neptune",
    emoji: "🔵",
    name: { en: "Neptune", bn: "নেপচুন" },
    color: "#60a5fa",
    radius: 1.12,
    orbit: 32.0,
    speed: 0.2,
    tilt: 0.49,
    spinSpeed: 1.15,
    tagline: { en: "Windy deep-blue giant", bn: "ঝড়ো গাঢ়-নীল গ্রহ" },
    facts: {
      en: [
        "Neptune is the farthest planet from the Sun — dark and icy.",
        "It has the fastest supersonic winds in the solar system!",
        "One year on Neptune lasts 165 Earth years.",
      ],
      bn: [
        "নেপচুন সূর্য থেকে সবচেয়ে দূরের গ্রহ — অন্ধকার ও বরফে ঢাকা।",
        "এখানে সৌরজগতের সবচেয়ে তীব্র বাতাস বয়ে যায়!",
        "নেপচুনের এক বছর পৃথিবীর ১৬৫ বছরের সমান।",
      ],
    },
    stats: {
      day: { en: "16 hours", bn: "১৬ ঘণ্টা" },
      year: { en: "165 years", bn: "১৬৫ বছর" },
      distance: { en: "4.5B km", bn: "৪৫০ কোটি কিমি" },
      moons: "16",
    },
  },
];

export type ShapeId = "cube" | "sphere" | "cylinder" | "cone" | "pyramid" | "torus" | "prism";

export type ShapeSpec = {
  id: ShapeId;
  emoji: string;
  name: Bilingual;
  faces: string;
  edges: string;
  vertices: string;
  color: string;
  desc: Bilingual;
  examples: Bilingual;
};

export const SHAPES: ShapeSpec[] = [
  {
    id: "cube",
    emoji: "🎲",
    name: { en: "Cube", bn: "ঘনক" },
    faces: "6",
    edges: "12",
    vertices: "8",
    color: "#4DA8DA",
    desc: {
      en: "Every face is an equal square, and every corner meets at a neat right angle.",
      bn: "এর ৬টি তলই সমান বর্গাকার, এবং প্রতিটি কোণ সমকোণে মিলিত হয়।",
    },
    examples: { en: "Dice, gift box, Rubik's cube", bn: "ছক্কার গুটি, উপহারের বাক্স, রুবিকস কিউব" },
  },
  {
    id: "sphere",
    emoji: "⚽",
    name: { en: "Sphere", bn: "গোলক" },
    faces: "1*",
    edges: "0",
    vertices: "0",
    color: "#F0A54B",
    desc: {
      en: "Perfectly round in every direction! It rolls smoothly and has no corners.",
      bn: "সব দিক থেকে একদম গোল! এটি সহজে গড়িয়ে চলে এবং কোনো কোণ নেই।",
    },
    examples: { en: "Football, globe, orange", bn: "ফুটবল, গ্লোব, কমলা" },
  },
  {
    id: "cylinder",
    emoji: "🥫",
    name: { en: "Cylinder", bn: "বেলন" },
    faces: "3",
    edges: "2",
    vertices: "0",
    color: "#45C49E",
    desc: {
      en: "Two flat circular ends joined by one smooth curved wall.",
      bn: "দুই পাশে দুটি গোল তল আর মাঝে একটি মসৃণ বাঁকা দেয়াল।",
    },
    examples: { en: "Tin can, drum, water bottle", bn: "টিনের কৌটা, ঢোল, পানির বোতল" },
  },
  {
    id: "cone",
    emoji: "🍦",
    name: { en: "Cone", bn: "শঙ্কু" },
    faces: "2",
    edges: "1",
    vertices: "1",
    color: "#EC7D88",
    desc: {
      en: "A flat circular base that smoothly narrows up to a single pointy tip.",
      bn: "নিচে একটি গোল তল, যা ওপরে গিয়ে একটি সূঁচালো বিন্দুতে মিলেছে।",
    },
    examples: { en: "Ice-cream cone, party hat", bn: "আইসক্রিম কোণ, জন্মদিনের টুপি" },
  },
  {
    id: "pyramid",
    emoji: "🔺",
    name: { en: "Pyramid", bn: "পিরামিড" },
    faces: "5",
    edges: "8",
    vertices: "5",
    color: "#F2C957",
    desc: {
      en: "A square base with four triangle walls that meet at the top peak.",
      bn: "নিচে বর্গাকার তল এবং চারটি ত্রিভুজাকার দেয়াল ওপরে এক চূড়ায় মিলেছে।",
    },
    examples: { en: "Egypt's pyramids, tent", bn: "মিশরের পিরামিড, তাঁবু" },
  },
  {
    id: "prism",
    emoji: "⛺",
    name: { en: "Triangular Prism", bn: "ত্রিভুজ প্রিজম" },
    faces: "5",
    edges: "9",
    vertices: "6",
    color: "#9B8AF0",
    desc: {
      en: "Two triangle ends connected by three rectangular sides.",
      bn: "দুই পাশে দুটি ত্রিভুজ এবং মাঝে তিনটি আয়তাকার তল।",
    },
    examples: { en: "Camping tent, glass prism, roof", bn: "তাঁবু, কাঁচের প্রিজম, বাড়ির চাল" },
  },
  {
    id: "torus",
    emoji: "🍩",
    name: { en: "Torus", bn: "বলয় (ডোনাট)" },
    faces: "1*",
    edges: "0",
    vertices: "0",
    color: "#E87FB3",
    desc: {
      en: "A ring-like 3D shape with a hole right through the middle.",
      bn: "মাঝখানে ছিদ্র থাকা আংটি বা ডোনাটের মতো গোল ৩ডি আকৃতি।",
    },
    examples: { en: "Donut, swim ring, bangle", bn: "ডোনাট, সাঁতারের রিং, চুড়ি" },
  },
];

export function moonPhaseInfo(angleRad: number): {
  name: Bilingual;
  illumination: number;
  emoji: string;
} {
  // Normalize 0..2pi (0 = New Moon between Sun and Earth, pi = Full Moon)
  const norm = (((angleRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2);
  const illumination = Math.round(((1 - Math.cos(norm * Math.PI * 2)) / 2) * 100);
  if (norm < 0.06 || norm >= 0.94)
    return { name: { en: "New Moon", bn: "অমাবস্যা" }, illumination, emoji: "🌑" };
  if (norm < 0.21)
    return { name: { en: "Waxing Crescent", bn: "শুক্ল বাঁকা চাঁদ" }, illumination, emoji: "🌒" };
  if (norm < 0.30)
    return { name: { en: "First Quarter", bn: "প্রথম অর্ধচন্দ্র" }, illumination, emoji: "🌓" };
  if (norm < 0.45)
    return { name: { en: "Waxing Gibbous", bn: "শুক্ল বড় চাঁদ" }, illumination, emoji: "🌔" };
  if (norm < 0.56)
    return { name: { en: "Full Moon", bn: "পূর্ণিমা" }, illumination, emoji: "🌕" };
  if (norm < 0.71)
    return { name: { en: "Waning Gibbous", bn: "কৃষ্ণ বড় চাঁদ" }, illumination, emoji: "🌖" };
  if (norm < 0.80)
    return { name: { en: "Last Quarter", bn: "শেষ অর্ধচন্দ্র" }, illumination, emoji: "🌗" };
  return { name: { en: "Waning Crescent", bn: "কৃষ্ণ বাঁকা চাঁদ" }, illumination, emoji: "🌘" };
}
