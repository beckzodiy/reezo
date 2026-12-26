// The exercises for the four skills, and the exam. This file only knows how many there are, because the server
// and the first page need no more. The texts are in the other files, which are loaded when somebody opens them.

/** Number of exercises. The ids are reading-1, reading-2 and so on, so new ones go to the end. */
export const SKILLS = { reading: 24, listening: 24, writing: 24, speaking: 24 } as const;

export type Skill = keyof typeof SKILLS;

export const SKILL_NAMES = Object.keys(SKILLS) as Skill[];

export const EXAM = "exam";

/** Number of texts in every IELTS Reading test. New tests go to the end. */
export const IELTS_TESTS = [3, 3];

/** "ielts-1" is the first test with the clock, "ielts-1-2" only its second text, without it */
export function getIelts(id: string): { test: number; passage?: number } | undefined {
  const [, test, passage] = /^ielts-([1-9]\d*)(?:-([1-9]))?$/.exec(id) ?? [];
  const passages = IELTS_TESTS[Number(test) - 1];
  if (!passages || (passage && Number(passage) > passages)) return undefined;
  return { test: Number(test), passage: passage ? Number(passage) : undefined };
}

/** Is this one of `count` things with this name, like "reading-3"? */
export function isOneOf(id: string, name: string, count: number): boolean {
  const number = Number(id.slice(name.length + 1));
  return id === `${name}-${number}` && Number.isInteger(number) && number >= 1 && number <= count;
}

/** "reading-3" belongs to reading. Undefined if there is no such exercise. */
export const getSkill = (id: string): Skill | undefined => SKILL_NAMES.find((skill) => isOneOf(id, skill, SKILLS[skill]));

/** The scenes of Film Dictation are the conversations of Listening, so "film-3" is the third of them */
export const SCENES = SKILLS.listening;
