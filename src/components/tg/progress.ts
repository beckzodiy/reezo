import { COURSE_LESSONS } from "@/lib/course";
import { listRewards } from "@/lib/rewards";
import type { GameState, TgLesson } from "./types";

/** What to do next: first the course, then the videos that are left. */
export function getNextLesson(game: GameState, lessons: TgLesson[]) {
  const inCourse = COURSE_LESSONS.find((l) => !game.courseDone.includes(l.id));
  const video = inCourse ? undefined : lessons.find((l) => !l.isCompleted);
  return { inCourse, video };
}

export const formatXp = (xp: number) =>
  xp >= 10000 ? `${(xp / 1000).toFixed(1)}K` : String(xp);

export const getRewards = (game: GameState, lessons: TgLesson[]) =>
  listRewards({
    lessons: game.courseDone.length + lessons.filter((l) => l.isCompleted).length,
    bestStreak: game.bestStreak,
    xp: game.xp,
    isPremium: !!game.premiumUntil,
  });
