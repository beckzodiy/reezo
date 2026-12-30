// Sounds of the Mini App. The English texts are recordings, because Telegram for Android has no
// text-to-speech.

import { useEffect, useState } from "react";
import { getDeviceSettings } from "./deviceSettings";
import { audioUrl } from "./exercises";
import { vibrate, type Vibration } from "./haptics";

const clips = new Map<string, string>(); // address of a recording, and of its loaded copy
const loading = new Map<string, Promise<void>>();
let player: HTMLAudioElement | undefined;
let playing = ""; // address of what is in the player
let context: AudioContext | undefined;
let latest = 0; // number of the newest request, to which older ones give way

const getPlayer = () => (player ??= new Audio());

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

/** Stops at this second, unless something else is played by then. An event only tells the time every quarter of a second */
function stopAt(until: number) {
  const request = latest;
  const audio = getPlayer();
  const timer = setInterval(() => {
    if (request !== latest || audio.ended) return clearInterval(timer);
    if (audio.currentTime < until) return;
    clearInterval(timer);
    audio.pause();
  }, 30);
}

/** Returns false if there is no recording, or no connection to load it. */
async function play(url: string, { speed = 1, delay = 0, from = 0 } = {}): Promise<boolean> {
  const request = ++latest;
  const audio = getPlayer();
  if (!audio.src) audio.load(); // iPhones allow sound from the first tap on, but only if it loads something
  if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
  const isOwn = url.startsWith("blob:"); // a recording that only this page has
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

/** Loads an English text of the course ahead of time, so that it plays at once. */
export const preload = (text: string) => load(audioUrl(text));

/** Reads an English word or sentence of the course aloud. */
export const say = (text: string, options?: { speed?: number; delay?: number }) => play(audioUrl(text), options);

/** Plays a recording that only this page has: the voice of the student, or an answer of Bo'ta AI. */
export const playVoice = (url: string, options?: { speed?: number }) => play(url, options);

export function stopTalking() {
  latest++;
  player?.pause();
}

const isHeard = () => !!player && !player.paused && !player.ended;

/** Whether a recording is heard right now */
export function useIsTalking(): boolean {
  const [isTalking, setTalking] = useState(false);
  useEffect(() => {
    const audio = getPlayer();
    const follow = () => setTalking(isHeard());
    const events = ["playing", "pause", "ended"];
    events.forEach((event) => audio.addEventListener(event, follow));
    return () => events.forEach((event) => audio.removeEventListener(event, follow));
  }, []);
  return isTalking;
}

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

  /** Goes to this second and starts there. It stops at the end, or at another second */
  const playFrom = async (from: number, until?: number) => {
    const speed = isSlow ? SLOW : 1;
    if (playing === url) {
      latest++;
      const audio = getPlayer();
      audio.currentTime = from;
      audio.playbackRate = speed;
      audio.play().catch(() => {});
      if (until) stopAt(until);
      return;
    }
    setStatus("loading");
    setStatus((await play(url, { from, speed })) ? "ready" : "failed");
    if (until) stopAt(until);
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

/** Before the first tap nothing may be heard. Notes from before would all be played at once with it. */
let isTouched = false;
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", () => (isTouched = true), { once: true, capture: true });
  // iPhones only let sound begin inside of a tap. What Bo'ta does is heard a moment later, when it has been loaded
  window.addEventListener("click", () => getDeviceSettings().sound && wake(), { capture: true });
  window.addEventListener("click", preloadEffects, { capture: true, once: true });
}

function wake(): AudioContext | null {
  try {
    context ??= new AudioContext();
    if (context.state !== "running") void context.resume().catch(() => {});
    return context;
  } catch {
    return null; // no sound on this device
  }
}

/** Null if nothing may be heard now */
export function getAudio(): AudioContext | null {
  // Older iPhones do not know `userActivation`
  return getDeviceSettings().sound && (navigator.userActivation?.hasBeenActive ?? isTouched) ? wake() : null;
}

/**
 * The files in public/sfx, see docs/design/sounds.md. scripts/sfx.py makes them. What counts can also be felt: how, and with
 * which of the notes, in seconds
 */
const EFFECTS = {
  right: ["answer-right", "light", 0],
  wrong: ["answer-wrong", "wrong", 0],
  match: ["answer-match"],
  reveal: ["chest-reveal", "medium", 0.44],
  reward: ["reward-item", "medium", 0.2],
  xp: ["reward-xp", "light", 0.22],
  streak: ["streak-up", "medium", 0.54],
  mission: ["mission-done", "medium", 0],
  flip: ["card-flip"],
} satisfies Record<string, [file: string, feel?: Vibration, at?: number]>;
export type Effect = keyof typeof EFFECTS;

/** A sound that comes later than this does not belong to what is seen any more */
const TOO_LATE_MS = 500;
const effects = new Map<Effect, Promise<AudioBuffer | null>>();
/** When each was heard for the last time, so that nothing is played twice at once */
const lastPlayed = new Map<Effect, number>();
let effectsOut: AudioNode | undefined;

function loadEffect(audio: AudioContext, name: Effect): Promise<AudioBuffer | null> {
  let effect = effects.get(name);
  if (!effect) {
    effect = fetch(`/sfx/${EFFECTS[name][0]}.mp3`)
      .then(async (res) => (res.ok ? await audio.decodeAudioData(await res.arrayBuffer()) : null))
      .catch(() => null);
    effects.set(name, effect);
    void effect.then((it) => it ?? effects.delete(name)); // no connection: the next time it is tried again
  }
  return effect;
}

/** All of them pass through this. Where several come together, it keeps them from getting too loud */
function getEffectsOut(audio: AudioContext): AudioNode {
  if (effectsOut?.context === audio) return effectsOut;
  const limiter = audio.createDynamicsCompressor();
  limiter.threshold.value = -9;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.15;
  limiter.connect(audio.destination);
  return (effectsOut = limiter);
}

/** Loads all effects as soon as sound is allowed. Together they are smaller than one picture */
export function preloadEffects() {
  const audio = getAudio();
  if (audio) (Object.keys(EFFECTS) as Effect[]).forEach((name) => void loadEffect(audio, name));
}

/** Plays a short effect, now or after some seconds. A pitch above 1 makes it higher. */
export function playEffect(name: Effect, { pitch = 1, delay = 0 } = {}) {
  const [, feel, at = 0]: readonly [string, Vibration?, number?] = EFFECTS[name];
  if (feel) vibrate(feel, { delay: delay + at });
  const audio = getAudio();
  if (!audio) return;
  const asked = Date.now();
  if (asked + delay * 1000 - (lastPlayed.get(name) ?? 0) < 60) return;
  lastPlayed.set(name, asked + delay * 1000);
  void loadEffect(audio, name).then((effect) => {
    const late = Date.now() - asked;
    if (!effect || late > delay * 1000 + TOO_LATE_MS) return;
    const source = audio.createBufferSource();
    source.buffer = effect;
    source.playbackRate.value = pitch;
    source.connect(getEffectsOut(audio));
    source.start(audio.currentTime + Math.max(0, delay - late / 1000));
  });
}
