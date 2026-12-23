// Turns a lesson of course.ts into exercises, and checks the answers.

import { COURSE_LESSONS, type CourseLesson, type Sentence, type Word } from "./course";

export type Exercise =
  /** Pick the picture of an Uzbek word */
  | { kind: "picture"; word: Word; options: Word[]; answer: string }
  /** Pick the meaning of a word, from English or from Uzbek */
  | { kind: "choose"; word: Word; from: "en" | "uz"; options: string[]; answer: string }
  /** Match English words with Uzbek ones */
  | { kind: "pairs"; left: string[]; right: string[]; words: Word[]; answer: string }
  /** Translate a sentence by tapping words, from English or from Uzbek */
  | { kind: "build"; sentence: Sentence; from: "en" | "uz"; tiles: string[]; answer: string }
  /** Tap the words of a sentence that is only heard */
  | { kind: "listen"; sentence: Sentence; tiles: string[]; answer: string }
  /** Pick the missing word */
  | { kind: "gap"; sentence: Sentence; options: string[]; answer: string }
  /** Write an English word on the keyboard */
  | { kind: "type"; word: Word; answer: string };

type Random = () => number;

// Never offered next to each other: both could be right for the same Uzbek sentence, or the other
// way round, so a good answer would be marked wrong
const LOOKALIKES = [
  ["he", "she", "this"],
  ["mother", "woman"],
  ["father", "man"],
  ["morning", "evening"],
  ["opam", "singlim", "opamning"],
  ["onam", "ayol"],
  ["otam", "erkak"],
];

// Uzbek sentences are complete without these: "Men non yeyman" and "Non yeyman" are both right
const UZBEK_PRONOUNS = ["men", "biz", "siz", "mening", "sizning"];

const NAMES = /^(I|Ali|Laylo|English|Sunday|TV)$|^(Ali|Laylo)/;

