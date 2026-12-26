// The daily task to post the video of Bo'ta as a story that mentions the bot.
//
// Telegram tells nobody whether a story was posted or deleted. What the bot has instead:
// - A story that mentions it, or that is forwarded to it, arrives as a message with the numbers of the author and the story.
// - It can send that story on. If that worked in the beginning and Telegram refuses it later, the story is gone.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { appButton, BotApiError, callBotApi, findStickers, sendMessage, toChat, toUserId, type Message } from "./botApi";
import { writeTo } from "./reach";
import { STORY_XP, STORY_XP_LIMITS, type StoryReport, type StoryTask } from "./story";
import { isNight, tashkentDay } from "./time";

const MINUTE = 60_000;
/** So long the story has to stay */
const STAY_MS = 6 * 60 * MINUTE;
/**
 * When the bot looks whether it is still there: soon, because most who delete it do so at once. The timer comes every ten
 * minutes, so the last look is just in time
 */
const LOOKS_MS = [5, 30, 60, 180, 349].map((minutes) => minutes * MINUTE);
/** Stories in one call: Cloudflare allows 50 requests, and one story takes up to ten */
const LOOK_AT = 4;
/** How many the admins see */
const SHOWN = 50;

const AUDIENCE = "storyTask";
const FOR_ALL = "all";
const XP = "storyXp";

const toThanks = (xp: number) => `+${xp} XP! 🎉\n\nHikoyangizni ko'rdim, rahmat! Do'stlaringiz ham ko'rib ulgursin 🐪`;
const DONE = "Bugungi hikoya hisoblab bo'lingan. Ertaga yana joylang, yana XP beraman!";
const OLD = "Bu hikoya avvalroq hisoblangan. XP olish uchun yangisini joylang 🙂";
const NOT_YOURS = "Bu boshqa birovning hikoyasi ekan. XP olish uchun videoni o'zingiz joylang 🙂";
const NO_ACCOUNT = "Avval ilovani bir marta oching, keyin hikoyangizni yana yuboring.";
const toFine = (xp: number): Message => ({
  sticker: "cry",
  text: `−${xp} XP\n\nHikoyangiz muddatidan oldin o'chirildi, shuning uchun ${xp} XP qaytarib olindi.\n\nKeyingi safar u kamida 6 soat tursin, shunda XP sizda qoladi!`,
  button: "Ilovani ochish",
});

function d1() {
  return getRequestContext().env.DB;
}

// ─── Who has the task ───

export interface StorySettings {
  /** Until an admin switches it on for everybody, only the admins have it, so that they can try it */
  isForAll: boolean;
  /** What the next stories bring */
  xp: number;
}

export async function getStorySettings(): Promise<StorySettings> {
  const row = await d1()
    .prepare("SELECT (SELECT value FROM meta WHERE key = ?1) AS audience, (SELECT value FROM meta WHERE key = ?2) AS xp")
    .bind(AUDIENCE, XP)
    .first<{ audience: string | null; xp: string | null }>();
  return { isForAll: row?.audience === FOR_ALL, xp: Number(row?.xp ?? STORY_XP) };
}

export const isStoryXp = (xp: unknown): xp is number =>
  Number.isInteger(xp) && (xp as number) >= STORY_XP_LIMITS.min && (xp as number) <= STORY_XP_LIMITS.max;

/** Changes only what is given */
export async function setStorySettings({ isForAll, xp }: Partial<StorySettings>) {
  const db = d1();
  const set = (key: string, value: string) =>
    db.prepare("INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2").bind(key, value);
  if (isForAll !== undefined) await set(AUDIENCE, isForAll ? FOR_ALL : "admins").run();
  if (xp !== undefined) await set(XP, String(xp)).run();
}

/**
 * How far the student is with today's story, or null if there is no such task. `xp` is what this story has brought, and
 * before that what it would bring now
 */
