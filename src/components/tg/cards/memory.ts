// Which words a student knows. It stays on the phone: the server only learns that a deck is finished, and gives XP for it.

import { COURSE, type CourseLesson, type Sentence, type Word } from "@/lib/course";

export interface Card extends Word {
  /** A sentence of the same lesson that uses the word */
  example?: Sentence;
}

const uses = ({ en }: Sentence, word: string) => ` ${en.toLowerCase().replace(/[^a-z' ]/g, "")} `.includes(` ${word.toLowerCase()} `);

const toCards = ({ words, sentences }: CourseLesson): Card[] =>
  words.map((word) => ({ ...word, example: sentences.find((sentence) => uses(sentence, word.en)) }));

/** One deck for every unit of the course, made from the words of its lessons */
export const DECKS: Card[][] = COURSE.map((unit) => unit.lessons.filter((l) => !l.isReview).flatMap(toCards));

const KEY = "qooduq-cards";
let known: Set<string> | undefined;

function read(): Set<string> {
  if (known) return known;
  let words: string[] = [];
  try {
    words = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    // The browser does not let us store anything
  }
  return (known = new Set(words));
}

export const isKnown = (word: Word) => read().has(word.en);

export function remember(word: Word, knows: boolean) {
  const words = read();
  if (knows) words.add(word.en);
  else words.delete(word.en);
  try {
    localStorage.setItem(KEY, JSON.stringify(Array.from(words)));
  } catch {
    // Then it lasts until the Mini App is closed
  }
}

/** How many words are known, of one deck or of all */
export function countKnown(deck?: Card[]) {
  const cards = deck ?? DECKS.flat();
  return { done: cards.filter(isKnown).length, all: cards.length };
}
