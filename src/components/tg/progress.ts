import { findPlace } from "@/lib/coursePlace";
import { isUnlocked, listRewards } from "@/lib/rewards";
import type { GameState, TgLesson } from "./types";

/** Nothing has been learned yet. Then the next lesson is a very short one, and opens by itself */
export const isNewcomer = (game: GameState) => game.results.lessons === 0 && game.exercisesDone.length === 0;

/** What to do next: first the course, then the videos that are left. */
export function getNextLesson(game: GameState, lessons: TgLesson[]) {
  const inCourse = findPlace(game).current;
  const video = inCourse ? undefined : lessons.find((l) => !l.isCompleted);
  return { inCourse, video };
}

export const formatXp = (xp: number) =>
  xp >= 10000 ? `${(xp / 1000).toFixed(1)}K` : String(xp);

/** Rewards that the student has earned but not seen yet */
export const getNewRewards = (game: GameState) =>
  listRewards(game.results).filter((r) => isUnlocked(r) && !game.seenRewards.includes(r.id));
