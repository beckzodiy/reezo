// Sounds of the Mini App. The voices are recordings, because Telegram for Android has no
// text-to-speech. The short effects are made from notes, so they need no files.

import { useSyncExternalStore } from "react";
import { getDeviceSettings } from "./deviceSettings";
import { audioUrl } from "./exercises";
import type { LineId } from "./soniya";

const clips = new Map<string, string>(); // address of a recording, and of its loaded copy
const listeners = new Set<() => void>();
let player: HTMLAudioElement | undefined;
let context: AudioContext | undefined;
let latest = 0; // number of the newest request, to which older ones give way

function getPlayer(): HTMLAudioElement {
  if (player) return player;
  player = new Audio();
  for (const event of ["playing", "pause", "ended"]) {
    player.addEventListener(event, () => listeners.forEach((listener) => listener()));
  }
  return player;
}

async function load(url: string) {
  if (clips.has(url)) return;
  try {
    const res = await fetch(url);
    if (res.ok) clips.set(url, URL.createObjectURL(await res.blob()));
  } catch {
    // No connection: play() tries again
  }
}

async function play(url: string, { speed = 1, delay = 0 } = {}) {
  const request = ++latest;
  const audio = getPlayer();
  if (!audio.src) audio.load(); // iPhones allow sound from the first tap on, but only if it loads something
  if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
  if (!clips.has(url)) await load(url);
  const clip = clips.get(url);
  if (!clip || request !== latest) return;
  audio.src = clip;
  audio.playbackRate = speed;
  audio.play().catch(() => {}); // everything also works without sound
}

const lineUrl = (line: LineId) => `/soniya/${line}.mp3`;

/** Loads an English text of the course ahead of time, so that it plays at once. */
export const preload = (text: string) => load(audioUrl(text));

/** Reads an English word or sentence of the course aloud. */
export const say = (text: string, options?: { speed?: number; delay?: number }) => play(audioUrl(text), options);

export const preloadLine = (line: LineId) => load(lineUrl(line));

/** Lets Soniya say one of her lines, unless the student has switched the sound off. */
export async function speak(line: LineId, options?: { delay?: number }) {
  if (getDeviceSettings().sound) await play(lineUrl(line), options);
}

export function stopTalking() {
  latest++;
  player?.pause();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether a voice is heard right now, so that Soniya can move her mouth. */
export const useIsTalking = () =>
  useSyncExternalStore(subscribe, () => !!player && !player.paused && !player.ended, () => false);

/** Frequencies in hertz, played one after another */
const EFFECTS = {
  match: { notes: [784] },
  right: { notes: [659, 988] },
  wrong: { notes: [294, 220] },
  done: { notes: [523, 659, 784, 1047] },
  grow: { notes: [392, 523, 659, 784, 1047], step: 0.13 },
  /** Soniya is an alarm clock, so this is how she cheers */
  bells: { notes: Array.from({ length: 16 }, (_, i) => (i % 2 ? 1760 : 2217)), step: 0.045, volume: 0.05 },
};

/** Plays a short effect. A pitch above 1 makes it higher. */
export function playEffect(name: keyof typeof EFFECTS, pitch = 1) {
  if (!getDeviceSettings().sound) return;
  const { notes, step = 0.1, volume: loudness = 0.14 }: { notes: number[]; step?: number; volume?: number } = EFFECTS[name];
  try {
    const audio = (context ??= new AudioContext());
    void audio.resume();
    notes.forEach((frequency, i) => {
      const start = audio.currentTime + i * step;
      const note = audio.createOscillator();
      const volume = audio.createGain();
      note.type = "triangle";
      note.frequency.value = frequency * pitch;
      volume.gain.setValueAtTime(0, start);
      volume.gain.linearRampToValueAtTime(loudness, start + 0.015);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
      note.connect(volume).connect(audio.destination);
      note.start(start);
      note.stop(start + 0.32);
    });
  } catch {
    // No sound on this device
  }
}
