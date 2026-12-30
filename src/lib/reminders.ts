// The bot reminds students of their lessons with a sticker of Bo'ta and a few words.
// The timer in workers/reminders starts it every evening.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { BotApiError, callBotApi, ensureWebhook, findStickers, sendMessage, toChat, toUserId, type Stickers } from "./botApi";
import { toFirstName } from "./profile";
import { IS_REACHABLE, IS_SILENT, IS_SPEAKER, writeTo } from "./reach";
import { FIRST_STEPS, STEPS, writeReminder, type Occasion, type Step } from "./reminderTexts";
import { countStreak } from "./streak";
import { isNight, tashkentDay, tashkentHour, tashkentMidnight } from "./time";
import { sendWordSample } from "./wordQuizStore";
import { IS_ACTIVE, IS_LEARNING } from "./xp";

/** Hours in Tashkent. At night nobody gets a message, whenever the timer may ask for it */
const FROM_HOUR = 17;
const TO_HOUR = 21;
/** How many students one call looks at */
const LOOK_AT = 100;
/** And to how many of them it writes: Cloudflare allows 50 requests in one call, and every student takes three */
const WRITE_TO = 12;
/** Who has come so long ago and has not learned anything yet gets the first message. After a day it is the turn of the reminders */
const NEW_FROM_MS = 60 * 60 * 1000;
const NEW_UNTIL_MS = 24 * 60 * 60 * 1000;

function d1() {
  return getRequestContext().env.DB;
}

// ─── The timer ───

/** Our timer has access to the database, and writes a new key there before it asks. Nobody else can know it. */
export async function isFromTimer(key: string | null): Promise<boolean> {
  if (!key) return false;
  const row = await d1().prepare("SELECT value FROM meta WHERE key = 'timerKey'").first<{ value: string }>();
  return row?.value === key;
}

/** SQL for the students (users u) who have learned something */
const HAS_LEARNED = `EXISTS (SELECT 1 FROM xp_events WHERE userId = u.id AND ${IS_LEARNING})`;
/** And for those who have not got another message since ?2 */
const IS_LEFT_ALONE = `NOT EXISTS (
         SELECT 1 FROM broadcasts b JOIN broadcast_receivers br ON br.broadcastId = b.id
         WHERE b.createdAt >= ?2 AND br.userId = u.id AND br.state = 'sent')
         AND NOT EXISTS (SELECT 1 FROM premium_notes WHERE userId = u.id AND sentAt >= ?2)`;

