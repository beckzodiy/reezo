// Compares what a student has written after listening with what was said, word by word.
// Capital letters and marks do not count: they can't be heard.

import { tidy } from "./check";

/** Both forms are right, because they mean the same and some sound almost alike */
const SHORT: Record<string, string> = {
  "i'm": "i am",
  "can't": "can not",
  cannot: "can not",
  "won't": "will not",
  "let's": "let us",
  ok: "okay",
};
const ENDINGS: [RegExp, string][] = [
  [/n't$/, " not"],
  [/'re$/, " are"],
  [/'ll$/, " will"],
  [/'ve$/, " have"],
];
/** "it's" is "it is", but "Ali's" stays, because it can also mean that something belongs to Ali */
const IS = /^(it|he|she|that|what|who|where|how|here|there)'s$/;

/** A word as it is compared. One written word can be two spoken ones */
function toSounds(word: string): string[] {
  let plain = tidy(word).toLowerCase().replace(/[^a-z0-9']/g, "").replace(/^'+|'+$/g, "");
  if (SHORT[plain]) plain = SHORT[plain];
  else if (IS.test(plain)) plain = plain.replace("'s", " is");
  else for (const [ending, full] of ENDINGS) plain = plain.replace(ending, full);
  return plain.split(" ").filter(Boolean);
}

export interface CheckedWord {
  /** As it was said, with its marks */
  text: string;
  isRight: boolean;
}

/** Which words of a line were understood. Words that are missing or too many do not spoil the ones after them. */
export function checkDictation(given: string, line: string): { words: CheckedWord[]; right: number } {
  const mine = tidy(given).split(/\s+/).flatMap(toSounds);
  // Marks that stand alone, like a dash, belong to the word before them
  const texts = line.split(" ").reduce<string[]>((all, word) => {
    if (toSounds(word).length || !all.length) return [...all, word];
    return [...all.slice(0, -1), `${all[all.length - 1]} ${word}`];
  }, []);
  const said = texts.flatMap((text, word) => toSounds(text).map((sound) => ({ sound, word })));

  // The longest row of words that both have in the same order
  const best = Array.from({ length: said.length + 1 }, () => new Array<number>(mine.length + 1).fill(0));
  for (let i = said.length - 1; i >= 0; i--)
    for (let j = mine.length - 1; j >= 0; j--)
      best[i][j] = said[i].sound === mine[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);

  const missed = new Set<number>();
  for (let i = 0, j = 0; i < said.length; ) {
    if (j < mine.length && said[i].sound === mine[j]) {
      i++;
      j++;
    } else if (j < mine.length && best[i][j + 1] >= best[i + 1][j]) j++;
    else missed.add(said[i++].word);
  }
  const words = texts.map((text, i) => ({ text, isRight: !missed.has(i) }));
  return { words, right: words.filter((word) => word.isRight).length };
}

/** A line without its letters: "W___ i_ y___ n___?" */
export const toHint = (line: string) =>
  line.replace(/[A-Za-z']+/g, (word) => word[0] + word.slice(1).replace(/[A-Za-z]/g, "_"));
export const toBlanks = (line: string) => line.replace(/[A-Za-z0-9]/g, "_");
