// What the bot of ELEVEL writes by itself: a reminder in the evening if the streak would end, and good news from the league.
// Never at night, and at most one reminder a day. /stop turns the reminders off.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { countStreak } from "../streak";
import { addDays, tashkentDay, tashkentHour } from "../time";
import { LEAGUES } from ".";
import { hasIeltsBot, tellIeltsStudent } from "./bot";
import { closeWeeks } from "./progress";

/** Hours in Tashkent */
const REMIND_FROM = 19;
const NEWS_FROM = 9;
const UNTIL = 21;
/** Cloudflare allows 50 requests in one call, and every student takes up to three */
const WRITE_TO = 12;

function d1() {
  return getRequestContext().env.DB;
}

/** For the timer. Returns true if it has to be called again */
export async function lookAfterElevel(): Promise<boolean> {
  await closeWeeks();
  if (!hasIeltsBot()) return false;
  const hour = tashkentHour();
  if (hour >= UNTIL || hour < NEWS_FROM) return false;
  return (await tellNews()) || (hour >= REMIND_FROM && (await remind()));
}

/** Who is in a higher league now. Who has seen it in the app already hears nothing */
async function tellNews(): Promise<boolean> {
  const db = d1();
  const { results } = await db
    .prepare(
      `SELECT e.week, e.userId, e.place, s.league FROM ielts_seats e JOIN ielts_students s ON s.userId = e.userId
       WHERE e.moved = 1 AND e.isTold = 0 LIMIT ${WRITE_TO}`
    )
    .all<{ week: string; userId: string; place: number; league: number }>();
  for (const { week, userId, place, league } of results) {
    // First, so that nobody hears it twice if something breaks
    await db.prepare("UPDATE ielts_seats SET isTold = 1 WHERE week = ? AND userId = ?").bind(week, userId).run();
    const text = `Hafta yakuni: ${place}-o'rin. Endi ${LEAGUES[league]} ligasidasiz.`;
    await tellIeltsStudent(userId, { text, button: "Ligani ko'rish", page: "rating" }, false).catch((error) => console.error("League message error:", error));
  }
  return results.length === WRITE_TO;
}

/** Who has practised yesterday and not yet today */
async function remind(): Promise<boolean> {
  const db = d1();
  const today = tashkentDay();
  const { results } = await db
    .prepare(
      `SELECT s.userId FROM ielts_students s JOIN users u ON u.id = s.userId AND u.status = 'active'
       WHERE s.hasChat = 1 AND s.reminds = 1 AND coalesce(s.remindedOn, '') <> ?1
         AND EXISTS (SELECT 1 FROM ielts_days WHERE userId = s.userId AND day = ?2) AND NOT EXISTS (SELECT 1 FROM ielts_days WHERE userId = s.userId AND day = ?1)
       LIMIT ${WRITE_TO}`
    )
    .bind(today, addDays(today, -1))
    .all<{ userId: string }>();
  for (const { userId } of results) {
    const [, days, saved] = await db.batch([
      db.prepare("UPDATE ielts_students SET remindedOn = ? WHERE userId = ?").bind(today, userId),
      db.prepare("SELECT day FROM ielts_days WHERE userId = ?").bind(userId),
      db.prepare("SELECT usedFor AS day FROM ielts_extras WHERE userId = ? AND usedFor IS NOT NULL AND kind = 'freeze'").bind(userId),
    ]);
    const toSet = (rows: unknown[]) => new Set((rows as { day: string }[]).map(({ day }) => day));
    const text = `${countStreak(toSet(days.results), toSet(saved.results), today)} kunlik seriya bugun uzilib qoladi. Bitta mashq kifoya.\n\nO'chirish: /stop`;
    await tellIeltsStudent(userId, { text, button: "Mashq qilish" }, false).catch((error) => console.error("IELTS reminder error:", error));
  }
  return results.length === WRITE_TO;
}
