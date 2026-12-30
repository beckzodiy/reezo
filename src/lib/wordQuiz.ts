// The word of the morning: the bot asks for its meaning, and the student taps one of four. Which word it is and what the bot
// writes. Sending and answering are in wordQuizStore.ts.

import { COURSE_LESSONS, LEVELS, type CourseLesson, type Sentence, type Word } from "./course";
import { buildWordQuiz, isExplained } from "./exercises";
import { addDays } from "./time";

/** A word with a sentence that shows how it is used */
export interface Entry {
  word: Word;
  lesson: CourseLesson;
  example: Sentence;
}

/** A number that is always the same for a text (FNV-1a) */
export function toNumber(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return hash >>> 0;
}

/** Random numbers that are always the same for a text (mulberry32) */
function toRandom(text: string): () => number {
  let state = toNumber(text);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Only letters, so that "in" is not found in "nine" */
const split = (text: string) => ` ${text.toLowerCase().replace(/[^a-z']+/g, " ").trim()} `;

export function findEntry(lesson: CourseLesson, word: Word): Entry | null {
  // "tunnel" is the same in both languages
  if (isExplained(word) || word.uz === word.en) return null;
  const example = lesson.sentences.find((sentence) => split(sentence.en).includes(split(word.en)));
  return example ? { word, lesson, example } : null;
}

const lists = new Map<number, Entry[]>();

/** The words of a level in a mixed order that stays the same, also when words are added */
function listWords(level: number): Entry[] {
  let list = lists.get(level);
  if (!list) {
    const lessons = LEVELS[level].units.flatMap((unit) => unit.lessons).filter((lesson) => !lesson.isReview);
    const entries = lessons.flatMap((lesson) => lesson.words.flatMap((word) => findEntry(lesson, word) ?? []));
    list = entries
      .map((entry) => ({ entry, place: toNumber(entry.word.en) }))
      .sort((a, b) => a.place - b.place)
      .map(({ entry }) => entry);
    lists.set(level, list);
  }
  return list;
}

export interface WordQuiz {
  word: string;
  /** Four meanings in Uzbek */
  options: string[];
  /** The place of the right one */
  right: number;
}

/** Everybody on the same level gets the same word on a day. It comes again when all words of the level have had their turn */
export function getWordQuiz(level: number, day: string): WordQuiz {
  const list = listWords(level);
  const number = Math.round((Date.parse(day) - Date.parse("2027-01-01")) / 86_400_000);
  const { word, lesson } = list[((number % list.length) + list.length) % list.length];
  const { options, answer } = buildWordQuiz(lesson, word, toRandom(word.en));
  return { word: word.en, options, right: options.indexOf(answer) };
}

function findWord(en: string): Entry | null {
  for (const lesson of COURSE_LESSONS) {
    const word = !lesson.isReview && lesson.words.find((other) => other.en === en);
    const entry = word && findEntry(lesson, word);
    if (entry) return entry;
  }
  return null;
}

// ─── The buttons ───

/** What a button tells the bot. The right place is in it too, so that an answer is judged as it was asked, also if the course has changed since */
export interface Tap {
  day: string;
  pick: number;
  right: number;
  word: string;
}

export const writeTap = ({ day, pick, right, word }: Tap) => `quiz:${day}:${pick}:${right}:${word}`;

export function readTap(data: unknown): Tap | null {
  const match = typeof data === "string" && /^quiz:(\d{4}-\d\d-\d\d):([0-3]):([0-3]):(.+)$/.exec(data);
  return match ? { day: match[1], pick: +match[2], right: +match[3], word: match[4] } : null;
}

// ─── What the bot writes, in Telegram's HTML ───

export const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** `streak` is what the student has so far, `missed` how many words have no answer yet, with this one */
export function writeQuestion(word: string, { isFirst, missed, streak }: { isFirst: boolean; missed: number; streak: number }): string {
  const lines = [`☀️ Bugungi so'z: <b>${escape(word)}</b>`, "Ma'nosi qaysi?"];
  if (isFirst) lines.push("Endi har kuni ertalab bitta so'z yuboraman. Kerak bo'lmasa: /stop");
  else if (missed === 1 && streak > 1) lines.push(`🔥 So'z seriyangiz: ${streak} kun. Davom etamizmi?`);
  return lines.join("\n\n");
}

/** What a word means, and a sentence with it. Null if it is not in the course any more */
export function describe(en: string): { meaning: string; example: string } | null {
  const entry = findWord(en);
  if (!entry) return null;
  const { word, example } = entry;
  return {
    meaning: `<b>${escape(word.en)}</b>: ${escape(word.uz)}${word.emoji ? ` ${word.emoji}` : ""}`,
    example: `<i>${escape(example.en)}</i>\n${escape(example.uz)}`,
  };
}

const PRAISE = ["Barakalla!", "Zo'r!", "Qoyilman!", "Juda to'g'ri!"];

/** `chosen` is the meaning that was tapped, `streak` is null for a word of an earlier day, which does not count any more */
export function writeAnswer({ day, pick, right, word }: Tap, { chosen, streak }: { chosen: string; streak: number | null }): string | null {
  const about = describe(word);
  if (!about) return null;
  const lines =
    pick === right
      ? [`✅ ${PRAISE[toNumber(day) % PRAISE.length]}`, about.meaning, about.example]
      : [`❌ ${chosen ? `<s>${escape(chosen)}</s>` : "Bu safar emas"}`, `To'g'ri javob:\n${about.meaning}`];
  if (streak !== null) lines.push(streak > 1 ? `🔥 So'z seriyangiz: ${streak} kun` : "🔥 So'z seriyangiz boshlandi. Ertaga yangi so'z kutaman!");
  lines.push("🟩 Endi so'z topamizmi? /wordle");
  return lines.join("\n\n");
}

/** Never the day of a real word, so the answer to a sample changes nothing */
export const SAMPLE_DAY = "2000-01-01";
/** Another word for every sample */
export const sampleOf = (level: number, number: number) => getWordQuiz(level, addDays(SAMPLE_DAY, number));
