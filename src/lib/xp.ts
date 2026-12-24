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
} as const;

export type Learning = keyof typeof XP;

/** Sessions with old mistakes that give XP on one day */
export const MISTAKES_PER_DAY = 3;

/** XP for one day that a student can choose as the goal. They stand for one, two, three and five lessons. */
export const GOALS = [50, 100, 150, 250] as const;
export type Goal = (typeof GOALS)[number];
