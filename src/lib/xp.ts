// What learning is worth. Shared by the server and the Mini App, so keep it free of server imports.

/** XP for everything that can be finished. The daily bonus is in premium.ts. */
export const XP = {
  /** A video */
  lesson: 50,
  /** A lesson of the course */
  course: 50,
  /** Something that was finished before, once a day */
  practice: 10,
  /** A session with old mistakes */
  mistakes: 20,
  // Exercises for the four skills, see skills/index.ts
  reading: 30,
  listening: 30,
  writing: 30,
  speaking: 30,
  /** The exam, once it is passed */
  exam: 100,
  /** A whole IELTS Reading test. One text of it is worth as much as any other text */
  ielts: 100,
} as const;

export type Learning = keyof typeof XP;

/** SQL for events that make a day count for the streak, unlike a story with the video of Bo'ta and what friends bring */
export const IS_ACTIVE = "kind NOT IN ('story', 'friends')";
/** SQL for events that count as learning. The daily bonus does not */
export const IS_LEARNING = "kind NOT IN ('bonus', 'story', 'friends')";

/** Percent that are needed to pass the exam */
export const EXAM_PASS = 70;

/** Percent from which IELTS Reading counts as done: 15 of 40, which is band 5. Below it is worth as much as practice */
export const IELTS_LEAST = 38;

/** Sessions with old mistakes that give XP on one day */
export const MISTAKES_PER_DAY = 3;

/** XP for one day that a student can choose as the goal. They stand for one, two, three and five lessons. */
export const GOALS = [50, 100, 150, 250] as const;
export type Goal = (typeof GOALS)[number];
