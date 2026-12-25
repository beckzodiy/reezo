// The bot reminds students of their lessons with a sticker of Bo'ta and a few words.
// The timer in workers/reminders starts it every evening.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { appButton, BotApiError, callBotApi, ensureWebhook, findStickers, type Sticker } from "./botApi";
import { splitName } from "./profile";
import { FIRST_STEPS, STEPS, writeReminder, type Message, type Occasion, type Step } from "./reminderTexts";
import { countStreak } from "./streak";
import { tashkentDay, tashkentHour } from "./time";

/** Hours in Tashkent. At night nobody gets a message, whenever the timer may ask for it */
const FROM_HOUR = 17;
const TO_HOUR = 21;
/** How many students one call looks at */
const LOOK_AT = 100;
/** And to how many of them it writes: Cloudflare allows 50 requests in one call, and every student takes three */
const WRITE_TO = 12;
/** Telegram gives this to somebody without a name, see telegramAuth.ts */
const NO_NAME = "O'quvchi";

function d1() {
  return getRequestContext().env.DB;
}

/** The accounts of Telegram have the id of the chat in theirs */
const toUserId = (chat: number | string) => `tg-${chat}`;
const toChat = (userId: string) => userId.slice(3);

// ─── The timer ───

/** Our timer has access to the database, and writes a new key there before it asks. Nobody else can know it. */
export async function isFromTimer(key: string | null): Promise<boolean> {
  if (!key) return false;
  const row = await d1().prepare("SELECT value FROM meta WHERE key = 'timerKey'").first<{ value: string }>();
  return row?.value === key;
}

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
    db.prepare(`SELECT DISTINCT userId, day FROM xp_events WHERE userId IN (${marks})`).bind(...ids),
    db.prepare(`SELECT userId, usedFor AS day FROM shields WHERE usedFor IS NOT NULL AND userId IN (${marks})`).bind(...ids),
  ]);
  const daysOf = (id: string, rows: unknown[]) =>
    new Set((rows as { userId: string; day: string }[]).filter((row) => row.userId === id).map((row) => row.day));
  return new Map(ids.map((id) => [id, countStreak(daysOf(id, events.results), daysOf(id, shields.results), today)]));
}

/**
 * Writes to some of the students who have not learned for a while. `next` is where the next call has to go on, and
 * null if everybody has had a turn.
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
              (SELECT max(day) FROM xp_events WHERE userId = u.id) AS lastDay,
              EXISTS (SELECT 1 FROM xp_events WHERE userId = u.id AND kind <> 'bonus') AS hasLearned
       FROM users u LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN reminders r ON r.userId = u.id
       WHERE u.id LIKE 'tg-%' AND u.id > ? AND u.status = 'active' ORDER BY u.id LIMIT ?`
    )
    .bind(after, LOOK_AT)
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

type Stickers = Partial<Record<Sticker, string>>;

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
    .bind(student.id, today, step)
    .run();
  if (meta.changes === 0) return false;
  try {
    await send(toChat(student.id), message, stickers);
    return true;
  } catch (error) {
    // The student has blocked the bot, for example
    if (error instanceof BotApiError && error.code !== 429) return false;
    // It is not because of the student, so the timer has to try again later
    await d1()
      .prepare("UPDATE reminders SET day = ?, step = ? WHERE userId = ?")
      .bind(student.day ?? "", student.step ?? 0, student.id)
      .run();
    throw error;
  }
}

const toFirstName = (name: string) => (name === NO_NAME ? "" : splitName(name).first);

/** First the sticker, but only the text rings */
async function send(chat: string, { sticker, text, button }: Message, stickers: Stickers) {
  const file = stickers[sticker];
  if (file) await callBotApi("sendSticker", { chat_id: chat, sticker: file, disable_notification: true });
  await callBotApi("sendMessage", { chat_id: chat, text, reply_markup: appButton(button) });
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

/** Bo'ta waves to somebody who starts the bot, and will remind them of the lessons. */
export async function welcome(chat: number) {
  await d1().prepare("UPDATE profiles SET reminders = 1 WHERE userId = ? AND reminders = 0").bind(toUserId(chat)).run();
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
  { step: 1, hasLearned: false, streak: 0 },
  { step: 4, hasLearned: false, streak: 0 },
];

/** Sends one of the reminders to an admin, who wants to see what the students get. */
export async function sendSample(userId: string, name: string, number: number) {
  const message = writeReminder({
    ...SAMPLES[number % SAMPLES.length],
    name: toFirstName(name),
    isFirst: false,
    turn: Math.floor(number / SAMPLES.length),
  });
  await send(toChat(userId), message, await findStickers());
}
