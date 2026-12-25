// The movements of Bo'ta. scripts/bota makes their files and pictures.json

import type { CSSProperties } from "react";
import PICTURES from "./pictures.json";

export type Move = keyof typeof PICTURES;

interface Info {
  /** Left, bottom, width and height of the pictures. The feet are at 0, and Bo'ta is 3.3 high */
  box: number[];
  /** Width and height in pixels */
  size: number[];
  /** How many pictures the movement has */
  count: number;
  /** How many of them are side by side on the sheet */
  columns: number;
  /** Which ones are on the sheet, if there was not enough room for all */
  chosen?: number[];
  /** Is another one as soon as the files are others */
  version: string;
}
export const INFO: Record<Move, Info> = PICTURES;

export const PER_SECOND = 25;

/** Movements that end standing. Bo'ta goes on standing there, and does not repeat them */
export const THEN: Partial<Record<Move, Move>> = { hello: "idle", ok: "idle", star: "idle", shock: "idle" };

/** The room that Bo'ta takes on the page. Arms and stars may go beyond it. `.tg-bota` has the same shape */
export const ROOM = { left: -1.35, width: 2.7, height: 3.45 };

/** Where the pictures of a movement belong in that room */
export function getPlace(move: Move) {
  const [left, bottom, width, height] = INFO[move].box;
  const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(2)}%`;
  return {
    left: percent(left - ROOM.left, ROOM.width),
    bottom: percent(bottom, ROOM.height),
    width: percent(width, ROOM.width),
    height: percent(height, ROOM.height),
  } satisfies CSSProperties;
}

export const getAddress = (move: Move, ending: ".avif" | "-small.avif" | ".webp" | ".mp3") =>
  `/bota/${move}${ending}?${INFO[move].version}`;
