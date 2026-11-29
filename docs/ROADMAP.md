# Roadmap & positions

Where Shishu is going, and the decisions behind it.

## Layer 1 shipped (Nov 2026) — the lexicon grows 4× ("the big vision" pass)

The engine was starving on content: 81 meanings is a first-month; a real multilingual life needs
hundreds. Layer 1 quadruples the corpus, all of it CI-checked:

- **300 meanings** (was 81) — ranks 82–300 added as a pedagogical ladder: family/body/food/motion
  verbs first (the story cast), then home, animals, nature, colors and opposites, then feelings,
  time, places, transport, work and the number run to twenty and a hundred.
- **Every one of the 14 bundled languages carries all 300 meanings** (~4,200 word cells plus
  romanisations and dialect notes) — the whole table is a complete first-year vocabulary.
- **English words carry Bengali-letter spellings** (as the first learner needs) for every new row.
- **Story Rows grew five reading levels** — rank caps 30/60/120/200/300 — and 27 new stories
  (45 total in en/bn/es), each word still CI-checked to open a real row.
- **Reading engine fixes** — multi-word inflection forms ("রান্না করে" → cook) now actually match
  as phrases, as the design promised; and the review activity log records the day a review
  happened, not the day the store was touched.
- The honest next layers (P0 from the board): dose engine v2 (family clustering), World Walk
  scene, multilingual passport; then listening comprehension at scale and sentence mining.

## Shipped from the 8-app comparison (Nov 2026)

A competitive pass over eight rival apps turned into shipped features — each one kept inside the
"celebration, never pressure" and "zero server" rules:

- **Garden badges** — five quiet visitors (🦋 7-day streak via bestStreak · 🐝 50 rows · 🐦 one meaning
  across 5 languages · 🌈 a word learned in every chosen language · ✨ returned after a week away).
  They arrive once and never expire; the home and Word Rows screens greet them.
- **Review queue + stats** — the SM-2 engine in `@shishu/core` is finally wired to a learner. Marking
  a row learned puts every non-empty cell in the queue (`conceptId|lang`); a new **Review** tab grades
  again / hard / good / easy and every honest rating earns a seed. A stats bar shows due now, started,
  mastered (3+ good reviews), per-language progress and a 14-day activity strip.
- **Anki export** — **Print → 🃏 Anki deck (CSV)**: front = the learner's own language, back = the other
  languages with the English meaning. The table leaves the app; no lock-in.
- **Story Rows (graded reading)** — 45 hand-written mini-stories in English, Bengali and Spanish whose
  every word is CI-checked to open a real row, across five levels (rank caps 30/60/120/200/300).
  A new **Read** tab: tap a word to see the whole row; "I read it ✓" feeds the story's words to the queue.
- **Garden map + report-a-word** — `concepts.tsv` grew a fixed nine-theme column; a new **Map** tab
  clusters the learned words by theme. Every table row carries a ⚠ button that opens a pre-filled
  GitHub issue, so fixing a wrong word is one tap for a grown-up.
- **Cloud save scaffold** — `lib/cloudSync.ts` detects Google Play Games / Game Center at runtime and,
  when a provider exists, saves a snapshot that is a backup file **minus family voice recordings**
  (voices never leave the device). On web (and until the native plugins ship — see
  [PLAY-STORE.md](PLAY-STORE.md) §6) the UI says so honestly and points at the backup file.
- **Release fix** — the APK workflow now runs `npx cap sync android` before building, so a release APK
  carries the exact web build of its tag instead of stale (or empty) assets.

## Progress tracking: local-first, forever

**Today:** everything (learning progress, minutes, Word Rows knowledge, garden seeds/streaks, family
voice recordings, downloaded packs) lives on this device. Nothing is uploaded; there is no server.
Moving devices works through **Grown-ups → Backup & restore** — one file you control.

**Why:** children's apps should not need accounts. A 4-year-old cannot consent to data collection,
and a server is a liability (costs, breaches, jurisdiction). We stay simple on purpose.

### The third-party sign-in question (Google Play Games / Game Center)

Requested and understood — "let people opt in to a user id through Google Play Games or Game Center,
so *their* platform holds the profile and our server still tracks nothing."

