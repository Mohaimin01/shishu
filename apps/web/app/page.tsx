"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { assetPath } from "@/lib/paths";
import { useSettings, type LastActivity } from "@/store";
import { useGamify } from "@/lib/gamify";
import { useWords } from "@/lib/wordsStore";
import { useBadges } from "@/lib/badgesStore";
import BadgeLine from "@/components/words/BadgeLine";/** First-run choice: who is learning on this device? Decides which home the app opens with. */
function LearnerGate({ onChoose }: { onChoose: (who: "child" | "grownup") => void }) {
  return (
    <div className="flex flex-col gap-3 w-full max-w-xs">
      <p className="text-center text-sm text-muted -mb-1">Who is learning today?</p>
      <button
        onClick={() => onChoose("grownup")}
        className="bg-primary text-white rounded-3xl px-6 py-4 text-lg font-semibold text-center min-h-[56px] flex items-center justify-center active:scale-[0.98] transition duration-gentle hover:bg-[#4F7064]"
      >
        I&rsquo;m learning languages myself
      </button>
      <button
        onClick={() => onChoose("child")}
        className="bg-surface text-text ring-1 ring-primary/30 rounded-3xl px-6 py-4 text-lg font-semibold text-center min-h-[56px] flex items-center justify-center active:scale-[0.98] transition duration-gentle hover:shadow"
      >
        I&rsquo;m learning with my little one
      </button>
    </div>
  );
}

/** One-tap resume (board P0): the 4-year-old's first screen action. */
function ContinueChip() {
  // Never read persisted state during the first render (server HTML would not match).
  // Read after mount, then stay live via subscribe — no arbitrary timeout needed.
  const [last, setLast] = useState<LastActivity>(null);
  useEffect(() => {
    const read = () => setLast(useSettings.getState().lastActivity);
    read();
    return useSettings.subscribe(read);
  }, []);
  if (!last) return null;
  return (
    <Link
      href={`/play?lang=${last.lang}&stage=${last.stage}&type=${last.type}&item=${last.itemId}`}
      className="bg-surface text-text ring-1 ring-primary/30 rounded-3xl px-6 py-4 text-lg font-semibold text-center min-h-[56px] flex items-center justify-center active:scale-[0.98] transition duration-gentle hover:shadow"
    >
      ▶ Continue
    </Link>
  );
}

