// The game that the bot plays after /wordle: find an English word with five letters in six tries. Its rules and texts. The
// widget with the game is in wordleWidget.ts, and the games are kept in wordleStore.ts.

import { LEVELS } from "./course";
import { describe, findEntry, findQuiz, toNumber } from "./wordQuiz";
import type { GameState } from "./wordleWidget";
import { WORDS } from "./wordleWords";

export const LETTERS = 5;
export const TRIES = 6;
/** The words to find come from the first levels of the course, A1 to B1, so that beginners can find them too */
const EASY_LEVELS = 3;

export interface Game {
  word: string;
  guesses: string[];
}

export const isFound = ({ word, guesses }: Game) => guesses[guesses.length - 1] === word;
export const isOver = (game: Game) => isFound(game) || game.guesses.length >= TRIES;

/** Whether this is an English word with five letters */
export function isWord(text: string): boolean {
  if (text.length !== LETTERS) return false;
  // They stand one after another, so it has to begin where a word begins
  for (let i = WORDS.indexOf(text); i >= 0; i = WORDS.indexOf(text, i + 1)) if (i % LETTERS === 0) return true;
  return false;
}

let words: string[] | undefined;

/** The same word for everybody on a day */
export function getWordOf(day: string): string {
  words ??= LEVELS.slice(0, EASY_LEVELS)
    .flatMap(({ units }) => units.flatMap(({ lessons }) => lessons))
    .filter((lesson) => !lesson.isReview)
    .flatMap((lesson) => lesson.words.filter((word) => /^[a-z]+$/.test(word.en) && isWord(word.en) && findEntry(lesson, word)))
    .map((word) => ({ en: word.en, place: toNumber(`wordle ${word.en}`) }))
    .sort((a, b) => a.place - b.place)
    .map(({ en }) => en);
  const number = Math.round((Date.parse(day) - Date.parse("2026-12-01")) / 86_400_000);
  return words[number % words.length];
}

const [RIGHT, NEAR, NONE] = ["🟩", "🟨", "⬜"];

/** One square for each letter. A letter that is in the word once gets only one coloured square, the right place first */
export function judge(guess: string, word: string): string[] {
  const left = Array.from(word).filter((letter, i) => guess[i] !== letter);
  return Array.from(guess).map((letter, i) => {
    if (word[i] === letter) return RIGHT;
    const place = left.indexOf(letter);
    if (place < 0) return NONE;
    left.splice(place, 1);
    return NEAR;
  });
}

// ─── For the widget ───

export const toAnswer = (word: string): NonNullable<GameState["answer"]> => {
  const quiz = findQuiz(word);
  return { word, meaning: quiz?.meaning ?? "", example: quiz?.example ?? ["", ""] };
};

/** The word itself is only in it when the game is over */
export const toState = (game: Game): GameState => ({
  guesses: game.guesses,
  marks: game.guesses.map((guess) => judge(guess, game.word).map((square) => [NONE, NEAR, RIGHT].indexOf(square)).join("")),
  ...(isOver(game) && { answer: toAnswer(game.word) }),
});

/** Below the widget. Whoever can't see it can play by writing */
export const writeCaption = (knowsWidgets: boolean) =>
  `${RIGHT} <b>So'z top</b>: 5 harfli inglizcha so'zni ${TRIES} ta urinishda toping.${knowsWidgets ? "" : "\n\nO'yin ko'rinmasa, so'zlaringizni shu yerga yozing."}`;

// ─── What the bot writes, in Telegram's HTML ───

/** The colour stands beside its letter, because letters and squares are not equally wide on every phone */
const writeGuess = (guess: string, word: string) => {
  const squares = judge(guess, word);
  return Array.from(guess.toUpperCase(), (letter, i) => `${squares[i]}<b>${letter}</b>`).join(" ");
};

const RULES = `${RIGHT} harf o'z joyida\n${NEAR} harf bor, lekin boshqa joyda\n${NONE} bunday harf yo'q`;

/** `note` stands above the board */
export function writeGame(game: Game, note = ""): string {
  const { word, guesses } = game;
  const board = guesses.map((guess) => writeGuess(guess, word)).join("\n");
  if (isOver(game)) {
    const about = describe(word);
    const title = isFound(game) ? `🎉 Topdingiz! ${guesses.length}/${TRIES}` : "Bu safar topilmadi 😔 So'z shu edi:";
    const parts = [note, isFound(game) ? title : "", board, isFound(game) ? "" : title, about?.meaning ?? `<b>${word}</b>`, about?.example ?? "", "Yangi so'z ertaga: /wordle"];
    return parts.filter(Boolean).join("\n\n");
  }
  if (guesses.length === 0)
    return [note, `${RIGHT} <b>So'z top</b>`, `${LETTERS} harfli inglizcha so'z yashirdim. Uni ${TRIES} ta urinishda toping!`, RULES, "Birinchi so'zingizni yozing 👇"]
      .filter(Boolean)
      .join("\n\n");
  const absent = Array.from(new Set(guesses.join(""))).filter((letter) => !word.includes(letter));
  return [
    note,
    board,
    absent.length > 0 ? `Yo'q harflar: ${absent.sort().join(" ").toUpperCase()}` : "",
    `${guesses.length}/${TRIES} urinish. Keyingi so'zni yozing 👇`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** For friends: the squares without letters, so that the word stays a secret */
export const writeResult = (game: Game) =>
  `So'z top: ${isFound(game) ? game.guesses.length : "X"}/${TRIES}\n\n${game.guesses.map((guess) => judge(guess, game.word).join("")).join("\n")}\n\nSen necha urinishda topasan? Botga /wordle deb yoz!`;

export const WRONG_LENGTH = `${LETTERS} harfli inglizcha so'z yozing. Bu urinish hisobga olinmadi.`;
export const UNKNOWN_WORD = (guess: string) => `“${guess}” degan inglizcha so'z topilmadi. Boshqasini yozing, bu urinish hisobga olinmadi.`;
export const SAME_WORD = "Bu so'zni yozib bo'lgansiz.";
/** For whoever writes on in a game of an earlier day */
export const OLD_GAME = (word: string) => `Yangi kun boshlandi! Oldingi so'z shu edi:\n\n${describe(word)?.meaning ?? `<b>${word}</b>`}\n\nBugungi so'z: /wordle`;
