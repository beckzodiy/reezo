// Sends the word of the morning to the students, and hears what they tap. The timer in workers/reminders starts it, see
// app/api/telegram/tasks. The words and texts are in wordQuiz.ts.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { appButton, BotApiError, callBotApi, ensureWebhook, findStickers, toChat, toUserId } from "./botApi";
import { LEVELS } from "./course";
import { findPlace, levelOf } from "./coursePlace";
import { IS_REACHABLE, IS_SILENT, IS_SPEAKER, setReachable, writeTo } from "./reach";
import { tashkentDay, tashkentHour, tashkentMidnight } from "./time";
import { getWordQuiz, MOST_MISSED, readTap, SAMPLE_DAY, sampleOf, writeAnswer, writeQuestion, writeTap, type WordQuiz } from "./wordQuiz";

/** Hours in Tashkent. Everybody gets the word in the first minutes, the rest is for a morning on which something goes wrong */
const FROM_HOUR = 8;
const TO_HOUR = 11;
/** How many students one call writes to: Cloudflare allows 50 requests in it */
const WRITE_TO = 30;
/** Telegram allows 30 messages in a second */
const AT_ONCE = 8;

function d1() {
  return getRequestContext().env.DB;
}

interface Student {
  id: string;
  startLevel: number | null;
  /** Ids of the finished lessons with spaces between them */
  done: string | null;
  /** The word before this one, or null if this is the first */
  day: string | null;
  pick: number | null;
  missed: number | null;
  streak: number | null;
}

const PLACE = `u.startLevel, (SELECT group_concat(ref, ' ') FROM xp_events WHERE userId = u.id AND kind = 'course') AS done`;

/** The level on which the student is learning. Whoever has finished everything stays on the highest one */
function getLevel({ startLevel, done }: Pick<Student, "startLevel" | "done">): number {
  const { current } = findPlace({ courseDone: done?.split(" ") ?? [], startLevel });
  return current ? levelOf(current) : LEVELS.length - 1;
}

const ask = (chat: string, day: string, { word, options, right }: WordQuiz, state: Parameters<typeof writeQuestion>[1]) =>
  callBotApi("sendMessage", {
    chat_id: chat,
    text: writeQuestion(word, state),
    parse_mode: "HTML",
    reply_markup: { inline_keyboard: options.map((text, pick) => [{ text, callback_data: writeTap({ day, pick, right, word }) }]) },
  });

/**
 * Sends the word of the day to the next students, once to each of them. Left out are those who have said /stop, who came only
 * today or have got another message already, and who has not answered the last words. Returns whether there may be more of them.
 */
export async function sendWords(): Promise<boolean> {
  const hour = tashkentHour();
  if (hour < FROM_HOUR || hour >= TO_HOUR) return false;
  const db = d1();
  const today = tashkentDay();
  const { results: students } = await db
    .prepare(
      `SELECT u.id, ${PLACE}, q.day, q.pick, q.missed, q.streak
       FROM users u LEFT JOIN word_quiz q ON q.userId = u.id
       WHERE ${IS_REACHABLE} AND NOT ${IS_SILENT} AND NOT ${IS_SPEAKER} AND u.createdAt < ?2
         AND (q.day IS NULL OR (q.day < ?1 AND (q.pick IS NOT NULL OR q.missed < ?3)))
         AND NOT EXISTS (SELECT 1 FROM reminders WHERE userId = u.id AND day = ?1)
       LIMIT ?4`
    )
    .bind(today, new Date(tashkentMidnight()).toISOString(), MOST_MISSED, WRITE_TO)
    .all<Student>();
  if (students.length === 0) return false;
  await ensureWebhook(); // or else the bot would not hear of the buttons

  // First, so that nobody gets a word twice if the timer asks twice
  const { results: rows } = await db
    .prepare(
      `INSERT INTO word_quiz (userId, day) SELECT value, ?2 FROM json_each(?1) WHERE true
       ON CONFLICT(userId) DO UPDATE SET day = excluded.day, missed = CASE WHEN pick IS NULL THEN missed + 1 ELSE 1 END, pick = NULL
       WHERE day < excluded.day RETURNING userId, missed, streak`
    )
    .bind(JSON.stringify(students.map(({ id }) => id)), today)
    .all<{ userId: string; missed: number; streak: number }>();
  const taken = new Map(rows.map((row) => [row.userId, row]));
  const waiting = students.filter(({ id }) => taken.has(id));

  /** Telegram is too busy, or can't be reached */
  let problem: unknown = null;
  const unsent: Student[] = [];
  for (let i = 0; i < waiting.length; i += AT_ONCE) {
    const group = waiting.slice(i, i + AT_ONCE);
    if (problem) {
      unsent.push(...group);
      continue;
    }
    await Promise.all(
      group.map(async (student) => {
        const { missed, streak } = taken.get(student.id)!;
        const quiz = getWordQuiz(getLevel(student), today);
        try {
          await writeTo(student.id, (chat) => ask(chat, today, quiz, { isFirst: student.day === null, missed, streak }));
        } catch (error) {
          problem = error;
          // Without an answer nobody knows whether it has arrived, and twice is worse than never
          if (error instanceof BotApiError) unsent.push(student);
        }
      })
    );
  }
  if (unsent.length > 0) await putBack(unsent, today);
  if (problem) console.error("Word quiz error:", problem);
  return !problem && students.length === WRITE_TO;
}

