"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import GardenParent from "@/components/garden/GardenParent";
import { useSettings, weeklyTargetFor } from "@/store";
import { useGamify, levelOf } from "@/lib/gamify";
import { applyBackup, buildBackup, downloadBackup, parseBackup } from "@/lib/backup";
import {
  cloudLoad, cloudSave, cloudSignIn, cloudSignOut, detectCloudProvider, makeCloudSnapshot,
  PROVIDER_LABEL, validateCloudSnapshot, type CloudProvider, type CloudUser,
} from "@/lib/cloudSync";
import { packs, LANGS } from "@/lib/packs";
import { fontClassForText } from "@/lib/script";
import { langProgress } from "@/lib/progress";
import { db, laneMinutesLast7, todayMinutes } from "@/lib/db";
import { downloadedPacks, fetchAndStashPack, removePack } from "@/lib/online-packs";
import { playWordAudio, familyKey } from "@/lib/wordaudio";
import { speakOrPlay } from "@/lib/audio";
import { resolveBundled } from "@/lib/activities";
import { STAGE_ORDER, STAGE_AGES, type Stage } from "@shishu/core";
import type { LanguagePack, WordItem } from "@shishu/content-schema";

const CO_PLAY = [
  "Say the letter sound together out loud, then clap once. (আওয়াজ মিলিয়ে বল, তারপর একবার হাততালি।)",
  "Ask 'what color next?' and let them choose from the palette. (‘এরপর কোন রঙ?’ — বাচ্চাকে পছন্দ করতে দিন।)",
  "After coloring a letter, write it with a finger in the air too. (অক্ষর রঙ করার পরে হাত নাড়িয়ে বাতাসে আঁকুন।)",
  "Find the real thing at home — a glass of water, an apple — and say the word twice. (বাড়ির আসল জিনিস খুঁজুন — এক গ্লাস পানি, একটা আপেল — শব্দটা দু'বার বলুন।)",
  "Count stairs or toes while counting numbers on screen. (স্ক্রিনে সংখ্যা গোনার সময় সিঁড়ি বা আঙুল গুনুন।)",
];

function dayMinutes(m: number): string {
  return `${Math.round(m)} min`;
}

