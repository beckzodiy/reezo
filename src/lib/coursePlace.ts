// Where a student is in the course. The server and the Mini App go by the same rule.

import { COURSE, COURSE_LESSONS, LEVELS, type CourseLesson } from "./course";

/** The number of the first lesson of every level, from 0 */
const STARTS = LEVELS.map(({ units }) => COURSE_LESSONS.indexOf(units[0].lessons[0]));

/** The levels of English are the ones of the course, from 0 for A1 */
export const isLevel = (level: unknown): level is number => typeof level === "number" && level in LEVELS;

export interface CourseState {
  /** Ids of the finished lessons */
  courseDone: string[];
  /** The level from which the student wants to go on. Null for the place after the last finished lesson */
  startLevel: number | null;
}

/** The number of the last finished lesson in the course, or -1 */
function findFurthest(finished: Set<string>): number {
  let index = COURSE_LESSONS.length - 1;
  while (index >= 0 && !finished.has(COURSE_LESSONS[index].id)) index--;
  return index;
}

/**
 * The next lesson is the one after the last finished lesson of the course. So lessons that are put between older ones later
 * pull nobody back, and nothing that is finished gets lost. Whoever has chosen a level goes on with the first lesson from
 * its beginning that is not finished. At the end of the course comes what was left out, the highest level first.
 */
export function findPlace({ courseDone, startLevel }: CourseState): {
  /** The next lesson, or undefined if everything is done */
  current: CourseLesson | undefined;
  /** All lessons up to this number can be opened */
  last: number;
} {
  const finished = new Set(courseDone);
  const furthest = findFurthest(finished);
  const start = startLevel === null ? furthest + 1 : STARTS[startLevel];
  const next = [start, ...STARTS.slice().reverse()]
    .map((from) => COURSE_LESSONS.findIndex(({ id }, i) => i >= from && !finished.has(id)))
    .find((index) => index >= 0);
  return { current: next === undefined ? undefined : COURSE_LESSONS[next], last: Math.max(furthest, next ?? 0) };
}

/**
 * Whether the server accepts a lesson. An app that has been open for a while does not know that a new unit was put before its
 * next lesson, so the first lesson behind a unit that is just beginning is accepted too.
 */
export function canFinish(state: CourseState, lessonId: string): boolean {
  const { last } = findPlace(state);
  const beginning = COURSE.findIndex(({ lessons }) => lessons[0] === COURSE_LESSONS[last]);
  return (
    COURSE_LESSONS.findIndex(({ id }) => id === lessonId) <= last ||
    (beginning >= 0 && COURSE[beginning + 1]?.lessons[0].id === lessonId)
  );
}

/** Whether the next lesson follows from this one alone when it is finished, so that the chosen level is not needed any more */
export function isPastStart({ courseDone, startLevel }: CourseState, lessonId: string): boolean {
  const index = COURSE_LESSONS.findIndex(({ id }) => id === lessonId);
  return startLevel !== null && index >= STARTS[startLevel] && index > findFurthest(new Set(courseDone));
}

/** The number of the level that a lesson belongs to, from 0 */
export const levelOf = (lesson: CourseLesson) => LEVELS.findIndex(({ units }) => units.some((unit) => unit.lessons.includes(lesson)));