interface Student {
  id: string;
  name: string;
  isOn: number;
  /** YYYY-MM-DD in Tashkent, like all days */
  joined: string;
  hasLearned: number;
  /** The last day of the streak */
  lastDay: string | null;
  /** The last reminder */
  day: string | null;
  step: number | null;
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** Which reminder a student gets today. Every step comes only once until the student learns again. */
function getStep({ isOn, joined, hasLearned, lastDay, day, step }: Student, today: string): Step | undefined {
  if (!isOn || day === today) return undefined;
  const since = lastDay ?? joined;
  const done = day && step && day > since ? step : 0;
  const steps: readonly Step[] = hasLearned ? STEPS : FIRST_STEPS;
  return steps.filter((s) => s <= daysBetween(since, today) && s > done).pop();
}

async function getStreaks(ids: string[], today: string): Promise<Map<string, number>> {
  const marks = ids.map(() => "?").join(", ");
  const db = d1();
  const [events, shields] = await db.batch([
    db.prepare(`SELECT DISTINCT userId, day FROM xp_events WHERE ${IS_ACTIVE} AND userId IN (${marks})`).bind(...ids),
    db.prepare(`SELECT userId, usedFor AS day FROM shields WHERE usedFor IS NOT NULL AND userId IN (${marks})`).bind(...ids),
  ]);
  const daysOf = (id: string, rows: unknown[]) =>
    new Set((rows as { userId: string; day: string }[]).filter((row) => row.userId === id).map((row) => row.day));
  return new Map(ids.map((id) => [id, countStreak(daysOf(id, events.results), daysOf(id, shields.results), today)]));
}

/**
 * Writes to some of the students who have not learned for a while, and have not got another message today. `next` is where the
 * next call has to go on, and null if everybody has had a turn.
 */
export async function sendReminders(after: string): Promise<{ next: string | null; sent: number }> {
  const hour = tashkentHour();
  if (hour < FROM_HOUR || hour >= TO_HOUR) return { next: null, sent: 0 };
  // The bot has to hear the /stop that its messages speak of. Once in every round is enough
  if (!after) await ensureWebhook().catch((error) => console.error("Webhook error:", error));
  const today = tashkentDay();
  const { results: students } = await d1()
    .prepare(
      `SELECT u.id, u.name, coalesce(p.reminders, 1) AS isOn, date(u.createdAt, '+5 hours') AS joined, r.day, r.step,
              (SELECT max(day) FROM xp_events WHERE userId = u.id AND ${IS_ACTIVE}) AS lastDay,
              ${HAS_LEARNED} AS hasLearned
       FROM users u LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN reminders r ON r.userId = u.id
       WHERE u.id > ?1 AND ${IS_REACHABLE} AND NOT ${IS_SPEAKER} AND ${IS_LEFT_ALONE}
       ORDER BY u.id LIMIT ?3`
    )
    .bind(after, tashkentMidnight(), LOOK_AT)
    .all<Student>();
  const due = students.flatMap((student) => {
    const step = getStep(student, today);
    return step ? [{ student, step }] : [];
  });
  const batch = due.slice(0, WRITE_TO);
  const next =
    due.length > batch.length ? batch[batch.length - 1].student.id : students.length === LOOK_AT ? students[LOOK_AT - 1].id : null;
  if (batch.length === 0) return { next, sent: 0 };

  const [stickers, streaks] = await Promise.all([
    findStickers().catch(() => ({})), // then the bot writes without them
    getStreaks(batch.map(({ student }) => student.id), today),
  ]);
  let sent = 0;
  for (const { student, step } of batch) {
    const isWritten = await remind(student, step, today, {
      streak: streaks.get(student.id) ?? 0,
      stickers,
    });
    if (isWritten) sent++;
  }
  return { next, sent };
}

/**
 * Writes to some of those who came an hour ago and have left without the first lesson. Everybody gets this only once, and no
 * other reminder on that day. Returns whether there may be more of them.
 */
export async function greetNewcomers(): Promise<boolean> {
  if (isNight()) return false;
  const now = Date.now();
  const today = tashkentDay();
  const { results: students } = await d1()
    .prepare(
      `SELECT u.id, u.name, date(u.createdAt, '+5 hours') AS joined, NULL AS day, NULL AS step, 0 AS hasLearned
       FROM users u
       WHERE u.createdAt > ?1 AND u.createdAt <= ?3 AND u.role = 'student' AND ${IS_REACHABLE} AND NOT ${IS_SILENT} AND NOT ${IS_SPEAKER}
         AND ${IS_LEFT_ALONE} AND NOT ${HAS_LEARNED} AND NOT EXISTS (SELECT 1 FROM reminders WHERE userId = u.id)
       ORDER BY u.createdAt LIMIT ?4`
    )
    .bind(new Date(now - NEW_UNTIL_MS).toISOString(), tashkentMidnight(), new Date(now - NEW_FROM_MS).toISOString(), WRITE_TO)
    .all<Student>();
  if (students.length === 0) return false;
  const stickers = await findStickers().catch(() => ({}));
  for (const student of students) await remind(student, 0, today, { streak: 0, stickers });
  return students.length === WRITE_TO;
}

/** Returns false if the student can't be reached or has got the message already. */
async function remind(student: Student, step: Step, today: string, { streak, stickers }: { streak: number; stickers: Stickers }) {
  const message = writeReminder({
    step,
    hasLearned: student.hasLearned === 1,
    streak,
    name: toFirstName(student.name),
    isFirst: !student.day,
    turn: daysBetween("2026-01-01", today),
  });
  // First, so that nobody gets a message twice if the timer asks twice
  const { meta } = await d1()
    .prepare(
      `INSERT INTO reminders (userId, day, step) VALUES (?, ?, ?)
       ON CONFLICT(userId) DO UPDATE SET day = excluded.day, step = excluded.step WHERE day < excluded.day`
    )
    // Whoever came in the evening is greeted in the morning, which takes the place of the reminder after one day
    .bind(student.id, today, step === 0 && today > student.joined ? 1 : step)
    .run();
  if (meta.changes === 0) return false;
  try {
    return (await writeTo(student.id, (chat) => sendMessage(chat, message, stickers))) === null;
  } catch (error) {
    if (error instanceof BotApiError && error.code !== 429) return false;
    // It is not because of the student, so the timer has to try again later
    await d1()
      .prepare("UPDATE reminders SET day = ?, step = ? WHERE userId = ?")
      .bind(student.day ?? "", student.step ?? 0, student.id)
      .run();
    throw error;
  }
}

// ─── What the bot is told ───

export async function switchReminders(chat: number, isOn: boolean) {
  await d1()
    .prepare(
      "INSERT INTO profiles (userId, reminders) VALUES (?, ?) ON CONFLICT(userId) DO UPDATE SET reminders = excluded.reminders"
    )
    .bind(toUserId(chat), +isOn)
    .run();
}

/** Who has said /stop gets the reminders again */
export async function resumeReminders(chat: number) {
  await d1().prepare("UPDATE profiles SET reminders = 1 WHERE userId = ? AND reminders = 0").bind(toUserId(chat)).run();
}

/** Bo'ta waves to somebody who starts the bot */
export async function welcome(chat: number) {
  try {
    const { hello } = await findStickers();
    if (hello) await callBotApi("sendSticker", { chat_id: chat, sticker: hello, disable_notification: true });
  } catch (error) {
    console.error("Sticker error:", error); // the welcome is more important
  }
}

// ─── Samples for admins ───

const SAMPLES: Pick<Occasion, "step" | "hasLearned" | "streak">[] = [
  { step: 2, hasLearned: true, streak: 0 },
  { step: 1, hasLearned: true, streak: 5 },
  { step: 1, hasLearned: true, streak: 1 },
  { step: 4, hasLearned: true, streak: 0 },
  { step: 7, hasLearned: true, streak: 0 },
  { step: 14, hasLearned: true, streak: 0 },
  { step: 0, hasLearned: false, streak: 0 },
  { step: 1, hasLearned: false, streak: 0 },
  { step: 4, hasLearned: false, streak: 0 },
];

/** Sends the word of the morning or one of the reminders to an admin, who wants to see what the students get. */
export async function sendSample(userId: string, name: string, number: number) {
  const round = Math.floor(number / (SAMPLES.length + 1));
  const place = number % (SAMPLES.length + 1);
  if (place === 0) return sendWordSample(userId, round);
  const message = writeReminder({ ...SAMPLES[place - 1], name: toFirstName(name), isFirst: false, turn: round });
  await sendMessage(toChat(userId), message, await findStickers());
}
