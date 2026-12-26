// The daily task to post the video of Bo'ta as a story that mentions the bot.
//
// Telegram tells nobody whether a story was posted or deleted. What the bot has instead:
// - A story that mentions it, or that is forwarded to it, arrives as a message with the numbers of the author and the story.
// - It can send that story on. If that worked in the beginning and Telegram refuses it later, the story is gone.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { appButton, BotApiError, callBotApi, findStickers, sendMessage, toChat, toUserId, type Message } from "./botApi";
import { writeTo } from "./reach";
import { STORY_XP, type StoryReport, type StoryTask } from "./story";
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

const SEEN = `+${STORY_XP} XP! 🎉\n\nHikoyangizni ko'rdim, rahmat! Do'stlaringiz ham ko'rib ulgursin 🐪`;
const DONE = `Bugungi hikoya hisoblab bo'lingan. Ertaga yana joylang, yana +${STORY_XP} XP beraman!`;
const OLD = "Bu hikoya avvalroq hisoblangan. XP olish uchun yangisini joylang 🙂";
const NOT_YOURS = "Bu boshqa birovning hikoyasi ekan. XP olish uchun videoni o'zingiz joylang 🙂";
const NO_ACCOUNT = "Avval ilovani bir marta oching, keyin hikoyangizni yana yuboring.";
const DELETED: Message = {
  sticker: "cry",
  text: `−${STORY_XP} XP\n\nHikoyangiz muddatidan oldin o'chirildi, shuning uchun ${STORY_XP} XP qaytarib olindi.\n\nKeyingi safar u kamida 6 soat tursin, shunda XP sizda qoladi!`,
  button: "Ilovani ochish",
};

function d1() {
  return getRequestContext().env.DB;
}

// ─── Who has the task ───

/** Until an admin switches it on for everybody, only the admins have it, so that they can try it */
export async function isForAll(): Promise<boolean> {
  const row = await d1().prepare("SELECT value FROM meta WHERE key = ?").bind(AUDIENCE).first<{ value: string }>();
  return row?.value === FOR_ALL;
}

export async function setForAll(isOn: boolean) {
  await d1()
    .prepare("INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2")
    .bind(AUDIENCE, isOn ? FOR_ALL : "admins")
    .run();
}

/** How far the student is with today's story, or null if there is no such task */
export async function getStoryTask(userId: string): Promise<StoryTask | null> {
  if (!userId.startsWith("tg-")) return null; // only in Telegram there are stories
  const row = await d1()
    .prepare(
      `SELECT u.role, (SELECT value FROM meta WHERE key = ?1) AS audience,
              (SELECT state FROM stories WHERE userId = u.id AND day = ?2) AS state
       FROM users u WHERE u.id = ?3 AND u.status = 'active'`
    )
    .bind(AUDIENCE, tashkentDay(), userId)
    .first<{ role: string; audience: string | null; state: StoryReport["state"] | null }>();
  if (!row || (row.audience !== FOR_ALL && row.role !== "admin")) return null;
  if (row.state === "deleted") return "deleted";
  return row.state === null || row.state === "started" ? "open" : "done";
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
    return isKnown || !(await isForAll()) ? null : reply(NO_ACCOUNT);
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
      .bind(userId, day, STORY_XP, story.id),
  ]);
  if (meta.changes === 0) return reply(task === "open" ? OLD : DONE);
  getRequestContext().ctx.waitUntil(tryLook(userId, day, message_id).catch((error) => console.error("Story error:", error)));
  return reply(SEEN);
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

/** The XP go away on the same day on which they came, so that every sum is as if they had never been there */
async function takeBack(userId: string, day: string, save: () => Promise<{ meta: { changes: number } }>) {
  if ((await save()).meta.changes === 0) return;
  await d1()
    .prepare("INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day) VALUES (?1, 'story', ?2 || ' deleted', ?3, ?2)")
    .bind(userId, day, -STORY_XP)
    .run();
  const stickers = await findStickers().catch(() => ({}));
  await writeTo(userId, (chat) => sendMessage(chat, DELETED, stickers, isNight())).catch((error) => console.error("Story error:", error));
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
