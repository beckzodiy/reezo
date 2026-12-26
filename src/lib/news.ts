// A message that the bot sends once, at the end of December 2026. Those who were there before hear of the new lessons, and
// that the app will ask for their level of English. All of this can go when everybody has it.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { appButton, BotApiError, callBotApi, findStickers, toChat, type Stickers } from "./botApi";
import { toFirstName } from "./profile";
import { tashkentDay, tashkentHour } from "./time";

const LAST_DAY = "2026-12-27";
/** Hours in Tashkent */
const FROM_HOUR = 8;
const TO_HOUR = 21;
/** When the first of the lessons went live. For whoever came later they are not new */
const RELEASE = "2026-12-25T23:22:00.000Z";
/** Cloudflare allows 50 requests in one call, and every student takes three */
const WRITE_TO = 12;

interface Student {
  id: string;
  name: string;
  /** Has finished a lesson of the course */
  hasBegun: number;
  /** The last reminder */
  day: string | null;
  step: number | null;
}

export interface News {
  /** Where the next call has to go on, or null if everybody has had a turn */
  next: string | null;
  /** The numbers of the messages in each chat: with them the bot could still change or delete them */
  sent: { chat: string; messages: number[] }[];
  /** Why the others can't be reached */
  missed: string[];
  /** Why the call has stopped early. `next` is the same as before then: nobody who has the message gets it again */
  problem?: string;
}

const write = ({ name, hasBegun }: Student) => {
  const firstName = toFirstName(name);
  return [
    `Yaxshi yangiligim bor${firstName && `, ${firstName}`}! 🎉`,
    "Kursga 300 ta yangi dars qo'shildi. Endi unda beshta daraja bor: A1, A2, B1, B2 va C1.",
    "Ilovani ochsangiz, ingliz tilini qanchalik bilishingizni so'rayman" +
      (hasBegun
        ? ". Keyin qayerdan davom etishni o'zingiz tanlaysiz, bajargan darslaringiz esa joyida qoladi."
        : ", keyin darslarni sizga mos joydan boshlaymiz!"),
    "Eslatmalarni o'chirish: /stop",
  ].join("\n\n");
};

/** Writes to some of the students, or only to the owner if it is a sample. */
export async function sendNews(after: string, isSample: boolean): Promise<News> {
  const news: News = { next: null, sent: [], missed: [] };
  const today = tashkentDay();
  const hour = tashkentHour();
  if (today > LAST_DAY || hour < FROM_HOUR || hour >= TO_HOUR) return news;
  const db = getRequestContext().env.DB;
  // Whoever has told the level already has seen the same news in the app
  const audience = isSample ? "u.isOwner = 1" : `u.englishLevel IS NULL AND u.createdAt < '${RELEASE}'`;
  const { results: students } = await db
    .prepare(
      `SELECT u.id, u.name, r.day, r.step,
              EXISTS (SELECT 1 FROM xp_events WHERE userId = u.id AND kind = 'course') AS hasBegun
       FROM users u LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN reminders r ON r.userId = u.id
       WHERE u.id LIKE 'tg-%' AND u.id > ?1 AND u.status = 'active' AND ${audience}
         AND coalesce(p.reminders, 1) = 1 AND coalesce(r.day, '') < ?2
       ORDER BY u.id LIMIT ?3`
    )
    .bind(after, today, WRITE_TO)
    .all<Student>();
  if (students.length === 0) return news;

  const stickers: Stickers = await findStickers().catch(() => ({})); // then the bot writes without them
  for (const student of students) {
    // First, so that nobody gets it twice. It takes the place of today's reminder: there is one message a day at most
    const { meta } = await db
      .prepare(
        `INSERT INTO reminders (userId, day, step) VALUES (?, ?, 0)
         ON CONFLICT(userId) DO UPDATE SET day = excluded.day WHERE day < excluded.day`
      )
      .bind(student.id, today)
      .run();
    if (meta.changes === 0) continue;
    const chat = toChat(student.id);
    const send = async (method: string, params: object) =>
      (await callBotApi<{ message_id: number }>(method, { chat_id: chat, ...params })).message_id;
    try {
      const messages: number[] = [];
      if (stickers.read) messages.push(await send("sendSticker", { sticker: stickers.read, disable_notification: true }));
      messages.push(await send("sendMessage", { text: write(student), reply_markup: appButton("🎯 Darajamni tanlash") }));
      news.sent.push({ chat, messages });
    } catch (error) {
      // The student has blocked the bot, for example
      if (error instanceof BotApiError && error.code !== 429) {
        news.missed.push(error.message);
        continue;
      }
      // It is not because of the student, so the next call has to try again
      await db
        .prepare("UPDATE reminders SET day = ?, step = ? WHERE userId = ?")
        .bind(student.day ?? "", student.step ?? 0, student.id)
        .run();
      return { ...news, next: after, problem: String(error) };
    }
  }
  if (students.length === WRITE_TO) news.next = students[WRITE_TO - 1].id;
  return news;
}
