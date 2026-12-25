// The best result of every scene, in percent. It stays on the phone: the dictation gives no XP and costs no hearts.

import { SKILLS } from "@/lib/skills";

const KEY = "qooduq-film";
let results: Record<number, number> | undefined;

function read(): Record<number, number> {
  if (results) return results;
  try {
    results = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<number, number>;
  } catch {
    results = {}; // the browser does not let us store anything
  }
  return results;
}

/** Undefined if the scene was not finished yet */
export const getResult = (scene: number): number | undefined => read()[scene];

export function saveResult(scene: number, percent: number) {
  results = { ...read(), [scene]: Math.max(percent, getResult(scene) ?? 0) };
  try {
    localStorage.setItem(KEY, JSON.stringify(results));
  } catch {
    // Then it lasts until the Mini App is closed
  }
}

export const countScenes = () => ({ done: Object.keys(read()).length, all: SKILLS.listening });