/** A quiet line of celebration under the buttons — only shows once there is something to celebrate. */
function SeedLine() {
  const [g, setG] = useState<{ xp: number; streak: number }>({ xp: 0, streak: 0 });
  useEffect(() => {
    const read = () => {
      const s = useGamify.getState();
      setG({ xp: s.xp, streak: s.streak });
    };
    read();
    return useGamify.subscribe(read);
  }, []);
  if (g.xp === 0) return null;
  return (
    <p className="text-sm text-muted text-center" role="status">
      <span aria-hidden>🌱</span> {g.xp} seeds
      {g.streak > 1 && (
        <>
          <span aria-hidden> · 🔥</span> {g.streak}-day streak
        </>
      )}
    </p>
  );
}
export default function Home() {
  // who is learning: undefined = first run (choose once), then the home matches the learner
  const [learner, setLearner] = useState<"child" | "grownup" | undefined>(undefined);
  useEffect(() => {
    const read = () => setLearner(useSettings.getState().learner);
    read();
    return useSettings.subscribe(read);
  }, []);
  const choose = (who: "child" | "grownup") => useSettings.getState().set({ learner: who });

  // greet any badge visitor the light way: streak + welcome-back live here; the words page
  // runs the full check (rows, widest row, rainbow) once the lexicon is loaded
  useEffect(() => {
    const gm = useGamify.getState();
    const w = useWords.getState();
    useBadges.getState().sync({
      bestStreak: gm.bestStreak,
      gapDays: gm.gapDays,
      rowsLearned: w.known.length,
      widestRowLangs: 0,
      langsSelected: 0,
      langsLearned: 0,
    });
  }, []);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-12 gap-8">
      <div className="text-center space-y-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export with unoptimized images */}
        <img
          src={assetPath("/icons/icon-192.png")}
          alt=""
          aria-hidden
          width={96}
          height={96}
          className="mx-auto rounded-3xl shadow-sm"
        />
        <h1 className="text-4xl font-bold text-text tracking-tight">shishu</h1>
        <p className="text-muted text-lg">
          {learner === "grownup" ? "One meaning · many languages · one app." : "Learn gently. Grow together."}
        </p>
      </div>

      {learner === undefined && <LearnerGate onChoose={choose} />}

      {learner === "grownup" ? (
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <ContinueChip />
          <Link href="/words" className="bg-primary text-white rounded-3xl px-6 py-4 text-lg font-semibold text-center min-h-[56px] flex items-center justify-center active:scale-[0.98] transition duration-gentle hover:bg-[#4F7064]">
            Word Rows · study my languages
          </Link>
          <Link href="/explore" className="bg-surface text-text ring-1 ring-primary/30 rounded-3xl px-6 py-4 text-lg font-semibold text-center min-h-[56px] flex items-center justify-center active:scale-[0.98] transition duration-gentle hover:shadow">
            🪐 Wonder Shelf · 3D study
          </Link>
          <Link
            href="/parent"
            className="text-center text-muted underline-offset-4 hover:underline px-6 py-2 min-h-[48px] flex items-center justify-center"
          >
            Settings &amp; backup
          </Link>
          <button
            onClick={() => choose("child")}
            className="text-xs text-muted underline-offset-4 hover:underline py-2 min-h-[48px]"
          >
            learning with a little one? →
          </button>
        </div>
      ) : learner === "child" ? (
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <ContinueChip />
          <Link href="/learn" className="bg-primary text-white rounded-3xl px-6 py-4 text-lg font-semibold text-center min-h-[56px] flex items-center justify-center active:scale-[0.98] transition duration-gentle hover:bg-[#4F7064]">
            Start learning
          </Link>
          <Link href="/garden" className="bg-[#1a2150] text-white rounded-3xl px-6 py-4 text-lg font-semibold text-center min-h-[56px] flex items-center justify-center active:scale-[0.98] transition duration-gentle hover:shadow">
            🌱 Seed Garden · বীজের বাগান
          </Link>
          <Link href="/explore" className="bg-[#E9EFEA] text-[#2B433B] ring-1 ring-primary/30 rounded-3xl px-6 py-4 text-lg font-semibold text-center min-h-[56px] flex items-center justify-center active:scale-[0.98] transition duration-gentle hover:shadow">
            🪐 Wonder Shelf · বিস্ময়ের ঝুলি
          </Link>
          <Link
            href="/words"
            className="bg-surface text-text ring-1 ring-primary/30 rounded-3xl px-6 py-4 text-lg font-semibold text-center min-h-[56px] flex items-center justify-center active:scale-[0.98] transition duration-gentle hover:shadow"
          >
            Word Rows · older kids &amp; adults
          </Link>
          <Link
            href="/parent"
            className="text-center text-muted underline-offset-4 hover:underline px-6 py-4 min-h-[48px] flex items-center justify-center"
          >
            For grown-ups
          </Link>
          <button
            onClick={() => choose("grownup")}
            className="text-xs text-muted underline-offset-4 hover:underline py-2 min-h-[32px]"
          >
            learning for yourself? →
          </button>
        </div>
      ) : null}

      <SeedLine />

      <BadgeLine />

      <p className="text-sm text-muted mt-8 text-center">
        Free &amp; open source · No ads · Works offline
        <br />
        {learner === "grownup"
          ? "14 languages · 300 meanings · spaced repetition · listening drills"
          : "English · বাংলা · हिन्दी · اردو · العربية · and 9 more — trace their letters in every one"}
      </p>
    </main>
  );
}