export async function getStoryTask(userId: string): Promise<{ state: StoryTask; xp: number } | null> {
  if (!userId.startsWith("tg-")) return null; // only in Telegram there are stories
  const [settings, row] = await Promise.all([
    getStorySettings(),
    d1()
      .prepare(
        `SELECT u.role, (SELECT state FROM stories WHERE userId = u.id AND day = ?1) AS state,
                (SELECT xp FROM xp_events WHERE userId = u.id AND kind = 'story' AND ref = ?1) AS given
         FROM users u WHERE u.id = ?2 AND u.status = 'active'`
      )
      .bind(tashkentDay(), userId)
      .first<{ role: string; state: StoryReport["state"] | null; given: number | null }>(),
  ]);
  if (!row || (!settings.isForAll && row.role !== "admin")) return null;
  const isOpen = row.state === null || row.state === "started";
  return { state: isOpen ? "open" : row.state === "deleted" ? "deleted" : "done", xp: row.given ?? settings.xp };
}

/** The student has opened Telegram's window for a new story */
export async function startStory(userId: string) {
  await d1()
    .prepare(
      `INSERT INTO stories (userId, day, startedAt) VALUES (?, ?, ?)
       ON CONFLICT(userId, day) DO UPDATE SET startedAt = excluded.startedAt WHERE state = 'started'`
    )
    .bind(userId, tashkentDay(), Date.now())
    .run();
}

// ─── The bot sees a story ───

export interface StoryMessage {
  message_id: number;
  date: number;
  chat: { id: number };
  story: { chat: { id: number }; id: number };
}

/** Gives the XP for today's story. Returns what the bot answers, or null if there is nothing to say */
export async function onStory({ message_id, date, chat, story }: StoryMessage): Promise<object | null> {
  const userId = toUserId(chat.id);
  const reply = (text: string) => ({ method: "sendMessage", chat_id: chat.id, text, reply_markup: appButton("Ilovani ochish") });
  const task = await getStoryTask(userId);
  if (!task) {
    const isKnown = await d1().prepare("SELECT 1 FROM users WHERE id = ?").bind(userId).first();
    return isKnown || !(await getStorySettings()).isForAll ? null : reply(NO_ACCOUNT);
  }
  if (story.chat.id !== chat.id) return reply(NOT_YOURS);

  const db = d1();
  const day = tashkentDay();
  // The numbers of somebody's stories go up, so an older one never counts again
  const [{ meta }] = await db.batch([
    db
      .prepare(
        `INSERT INTO stories (userId, day, startedAt, storyId, messageId, state)
         SELECT ?1, ?2, ?3, ?4, ?5, 'seen' WHERE NOT EXISTS (SELECT 1 FROM stories WHERE userId = ?1 AND storyId >= ?4)
         ON CONFLICT(userId, day) DO UPDATE SET storyId = excluded.storyId, messageId = excluded.messageId, state = 'seen'
         WHERE state = 'started'`
      )
      .bind(userId, day, date * 1000, story.id, message_id),
    db
      .prepare(
        `INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day)
         SELECT userId, 'story', day, ?3, day FROM stories WHERE userId = ?1 AND day = ?2 AND storyId = ?4`
      )
      .bind(userId, day, task.xp, story.id),
  ]);
  if (meta.changes === 0) return reply(task.state === "open" ? OLD : DONE);
  getRequestContext().ctx.waitUntil(tryLook(userId, day, message_id).catch((error) => console.error("Story error:", error)));
  return reply(toThanks(task.xp));
}

// ─── Is it still there? ───

/** The two ways to send a story on, and what Telegram answers: "ok", or why not */
type Looks = Partial<Record<"copyMessage" | "forwardMessage", string>>;
const WAYS = ["copyMessage", "forwardMessage"] as const;

/** Sends the message with the story to the same chat without a sound, and takes it away again at once */
async function look(chat: string, messageId: number, ways: readonly (typeof WAYS)[number][]): Promise<Looks> {
  const looks: Looks = {};
  for (const way of ways) {
    try {
      const copy = await callBotApi<{ message_id: number; story?: object }>(way, {
        chat_id: chat,
        from_chat_id: chat,
        message_id: messageId,
        disable_notification: true,
      });
      await callBotApi("deleteMessage", { chat_id: chat, message_id: copy.message_id }).catch((error) => console.error("Story error:", error));
      looks[way] = way === "forwardMessage" && !copy.story ? "no story" : "ok";
    } catch (error) {
      if (!(error instanceof BotApiError) || error.code !== 400) throw error;
      looks[way] = error.description;
    }
  }
  return looks;
}

