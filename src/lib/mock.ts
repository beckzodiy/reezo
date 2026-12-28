// The IELTS mock exam: its parts, times and rules. Shared by the server and the Mini App, so keep it free of server
// imports. The tests themselves are only in the database, because this repository is public. See scripts/mock.py

import { tidy } from "./skills/check";

/** So many friends open the exam, or Premium */
export const MOCK_FRIENDS = 2;
/** Whoever leaves the exam can't take another one for so many days: the first time, and every time after that */
export const BAN_DAYS = [7, 30];
/** All together. A look at another app is not leaving yet, and neither is a phone that has locked itself */
export const MOST_AWAY_MS = 60_000;
/** The recording begins so long after the button, so that nobody misses its first words */
export const START_IN_MS = 6_000;
/** The page tells the server so often that it is still there */
export const BEAT_MS = 20_000;
/** Without a connection, the answers may arrive so much later */
export const LATE_MS = 15 * 60_000;
/** Speaking can be taken so long after the other three, as in the real exam */
export const SPEAK_WITHIN_DAYS = 7;
/** It takes 11 to 14 minutes. Whoever is not ready after this has left */
export const SPEAK_MOST_MS = 25 * 60_000;
export const VOICE_KEPT_DAYS = 30;

// ─── A test ───

export interface MockItem {
  /** In a "gap", ___ stands where words are missing. A line without it is only read, and "# " makes it a heading */
  ask: string;
  /** Only in "pick" and "two" */
  options?: string[];
  /** Only on the server. A "/" stands between right ways to write it */
  answer?: string;
}

export interface MockGroup {
  /**
   * "say": the same few answers for all. "list": a letter of the list. "pick": one letter. "two": two letters, for which
   * the second item only takes a number. "gap": words are written
   */
  kind: "say" | "list" | "pick" | "two" | "gap";
  task: string[];
  title?: string;
  /** The answers of "say", or what the letters of "list" stand for. Empty if they stand in the picture */
  choices?: string[];
  isRoman?: boolean;
  /** A data URL */
  picture?: string;
  pictureText?: string;
  items: MockItem[];
}

export interface Listening {
  /** The recordings of the parts in public/mock, encrypted */
  audio: string[];
  seconds: number;
  parts: { title: string; at: number; groups: MockGroup[] }[];
}

export interface Reading {
  passages: { title: string; intro?: string; text: string[]; hasLetters?: boolean; groups: MockGroup[] }[];
}

export interface Writing {
  tasks: { text: string[]; picture?: string; pictureText?: string; least: number; minutes: number }[];
}

export interface SpeakingQuestion {
  text: string;
  /** Where the examiner asks it in the recording, in seconds */
  from: number;
  to: number;
  /** Seconds to think, and the most for the answer */
  prepare?: number;
  most: number;
}

export interface Speaking {
  audio: string;
  parts: { title: string; card?: { topic: string; points: string[]; last: string }; questions: SpeakingQuestion[] }[];
  end: { from: number; to: number };
}

export const isAsked = (kind: MockGroup["kind"], { ask }: MockItem) => kind !== "gap" || ask.includes("___");
export const countItems = (groups: MockGroup[]) =>
  groups.reduce((sum, { kind, items }) => sum + items.filter((item) => isAsked(kind, item)).length, 0);

/** The groups of every part with the number of their first question */
export function numberGroups<T extends { groups: MockGroup[] }>(parts: T[]) {
  let next = 1;
  return parts.map((part) => {
    const first = next;
    const groups = part.groups.map((group) => {
      const from = next;
      next += countItems([group]);
      return { group, from, to: next - 1 };
    });
    return { part, first, last: next - 1, groups };
  });
}

const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii"];
export const toLetter = (index: number, isRoman = false) => (isRoman ? ROMAN[index] : String.fromCharCode(65 + index));

/** What a student has answered: "L1" to "L40" and "R1" to "R40" */
export type MockAnswers = Record<string, string>;
export const ANSWER_LENGTH = 60;
export const TASK_LENGTH = 12_000;