export const normalize = (text: string) =>
  text.toLowerCase().replace(/[‘’ʻ`]/g, "'").replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim();

/** The words of a sentence without punctuation. Only names keep their capital letter. */
export const toTiles = (text: string) =>
  text
    .replace(/[.,!?]/g, "")
    .split(" ")
    .map((word) => (NAMES.test(word) ? word : word.toLowerCase()));

function shuffle<T>(items: T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const clash = (a: string, b: string) => {
  const [x, y] = [normalize(a), normalize(b)];
  return x === y || LOOKALIKES.some((group) => group.includes(x) && group.includes(y));
};

/** Adds wrong words that cannot be mistaken for a right answer. */
function addWrongTiles(tiles: string[], candidates: string[], count: number, random: Random): string[] {
  const wrong: string[] = [];
  for (const word of shuffle(candidates, random)) {
    if (wrong.length === count) break;
    if (![...tiles, ...wrong].some((tile) => clash(tile, word))) wrong.push(word);
  }
  return shuffle([...tiles, ...wrong], random);
}

export function buildExercises(lesson: CourseLesson, random: Random = Math.random): Exercise[] {
  // Wrong answers come only from words the student has already met
  const known = COURSE_LESSONS.slice(0, COURSE_LESSONS.indexOf(lesson) + 1).filter((l) => !l.isReview);
  const recent = known.slice(-4);
  const words = [...shuffle(lesson.words, random), ...shuffle(recent.flatMap((l) => l.words), random)];
  const isSingle = (text: string) => !text.includes(" ");
  const englishTiles = recent.flatMap((l) => l.words.map((word) => word.en)).filter(isSingle);
  const uzbekTiles = recent
    .flatMap((l) => l.sentences.flatMap((sentence) => toTiles(sentence.uz)))
    .filter((word) => !UZBEK_PRONOUNS.includes(word));

  const others = (word: Word, fits: (other: Word) => boolean) => {
    const found: Word[] = [];
    for (const other of words) {
      if (found.length === 3) break;
      const isNew = [word, ...found].every((w) => !clash(w.en, other.en) && w.uz !== other.uz && (!w.emoji || w.emoji !== other.emoji));
      if (isNew && fits(other)) found.push(other);
    }
    return found;
  };

  const picture = (word: Word): Exercise => {
    const wrong = others(word, (other) => !!other.emoji);
    if (!word.emoji || wrong.length < 3) return choose(word, "en");
    return { kind: "picture", word, options: shuffle([word, ...wrong], random), answer: word.en };
  };
  const choose = (word: Word, from: "en" | "uz"): Exercise => {
    const to = from === "en" ? "uz" : "en";
    const options = shuffle([word, ...others(word, () => true)], random).map((option) => option[to]);
    return { kind: "choose", word, from, options, answer: word[to] };
  };
  const pairs = (group: Word[]): Exercise => ({
    kind: "pairs",
    words: group,
    left: shuffle(group.map((word) => word.en), random),
    right: shuffle(group.map((word) => word.uz), random),
    answer: "",
  });
  const build = (sentence: Sentence, from: "en" | "uz"): Exercise => {
    const answer = from === "en" ? sentence.uz : sentence.en;
    const tiles = addWrongTiles(toTiles(answer), from === "en" ? uzbekTiles : englishTiles, 3, random);
    return { kind: "build", sentence, from, tiles, answer };
  };
  const listen = (sentence: Sentence): Exercise => ({
    kind: "listen",
    sentence,
    tiles: addWrongTiles(toTiles(sentence.en), englishTiles, 3, random),
    answer: sentence.en,
  });
  const gap = (sentence: Sentence): Exercise => ({
    kind: "gap",
    sentence,
    options: shuffle(sentence.gap!, random),
    answer: sentence.gap![0],
  });
  const type = (word: Word): Exercise => ({ kind: "type", word, answer: word.en });

  const withGap = lesson.sentences.filter((sentence) => sentence.gap);

  if (lesson.isReview) {
    const w = shuffle(lesson.words, random);
    const s = shuffle(lesson.sentences, random);
    const gaps = shuffle(withGap, random).filter((sentence) => !s.slice(0, 7).includes(sentence));
    const toWrite = w.slice(10).filter((word) => isSingle(word.en) && word.en.length > 2);
    return [
      pairs(w.slice(0, 5)),
      build(s[0], "uz"),
      listen(s[1]),
      type(toWrite[0]),
      gap(gaps[0]),
      build(s[2], "uz"),
      build(s[3], "en"),
      type(toWrite[1]),
      pairs(w.slice(5, 10)),
      listen(s[4]),
      gap(gaps[1]),
      type(toWrite[2]),
      build(s[5], "uz"),
      build(s[6], "uz"),
    ];
  }

  const [first, second, third, ...rest] = lesson.words;
  const [a, b, c, d] = lesson.sentences;
  return [
    picture(first),
    picture(second),
    build(a, "uz"),
    picture(third),
    listen(b),
    ...rest.map((word, i) => (i % 2 ? choose(word, "uz") : picture(word))),
    pairs(lesson.words.slice(-5)),
    gap(withGap[0]),
    build(c, "en"),
    listen(d),
    gap(withGap[1]),
    build(c, "uz"),
    build(d, "uz"),
  ];
}

export type Verdict = "right" | "typo" | "wrong";

export function checkAnswer(exercise: Exercise, given: string): Verdict {
  if (exercise.kind === "pairs") return "right"; // only ends when everything matches
  const [answer, expected] = [normalize(given), normalize(exercise.answer)];
  if (answer === expected) return "right";
  if (exercise.kind === "build" && exercise.sentence.also?.some((other) => normalize(other) === answer)) return "right";
  if (exercise.kind === "build" && exercise.from === "en") {
    const bare = (text: string) => text.split(" ").filter((word) => !UZBEK_PRONOUNS.includes(word)).join(" ");
    if (bare(answer) !== "" && bare(answer) === bare(expected)) return "right";
  }
  if (exercise.kind === "type" && expected.length > 3 && isOneSlip(answer, expected)) {
    // "house" is not a typo of "horse"
    const isOtherWord = COURSE_LESSONS.some((l) => l.words.some((word) => normalize(word.en) === answer));
    if (!isOtherWord) return "typo";
  }
  return "wrong";
}

/** One letter too many, missing, different, or two neighbours swapped */
function isOneSlip(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < Math.min(a.length, b.length) && a[start] === b[start]) start++;
  const [x, y] = [a.slice(start), b.slice(start)];
  return (
    x.slice(1) === y.slice(1) ||
    x.slice(1) === y ||
    x === y.slice(1) ||
    (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
  );
}

/** The whole English text of an exercise, said aloud once it is solved */
export function spokenText(exercise: Exercise): string | null {
  if (exercise.kind === "pairs") return null;
  return "sentence" in exercise ? exercise.sentence.en : exercise.word.en;
}

/** Recording of an English word or sentence of the course */
export const audioUrl = (text: string) =>
  `/course/${text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.mp3`;
