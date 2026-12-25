// Simple checks of what a student has written. They find slips like a forgotten capital letter, but not every
// mistake. Nothing is sent anywhere: all of it happens on the phone.

export type Slip =
  | { kind: "short"; words: number; least: number }
  | { kind: "english" }
  /** The first word of a sentence that starts with a small letter */
  | { kind: "capital"; word: string }
  | { kind: "i" }
  | { kind: "end" };

const WORD = /[A-Za-z]+(?:['-][A-Za-z]+)*/g;

/** The keyboards of phones write other apostrophes. */
export const tidy = (text: string) => text.replace(/[‘’ʻʼ`]/g, "'").replace(/[“”]/g, '"').trim();

export const countWords = (text: string) => (tidy(text).match(WORD) ?? []).length;

/** Whether a sentence is exactly like the right one, with all capital letters and marks */
export const isSame = (given: string, right: string) => tidy(given).replace(/\s+/g, " ") === tidy(right);

// In every English text at least a few of these stand, but in no Uzbek one
const COMMON = new Set(
  (
    "a an the i you he she it we they me him her us them my your his its our their this that these am is are was were " +
    "be have has had do does did can will must to in on at of for with from by about and but so because very too also " +
    "not there here what who where when how like love want go went play eat name friend school family day dear hi hello"
  ).split(" ")
);
const ENGLISH_SHARE = 0.25;

function isEnglish(text: string) {
  const words = tidy(text).toLowerCase().match(WORD) ?? [];
  return words.filter((word) => COMMON.has(word.split("'")[0])).length >= words.length * ENGLISH_SHARE;
}

export function findSlips(text: string, least: number): Slip[] {
  const slips: Slip[] = [];
  const clean = tidy(text);
  const words = countWords(clean);
  if (words < least) slips.push({ kind: "short", words, least });
  if (words > 0 && !isEnglish(clean)) slips.push({ kind: "english" });

  const sentences = clean.replace(/\b([ap])\.\s?m\./gi, "$1m").split(/[.!?…]+\s+|\n+/);
  const small = sentences.map((sentence) => sentence.match(/^[^A-Za-z0-9]*([a-z][\w'-]*)/)?.[1]).find((word) => word);
  if (small) slips.push({ kind: "capital", word: small });
  if (/(^|[^A-Za-z'-])i(?![A-Za-z-])/.test(clean)) slips.push({ kind: "i" });
  if (words > 0 && !/[.!?…][^A-Za-z0-9]*$/.test(clean)) slips.push({ kind: "end" });
  return slips;
}

/** Percent for a text of the exam: most of it for the length, the rest for capital letters and marks */
export function scoreText(text: string, least: number): number {
  const slips = findSlips(text, least).map((slip) => slip.kind);
  if (countWords(text) === 0 || slips.includes("english")) return 0;
  const length = Math.min(1, countWords(text) / least);
  const marks = (["capital", "i", "end"] as const).filter((kind) => !slips.includes(kind)).length / 3;
  return Math.round(length * (60 + 40 * marks));
}
