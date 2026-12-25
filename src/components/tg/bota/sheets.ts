// The pictures of Bo'ta. All pictures of a movement are on one sheet, side by side. It is unpacked only once, and after
// that even a weak phone has almost nothing to do. An animated picture would have to be unpacked all the time, and
// iPhones show those with transparency too slowly or not at all.

import { guessLevel } from "@/lib/phone";
import { savesData } from "../intro/tries";
import { getAddress, type Move } from "./moves";
import { preloadSound } from "./sounds";
import type { Answer, Order } from "./unpack.worker";

/** Old browsers do not know the format of the sheets */
let isTooOld = false;
/** Whether single pictures are enough, because films disturb the student, cost too much or can't be shown */
export const wantsStills = () => isTooOld || savesData() || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ─── Files ───

let isSmall: boolean | undefined;

/** Smaller sheets are enough for weak phones, slow connections and screens with few pixels */
function wantsSmall(): boolean {
  const { connection } = navigator as { connection?: { effectiveType?: string } };
  return (isSmall ??= guessLevel() === 0 || window.devicePixelRatio < 1.5 || /[23]g/.test(connection?.effectiveType ?? ""));
}

const files = new Map<Move, Promise<Blob>>();

function load(move: Move): Promise<Blob> {
  let file = files.get(move);
  if (!file) {
    const url = getAddress(move, wantsSmall() ? "-small.avif" : ".avif");
    file = fetch(url).then((res) => {
      if (!res.ok) throw new Error(`${url}: ${res.status}`);
      return res.blob();
    });
    file.catch(() => files.delete(move)); // so that it is tried again
    files.set(move, file);
  }
  return file;
}

/** Loads movements that come soon, one after another. With `isLoud` their sounds too. */
export async function preloadMoves(moves: Move[], isLoud = false) {
  if (isLoud) moves.forEach(preloadSound);
  if (wantsStills()) return;
  for (const move of moves) await load(move).catch(() => {}); // it is tried again when it is needed
}

// ─── Unpacking ───

export interface Sheet {
  move: Move;
  image: ImageBitmap;
  close(): void;
}

/** Sheets are large once they are unpacked, so only a few of them stay in the memory */
const MAX_SHEETS = 3;
const sheets = new Map<Move, { bitmap: Promise<ImageBitmap>; users: number }>();

let worker: Promise<Worker | null> | undefined;
/** Who waits for the sheets that the worker is unpacking */
const waiting = new Map<number, (sheet: ImageBitmap | null) => void>();
let orders = 0;

function startWorker(): Promise<Worker | null> {
  return new Promise((resolve) => {
    try {
      const it = new Worker(new URL("./unpack.worker.ts", import.meta.url));
      it.onmessage = ({ data }: MessageEvent<Answer>) => {
        if (data === "ready") return resolve(it);
        waiting.get(data.id)?.(data.sheet);
        waiting.delete(data.id);
      };
      it.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/** Lets the worker do it, so that the page does not stand still. Null if that is not possible */
async function unpackBeside(file: Blob): Promise<ImageBitmap | null> {
  const helper = await (worker ??= startWorker());
  if (!helper) return null;
  return new Promise((resolve) => {
    const id = orders++;
    waiting.set(id, resolve);
    helper.postMessage({ id, file } satisfies Order);
  });
}

async function unpack(move: Move): Promise<ImageBitmap> {
  const isSmallest = wantsSmall();
  const file = await load(move);
  try {
    return (await unpackBeside(file)) ?? (await createImageBitmap(file));
  } catch (problem) {
    if (isSmallest) {
      isTooOld = true;
      throw problem;
    }
    // Perhaps it was only too large for this phone
    if (!isSmall) files.clear();
    isSmall = true;
    return unpack(move);
  }
}

/** Has to be closed when it is not shown any more */
export async function openSheet(move: Move): Promise<Sheet> {
  const entry = sheets.get(move) ?? { bitmap: unpack(move), users: 0 };
  sheets.delete(move);
  sheets.set(move, entry); // the newest one is the last
  entry.users++;
  try {
    const image = await entry.bitmap;
    return {
      move,
      image,
      close() {
        entry.users--;
        Array.from(sheets).forEach(([name, { bitmap, users }]) => {
          if (sheets.size <= MAX_SHEETS || users > 0) return;
          sheets.delete(name);
          void bitmap.then((it) => it.close());
        });
      },
    };
  } catch (problem) {
    if (sheets.get(move) === entry) sheets.delete(move);
    throw problem;
  }
}