- **Android (Play Games Services):** feasible without our own server. The Capacitor shell
  (`apps/web/android`) can add the `@codetrix-studio/capacitor-google-play-games` plugin; sign-in
  returns a stable player id + server-side auth code. Progress sync would then use
  **Play Games Saved Games** (1–3 MB snapshot — enough for our JSON snapshot) stored on Google's
  infrastructure, not ours. Requirements before this can ship: a Play Console listing, the app's
  SHA-1 fingerprint registered, and the games SDK metadata. Roughly a focused week of native work.
- **iOS (Game Center):** similar via the native GameKit plugin (Capacitor or a wrapper app).
- **Web:** a real Google sign-in **needs a server** (the OAuth token exchange cannot be done in a
  static site). We will not add a server for this. Web users get the backup file instead.
- **Default stays local.** Sign-in would be strictly opt-in, in the grown-ups area, and never gates
  any content. A child without an account loses nothing.

Until then: the backup file is the honest, zero-infrastructure answer, and it works on every platform.

## Learning 20 languages

The Word Rows method scales to as many languages as a learner chooses (columns split across printed
sheets; study shows one row across all chosen languages). A "20 languages in a month" pace means
~3 rows/day per language family cluster — see the board review for the honest dose plan. The app
supports the ambition; the review documents what realistic expectations look like.

## Content growth

- More bundled languages: every one is one JSON pack + one lexicon TSV (see [CONTRIBUTING.md](../CONTRIBUTING.md)).
- ~~Dakuten kana~~ — **shipped v0.5.0**: the Japanese pack carries all 25 dakuten/handakuten sounds
  in both hiragana and katakana (142 letters, was 92).
- Tamil/Hangul alphabets, and more scripts in the tracing/colouring set — waiting on native
  contributors (a new script needs a native hand, per the board's “never invent a word” rule).
- Recorded native audio per letter and word (`audioUrl` fields are ready and waiting for files).
- Illustrations: the `image` field is live in the schema — PRs drop in without code changes.

## Engineering backlog (P0)

- ~~Dose engine v2 (family-clustering aware)~~ — **shipped v0.4.0**: `@shishu/core` dose module clusters
  the learner's languages by family, picks the next unlearned meanings by rank, and rotates the
  family that holds the day's audio emphasis; the Study tab shows the plan with the honest note
  (the app seeds vocabulary, the environment grows it).
- ~~World Walk scene~~ — **shipped v0.4.0**: the nine garden themes become stops on a village walk;
  every learned word waits at its stop and, when tapped, says hello in each chosen language, native
  language first. Unlearned meanings are a quiet "friends to meet" count — an invitation, never a to-do list.
- ~~Multilingual passport~~ — **shipped v0.4.0**: a printable passport — one stamp per chosen language
  (meanings heard, mastered after three good reviews, stories to read), the garden line, and the
  widest single meaning carried across languages.
- ~~First-run family-word picker~~ — **shipped v0.5.0**: Grown-ups → “Family words · বাড়ির শব্দ” picks
  which variant YOUR house says (পানি/জল/বারি); the chosen word leads every activity and the
  others stay, named softly, never corrected (settings v3).
- ~~Bengali UI strings complete in Parent dashboard~~ — **shipped v0.5.0**: every grown-ups label
  is now bilingual English · বাংলা, including the co-play tips and the no-ads note, plus the
  cheap-Android TTS hint the board logged as a risk.
- ~~Play listing copy + Bengali side-load guide~~ — **shipped v0.5.0**: final listing copy in
  [PLAY-STORE.md](PLAY-STORE.md) §1a and the fully-Bengali side-load guide
  [INSTALL-BN.md](INSTALL-BN.md) (PWA-first, APK path, Play-Protect steps, TTS fix).
- Remaining (needs the owner's hands, not code): $25 Play Console fee + 20-tester closed test,
  screenshots and the demo video, a signed AAB keystore.

## Layer 3 — listening & production practice

- **Listening drills — shipped v0.6.0**: the Listen tab in Word Rows speaks a target-language
  word (device TTS today, `audioUrl` recordings when they exist) and the learner picks the
  meaning in their own language. Two-strike rule, first-try hits feed the SM-2 queue and earn a
  seed. First slice of Layer 3 — sentence mining (cloze from the graded stories) is next.
- **Grown-up front door — shipped v0.6.0**: first run asks who is learning — a grown-up lands
  straight in Word Rows (study · listen · review · read), the little-ones home stays untouched
  one link away. The app no longer presents itself as only a child's playroom.
