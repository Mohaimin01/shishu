"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { dayKey, gardenPlants, roundsLeft, summarize, type CardState, type Item, type ScriptId, type Subject } from "@shishu/core";
import { hasVoice, voicesReady } from "@/lib/audio";
import { loadLanguageItems, loadQuizItems, loadStates } from "@/lib/gardenData";
import { useGarden } from "@/lib/gardenStore";
import { t } from "@/lib/gardenI18n";
import { loadCatalogue, type LangMeta } from "@/lib/lexicon";
import GardenHome from "@/components/garden/GardenHome";
import Round from "@/components/garden/Round";

export default function GardenPage() {
  const g = useGarden();
  const [metas, setMetas] = useState<LangMeta[]>([]);
  const [byKind, setByKind] = useState<Record<Subject, Item[]>>({ language: [], science: [], arts: [] });
  const [states, setStates] = useState<Record<string, CardState>>({});
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [round, setRound] = useState<Subject | null>(null);
  const [tick, setTick] = useState(0);
  const [roundId, setRoundId] = useState(0); // a round is identified by when it STARTED, never by saved totals
  const [canHear, setCanHear] = useState(false);

  const readable: ScriptId[] = g.native === "bn" ? ["bengali", "latin"] : ["latin"];

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await voicesReady();
        const [cat, st, sci, art] = await Promise.all([
          loadCatalogue(), loadStates(), loadQuizItems("science", g.uiLang), loadQuizItems("arts", g.uiLang),
        ]);
        const lang = await loadLanguageItems(g.native, g.target, readable);
        if (!alive) return;
        setMetas(cat.metas);
        setStates(st);
        setByKind({ language: lang, science: sci, arts: art });
        setCanHear(hasVoice(g.target));
        setReady(true);
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => { alive = false; };
    // readable derives from native
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.uiLang, g.target, g.native]);

  const all = useMemo(() => [...byKind.language, ...byKind.science, ...byKind.arts], [byKind]);
  const summary = useMemo(() => summarize(all, states), [all, states, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const plants = useMemo(() => gardenPlants(all, states), [all, states, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const today = dayKey();
  const left = roundsLeft(g.day, today, g.roundsPerDay);

  const onFinish = useCallback((seeds: number) => { g.finishRound(seeds); setTick((n) => n + 1); }, [g]);

  if (error) {
    return <main className="fixed inset-0 sky flex items-center justify-center p-6 text-center font-bengali"><p>{t("quizNeed", g.uiLang)}<br /><span className="text-xs opacity-60">{error}</span></p></main>;
  }
  if (!ready) {
    return <main className="fixed inset-0 sky flex items-center justify-center font-bengali" role="status"><p className="text-xl">🌱 {t("loading", g.uiLang)}</p></main>;
  }
  if (round) {
    return (
      <Round
        key={`${round}-${roundId}`}
        subject={round}
        items={byKind[round]}
        states={states}
        uiLang={g.uiLang}
        canHear={round === "language" && canHear}
        baseSeeds={g.seeds}
        onFinish={onFinish}
        onExit={() => { setRound(null); setTick((n) => n + 1); }}
      />
    );
  }
  return (
    <GardenHome
      uiLang={g.uiLang}
      setUiLang={(l) => g.set({ uiLang: l })}
      seeds={g.seeds}
      summary={summary}
      plants={plants}
      roundsLeft={left}
      roundsMax={g.roundsPerDay}
      unlimitedPlay={g.unlimitedPlay}
      onPlay={(s) => { setRoundId((n) => n + 1); setRound(s); }}
      metas={metas}
      native={g.native}
      target={g.target}
      setTarget={(c) => g.set({ target: c })}
      voiceNote={!canHear}
    />
  );
}
