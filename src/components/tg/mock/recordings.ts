// The recordings of the mock exam. They are encrypted, because everybody can see the files of this project. The key only
// comes when the exam begins, so all of it can be loaded before without anybody hearing it.

const loaded = new Map<string, ArrayBuffer>();
const TRIES = 4;

async function download(name: string, onPart: (part: number) => void): Promise<ArrayBuffer> {
  const res = await fetch(`/mock/${name}`);
  if (!res.ok || !res.body) throw new Error("no recording");
  const all = Number(res.headers.get("content-length")) || 0;
  const reader = res.body.getReader();
  const pieces: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    pieces.push(value);
    length += value.length;
    if (all) onPart(Math.min(1, length / all));
  }
  return new Blob(pieces as BlobPart[]).arrayBuffer();
}

/** Loads all files, one after another. A bad connection gets a few tries. `onProgress` gets 0 to 1 */
export async function loadRecordings(names: string[], onProgress: (part: number) => void = () => {}): Promise<void> {
  for (const [i, name] of Array.from(names.entries())) {
    for (let n = 1; !loaded.has(name); n++) {
      try {
        loaded.set(name, await download(name, (part) => onProgress((i + part) / names.length)));
      } catch (error) {
        if (n === TRIES) throw error;
        await new Promise((resolve) => setTimeout(resolve, n * 1500));
      }
    }
    onProgress((i + 1) / names.length);
  }
}

/** Puts the files together to one recording and returns its address */
export async function openRecordings(names: string[], secret: string): Promise<string> {
  await loadRecordings(names);
  const bytes = new Uint8Array(secret.match(/../g)!.map((pair) => parseInt(pair, 16)));
  const key = await crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["decrypt"]);
  const parts = await Promise.all(
    names.map((name) => {
      const file = loaded.get(name)!;
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: file.slice(0, 12) }, key, file.slice(12));
    })
  );
  // All of them have the same number of bits for a second, so they can simply stand one after another
  return URL.createObjectURL(new Blob(parts, { type: "audio/mpeg" }));
}

let player: HTMLAudioElement | undefined;
/** The only player of the exam. iPhones let it go on by itself after the first tap has started it */
export const getExamPlayer = () => (player ??= new Audio());

const SILENCE = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==";

/** To be called by a tap, before something plays by itself */
export function unlockExamPlayer() {
  const audio = getExamPlayer();
  if (!audio.paused) return;
  audio.src = SILENCE;
  void audio.play().catch(() => {});
}

export function stopExamPlayer() {
  player?.pause();
}

/** Plays from one second to another. Resolves when that is over, and rejects if the phone wants a tap first */
export async function playPart(url: string, from: number, to: number, isGone: () => boolean): Promise<void> {
  const audio = getExamPlayer();
  if (audio.src !== url) {
    audio.src = url;
    await new Promise<void>((resolve) => {
      audio.addEventListener("loadedmetadata", () => resolve(), { once: true });
      audio.load();
    });
  }
  audio.currentTime = from;
  await audio.play();
  await new Promise<void>((resolve) => {
    const timer = setInterval(() => {
      if (!isGone() && !audio.ended && audio.currentTime < to) {
        // Something has stopped it, such as a call
        if (audio.paused) void audio.play().catch(() => {});
        return;
      }
      clearInterval(timer);
      audio.pause();
      resolve();
    }, 40);
  });
}
