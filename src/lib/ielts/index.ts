// The IELTS app at /ielts, which has its own bot and shares accounts, Premium and the mock exam with Qooduq. This file is
// for the server and the app, so keep it free of server imports. What there is to practise is in the files beside it.

import { findBand, LISTENING_BANDS, READING_BANDS, roundBand } from "../bands";
import type { MockResult, MockState } from "../mock";

export const SKILLS = ["listening", "reading", "writing", "speaking"] as const;
export type Skill = (typeof SKILLS)[number];

export const LOWEST_TARGET = 4;
export const HIGHEST_TARGET = 9;

// ─── What the AI marks ───

/** All that costs what the AI may do in a day: a week's worth without Premium, and a day's worth with it */
export const FREE_CHECKS = 1;
export const FREE_DAYS = 7;
export const PREMIUM_CHECKS = 3;
/** Of everybody together. Cloudflare gives 10,000 "neurons" a day for nothing, and the mock exams need theirs too, see docs/design/testing.md */
export const ALL_CHECKS = 20;

/** Shorter texts are not worth it */
export const LEAST_WORDS = 50;

// ─── Results ───

export interface IeltsResult {
  id: string;
  skill: Skill;
  item: string;
  band: number;
  /** Only in Listening and Reading */
  right?: number;
  total?: number;
  createdAt: number;
}

/** The AI is not ready yet. Ask again */
export interface StillMarking {
  isMarking: true;
}
/** Marks of the AI, with what was written or said */
export interface CheckedWork {
  id: string;
  skill: "writing" | "speaking";
  item: string;
  band: number;
  /** In the order of WRITING_CRITERIA or SPEAKING_CRITERIA */
  marks: number[];
  note: string;
  text?: string;
  answers?: { question: string; text: string }[];
  createdAt: number;
}

/** Why the AI can't mark anything now: the own share is used up, or that of everybody */
export type NoChecks = "own" | "all" | null;

export interface IeltsState {
  name: string;
  /** Null until the first question is answered */
  target: number | null;
  /** YYYY-MM-DD */
  examDay: string | null;
  premiumUntil: string | null;
  /** The invitation, or null while the bot is not connected yet */
  link: string | null;
  checks: { left: number; none: NoChecks };
  /** The last one first */
  results: IeltsResult[];
  mock: MockState;
}

/** A part of a test as a band, as if all 40 questions had gone like these */
export const toPartBand = (skill: "listening" | "reading", right: number, total: number) =>
  findBand(skill === "reading" ? READING_BANDS : LISTENING_BANDS, Math.round((right / total) * 40));

const ofMock = (mock: MockResult, skill: Skill): number | null => {
  const part = mock[skill];
  return part && part !== "missed" ? part.band : null;
};

/** The newest band in every skill, whether from practice or from an exam */
export function getBands({ results, mock }: Pick<IeltsState, "results" | "mock">): Record<Skill, number | null> {
  const find = (skill: Skill) => {
    const practice = results.find((result) => result.skill === skill);
    const exam = mock.results.find((result) => ofMock(result, skill) !== null);
    if (!practice || (exam && exam.startedAt > practice.createdAt)) return exam ? ofMock(exam, skill) : null;
    return practice.band;
  };
  return Object.fromEntries(SKILLS.map((skill) => [skill, find(skill)])) as Record<Skill, number | null>;
}

/** Where the needle stands: the mean of the skills that are known, and how many these are */
export function getLevel(bands: Record<Skill, number | null>): { band: number | null; known: number } {
  const known = SKILLS.flatMap((skill) => bands[skill] ?? []);
  return { band: known.length ? roundBand(known.reduce((sum, band) => sum + band, 0) / known.length) : null, known: known.length };
}

/** Days until then, by the calendar of the phone or the server */
export function countDays(day: string, today: string): number {
  return Math.round((Date.parse(day) - Date.parse(today)) / (24 * 60 * 60_000));
}
