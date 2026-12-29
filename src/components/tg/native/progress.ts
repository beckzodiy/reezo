import { COURSE_LESSONS } from "@/lib/course";
import { findPlace } from "@/lib/coursePlace";
import { SHADOWING } from "@/lib/native";
import { SCENES, SKILLS } from "@/lib/skills";
import { getResult } from "../film/memory";
import type { GameState } from "../types";

const average = (count: number, getPercent: (number: number) => number) =>
  Array.from({ length: count }, (_, i) => getPercent(i + 1)).reduce((sum, percent) => sum + percent, 0) / count;

/**
 * How much of everything that the app has for these skills is done, in percent. Half of it is the place in the course, from
 * the level that the student has chosen. The other half is practice: for Listening the exercises and Film Dictation with
 * their best results, for Speaking the exercises and the sentences said after native speakers.
 */
export function getNativeProgress({ courseDone, startLevel, exercisesDone, scores }: Pick<GameState, "courseDone" | "startLevel" | "exercisesDone" | "scores">) {
  const { last } = findPlace({ courseDone, startLevel });
  const passed = courseDone.includes(COURSE_LESSONS[last].id) ? last + 1 : last;
  const course = (passed / COURSE_LESSONS.length) * 100;

  const done = new Set(exercisesDone);
  const exercises = (skill: "listening" | "speaking") =>
    average(SKILLS[skill], (number) => (done.has(`${skill}-${number}`) ? scores[`${skill}-${number}`] ?? 100 : 0));
  const film = average(SCENES, (scene) => getResult(scene, scores) ?? 0);

  return {
    listening: course / 2 + exercises("listening") / 4 + film / 4,
    speaking: course / 2 + exercises("speaking") / 4 + (scores[SHADOWING] ?? 0) / 4,
  };
}

/** "12,4%". Never rounded up, so that 100% means everything */
export const formatPercent = (percent: number) => `${String(Math.floor(percent * 10 + 1e-6) / 10).replace(".", ",")}%`;
