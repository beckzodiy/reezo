// The games of wordle.ts. A student plays by writing to the bot, one game a day.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { appButton, cheer, toUserId } from "./botApi";
import { getInviteLink } from "./referralStore";
import { tashkentDay } from "./time";
import { getWordOf, isFound, isOver, isWord, LETTERS, OLD_GAME, SAME_WORD, UNKNOWN_WORD, writeGame, writeResult, WRONG_LENGTH, type Game } from "./wordle";

function d1() {
  return getRequestContext().env.DB;
}

async function readGame(userId: string): Promise<(Game & { day: string }) | null> {
  const row = await d1().prepare("SELECT day, word, guesses FROM wordle WHERE userId = ?").bind(userId).first<{ day: string; word: string; guesses: string }>();
  return row && { ...row, guesses: row.guesses ? row.guesses.split(" ") : [] };
}

/** The Bot API call that Telegram runs for us */
const say = (chat: number, text: string, extra: object = {}) => ({ method: "sendMessage", chat_id: chat, text, parse_mode: "HTML", ...extra });

/** The board. When the game is over there are buttons to send the result to friends, and to go on learning */
async function show(chat: number, game: Game, note?: string): Promise<object> {
  const text = writeGame(game, note);
  if (!isOver(game)) return say(chat, text);
  // Whoever has never opened the app has no link yet
  const link = await getInviteLink(toUserId(chat)).catch(() => null);
  const share = link && `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(writeResult(game))}`;
  const { inline_keyboard } = appButton("🐪 Darsga o'tish");
  return say(chat, text, { reply_markup: { inline_keyboard: [...(share ? [[{ text: "📤 Natijani ulashish", url: share }]] : []), ...inline_keyboard] } });
}

/** /wordle: begins the game of the day, or shows how it stands */
export async function openWordle(chat: number): Promise<object> {
  const userId = toUserId(chat);
  const today = tashkentDay();
  await d1()
    .prepare(
      `INSERT INTO wordle (userId, day, word) VALUES (?1, ?2, ?3)
       ON CONFLICT(userId) DO UPDATE SET day = excluded.day, word = excluded.word, guesses = '' WHERE day < excluded.day`
    )
    .bind(userId, today, getWordOf(today))
    .run();
  return show(chat, (await readGame(userId))!);
}

/** Somebody has written something that is no command. Null if it does not belong to a game */
export async function guessWord(chat: number, text: string | undefined): Promise<object | null> {
  const guess = text?.trim().replace(/[.!?]+$/, "").toLowerCase();
  if (!guess || !/^[a-z]+$/.test(guess)) return null;
  const userId = toUserId(chat);
  // Again if another message of the same student has come in between
  for (let i = 0; i < 3; i++) {
    const game = await readGame(userId);
    if (!game) return null;
    const { day, word, guesses } = game;
    if (guesses.includes(guess) && day === tashkentDay()) return show(chat, game, isOver(game) ? "" : SAME_WORD);
    if (isOver(game)) return null;
    if (day < tashkentDay()) {
      await d1().prepare("DELETE FROM wordle WHERE userId = ? AND day = ?").bind(userId, day).run();
      return say(chat, OLD_GAME(word));
    }
    if (guess.length !== LETTERS) return say(chat, WRONG_LENGTH);
    if (!isWord(guess)) return say(chat, UNKNOWN_WORD(guess));
    const next = { word, guesses: [...guesses, guess] };
    const { meta } = await d1()
      .prepare("UPDATE wordle SET guesses = ? WHERE userId = ? AND day = ? AND guesses = ?")
      .bind(next.guesses.join(" "), userId, day, guesses.join(" "))
      .run();
    if (meta.changes === 0) continue;
    if (isFound(next)) await cheer(chat);
    return show(chat, next);
  }
  return null;
}