export default function ParentPage() {
  const s = useSettings();
  const [ready, setReady] = useState(false);
  const [minutes, setMinutes] = useState(0);
  const [tip, setTip] = useState(0);
  const [laneRows, setLaneRows] = useState<{ code: string; name: string; tried: number; solid: number; wk: number; target: number }[]>([]);
  const [dlPacks, setDlPacks] = useState<LanguagePack[]>([]);
  const [packUrl, setPackUrl] = useState("");
  const [packMsg, setPackMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [backupMsg, setBackupMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const backupFileRef = useRef<HTMLInputElement>(null);

  // cloud sync (Play Games / Game Center) — honest about what the current platform can do
  const [cloud, setCloud] = useState<CloudProvider | null>(null);
  const [cloudUser, setCloudUser] = useState<CloudUser | null>(null);
  const [cloudMsg, setCloudMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => { setCloud(detectCloudProvider()); }, []);

  const activeCodes = s.activeLangs;

  // garden stats — the child's celebration ledger (local-only, zustand persist)
  const g = useGamify();
  const lv = levelOf(g.xp);

  // "Use it today" — one word to bring into family life (stable per day)
  const useToday = useMemo(() => {
    const primary = packets()[activeCodes[0]] ?? packs.en;
    if (primary.words.length === 0) return null;
    const d = new Date();
    const dayIdx = d.getFullYear() * 1000 + (d.getMonth() + 1) * 40 + d.getDate();
    const w = primary.words[dayIdx % primary.words.length];
    const mirrors = activeCodes
      .filter((c) => c !== activeCodes[0])
      .map((c) => (packets()[c] ?? dlPacks.find((p) => p.code === c))?.words.find((x) => x.conceptId === w.conceptId)?.label)
      .filter(Boolean) as string[];
    // a daily phrase to carry the word into real family talk
    const shortPhrases = primary.phrases.filter((ph) => (ph.tokens ?? ph.text.split(/\s+/)).length <= 3);
    const ph = shortPhrases.length > 0 ? shortPhrases[dayIdx % shortPhrases.length] : null;
    return {
      id: w.conceptId || w.id,
      label: w.label,
      audioUrl: w.audioUrl,
      emoji: w.emoji ?? "🌱",
      mirrors,
      phrase: ph ? { id: ph.id, text: ph.text, audioUrl: ph.audioUrl } : null,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, activeCodes.join(","), dlPacks]);

  function packets() {
    return packs as unknown as Record<string, LanguagePack>;
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      const childId = useSettings.getState().childId || "anon";
      const rows = await Promise.all(
        activeCodes.map(async (code, i) => {
          const p = packets()[code] ?? dlPacks.find((x) => x.code === code);
          const st = await langProgress(childId, code);
          const wk = await laneMinutesLast7(code);
          return {
            code,
            name: s.laneNames[code] ?? p?.nativeName ?? code,
            tried: st.touched,
            solid: st.mastered,
            wk,
            target: weeklyTargetFor(i),
          };
        }),
      );
      const [min] = await Promise.all([todayMinutes()]);
      const dl = await downloadedPacks();
      if (!alive) return;
      setLaneRows(rows);
      setMinutes(min);
      setDlPacks(dl);
      setReady(true);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.activeLangs.join(","), s.childId]);

  const rotateTip = () => setTip((t) => (t + 1) % CO_PLAY.length);

  // family word choices: concept tables (any active lane) with 2+ variants of the same language
  const familyChoices = useMemo(() => {
    const out: { conceptId: string; emoji: string; choices: { label: string; region?: string }[] }[] = [];
    for (const code of activeCodes) {
      const p = packets()[code] ?? dlPacks.find((x) => x.code === code);
      if (!p) continue;
      for (const t of p.conceptTables) {
        if (out.some((o) => o.conceptId === t.conceptId)) continue;
        const byLang = new Map<string, typeof t.variants>();
        for (const v of t.variants) {
          const list = byLang.get(v.lang) ?? [];
          list.push(v);
          byLang.set(v.lang, list);
        }
        for (const [, list] of byLang) {
          if (list.length >= 2 && !out.some((o) => o.conceptId === t.conceptId)) {
            const w = p.words.find((x) => x.conceptId === t.conceptId);
            out.push({
              conceptId: t.conceptId,
              emoji: w?.emoji ?? "💬",
              choices: list.map((v) => ({ label: v.label, region: v.region })),
            });
          }
        }
      }
    }
    return out;
  }, [activeCodes.join(","), dlPacks]);

  const addLane = (code: string) => {
    if (activeCodes.includes(code)) return;
    useSettings.getState().set({ activeLangs: [...activeCodes, code] });
  };

  const dropPack = async (code: string) => {
    await removePack(code);
    const dl = await downloadedPacks();
    setDlPacks(dl);
    useSettings.getState().set({ activeLangs: activeCodes.filter((c) => c !== code) });
  };

const downloadPack = async () => {
    setPackMsg(null);
    try {
      const pack = await fetchAndStashPack(packUrl);
      setPackUrl("");
      setPackMsg({ ok: true, text: `${pack.nativeName} pack verified & saved offline ✓` });
      setDlPacks(await downloadedPacks());
    } catch (e) {
      setPackMsg({ ok: false, text: `Could not load that pack: ${e instanceof Error ? e.message : String(e)}` });
    }
  };

  // ---------- Family voices (local-only recordings) ----------
  const childIdNow = s.childId || "anon";
  const [voiceLane, setVoiceLane] = useState<string>(activeCodes[0] ?? "en");
  const [recItem, setRecItem] = useState<string | null>(null);
  const [recorded, setRecorded] = useState<Set<string>>(new Set());
  const [voiceMsg, setVoiceMsg] = useState<string | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const pendingRef = useRef<{ id: string; item: WordItem } | null>(null);

  const lanePack = (code: string): LanguagePack | undefined =>
    resolveBundled(code) ?? dlPacks.find((x) => x.code === code);

  const loadRecorded = async () => {
    try {
      const rows = await db.familyaudio.toArray();
      setRecorded(new Set(rows.map((r) => r.key)));
    } catch { /* fresh db */ }
  };

  useEffect(() => { void loadRecorded(); }, []);

  const startVoiceRec = async (item: WordItem) => {
    if (voiceMsg) setVoiceMsg(null);
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setVoiceMsg("Voice recording is not available in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      pendingRef.current = { id: item.conceptId || item.id, item };
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => { void saveVoiceTake(rec); };
      mediaRef.current = rec;
      rec.start();
      setRecItem(item.conceptId || item.id);
      setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 5000);
    } catch {
      setVoiceMsg("Microphone unavailable — allow mic access in the browser first.");
    }
  };

  const saveVoiceTake = async (rec: MediaRecorder) => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
    const pend = pendingRef.current;
    setRecItem(null);
    if (!pend || blob.size === 0) return;
    const key = familyKey(childIdNow, voiceLane, pend.id);
    try {
      await db.familyaudio.put({ key, blob, updatedAt: Date.now() });
      setRecorded((prev) => new Set(prev).add(key));
      // instant playback so the grown-up hears the take
      const url = URL.createObjectURL(blob);
      const a = new Audio(url);
      a.onended = () => URL.revokeObjectURL(url);
      a.onerror = () => URL.revokeObjectURL(url);
      void a.play().catch(() => URL.revokeObjectURL(url));
      setVoiceMsg(`✓ "${pend.item.label}" saved — it now plays in every activity`);
      loadRecorded();
    } catch {
      setVoiceMsg("Could not save the recording (storage full?).");
    }
  };

  const stopVoiceRec = () => {
    if (mediaRef.current?.state === "recording") mediaRef.current.stop();
  };

  const previewVoice = (item: WordItem) => {
    void playWordAudio(childIdNow, voiceLane, item.conceptId || item.id, item.label, item.audioUrl);
  };

  const deleteVoice = async (item: WordItem) => {
    await db.familyaudio.delete(familyKey(childIdNow, voiceLane, item.conceptId || item.id));
    loadRecorded();
    setVoiceMsg(`Removed your voice for ${item.label} — device voice takes over`);
  };

  const clearData = async () => {
    const msg = "সব শেখার প্রগ্রেস মুছে ফেলবেন?\nClear all learning progress on this device?";
    if (typeof window !== "undefined" && !window.confirm(msg)) return;
    await db.progress.clear();
    await db.sessions.clear();
    await db.lanelog.clear();
    await db.familyaudio.clear();
    window.location.reload();
  };

  const textClass = (s: string) => fontClassForText(s);

  const phrase = useToday?.phrase ?? null;

  return (
    <main className="min-h-screen px-5 pb-16">
      <header className="flex items-center justify-between pt-4 pb-3">
        <Link
          href="/"
          className="w-12 h-12 rounded-2xl bg-surface shadow-sm flex items-center justify-center text-xl text-text active:scale-95 transition duration-gentle"
          aria-label="back home"
        >
          ←
        </Link>
        <h1 className="text-lg font-bold">Grown-ups</h1>
        <div className="w-12" aria-hidden />
      </header>

      <div className="max-w-[560px] mx-auto flex flex-col gap-5">
        {/* Per-language progress — qualitative tiers, no guilt numbers */}
        <section className="card">
          <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-3">
            Progress <span className="font-bengali font-normal">· অগ্রগতি</span>
          </h2>
          {ready ? (
            <ul className="flex flex-col gap-3">
              {laneRows.map((r) => (
                <li key={r.code} className="flex items-center justify-between gap-3">
                  <span className={`font-semibold ${textClass(r.name)}`}>{r.name}</span>
                  <span className="flex items-center gap-4 text-sm">
                    <span><span className="font-bold">{r.tried}</span> <span className="text-muted">tried · চেষ্টা</span></span>
                    <span><span className="font-bold">{r.solid}</span> <span className="text-muted">solid · পারা হয়েছে</span></span>
                    {s.showMinutes && (
                      <span className={`text-xs ${r.wk >= r.target ? "text-success" : "text-muted"}`}>
                        {dayMinutes(r.wk)}/{r.target}w
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Loading…</p>
          )}
          {ready && (
            <p className="text-xs text-muted mt-3">
              Dose guide: home language daily, others lighter — the app plants seeds, your home waters them.
              <span className="font-bengali"> অ্যাপটি শুধু বীজ; ঘরের ভাষা হলো মাটি।</span>
            </p>
          )}
          {activeCodes.includes("bn") && (
            <p className="text-xs text-muted mt-2">
              <span aria-hidden>🔊</span> No Bangla sounds? Install a Bangla voice: phone Settings →
              Text-to-speech → add বাংলা. <span className="font-bengali">উচ্চারণ শুনতে না পেলে ফোনের সেটিংসে Text-to-speech-এ বাংলা ভয়েস যোগ করুন।</span>
            </p>
          )}
        </section>

        {s.showMinutes && (
          <section className="card" aria-label="learning minutes today">
            <p className="text-sm text-muted">Learning minutes so far today <span className="font-bengali">· আজকের শেখার সময়</span></p>
            <p className="text-2xl font-bold">{Math.round(minutes)}</p>
          </section>
        )}

        {/* Garden — the child's gentle celebration stats, visible to grown-ups */}
        <GardenParent />

        <section className="card" aria-label="garden progress">
          <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-3">
            Garden <span className="font-bengali font-normal">· বাগান</span>
          </h2>
          <div className="flex items-center gap-4">
            <span aria-hidden className="text-4xl">{lv.level.emoji}</span>
            <div>
              <p className="text-xl font-bold">{lv.level.name} <span className="text-sm text-muted font-normal">level</span></p>
              <p className="text-sm text-muted">
                <span aria-hidden>🌱</span> {g.xp} seeds
                {lv.next ? ` · next: ${lv.next.name} at ${lv.next.at}` : " · garden complete 🎉"}
              </p>
            </div>
          </div>
          {g.streak > 0 && (
            <p className="text-sm mt-3">
              <span aria-hidden>🔥</span> {g.streak}-day streak <span className="text-muted">(best {g.bestStreak})</span>
            </p>
          )}
          <p className="text-xs text-muted mt-2">
            Seeds and streaks are celebration, never pressure — nothing expires, nothing is lost.
          </p>
        </section>

        {/* Cloud save — progress travels through the platform's own trusted sign-in, never a Shishu server.
            Family voice recordings never leave the device, not even inside a snapshot. */}
        <section className="card" aria-label="cloud save">
          <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-2">
            Cloud save <span className="font-bengali font-normal">· ক্লাউড</span>
          </h2>
          {cloud ? (
            <p className="text-xs text-muted mb-3">
              This device offers <strong>{PROVIDER_LABEL[cloud]}</strong> — progress can ride on the
              sign-in you already trust. Family voice recordings never leave this device.
            </p>
          ) : (
            <p className="text-xs text-muted mb-3">
              Cloud save through Google Play Games / Game Center arrives with the native app
              (see docs/PLAY-STORE.md). On this device, the backup file below does the same job
              without any account — nothing leaves your hands.
            </p>
          )}
          {cloud && !cloudUser && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={async () => {
                  setCloudMsg(null);
                  try {
                    const u = await cloudSignIn(cloud);
                    setCloudUser(u);
                    setCloudMsg({ ok: true, text: `Signed in as ${u.displayName}. Save now to put a copy in ${PROVIDER_LABEL[cloud]} cloud save.` });
                  } catch (err) {
                    setCloudMsg({ ok: false, text: err instanceof Error ? err.message : "Could not sign in." });
                  }
                }}
                className="min-h-[48px] px-5 rounded-2xl bg-primary text-white font-semibold active:scale-95 transition duration-gentle"
              >
                Sign in with {PROVIDER_LABEL[cloud]}
              </button>
            </div>
          )}
          {cloud && cloudUser && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={async () => {
                  setCloudMsg(null);
                  try {
                    const b = await buildBackup();
                    const snap = makeCloudSnapshot(b);
                    await cloudSave(cloud, cloudUser, snap);
                    setCloudMsg({ ok: true, text: "Saved ✓ (without family voice recordings — they stay on this device)." });
                  } catch (err) {
                    setCloudMsg({ ok: false, text: err instanceof Error ? err.message : "Could not save." });
                  }
                }}
                className="min-h-[48px] px-5 rounded-2xl bg-primary text-white font-semibold active:scale-95 transition duration-gentle"
              >
                ☁ Save progress
              </button>
              <button
                onClick={async () => {
                  setCloudMsg(null);
                  try {
                    const snap = await cloudLoad(cloud, cloudUser);
                    const restored = await applyBackup(validateCloudSnapshot(snap));
                    setCloudMsg({ ok: true, text: `Restored: ${restored.join(" · ")}. Reloading…` });
                    setTimeout(() => window.location.reload(), 1200);
                  } catch (err) {
                    setCloudMsg({ ok: false, text: err instanceof Error ? err.message : "Could not restore." });
                  }
                }}
                className="min-h-[48px] px-5 rounded-2xl bg-bg ring-1 ring-text/10 active:scale-95 transition duration-gentle"
              >
                ⬆ Restore from cloud
              </button>
              <button
                onClick={async () => {
                  try { await cloudSignOut(cloud); } catch { /* already signed out */ }
                  setCloudUser(null);
                  setCloudMsg({ ok: true, text: "Signed out — nothing was deleted, the device keeps everything." });
                }}
                className="min-h-[48px] px-5 rounded-2xl bg-bg ring-1 ring-text/10 active:scale-95 transition duration-gentle"
              >
                Sign out
              </button>
            </div>
          )}
          {cloudMsg && (
            <p role="status" className={`text-sm mt-2 ${cloudMsg.ok ? "text-success" : "text-danger"}`}>{cloudMsg.text}</p>
          )}
        </section>

        {/* Backup & restore — no accounts, no server: progress travels in one file you control */}
        <section className="card" aria-label="backup and restore">
          <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-2">
            Backup &amp; restore <span className="font-bengali font-normal">· ব্যাকআপ</span>
          </h2>
          <p className="text-xs text-muted mb-3">
            No accounts, no server: everything stays on this device. Save one file and carry it to a
            new phone — the garden, learned words, and family voices come with it.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={async () => {
                setBackupMsg(null);
                try {
                  const b = await buildBackup();
                  downloadBackup(b);
                  setBackupMsg({ ok: true, text: "Backup file saved ✓ Keep it somewhere safe (email it to yourself)." });
                } catch {
                  setBackupMsg({ ok: false, text: "Could not read this device's data to build the file." });
                }
              }}
              className="min-h-[48px] px-5 rounded-2xl bg-primary text-white font-semibold active:scale-95 transition duration-gentle"
            >
              ⬇ Save my progress file
            </button>
            <input
              ref={backupFileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                setBackupMsg(null);
                if (!f) return;
                try {
                  const b = parseBackup(JSON.parse(await f.text()));
                  const restored = await applyBackup(b);
                  setBackupMsg({
                    ok: true,
                    text: restored.length ? `Restored: ${restored.join(" · ")}. Reloading…` : "Backup restored (it was empty). Reloading…",
                  });
                  setTimeout(() => window.location.reload(), 1200);
                } catch (err) {
                  setBackupMsg({ ok: false, text: err instanceof Error ? err.message : "Could not restore that file." });
                }
              }}
            />
            <button
              onClick={() => backupFileRef.current?.click()}
              className="min-h-[48px] px-5 rounded-2xl bg-bg ring-1 ring-text/10 active:scale-95 transition duration-gentle"
            >
              ⬆ Restore from file
            </button>
          </div>
          {backupMsg && (
            <p role="status" className={`text-sm mt-2 ${backupMsg.ok ? "text-success" : "text-danger"}`}>{backupMsg.text}</p>
          )}
        </section>

        {/* Use it today — the bridge card that carries learning into family life */}
        {ready && useToday && (
          <section className="card">
            <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-2">
              Use it today <span className="font-bengali font-normal">· আজ বলুন</span>
            </h2>
            <p className="text-2xl font-bold">
              <span aria-hidden className="align-middle">{useToday.emoji }</span>{" "}
              <span className={textClass(useToday.label)}>{useToday.label}</span>{" "}
              <button
                onClick={() => void playWordAudio(childIdNow, activeCodes[0], useToday.id, useToday.label, useToday.audioUrl)}
                className="align-middle text-xl text-primary ml-1"
                aria-label={`speak ${useToday.label}`}
              >
                🔊
              </button>
            </p>
            {useToday.mirrors.length > 0 && (
              <p className="text-sm text-muted mt-1">
                <span className="font-bengali">এটাকে আরেক বাড়িতে বলে: </span>{useToday.mirrors.join(" · ")}
              </p>
            )}
            {phrase && (
              <p className="text-base mt-2 flex items-center gap-2">
                <span className="text-muted text-xs uppercase tracking-wide">In a sentence <span className="font-bengali normal-case">· বাক্যে</span></span>
                <span className={`font-semibold ${textClass(phrase.text)}`}>{phrase.text}</span>
                <button
                  onClick={() => speakOrPlay(phrase.text, activeCodes[0], phrase.audioUrl)}
                  className="text-primary"
                  aria-label={`speak the sentence ${phrase.text}`}
                >
                  🔊
                </button>
              </p>
            )}
            <p className="text-xs text-muted mt-2">Bring it into a meal or bath time — twice, warmly.</p>
          </section>
        )}

        {/* Settings */}
        <section className="card">
          <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-3">Play nicely <span className="font-bengali font-normal">· সেটিংস</span></h2>

          <div className="flex items-center justify-between py-2">
            <span id="lbl-sound" className="text-base">Sounds <span className="font-bengali text-muted">· শব্দ</span></span>
            <button
              role="switch"
              aria-checked={s.sound}
              aria-labelledby="lbl-sound"
              onClick={() => s.set({ sound: !s.sound })}
              className={`w-14 h-9 rounded-full transition duration-gentle ${s.sound ? "bg-primary" : "bg-text/20"} relative`}
            >
              <span className={`absolute top-1 w-7 h-7 rounded-full bg-white transition-all duration-gentle ${s.sound ? "left-6" : "left-1"}`} />
            </button>
          </div>

          <div className="flex items-center justify-between py-2">
            <span id="lbl-min" className="text-base">Show learning minutes <span className="font-bengali text-muted">· সময় দেখান</span></span>
            <button
              role="switch"
              aria-checked={s.showMinutes}
              aria-labelledby="lbl-min"
              onClick={() => s.set({ showMinutes: !s.showMinutes })}
              className={`w-14 h-9 rounded-full transition duration-gentle ${s.showMinutes ? "bg-primary" : "bg-text/20"} relative`}
            >
              <span className={`absolute top-1 w-7 h-7 rounded-full bg-white transition-all duration-gentle ${s.showMinutes ? "left-6" : "left-1"}`} />
            </button>
          </div>

          <div className="py-2">
            <span className="text-base block mb-2">Child age <span className="font-bengali text-muted">· সন্তানের বয়স</span></span>
            <div className="flex gap-2 flex-wrap">
              {[2, 3, 4, 5, 6, 8, 10].map((a) => (
                <button
                  key={a}
                  onClick={() => {
                    const st: Stage = STAGE_ORDER.find((st) => a >= STAGE_AGES[st][0] && a <= STAGE_AGES[st][1]) ?? "tween";
                    s.set({ age: a, stage: st });
                  }}
                  className={`px-4 min-h-[48px] rounded-2xl transition duration-gentle ${
                    s.age === a ? "bg-primary text-white" : "bg-bg text-text ring-1 ring-text/10"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted mt-1">Stage suggests — nothing is locked. <span className="font-bengali">কোনো কিছু বন্ধ হয় না।</span></p>
          </div>

          <div className="py-2">
            <label htmlFor="cap" className="text-base block">Optional break reminder <span className="font-bengali text-muted">· বিরতির মনে করিয়ে দেওয়া</span></label>
            <input
              id="cap"
              type="range"
              min={0}
              max={45}
              step={5}
              value={s.capMin}
              onChange={(e) => s.set({ capMin: Number(e.target.value) })}
              className="w-full accent-primary"
              aria-describedby="cap-help"
            />
            <p id="cap-help" className="text-xs text-muted">
              {s.capMin === 0 ? "Unlimited play (recommended)" : `${s.capMin} minutes, then a gentle stretch reminder`}
            </p>
          </div>

          {/* Language lanes (languages as people — rename family lanes) */}
          <div className="py-2">
            <span className="text-base block mb-2">Language lanes <span className="font-bengali text-muted">· ভাষা</span></span>
            <div className="flex flex-col gap-2">
              {activeCodes.map((code, i) => {
                const p = packets()[code] ?? dlPacks.find((x) => x.code === code);
                return (
                  <div key={code} className="flex items-center gap-2">
                    <span className="text-xs text-muted w-16">{i === 0 ? "home" : `#${i + 1}`}</span>
                    <input
                      className="flex-1 min-h-[48px] px-3 rounded-2xl bg-bg ring-1 ring-text/10 text-base"
                      value={s.laneNames[code] ?? p?.nativeName ?? code}
                      onChange={(e) => s.set({ laneNames: { ...s.laneNames, [code]: e.target.value } })}
                      aria-label={`name for ${code} lane`}
                      maxLength={24}
                    />
                    {!packs[code] && <button onClick={() => dropPack(code)} className="text-danger text-sm px-2" aria-label={`remove ${code}`}>✕</button>}
                  </div>
                );
              })}
            </div>
            {/* every bundled language is one tap away — a language belongs to a person */}
            <div className="pt-3">
              <p className="text-xs text-muted mb-2">
                Add a language ({LANGS.length} bundled · যে ভাষা ঘরে বলো, সেটিই যোগ করো)
              </p>
              <div className="flex flex-wrap gap-2">
                {LANGS.filter((l) => !activeCodes.includes(l.code)).map((l) => (
                  <button
                    key={l.code}
                    onClick={() => addLane(l.code)}
                    className="px-3 min-h-[44px] rounded-2xl bg-bg text-text text-sm ring-1 ring-text/10 active:scale-95 transition duration-gentle"
                    aria-label={`add ${l.nativeName} as a lane`}
                  >
                    <span className={textClass(l.nativeName)}>{l.nativeName}</span>
                    <span aria-hidden className="text-muted"> +</span>
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted mt-1">Try মা&apos;s ভাষা, Baba&apos;s — a language belongs to a person. First lane is the home language.</p>
          </div>

          <button onClick={clearData} className="text-sm text-danger underline underline-offset-4 py-3">
            Erase progress on this device <span className="font-bengali">· সব মুছুন</span>
          </button>
        </section>

        {/* Family voices — মা's own voice beats any device voice */}
        <section className="card">
          <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-2">
            Family voices <span className="font-bengali font-normal">· কণ্ঠ</span>
          </h2>
          <p className="text-xs text-muted mb-3">
            Record the words in your family&apos;s voice. They play in every activity before the device voice —
            and stay on this device only. <span className="font-bengali">মা&apos;s কণ্ঠ সবচেয়ে ভালো।</span>
          </p>

          <div className="flex gap-2 pb-3 flex-wrap">
            {activeCodes.map((code) => {
              const label = s.laneNames[code] ?? lanePack(code)?.nativeName ?? code;
              return (
                <button
                  key={code}
                  onClick={() => setVoiceLane(code)}
                  className={`px-3 min-h-[44px] rounded-2xl text-sm transition duration-gentle ${textClass(label)} ${
                    voiceLane === code ? "bg-primary text-white" : "bg-bg text-text ring-1 ring-text/10"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(lanePack(voiceLane)?.words ?? []).map((w) => {
              const id = w.conceptId || w.id;
              const key = familyKey(childIdNow, voiceLane, id);
              const isRec = recItem === id;
              return (
                <div key={w.id} className="flex items-center justify-between gap-1 bg-bg rounded-2xl px-2 py-1.5">
                  <span className="text-sm truncate">
                    <span aria-hidden>{w.emoji}</span>{" "}
                    <span className={textClass(w.label)}>{w.label}</span>
                    {recorded.has(key) && <span aria-label="has family voice"> ✓</span>}
                  </span>
                  <span className="flex items-center">
                    <button
                      onClick={() => (isRec ? stopVoiceRec() : startVoiceRec(w))}
                      className={`w-9 h-9 rounded-full text-sm ${isRec ? "bg-danger text-white animate-pulse" : "bg-surface text-text shadow-sm"}`}
                      aria-label={isRec ? `stop recording ${w.label}` : `record ${w.label} in your voice`}
                    >
                      {isRec ? "■" : "●"}
                    </button>
                    <button onClick={() => previewVoice(w)} className="w-9 h-9 rounded-full text-sm" aria-label={`play ${w.label}`}>
                      ▶
                    </button>
                    {recorded.has(key) && (
                      <button onClick={() => deleteVoice(w)} className="w-7 h-9 text-danger text-xs" aria-label={`delete family voice for ${w.label}`}>
                        ✕
                      </button>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
          {recItem !== null && (
            <p role="status" className="text-sm text-primary mt-2">◉ recording… tap ■ when done (max 5 s)</p>
          )}
          {voiceMsg && (
            <p role="status" className={`text-sm mt-2 ${voiceMsg.startsWith("✓") ? "text-success" : "text-muted"}`}>{voiceMsg}</p>
          )}
        </section>

        {/* Family words — which word YOUR house says; identity is the default, others stay respected */}
        {familyChoices.length > 0 && (
          <section className="card">
            <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-2">
              Family words <span className="font-bengali font-normal">· বাড়ির শব্দ</span>
            </h2>
            <p className="text-xs text-muted mb-3">
              Some words have more than one home. Pick the one your family says — it leads everywhere;
              the others stay, named softly, never corrected.
              <span className="font-bengali"> আপনাদের বাড়ির শব্দটি বেছে নিন — বাকিগুলোও থাকবে, সম্মানের সাথে।</span>
            </p>
            <ul className="flex flex-col gap-3">
              {familyChoices.map(({ conceptId, emoji, choices }) => (
                <li key={conceptId} className="bg-bg rounded-2xl px-3 py-2">
                  <span className="text-sm font-semibold"><span aria-hidden>{emoji}</span> {conceptId}</span>
                  <div className="flex flex-wrap gap-2 mt-2" role="radiogroup" aria-label={`family word for ${conceptId}`}>
                    {choices.map((v) => (
                      <button
                        key={v.label}
                        role="radio"
                        aria-checked={s.familyWords[conceptId] === v.label}
                        onClick={() => s.set({ familyWords: { ...s.familyWords, [conceptId]: v.label } })}
                        className={`px-3 min-h-[44px] rounded-2xl text-sm transition duration-gentle ${textClass(v.label)} ${
                          s.familyWords[conceptId] === v.label
                            ? "bg-primary text-white"
                            : "bg-surface text-text ring-1 ring-text/10"
                        }`}
                      >
                        {v.label}
                        {v.region && <span className={`text-xs ml-1 ${s.familyWords[conceptId] === v.label ? "text-white/80" : "text-muted"}`}>{v.region}</span>}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Community packs — parent-gated downloads, offline after save */}
        <section className="card">
          <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-3">Community language packs <span className="font-bengali font-normal">· কমিউনিটি প্যাক</span></h2>
          <p className="text-xs text-muted mb-2">
            Paste a pack URL (https://…pack.json). It&apos;s checked, saved on this device, and works offline after. No accounts, nothing uploaded.
            <span className="font-bengali"> লিংক দিন — প্যাকটি ফোনেই থাকবে, অফলাইনেও চলবে।</span>
          </p>
          <div className="flex gap-2">
            <input
              className="flex-1 min-h-[48px] px-3 rounded-2xl bg-bg ring-1 ring-text/10 text-sm"
              placeholder="https://example.com/shishu/pack.json"
              value={packUrl}
              onChange={(e) => setPackUrl(e.target.value)}
              aria-label="pack URL"
              inputMode="url"
            />
            <button onClick={downloadPack} className="bg-primary text-white px-4 rounded-2xl min-h-[48px] active:scale-95 transition duration-gentle">
              Add
            </button>
          </div>
          {packMsg && (
            <p role="status" className={`text-sm mt-2 ${packMsg.ok ? "text-success" : "text-danger"}`}>{packMsg.text}</p>
          )}
          {dlPacks.length > 0 && (
            <ul className="mt-3 flex flex-col gap-2">
              {dlPacks.map((p) => (
                <li key={p.code} className="flex items-center justify-between gap-2 bg-bg rounded-2xl px-3 py-2">
                  <span className={textClass(p.nativeName)}>{p.nativeName}</span>
                  {activeCodes.includes(p.code) ? (
                    <span className="text-xs text-muted">in your lanes ✓</span>
                  ) : (
                    <button onClick={() => addLane(p.code)} className="text-primary text-sm underline underline-offset-4">add as lane</button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2 className="text-sm text-muted uppercase tracking-wide font-semibold mb-2">Play together <span className="font-bengali font-normal">· একসাথে</span></h2>
          <p className="text-base">{CO_PLAY[tip]}</p>
          <button onClick={rotateTip} className="mt-3 text-sm text-primary underline underline-offset-4">
            another idea <span className="font-bengali">· আরেকটা পরামর্শ</span>
          </button>
        </section>

        <section className="text-xs text-muted leading-relaxed">
          <p className="mb-1 font-semibold text-text">Why no ads? <span className="font-bengali font-normal">· বিজ্ঞাপন কেন নেই?</span></p>
          <p>
            Shishu is free, open source, and funded by donations. No AdSense, no auto ads. Sponsor messages
            (only if someone contacts us directly) show after a level ends — never on top of play.
            <span className="font-bengali"> অ্যাপটি সম্পূর্ণ বিনামূল্যে — কোনো বিজ্ঞাপন নেই, কখনোই নয়।</span>
          </p>
          <p className="mt-2">Progress stays on this device unless you choose to sync. No accounts required. <span className="font-bengali">অগ্রগতি এই ফোনেই থাকে — অ্যাকাউন্ট লাগে না।</span></p>
          <p className="mt-2">Want to add your language? Read <span className="font-mono">docs/PACKS.md</span> in the repo — one JSON file per language. <span className="font-bengali">নিজের ভাষা যোগ করতে চান? একটি JSON ফাইলই যথেষ্ট।</span></p>
        </section>
      </div>
    </main>
  );
}
