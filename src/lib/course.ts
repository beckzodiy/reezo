// The English course of the Mini App. The lessons are in the folder "course", exercises.ts turns their words and
// sentences into exercises, and public/course has one recording for each of them.
// After adding some, make the new recordings: uv run scripts/record-course.py

import { A1 } from "./course/a1";
import { A2 } from "./course/a2";
import { B1 } from "./course/b1";
import { B2 } from "./course/b2";
import { C1 } from "./course/c1";

export type { CourseLesson, Sentence, Unit, Word } from "./course/make";

export const LEVELS = [
  { name: "A1", title: "Boshlang'ich", units: A1 },
  { name: "A2", title: "Davom etamiz", units: A2 },
  { name: "B1", title: "Erkin suhbat", units: B1 },
  { name: "B2", title: "Ravon nutq", units: B2 },
  { name: "C1", title: "Yuqori mahorat", units: C1 },
];

export const COURSE = LEVELS.flatMap((level) => level.units);

/** All lessons in the order in which they open */
export const COURSE_LESSONS = COURSE.flatMap((unit) => unit.lessons);
