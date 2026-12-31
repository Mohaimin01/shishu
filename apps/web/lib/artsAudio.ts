"use client";

import { chime, pop, speak } from "@/lib/audio";
import type { DrumTrackId, InstrumentId } from "@/lib/artsData";
import { useSettings } from "@/store";

export const MAX_ARTS_AUDIO_GAIN = 0.18;

let cachedCtx: AudioContext | null = null;
let cachedCtor: unknown = null;
const noiseBufferByCtx = new WeakMap<AudioContext, AudioBuffer>();

function isSoundEnabled(): boolean {
  try {
    return useSettings.getState().sound !== false;
  } catch {
    return true;
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!cachedCtx || cachedCtor !== AC || cachedCtx.state === "closed") {
    cachedCtx = new AC();
    cachedCtor = AC;
  }
  if (cachedCtx.state === "suspended" && typeof cachedCtx.resume === "function") {
    void cachedCtx.resume();
  }
  return cachedCtx;
}

/**
 * Caches a single reusable white-noise AudioBuffer per AudioContext instance
 * so snare and hi-hat hits never allocate new buffers on every step.
 */
function getNoiseBuffer(c: AudioContext): AudioBuffer | null {
  const existing = noiseBufferByCtx.get(c);
  if (existing) return existing;
  if (typeof c.createBuffer !== "function") return null;

  const sampleRate = c.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * 0.25));
  const buffer = c.createBuffer(1, length, sampleRate);
  if (typeof buffer.getChannelData === "function") {
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  noiseBufferByCtx.set(c, buffer);
  return buffer;
}

/**
 * Plays a gentle synthesized pitched note for the selected instrument.
 * Safe no-op in SSR/jsdom or when settings.sound === false.
 * Peak gain is strictly capped at <= 0.18.
 */
export function playInstrumentNote(
  freq: number,
  instrument: InstrumentId = "xylophone",
  duration = 0.45,
): void {
  if (!isSoundEnabled()) return;
  if (!Number.isFinite(freq) || freq <= 0) return;
  const c = getAudioContext();
  if (!c || typeof c.createOscillator !== "function" || typeof c.createGain !== "function") {
    return;
  }

  const now = c.currentTime ?? 0;
  const dur = Number.isFinite(duration) && duration > 0.05 ? duration : 0.45;

  const osc = c.createOscillator();
  const gain = c.createGain();
  const peak =
    instrument === "synth"
      ? 0.12
      : instrument === "flute"
        ? 0.14
        : instrument === "kalimba"
          ? 0.15
          : 0.16;

  osc.type =
    instrument === "xylophone"
      ? "triangle"
      : instrument === "synth"
        ? "sawtooth"
        : "sine";
  osc.frequency.value = freq;

  gain.gain.value = 0.0001;
  if (typeof gain.gain.setValueAtTime === "function") {
    gain.gain.setValueAtTime(0.0001, now);
  }
  if (typeof gain.gain.exponentialRampToValueAtTime === "function") {
    const attack = instrument === "flute" ? 0.06 : 0.015;
    gain.gain.exponentialRampToValueAtTime(Math.min(MAX_ARTS_AUDIO_GAIN, peak), now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  }

  if (instrument === "synth" && typeof c.createBiquadFilter === "function") {
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = Math.min(2400, freq * 3.5);
    osc.connect(filter);
    filter.connect(gain);
  } else {
    osc.connect(gain);
  }

  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + dur + 0.04);
}

/**
 * Plays a gentle synthesized drum hit (`kick`, `snare`, `hihat`, `clave`).
 * Reuses a single cached white-noise AudioBuffer per AudioContext.
 */
export function playDrumHit(track: DrumTrackId): void {
  if (!isSoundEnabled()) return;
  const c = getAudioContext();
  if (!c || typeof c.createGain !== "function") return;
  const now = c.currentTime ?? 0;

  if (track === "kick") {
    if (typeof c.createOscillator !== "function") return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.value = 140;
    if (typeof osc.frequency.exponentialRampToValueAtTime === "function") {
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.16);
    }
    gain.gain.value = 0.0001;
    if (typeof gain.gain.exponentialRampToValueAtTime === "function") {
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    }
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.24);
    return;
  }

  if (track === "clave") {
    if (typeof c.createOscillator !== "function") return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "triangle";
    osc.frequency.value = 1150;
    gain.gain.value = 0.0001;
    if (typeof gain.gain.exponentialRampToValueAtTime === "function") {
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    }
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.09);
    return;
  }

  // Snare & Hi-Hat reuse the single cached white-noise AudioBuffer
  const noiseBuf = getNoiseBuffer(c);
  if (noiseBuf && typeof c.createBufferSource === "function") {
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const gain = c.createGain();
    const peak = track === "snare" ? 0.12 : 0.09;
    const decay = track === "snare" ? 0.15 : 0.06;

    gain.gain.value = 0.0001;
    if (typeof gain.gain.exponentialRampToValueAtTime === "function") {
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    }

    if (typeof c.createBiquadFilter === "function") {
      const filter = c.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = track === "snare" ? 900 : 5200;
      src.connect(filter);
      filter.connect(gain);
    } else {
      src.connect(gain);
    }
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + decay + 0.02);
  }

  if (track === "snare" && typeof c.createOscillator === "function") {
    const bodyOsc = c.createOscillator();
    const bodyGain = c.createGain();
    bodyOsc.type = "triangle";
    bodyOsc.frequency.value = 185;
    bodyGain.gain.value = 0.0001;
    if (typeof bodyGain.gain.exponentialRampToValueAtTime === "function") {
      bodyGain.gain.exponentialRampToValueAtTime(0.05, now + 0.008);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    }
    bodyOsc.connect(bodyGain);
    bodyGain.connect(c.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.12);
  }
}

/** Sound-gated tap pop wrapper around `@/lib/audio`. */
export function playSoundPop(): void {
  if (!isSoundEnabled()) return;
  pop();
}

/** Sound-gated chime wrapper around `@/lib/audio`. */
export function playSoundChime(success = true): void {
  if (!isSoundEnabled()) return;
  chime(success);
}

/** Sound-gated TTS wrapper around `@/lib/audio`. */
export function speakIfEnabled(text: string, lang: string): boolean {
  if (!isSoundEnabled()) return false;
  return speak(text, lang);
}
