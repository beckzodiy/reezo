// The games of wordle.ts, one a day for each student. They play in a widget, or by writing to the bot if their app shows no widgets.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { appButton, callBotApi, cheer, ensureWebhook, toUserId } from "./botApi";
import { getInviteLink } from "./referralStore";
import { tashkentDay } from "./time";
import { afterwards, getView, knowsWidgets, sendWidget, updateWidget, wantsPlain } from "./widgets";
import {
  getWordOf,
  isFound,
  isOver,
  isWord,
  LETTERS,
  OLD_GAME,
  SAME_WORD,
  toAnswer,
  toState,
  UNKNOWN_WORD,
  writeCaption,
  writeGame,
  writeResult,
  WRONG_LENGTH,
  type Game,
} from "./wordle";
import { WORDLE_HTML, type GameState } from "./wordleWidget";

function d1() {
  return getRequestContext().env.DB;
}

interface SavedGame extends Game {
  day: string;
  /** The message with the newest widget of this game */
  message: number | null;
}

async function readGame(userId: string): Promise<SavedGame | null> {
  const row = await d1()
    .prepare("SELECT day, word, guesses, message FROM wordle WHERE userId = ?")
    .bind(userId)
    .first<Omit<SavedGame, "guesses"> & { guesses: string }>();
  return row && { ...row, guesses: row.guesses ? row.guesses.split(" ") : [] };
}

/** The game of today, which begins now if it has not yet */
async function beginGame(userId: string): Promise<SavedGame> {
  const today = tashkentDay();
  await d1()
    .prepare(
      `INSERT INTO wordle (userId, day, word) VALUES (?1, ?2, ?3)
       ON CONFLICT(userId) DO UPDATE SET day = excluded.day, word = excluded.word, guesses = '', message = NULL WHERE day < excluded.day`
    )
    .bind(userId, today, getWordOf(today))
    .run();
  return (await readGame(userId))!;
}

// ─── What the bot sends ───

/** Under a game that is over: to send the result to friends, and to go on learning */
async function getEndButtons(chat: number, game: Game) {
  // Whoever has never opened the app has no link yet
  const link = await getInviteLink(toUserId(chat)).catch(() => null);
  const share = link && `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(writeResult(game))}`;
  const { inline_keyboard } = appButton("🐪 Darsga o'tish");
  return { inline_keyboard: [...(share ? [[{ text: "📤 Natijani ulashish", url: share }]] : []), ...inline_keyboard] };
}

const write = (chat: number, text: string, extra: object = {}) => ({ chat_id: chat, text, parse_mode: "HTML", ...extra });

/** The board as a plain message */
const writeBoard = async (chat: number, game: Game, note?: string) =>
  write(chat, writeGame(game, note), isOver(game) ? { reply_markup: await getEndButtons(chat, game) } : {});

/** Without this Telegram would not tell the bot what the widget asks. It stays, so once for each server is enough */
let hearsWidgets = false;

async function trySendingWidget(chat: number, game: SavedGame): Promise<boolean> {
  const view = await getView(toUserId(chat));
  if (wantsPlain(view)) return false;
  if (!hearsWidgets) await ensureWebhook();
  hearsWidgets = true;
  const message = await sendWidget(chat, {
    html: WORDLE_HTML,
    facts: { day: game.day },
    state: game.guesses.length > 0 ? toState(game) : null,
    caption: writeCaption(knowsWidgets(view)),
    keyboard: isOver(game) ? await getEndButtons(chat, game) : undefined,
  });
  if (message) await d1().prepare("UPDATE wordle SET message = ? WHERE userId = ? AND day = ?").bind(message, toUserId(chat), game.day).run();
  return message !== null;
}

/** /wordle: begins the game of the day, or shows how it stands */
export async function openWordle(chat: number) {
  const game = await beginGame(toUserId(chat));
  if (!(await trySendingWidget(chat, game))) await callBotApi("sendMessage", await writeBoard(chat, game));
}

const showInWidget = async (chat: number, message: number, game: Game) =>
  updateWidget(chat, message, { state: toState(game), keyboard: isOver(game) ? await getEndButtons(chat, game) : undefined });

// ─── Guesses ───

/** What has become of a guess. "over": the game had ended before */
type Outcome = "counted" | "over" | "same" | "length" | "unknown";

/** Adds a guess to the game of today */
async function play(userId: string, game: SavedGame, guess: string): Promise<{ game: SavedGame; outcome: Outcome }> {
  if (isOver(game)) return { game, outcome: "over" };
  if (game.guesses.includes(guess)) return { game, outcome: "same" };
  if (guess.length !== LETTERS) return { game, outcome: "length" };
  if (!isWord(guess)) return { game, outcome: "unknown" };
  const next = { ...game, guesses: [...game.guesses, guess] };
  const { meta } = await d1()
    .prepare("UPDATE wordle SET guesses = ? WHERE userId = ? AND day = ? AND guesses = ?")
    .bind(next.guesses.join(" "), userId, game.day, game.guesses.join(" "))
    .run();
  // Again if another guess of the same student has come in between
  return meta.changes === 1 ? { game: next, outcome: "counted" } : play(userId, (await readGame(userId))!, guess);
}

/** Somebody has written something that is no command. Returns the Bot API call with the answer, or null if it does not belong to a game */
export async function guessWord(chat: number, text: string | undefined): Promise<object | null> {
  const guess = text?.trim().replace(/[.!?]+$/, "").toLowerCase();
  if (!guess || !/^[a-z]+$/.test(guess)) return null;
  const say = (message: object) => ({ method: "sendMessage", ...message });
  const userId = toUserId(chat);
  const saved = await readGame(userId);
  if (!saved) return null;
  if (saved.day < tashkentDay()) {
    if (isOver(saved)) return null;
    await d1().prepare("DELETE FROM wordle WHERE userId = ? AND day = ?").bind(userId, saved.day).run();
    return say(write(chat, OLD_GAME(saved.word)));
  }
  const { game, outcome } = await play(userId, saved, guess);
  switch (outcome) {
    case "over":
      // Telegram repeats a message if the answer to the last guess did not arrive
      return game.guesses.includes(guess) ? say(await writeBoard(chat, game)) : null;
    case "same":
      return say(await writeBoard(chat, game, SAME_WORD));
    case "length":
      return say(write(chat, WRONG_LENGTH));
    case "unknown":
      return say(write(chat, UNKNOWN_WORD(guess)));
  }
  if (game.message) afterwards(showInWidget(chat, game.message, game));
  if (isFound(game)) await cheer(chat);
  return say(await writeBoard(chat, game));
}

/** A guess from a widget, "wordle:<day>:<word>". Returns what the widget shows then, or null if this is no guess */
export async function answerGuess({ chat, message }: { chat: number; message?: number }, data: string): Promise<GameState | null> {
  const [, day, guess] = /^wordle:(\d{4}-\d\d-\d\d):([a-z]{5})$/.exec(data) ?? [];
  if (!day) return null;
  // Never the word of a day that is still to come
  if (day > tashkentDay()) return null;
  if (day < tashkentDay()) return { guesses: [], marks: [], answer: toAnswer(getWordOf(day)), problem: "old" };
  const userId = toUserId(chat);
  const { game, outcome } = await play(userId, await beginGame(userId), guess);
  const problem = outcome === "same" || outcome === "unknown" ? outcome : undefined;
  if (outcome === "counted") {
    const show = async () => {
      if (message) await showInWidget(chat, message, game);
      if (isFound(game)) await cheer(chat);
    };
    afterwards(show());
  }
  return { ...toState(game), ...(problem && { problem }) };
}
