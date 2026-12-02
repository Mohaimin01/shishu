# Seed Garden — design and contributing

A short daily game where children learn **languages, science and arts**. Built to help children learn,
keep their attention calm, and stop playing by themselves — not to maximise screen time.

## What makes it work (and what we refuse to do)
| Principle | How |
|---|---|
| **Recall beats re-reading** | New words are shown with the answer first, then the child must *recall* them later in the same round. |
| **Spacing builds memory** | A plant only grows when an item is remembered *after a gap* (SM-2 schedule). Asking again the same day never grows it, so cramming can't win. A tree takes about 12 days of real remembering. |
| **Mistakes are safe** | No red X, no lost seeds. A friendly alien says the answer aloud, the child taps it, the word returns once. |
| **Seeds follow learning** | +1 for each right recall, +1 more for remembering something from an earlier day. Teaching, practice and retries earn nothing: nothing to farm. |
| **Calm focus** | One question per screen, no timer, no scrolling. Options appear after a short pause, so there's no reflex tapping. Reduced-motion is respected. |
| **It ends** | Rounds are 8 questions; the garden *rests* after 3 rounds a day (parents can change 1–5). No streaks, no daily-login rewards, no leaderboards, no random loot. |
| **Privacy** | Progress stays on the device. Nothing is uploaded. |

The engine is `packages/core/src/garden.ts` (pure, tested); the screens are `apps/web/components/garden/`.

## Add science or arts questions (no coding)
Edit `content-packs/quiz/science.json` or `arts.json`. One entry:

```json
{ "id": "sci-bees", "emoji": "🐝", "level": 1,
  "q":   { "bn": "মৌমাছি আমাদের কী দেয়?", "en": "What do bees give us?" },
  "a":   { "bn": "মধু", "en": "Honey" },
  "d":   { "bn": ["দুধ", "ডিম", "রেশম"], "en": ["Milk", "Eggs", "Silk"] },
  "why": { "bn": "মৌমাছি ফুলের রস দিয়ে মধু বানায়।", "en": "Bees make honey from flower nectar." } }
```
Rules (CI checks them): both languages complete, ≥3 different wrong answers, the answer is not among them,
a kind explanation that never blames, `level` 1 (easiest) to 3. Easier questions are asked first.
Keep wrong answers *plausible but clearly wrong*, and facts accurate for ages 5–10.

## Languages
Words come from the Word Rows lists (`content-packs/lexicon`, see [WORDS.md](./WORDS.md)). Add `"concept": "emoji"`
to `lexicon/emoji.json` for concrete things so children get a picture with the word.
