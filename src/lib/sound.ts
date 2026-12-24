// Sounds of the Mini App. The voices are recordings, because Telegram for Android has no
// text-to-speech. The short effects are made from notes, so they need no files.

import { useEffect, useState, useSyncExternalStore } from "react";
import { getDeviceSettings } from "./deviceSettings";
import { audioUrl } from "./exercises";
import type { LineId } from "./soniya";

const clips = new Map<string, string>(); // address of a recording, and of its loaded copy
const loading = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let player: HTMLAudioElement | undefined;
let playing = ""; // address of what is in the player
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

function load(url: string): Promise<void> {
  if (clips.has(url)) return Promise.resolve();
  let request = loading.get(url);
  if (!request) {
    request = fetch(url)
      .then(async (res) => {
        if (res.ok) clips.set(url, URL.createObjectURL(await res.blob()));
      })
      .catch(() => {}) // no connection: play() tries again
      .finally(() => loading.delete(url));
    loading.set(url, request);
  }
  return request;
}

/** Returns false if there is no recording, or no connection to load it. */
async function play(url: string, { speed = 1, delay = 0, from = 0 } = {}): Promise<boolean> {
  const request = ++latest;
  const audio = getPlayer();
  if (!audio.src) audio.load(); // iPhones allow sound from the first tap on, but only if it loads something
  if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
  const isOwn = url.startsWith("blob:"); // what the student has recorded
  if (!isOwn && !clips.has(url)) await load(url);
  const clip = isOwn ? url : clips.get(url);
  if (!clip) return false;
  if (request !== latest) return true;
  audio.src = clip;
  audio.playbackRate = speed;
  playing = url;
  if (from) {
    const jump = () => {
      if (request === latest) audio.currentTime = from;
    };
    audio.addEventListener("loadedmetadata", jump, { once: true });
  }
  audio.play().catch(() => {}); // everything also works without sound
  return true;
}

const lineUrl = (line: LineId) => `/soniya/${line}.mp3`;

/** Loads an English text of the course ahead of time, so that it plays at once. */
export const preload = (text: string) => load(audioUrl(text));

/** Reads an English word or sentence of the course aloud. */
export const say = (text: string, options?: { speed?: number; delay?: number }) => play(audioUrl(text), options);

/** Plays what the student has just recorded. It never leaves the phone. */
export const playVoice = (url: string) => play(url);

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

const isHeard = () => !!player && !player.paused && !player.ended;

/** Whether a voice is heard right now, so that Soniya can move her mouth. */
export const useIsTalking = () => useSyncExternalStore(subscribe, isHeard, () => false);

// ─── Long recordings of texts and conversations ───

const SLOW = 0.75;

/** A recording that can be heard from any second on, and more slowly */
export function useClip(url: string) {
  const [place, setPlace] = useState({ time: 0, isPlaying: false });
  const [status, setStatus] = useState<"ready" | "loading" | "failed">("ready");
  const [isSlow, setSlow] = useState(false);

  useEffect(() => {
    const audio = getPlayer();
    const follow = () =>
      setPlace((old) =>
        playing === url ? { time: audio.currentTime, isPlaying: isHeard() } : { ...old, isPlaying: false }
      );
    const events = ["timeupdate", "playing", "pause", "ended"];
    events.forEach((event) => audio.addEventListener(event, follow));
    void load(url);
    return () => events.forEach((event) => audio.removeEventListener(event, follow));
  }, [url]);

  /** Goes to this second and starts there */
  const playFrom = async (from: number) => {
    const speed = isSlow ? SLOW : 1;
    if (playing === url) {
      latest++;
      const audio = getPlayer();
      audio.currentTime = from;
      audio.playbackRate = speed;
      return void audio.play().catch(() => {});
    }
    setStatus("loading");
    setStatus((await play(url, { from, speed })) ? "ready" : "failed");
  };
  return {
    ...place,
    status,
    isSlow,
    playFrom,
    toggleSpeed: () => {
      setSlow(!isSlow);
      if (place.isPlaying) getPlayer().playbackRate = isSlow ? 1 : SLOW;
    },
  };
}

// ─── Effects ───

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

/** Before the first tap nothing may be heard. Notes from before would all be played at once with it. */
let isTouched = false;
if (typeof window !== "undefined") window.addEventListener("pointerdown", () => (isTouched = true), { once: true, capture: true });

/** Plays a short effect. A pitch above 1 makes it higher. */
export function playEffect(name: keyof typeof EFFECTS, pitch = 1) {
  // Older iPhones do not know `userActivation`
  if (!getDeviceSettings().sound || !(navigator.userActivation?.hasBeenActive ?? isTouched)) return;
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
