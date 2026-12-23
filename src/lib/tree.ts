// The tree of life: finished lessons make it grow, days without a lesson dry it out.
// Shared by the server and the Mini App, so keep it free of server imports.

/** The stages of growth, and the number of finished lessons at which each one starts. */
export const TREE_STAGES = [
  { picture: "seed", name: "Urug'", from: 0 },
  { picture: "sprout", name: "Nihol", from: 1 },
  { picture: "sapling", name: "Ko'chat", from: 3 },
  { picture: "young", name: "Yosh daraxt", from: 6 },
  { picture: "big", name: "Katta daraxt", from: 11 },
  { picture: "big", name: "Gullagan daraxt", from: 17 },
  { picture: "big", name: "Mevali daraxt", from: 24 },
] as const;

/** Drops of water in a well-watered tree. One dries up on every day without a lesson. */
export const MAX_WATER = 7;
/** Drops that one lesson brings, so three lessons make a dead tree green again. */
const LESSON_WATER = 2;
const GREEN_FROM = 6;

export interface Tree {
  /** Finished lessons */
  lessons: number;
  /** From 0, when the tree is dead, to MAX_WATER */
  water: number;
}

export type TreeHealth = "green" | "yellow" | "brown" | "dead";

export function getHealth({ water }: Tree): TreeHealth {
  if (water <= 0) return "dead";
  if (water <= 3) return "brown";
  return water < GREEN_FROM ? "yellow" : "green";
}

/** Lessons that make a dry tree green again, 0 if it is green. */
export const lessonsUntilGreen = ({ water }: Tree) => Math.max(0, Math.ceil((GREEN_FROM - water) / LESSON_WATER));

export const getStage = ({ lessons }: Tree) => TREE_STAGES.filter((s) => lessons >= s.from).length - 1;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days between two dates (YYYY-MM-DD), without the two themselves. */
const daysBetween = (from: string, to: string) =>
  Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS) - 1);

/** Works out the water from the days (YYYY-MM-DD, oldest first) on which a lesson was done. */
export function getWater(lessonDays: string[], today: string): number {
  let water = MAX_WATER;
  let last = lessonDays[0] ?? today;
  for (const day of lessonDays) {
    water = Math.min(MAX_WATER, Math.max(0, water - daysBetween(last, day)) + LESSON_WATER);
    last = day;
  }
  return Math.max(0, water - daysBetween(last, today));
}
