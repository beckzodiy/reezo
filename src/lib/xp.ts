// What learning is worth. Shared by the server and the Mini App, so keep it free of server imports.

/** The most XP for everything that can be finished, see getXp(). The daily bonus is in premium.ts. */
export const XP = {
  /** A video */
  lesson: 50,
  /** A lesson of the course, which the app calls a mission */
  course: 75,
  /** Something that was finished before, once a day */
  practice: 10,
  /** A session with old mistakes */
  mistakes: 20,
  /** A deck of flashcards. Only the first ones of a day, because the student alone says what is known */
  cards: 20,
  // Exercises for the four skills, see skills/index.ts
  reading: 50,
  listening: 30,
  writing: 30,
  speaking: 30,
  /** A scene of Film Dictation */
  film: 30,
  /** The exam, once it is passed */
  exam: 100,
  /** A whole IELTS Reading test. One text of it alone is worth as much as any other text */
  ielts: 100,
} as const;

export type Learning = keyof typeof XP;

/**
 * As many percent of the XP as answers were right, at least one if there was any. `percent` is null for what has no right
 * and wrong, like a video or a text of the student's own.
 */
export const getXp = (kind: Learning, percent: number | null): number =>
  percent === null ? XP[kind] : percent && Math.max(1, Math.round((XP[kind] * percent) / 100));

/** SQL for events that make a day count for the streak, unlike a story with the video of Bo'ta, being in the channel and what
    friends bring */
export const IS_ACTIVE = "kind NOT IN ('story', 'channel', 'friends')";
/** SQL for events that count as learning. The daily bonus does not */
export const IS_LEARNING = "kind NOT IN ('bonus', 'story', 'channel', 'friends')";

/** Percent that are needed to pass the exam */
export const EXAM_PASS = 70;

/** Percent from which IELTS Reading counts as done: 15 of 40, which is band 5. Below it is worth as much as practice */
export const IELTS_LEAST = 38;

/** Sessions with old mistakes that give XP on one day */
export const MISTAKES_PER_DAY = 3;
/** Decks of flashcards that give XP on one day */
export const DECKS_PER_DAY = 3;

/** XP for one day that a student can choose as the goal */
export const GOALS = [50, 100, 150, 250] as const;
export type Goal = (typeof GOALS)[number];
