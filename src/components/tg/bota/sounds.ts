// What is heard while Bo'ta moves. scripts/bota/sounds.py makes the files

import { getDeviceSettings } from "@/lib/deviceSettings";
import { getAudio } from "@/lib/sound";
import { getAddress, type Move } from "./moves";

const files = new Map<Move, Promise<ArrayBuffer | null>>();
/** What is heard now */
let heard: { source: AudioBufferSourceNode; volume: GainNode } | undefined;
let latest = 0; // number of the newest request, to which older ones give way

function load(move: Move): Promise<ArrayBuffer | null> {
  let file = files.get(move);
  if (!file) {
    file = fetch(getAddress(move, ".mp3"))
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null);
    files.set(move, file);
    void file.then((it) => it ?? files.delete(move)); // no connection: the next time it is tried again
  }
  return file;
}

/** Loads the sound of a movement ahead of time, unless the student wants no sounds. */
export function preloadSound(move: Move) {
  if (getDeviceSettings().sound) void load(move);
}

/** Plays the sound of a movement. Only one of them is heard at a time. */
export async function playSound(move: Move) {
  const audio = getAudio();
  if (!audio) return;
  const request = ++latest;
  const file = await load(move);
  // Unpacking takes the file away, so it gets a copy
  const sound = file && (await audio.decodeAudioData(file.slice(0)).catch(() => null));
  if (!sound || request !== latest) return;
  stopSound();
  const source = audio.createBufferSource();
  const volume = audio.createGain();
  source.buffer = sound;
  source.connect(volume).connect(audio.destination);
  source.start();
  heard = { source, volume };
}

export function stopSound() {
  latest++;
  if (!heard) return;
  const { source, volume } = heard;
  const now = volume.context.currentTime;
  volume.gain.setTargetAtTime(0, now, 0.03); // without a click
  source.stop(now + 0.2);
  heard = undefined;
}