/** Makes it as if these students had not had a turn today, so that the timer tries them again */
const putBack = (students: Student[], today: string) =>
  d1().batch([
    d1()
      .prepare(
        `UPDATE word_quiz SET day = was.day, pick = was.pick, missed = was.missed
         FROM (SELECT value ->> 'id' AS id, value ->> 'day' AS day, value ->> 'pick' AS pick, value ->> 'missed' AS missed FROM json_each(?1)) AS was
         WHERE userId = was.id AND was.day IS NOT NULL AND word_quiz.day = ?2`
      )
      .bind(JSON.stringify(students), today),
    d1()
      .prepare("DELETE FROM word_quiz WHERE day = ?2 AND userId IN (SELECT value FROM json_each(?1))")
      .bind(JSON.stringify(students.filter(({ day }) => day === null).map(({ id }) => id)), today),
  ]);

// ─── Answers ───

/** What Telegram sends when somebody taps a button under a message */
export interface ButtonTap {
  id: string;
  from: { id: number };
  data?: string;
  /** Without the buttons if it is very old */
  message?: { message_id: number; reply_markup?: { inline_keyboard: { text: string }[][] } };
}

/** Shows the answer in place of the question. The first tap counts. Returns the Bot API call that ends the waiting of the button */
export async function onButtonTap({ id, from, data, message }: ButtonTap): Promise<object> {
  const done = { method: "answerCallbackQuery", callback_query_id: id };
  const tap = readTap(data);
  if (!tap || !message) return done;
  const userId = toUserId(from.id);
  await setReachable(userId);

  const db = d1();
  const [saved, rows] = await db.batch([
    db
      .prepare(
        `UPDATE word_quiz SET pick = ?3, streak = CASE WHEN missed > 1 THEN 1 ELSE streak + 1 END
         WHERE userId = ?1 AND day = ?2 AND pick IS NULL`
      )
      .bind(userId, tap.day, tap.pick),
    db.prepare("SELECT pick, streak FROM word_quiz WHERE userId = ? AND day = ?").bind(userId, tap.day),
  ]);
  const last = rows.results[0] as { pick: number; streak: number } | undefined;
  // If the message could not be changed the first time, Telegram tells of the same tap again
  const counted = { ...tap, pick: last?.pick ?? tap.pick };
  const chosen = message.reply_markup?.inline_keyboard[counted.pick]?.[0]?.text ?? "";
  const text = writeAnswer(counted, { chosen, streak: last?.streak ?? null });
  if (!text) return done;
  try {
    await callBotApi("editMessageText", {
      chat_id: from.id,
      message_id: message.message_id,
      text,
      parse_mode: "HTML",
      reply_markup: appButton("🐪 Darsga o'tish"),
    });
  } catch (error) {
    // Two fast taps: the message shows the answer already
    if (!(error instanceof BotApiError && error.code === 400)) throw error;
    return done;
  }
  if (counted.pick === counted.right && (!last || saved.meta.changes === 1)) await cheer(from.id);
  return done;
}

/** Bo'ta is happy about a right answer */
async function cheer(chat: number) {
  try {
    const { cheer, ok } = await findStickers();
    const sticker = cheer ?? ok;
    if (sticker) await callBotApi("sendSticker", { chat_id: chat, sticker, disable_notification: true });
  } catch (error) {
    console.error("Sticker error:", error); // the answer is there, and that is more important
  }
}

/** Sends a word to an admin, who wants to see what the students get. The answer changes nothing */
export async function sendWordSample(userId: string, number: number) {
  const student = await d1().prepare(`SELECT ${PLACE} FROM users u WHERE id = ?`).bind(userId).first<Pick<Student, "startLevel" | "done">>();
  await ensureWebhook();
  await ask(toChat(userId), SAMPLE_DAY, sampleOf(getLevel(student!), number), { isFirst: true, missed: 1, streak: 0 });
}
