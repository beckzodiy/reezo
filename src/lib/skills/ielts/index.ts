// IELTS Reading: three long texts with 40 questions. The texts are our own and not from any book. This file has the
// rules, the tests are in the files beside it. How many there are is in skills/index.ts, because the server needs that.

import { tidy } from "../check";
import { TEST_1 } from "./test1";
import { TEST_2 } from "./test2";

export interface Item {
  /** In a "gap", ___ stands where the word is missing */
  ask: string;
  /** What is marked as right: a word of the text, or the letter of a choice. A "/" stands between two right ways to write it */
  answer: string;
  /** The words of the text that give the answer. Missing if the text says nothing about it */
  proof?: string;
  /** In Uzbek, why the answer is right. Always there where the proof is missing */
  why?: string;
  /** Only in a "pick" */
  options?: string[];
}

export interface Group {
  /** "say": the same few answers for all. "list": a letter of the list. "pick": A to D. "gap": a word is written */
  kind: "say" | "list" | "pick" | "gap";
  /** In English, as in the exam */
  task: string;
  /** What to do, in Uzbek */
  uz: string;
  /** The answers of "say", or what the letters of "list" stand for */
  choices?: string[];
  /** Letters of "list": i, ii, iii or A, B, C */
  isRoman?: boolean;
  /** Over the notes of a "gap" */
  title?: string;
  items: Item[];
}

export interface Passage {
  title: string;
  uz: string;
  emoji: string;
  text: string[];
  /** The paragraphs have the letters A, B, C, because the questions name them */
  hasLetters?: boolean;
  groups: Group[];
}

export interface IeltsTest {
  passages: Passage[];
}

export const IELTS: IeltsTest[] = [TEST_1, TEST_2];

export const IELTS_MINUTES = 60;

const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"];
export const toLetter = (index: number, isRoman = false) => (isRoman ? ROMAN[index] : String.fromCharCode(65 + index));

export const getItems = ({ groups }: Passage) => groups.flatMap((group) => group.items);

/** Number of the first question of a passage */
export const getFirst = ({ passages }: IeltsTest, passage: number) =>
  1 + passages.slice(0, passage).reduce((sum, p) => sum + getItems(p).length, 0);

const clean = (text: string) =>
  tidy(text)
    .toLowerCase()
    .replace(/[.,;:!?"]+/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** Capital letters and marks don't count, but the spelling does, as in the exam */
export const isRight = ({ answer }: Item, given = "") => answer.split("/").some((right) => clean(right) === clean(given));

/** The least number of right answers for every band of Academic Reading. The real exam differs a little from test to test */
const BANDS: [least: number, band: number][] = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];
const QUESTIONS = 40;

export const toBand = (right: number) => (BANDS.find(([least]) => right >= least)?.[1] ?? 0).toFixed(1);

/** The server keeps a result in percent, from which the number of right answers comes back exactly */
export const toRight = (percent: number) => Math.round((percent / 100) * QUESTIONS);
