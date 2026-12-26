// The best result of every scene, in percent. The server knows it too (`scores` in GameState), but not the results from
// before 27 December 2026, when the dictation gave no XP.

import { SCENES } from "@/lib/skills";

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

type Scores = Record<string, number>;

/** Undefined if the scene was not finished yet */
export function getResult(scene: number, scores: Scores = {}): number | undefined {
  const [here, there] = [read()[scene], scores[`film-${scene}`]];
  return here === undefined ? there : Math.max(here, there ?? 0);
}

export function saveResult(scene: number, percent: number) {
  results = { ...read(), [scene]: Math.max(percent, getResult(scene) ?? 0) };
  try {
    localStorage.setItem(KEY, JSON.stringify(results));
  } catch {
    // Then it lasts until the Mini App is closed
  }
}

export const countScenes = (scores: Scores) => ({
  done: Array.from({ length: SCENES }, (_, i) => getResult(i + 1, scores)).filter((result) => result !== undefined).length,
  all: SCENES,
});
