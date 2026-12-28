// ELEVEL, the IELTS app at /ielts, which has its own bot and shares accounts, Premium and the mock exam with Qooduq. This file is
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
  /** Only right after it was marked */
  gain?: Gain | null;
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
  photoUrl: string | null;
  /** The bot may write in the evening when the streak is in danger */
  reminds: boolean;
  progress: Progress;
  certificates: Certificate[];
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

// ─── XP and streak ───

/** For everything right. Half of it when the same exercise comes again on another day, and nothing on the same day */
export const MOST_XP = { listening: 40, reading: 40, writing: 60, speaking: 60, mock: 300 };
export const AGAIN = 0.5;
/** What a week should bring, for the three rings */
export const WEEK_GOALS = { done: 10, minutes: 90, xp: 400 };
/** So many weeks are on the map of the days */
export const SHOWN_WEEKS = 15;

export interface IeltsDay {
  day: string;
  done: number;
  xp: number;
}

/** What an exercise has brought */
export interface Gain {
  xp: number;
  streak: number;
  /** It was the first one today */
  isLonger: boolean;
  /** In the group, or null while there are no leagues */
  place: number | null;
  /** It was further down before */
  isHigher: boolean;
}

export interface Progress {
  /** In Tashkent, as all days here */
  today: string;
  /** Of the shown weeks, only those with something in them */
  days: IeltsDay[];
  /** Days that a freeze has saved */
  saved: string[];
  streak: number;
  bestStreak: number;
  freezes: number;
  total: { done: number; xp: number; seconds: number; right: number; total: number };
  week: { done: number; xp: number; seconds: number };
  league: number;
  /** Leagues begin once enough students are there */
  isOpen: boolean;
  /** How the last week has ended, until the student has seen it. Null if the league is still the same */
  news: { league: number; moved: 1 | -1; place: number } | null;
}

// ─── Leagues ───

export const LEAGUES = ["Bronza", "Kumush", "Oltin", "Platina", "Olmos"] as const;
/** So many students have to learn in one week before the leagues begin. Then they stay */
export const LEAGUE_STUDENTS = 20;
/** A group with more than that is parted into two */
export const GROUP_SIZE = 30;
/** Nobody goes up for less in a week, however small the group is */
export const LEAST_XP = 100;

/** How many go up and down at the end of a week. Small groups move fewer, and very small ones send nobody down */
export function getMoves(size: number, league: number): { up: number; down: number } {
  const some = size >= 20 ? 5 : size >= 10 ? Math.round(size / 5) : null;
  return { up: league === LEAGUES.length - 1 ? 0 : (some ?? 1), down: league === 0 ? 0 : (some ?? 0) };
}

export interface LeagueMember {
  name: string;
  photoUrl: string | null;
  xp: number;
  isMe: boolean;
}
export interface League {
  /** When the week is over */
  endsAt: number;
  /** The best one first. Empty before the first exercise of the week, or while there are no leagues */
  members: LeagueMember[];
  /** How many students have learned this week. Only while there are no leagues */
  active: number | null;
}

// ─── What is paid once ───

export const EXTRAS = {
  /** Opens one mock exam, for whoever has neither Premium nor friends here */
  mock: { stars: 49 },
  /** Saves the streak on one day */
  freeze: { stars: 15 },
} as const;
export type ExtraKind = keyof typeof EXTRAS;
/** So many can be kept, and Premium fills them up every month */
export const MOST_FREEZES = 2;

// ─── Certificates ───

export type CertificateBands = Record<Skill | "overall", number>;
export interface Certificate {
  number: string;
  attemptId: string;
  name: string;
  bands: CertificateBands;
  takenAt: number;
}
export const NAME_LENGTH = 40;

const IS_NAME = new RegExp("^\\p{L}[\\p{L}\\p{M}'. -]*$", "u");
/** What is left of a name for a certificate, or null if it can't be one */
export function toCertificateName(text: string): string | null {
  const name = text.normalize("NFC").replace(/[‘’ʻʼ`]/g, "'").replace(/\s+/g, " ").trim();
  return name.length >= 2 && name.length <= NAME_LENGTH && IS_NAME.test(name) ? name : null;
}

/** Which level of the CEFR a band belongs to, as on ielts.org */
export const toCefr = (band: number) => (band >= 8.5 ? "C2" : band >= 7 ? "C1" : band >= 5.5 ? "B2" : band >= 4 ? "B1" : "A2");

export const VERIFY_PATH = "/ielts/c/";

/** The pages of the app that a button of the bot can open: /ielts?page=… */
export const IELTS_PAGES = ["mock", "premium", "stats", "rating"] as const;
export type IeltsPage = (typeof IELTS_PAGES)[number];