/** Capital letters and marks don't count, but the spelling does, and so does every word too many */
const clean = (text: string) =>
  tidy(text)
    .toLowerCase()
    .replace(/[.,;:!?"'()]+/g, "")
    .replace(/[\s–-]+/g, " ")
    .trim();

const isRight = (answer: string, given = "") => clean(given) !== "" && answer.split("/").some((right) => clean(right) === clean(given));

/** As in IELTS: numbers count too, and what has a hyphen is one word */
export const countWritten = (text: string) => (text.match(/[^\s–—]*[A-Za-z0-9][^\s–—]*/g) ?? []).length;

/** How many answers are right in every part */
export function countRight(parts: { groups: MockGroup[] }[], answers: MockAnswers, letter: "L" | "R"): number[] {
  return numberGroups(parts).map(({ groups }) =>
    groups.reduce((sum, { group, from }) => {
      const items = group.items.filter((item) => isAsked(group.kind, item));
      const given = items.map((_, i) => answers[`${letter}${from + i}`]);
      // Two letters belong together, in any order
      if (group.kind === "two") return sum + items.filter(({ answer }) => given.includes(answer!)).length;
      return sum + items.filter(({ answer }, i) => isRight(answer!, given[i])).length;
    }, 0)
  );
}

// ─── The clock ───

const READING_MS = 60 * 60_000;
const WRITING_MS = 60 * 60_000;
const CHECK_MS = 2 * 60_000;
/** The page between two parts says what comes next. There is no break */
const INTRO_MS = 60_000;

export type Section = "listening" | "reading" | "writing";
export interface Phase {
  /** 0 to 5 */
  index: number;
  /** "audio" while the recording is heard, "check" after it, "intro" before Reading and Writing */
  kind: "audio" | "check" | "intro" | "work";
  section: Section;
  startsAt: number;
  endsAt: number;
}

/** All of it follows from the start, so nobody can win time by going out or by closing the app */
export function getPhases(startedAt: number, audioSeconds: number): Phase[] {
  let at = startedAt;
  return (
    [
      ["audio", "listening", audioSeconds * 1000],
      ["check", "listening", CHECK_MS],
      ["intro", "reading", INTRO_MS],
      ["work", "reading", READING_MS],
      ["intro", "writing", INTRO_MS],
      ["work", "writing", WRITING_MS],
    ] as const
  ).map(([kind, section, length], index) => ({ index, kind, section, startsAt: at, endsAt: (at += length) }));
}

/** Undefined when the exam is over */
export const findPhase = (phases: Phase[], now: number) => phases.find(({ endsAt }) => now < endsAt);

export const getMinutes = (audioSeconds: number) => ({
  listening: Math.round((audioSeconds + CHECK_MS / 1000) / 60),
  reading: READING_MS / 60_000,
  writing: WRITING_MS / 60_000,
});

// ─── Marks ───

export const WRITING_CRITERIA = ["task", "coherence", "lexical", "grammar"] as const;
export const SPEAKING_CRITERIA = ["fluency", "lexical", "grammar", "pronunciation"] as const;
export const HIGHEST_BAND = 9;
export const NOTE_LENGTH = 1000;

export interface WritingMarks {
  /** The four criteria of both tasks */
  tasks: number[][];
  note: string;
}
export interface SpeakingMarks {
  marks: number[];
  note: string;
}

// ─── What the server tells ───

export interface MockResult {
  id: string;
  number: number;
  startedAt: number;
  isTrial: boolean;
  /** Everything is marked */
  isDone: boolean;
  /** Right answers in every part, and the band */
  listening: { rights: number[]; band: number };
  reading: { rights: number[]; band: number };
  /** Null until an examiner has marked it. `band` alone counts */
  writing: ({ band: number } & WritingMarks) | null;
  /** "missed" if the student did not come in time */
  speaking: ({ band: number } & SpeakingMarks) | "missed" | null;
  overall: number | null;
}

/** An exam that is not over yet */
export interface MockAttempt {
  id: string;
  number: number;
  isTrial: boolean;
  status: "running" | "waiting" | "speaking";
  startedAt: number;
  awayMs: number;
  /** Until then Speaking must be started */
  speakUntil: number | null;
  audio: string[];
  audioSeconds: number;
  speakingAudio: string;
}

export interface MockState {
  now: number;
  isStaff: boolean;
  isPremium: boolean;
  friends: number;
  /** Single exams that were paid for in ELEVEL */
  tickets: number;
  /** How often this student has left an exam, and until when that bans from the next one */
  leaves: number;
  bannedUntil: number | null;
  /** The recordings of the next exam. Null if one is going on, or if the student has taken all there are */
  next: { audio: string[]; audioSeconds: number } | null;
  attempt: MockAttempt | null;
  /** The last one first */
  results: MockResult[];
}

/** What the exam starts with, or goes on with */
export interface MockPaper {
  now: number;
  attempt: MockAttempt;
  /** Opens the recordings */
  secret: string;
  listening: Listening;
  reading: Reading;
  writing: Writing;
  answers: MockAnswers;
  tasks: [string, string];
  /** When these were saved. What the page itself has kept may be newer */
  savedAt: number;
}

export interface SpeakingPaper {
  now: number;
  attempt: MockAttempt;
  secret: string;
  speaking: Speaking;
  /** Answers that have arrived already */
  spoken: number;
}

/** The answer to every sign of life */
export interface MockPulse {
  now: number;
  /** "elsewhere" if the exam was opened on another page */
  status: MockAttempt["status"] | "marking" | "done" | "left" | "elsewhere";
  startedAt: number;
  awayMs: number;
  /** Until then Speaking can be started, once the three papers are written */
  speakUntil: number | null;
}

type Access = Pick<MockState, "isStaff" | "isPremium" | "friends" | "tickets">;
/** Somebody who can take every exam, and needs no ticket */
export const hasOpenMock = ({ isStaff, isPremium, friends }: Access) => isStaff || isPremium || friends >= MOCK_FRIENDS;
export const canTakeMock = (access: Access) => hasOpenMock(access) || access.tickets > 0;

/** How long leaving bans the next time */
export const getBanDays = (leaves: number) => BAN_DAYS[Math.min(leaves, BAN_DAYS.length - 1)];

// ─── For the examiners ───

export interface MockWork {
  id: string;
  number: number;
  isTrial: boolean;
  at: number;
  kind: "writing" | "speaking";
}

export interface WritingWork extends MockWork {
  kind: "writing";
  tasks: Writing["tasks"];
  texts: string[];
}
export interface SpeakingWork extends MockWork {
  kind: "speaking";
  parts: Speaking["parts"];
}
