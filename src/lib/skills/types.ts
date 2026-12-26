import type { Word } from "../course";

/** 1 for beginners, 4 is the hardest, for students of B2 and C1 */
export type Level = 1 | 2 | 3 | 4;

/** What the list of a skill shows */
export interface Topic {
  /** In English */
  title: string;
  uz: string;
  emoji: string;
  level: Level;
}

export type Question =
  /** The first option is the right one. They are shown in another order */
  | { kind: "pick"; ask: string; options: string[]; proof: string }
  | { kind: "truth"; ask: string; isTrue: boolean; proof: string }
  | { kind: "match"; words: Word[] };

/** `proof` are the words of the text that give the answer. They are shown after a mistake. */
export const pick = (ask: string, options: string[], proof: string): Question => ({ kind: "pick", ask, options, proof });
export const yes = (ask: string, proof: string): Question => ({ kind: "truth", ask, isTrue: true, proof });
export const no = (ask: string, proof: string): Question => ({ kind: "truth", ask, isTrue: false, proof });
/** English and Uzbek words that belong together */
export const match = (words: Record<string, string>): Question => ({
  kind: "match",
  words: Object.entries(words).map(([en, uz]) => ({ en, uz })),
});
