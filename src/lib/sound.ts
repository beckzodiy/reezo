// Sounds of the course. English comes from recordings in public/course, because Telegram for Android
// has no text-to-speech. The short effects are made from notes, so they need no files.

import { audioUrl } from "./exercises";

const clips = new Map<string, string>(); // English text and the address of its loaded recording
let player: HTMLAudioElement | undefined;
let context: AudioContext | undefined;
let latest = 0; // number of the newest request, to which older ones give way

/** Loads a recording ahead of time, so that it plays at once. */
export async function preload(text: string) {
  if (clips.has(text)) return;
  try {
    const res = await fetch(audioUrl(text));
    if (res.ok) clips.set(text, URL.createObjectURL(await res.blob()));
  } catch {
    // No connection: say() tries again
  }
}

/** Reads an English word or sentence of the course aloud. */
export async function say(text: string, { speed = 1, delay = 0 } = {}) {
  const request = ++latest;
  if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
  if (!clips.has(text)) await preload(text);
  const clip = clips.get(text);
  if (!clip || request !== latest) return;
  player ??= new Audio();
  player.src = clip;
  player.playbackRate = speed;
  player.play().catch(() => {}); // the exercise also works without sound
}

export function stopTalking() {
  latest++;
  player?.pause();
}

/** iPhones play sound only after a tap, so call this in one before the first automatic say(). */
export function unlockSound() {
  player ??= new Audio();
  player.load();
}

const EFFECTS = {
  match: [784],
  right: [659, 988],
  wrong: [294, 220],
  done: [523, 659, 784, 1047],
};

export function playEffect(name: keyof typeof EFFECTS) {
  try {
    const audio = (context ??= new AudioContext());
    void audio.resume();
    EFFECTS[name].forEach((frequency, i) => {
      const start = audio.currentTime + i * 0.1;
      const note = audio.createOscillator();
      const volume = audio.createGain();
      note.type = "triangle";
      note.frequency.value = frequency;
      volume.gain.setValueAtTime(0, start);
      volume.gain.linearRampToValueAtTime(0.14, start + 0.015);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
      note.connect(volume).connect(audio.destination);
      note.start(start);
      note.stop(start + 0.32);
    });
  } catch {
    // No sound on this device
  }
}