/** Only a story that the bot could send on in the beginning can be missed later */
async function tryLook(userId: string, day: string, messageId: number) {
  const looks = await look(toChat(userId), messageId, WAYS);
  const works = WAYS.some((way) => looks[way] === "ok");
  await d1()
    .prepare(`UPDATE stories SET note = ?, state = CASE WHEN state = 'seen' THEN ? ELSE state END WHERE userId = ? AND day = ?`)
    .bind(JSON.stringify([looks]), works ? "seen" : "unchecked", userId, day)
    .run();
}

/** The student may have deleted the message or the whole chat. That says nothing about the story */
const isAboutChat = (answer: string) => /message .*not found|chat not found/i.test(answer);

interface Row {
  userId: string;
  day: string;
  startedAt: number;
  messageId: number;
  note: string;
}

/** For the timer: looks after the stories whose time has come. Returns whether there was something to do */
export async function lookAfterStories(): Promise<boolean> {
  const now = Date.now();
  const due = LOOKS_MS.map((ms, checks) => `(checks <= ${checks} AND startedAt <= ${now - ms})`).join(" OR ");
  const { results } = await d1()
    .prepare(`SELECT userId, day, startedAt, messageId, note FROM stories WHERE state = 'seen' AND (${due}) ORDER BY startedAt LIMIT ?`)
    .bind(LOOK_AT)
    .all<Row>();
  for (const row of results) await lookAfter(row, now);
  return results.length > 0;
}

async function lookAfter({ userId, day, startedAt, messageId, note }: Row, now: number) {
  const age = now - startedAt;
  // One look is enough, also if the timer was late and more than one was due
  const checks = LOOKS_MS.filter((ms) => ms <= age).length;
  const answers = note ? (JSON.parse(note) as Looks[]) : [];
  const save = (state: StoryReport["state"], looks?: Looks) =>
    d1()
      .prepare("UPDATE stories SET state = ?, checks = ?, note = ? WHERE userId = ? AND day = ? AND state = 'seen'")
      .bind(state, checks, JSON.stringify(looks ? [...answers, looks] : answers), userId, day)
      .run();
  // Whatever happens after that time is up to the student
  if (age > STAY_MS) return save("stayed");

  const ways = WAYS.filter((way) => answers[0]?.[way] === "ok");
  if (ways.length === 0) return save("unchecked");
  const chat = toChat(userId);
  let looks: Looks = {};
  const reason = await writeTo(userId, async () => (looks = await look(chat, messageId, ways)));
  if (reason) return save("unchecked");
  const isGone = () => ways.some((way) => looks[way] !== "ok" && !isAboutChat(looks[way]!));
  // Once more, so that nobody loses XP because of a moment
  if (isGone()) looks = await look(chat, messageId, ways);
  if (isGone()) return takeBack(userId, day, () => save("deleted", looks));
  await save(checks === LOOKS_MS.length ? "stayed" : "seen", looks);
}

/**
 * What the story has brought goes away, on the same day on which it came, so that every sum is as if it had never been there.
 * An admin may have set another number since then
 */
async function takeBack(userId: string, day: string, save: () => Promise<{ meta: { changes: number } }>) {
  if ((await save()).meta.changes === 0) return;
  const fine = await d1()
    .prepare(
      `INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day)
       SELECT userId, kind, ref || ' deleted', -xp, day FROM xp_events WHERE userId = ? AND kind = 'story' AND ref = ?
       RETURNING -xp AS xp`
    )
    .bind(userId, day)
    .first<{ xp: number }>();
  if (!fine) return;
  const stickers = await findStickers().catch(() => ({}));
  await writeTo(userId, (chat) => sendMessage(chat, toFine(fine.xp), stickers, isNight())).catch((error) => console.error("Story error:", error));
}

// ─── What the admins see ───

export async function listStories(): Promise<StoryReport[]> {
  const { results } = await d1()
    .prepare(
      `SELECT s.userId, u.name, u.notes, s.startedAt, s.state, s.note, s.storyId
       FROM stories s JOIN users u ON u.id = s.userId ORDER BY s.startedAt DESC LIMIT ?`
    )
    .bind(SHOWN)
    .all<Omit<StoryReport, "link"> & { notes: string | null; storyId: number | null }>();
  return results.map(({ notes, storyId, ...report }) => {
    const username = notes?.match(/^Telegram: @(\w+)$/)?.[1];
    return { ...report, link: username && storyId ? `https://t.me/${username}/s/${storyId}` : null };
  });
}
