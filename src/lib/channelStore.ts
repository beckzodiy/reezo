// Watches over the private channel for students with Premium, and writes to them before Premium ends.
//
// Telegram gives a bot no list of who is in a channel. What the bot has instead, as an administrator there:
// - It hears of everybody who comes in or leaves.
// - It can ask about one person at a time. Once, when the channel is connected, it asks about all our students.
// So it can't know people who were in the channel before and have never opened the app.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { BotApiError, callBotApi, ensureWebhook, findStickers, sendMessage, toChat, toUserId, type Message, type Stickers } from "./botApi";
import { NOTE_STEPS, writeEnding, writeFailed, writeOut, type NoteStep } from "./premiumTexts";
import { toFirstName } from "./profile";
import { IS_REACHABLE, IS_SILENT, writeTo } from "./reach";
import { isNight, tashkentDay, tashkentHour } from "./time";
import type { ChannelReport } from "./videos";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const CHANNEL = "premiumChannel";
/** The last student whom the bot has asked about, as long as it is not through */
const ASKED = "premiumChannelAsked";

/** Cloudflare allows 50 requests in one call. To take somebody out and to write to them takes three */
const OUT_AT_ONCE = 8;
const ASK_AT_ONCE = 40;
const WRITE_AT_ONCE = 12;

/** Telegram takes the Stars for the next month around the end of the last one, so nobody has to go for being a little late */
const PATIENCE_MS = DAY_MS;

/** Hours in Tashkent in which the bot writes that Premium ends */
const FROM_HOUR = 10;
const TO_HOUR = 20;
/** Somebody who gets a few more days now and then does not read the same again and again */
const QUIET_MS = 5 * DAY_MS;

interface Channel {
  id: number;
  title: string;
}

const d1 = () => getRequestContext().env.DB;

async function readMeta(key: string): Promise<string | null> {
  return (await d1().prepare("SELECT value FROM meta WHERE key = ?").bind(key).first<{ value: string }>())?.value ?? null;
}
const writeMeta = (key: string, value: string) =>
  d1().prepare("INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2").bind(key, value);

async function getChannel(): Promise<Channel | null> {
  const value = await readMeta(CHANNEL);
  return value ? (JSON.parse(value) as Channel) : null;
}

/** SQL for the people (channel_members m) who may stay: with Premium, and those who work here */
function mayStay() {
  const now = Date.now();
  return `(EXISTS (SELECT 1 FROM premium WHERE userId = m.userId AND expiresAt > iif(giver IS NULL,
      '${new Date(now - PATIENCE_MS).toISOString()}', '${new Date(now).toISOString()}'))
    OR EXISTS (SELECT 1 FROM users WHERE id = m.userId AND role <> 'student'))`;
}

const addMembers = (ids: string[]) =>
  d1()
    .prepare("INSERT OR IGNORE INTO channel_members (userId, since) SELECT value, ?2 FROM json_each(?1)")
    .bind(JSON.stringify(ids), Date.now())
    .run();
const forget = (userId: string) => d1().prepare("DELETE FROM channel_members WHERE userId = ?").bind(userId).run();

// ─── Which channel it is ───

const REQUEST_ID = 1;
const PICK = "Pastdagi tugmani bosing va Premium kanalni tanlang. Bot u yerda administrator bo'lishi kerak.";
const NOT_ADMIN = "Botni avval kanalga administrator qilib qo'shing va «Foydalanuvchilarni bloklash» (Ban users) huquqini bering. Keyin yana urinib ko'ring.";
const IS_PUBLIC = "Bu ochiq kanal. Undan hech kim chiqarilmasligi uchun faqat yopiq kanalni ulash mumkin.";
const CONNECTED = (title: string) =>
  `✅ «${title}» ulandi.\n\nEndi Premiumi yo'q yoki tugagan o'quvchilarni kanaldan o'zim chiqaraman. Adminlar va o'qituvchilar qoladi.`;

/** Sends an admin a button with which Telegram lets them choose one of their channels */
export async function askForChannel(chat: string) {
  await callBotApi("sendMessage", {
    chat_id: chat,
    text: PICK,
    reply_markup: {
      keyboard: [[{ text: "Kanalni tanlash", request_chat: { request_id: REQUEST_ID, chat_is_channel: true, bot_is_member: true, request_title: true, request_username: true } }]],
      resize_keyboard: true,
      one_time_keyboard: true,
    },
  });
}

/** Whether the bot is allowed to take people out */
async function canTakeOut(channel: number): Promise<boolean> {
  const bot = await callBotApi<{ id: number }>("getMe");
  const member = await callBotApi<{ status: string; can_restrict_members?: boolean }>("getChatMember", { chat_id: channel, user_id: bot.id });
  return member.status === "administrator" && !!member.can_restrict_members;
}

export interface SharedChat {
  request_id: number;
  chat_id: number;
  title?: string;
  username?: string;
}

/** An admin has chosen the channel. Returns what the bot answers, or null if somebody else has sent it. */
export async function connectChannel(userId: string, { chat_id: id, title = "Kanal", username }: SharedChat): Promise<string | null> {
  const admin = await d1().prepare("SELECT 1 FROM users WHERE id = ? AND role = 'admin' AND status = 'active'").bind(userId).first();
  if (!admin) return null;
  if (username) return IS_PUBLIC;
  // Telegram refuses the question if the bot is not in the channel at all
  if (!(await canTakeOut(id).catch(() => false))) return NOT_ADMIN;
  const db = d1();
  const before = await getChannel();
  await db.batch([
    ...(before?.id === id ? [] : [db.prepare("DELETE FROM channel_members")]),
    writeMeta(CHANNEL, JSON.stringify({ id, title } satisfies Channel)),
    writeMeta(ASKED, ""),
  ]);
  await ensureWebhook(); // otherwise the bot does not hear who comes in
  return CONNECTED(title);
}

export async function disconnectChannel() {
  const db = d1();
  await db.batch([
    db.prepare("DELETE FROM meta WHERE key IN (?, ?)").bind(CHANNEL, ASKED),
    db.prepare("DELETE FROM channel_members"),
  ]);
}

/** How it stands with the channel, or null if none is connected */
export async function getChannelReport(): Promise<ChannelReport | null> {
  const channel = await getChannel();
  if (!channel) return null;
  const [count, isReady, known, asked] = await Promise.all([
    callBotApi<number>("getChatMemberCount", { chat_id: channel.id }).catch(() => null),
    canTakeOut(channel.id).catch(() => false),
    d1().prepare("SELECT count(*) AS n FROM channel_members").first<{ n: number }>(),
    readMeta(ASKED),
  ]);
  return { title: channel.title, count, known: known?.n ?? 0, isReady, isLooking: asked !== null };
}

// ─── Who comes, and who has to go ───

export interface MemberUpdate {
  chat: { id: number };
  new_chat_member: { status: string; user: { id: number; is_bot?: boolean } };
}

/** Telegram tells it when somebody comes into the channel or leaves it */
export async function onChannelMember({ chat, new_chat_member: { status, user } }: MemberUpdate) {
  if (user.is_bot || (await getChannel())?.id !== chat.id) return;
  const userId = toUserId(user.id);
  if (status !== "member") return void (await forget(userId)); // gone, or an administrator of the channel
  await addMembers([userId]);
  const isWelcome = await d1().prepare(`SELECT 1 FROM channel_members m WHERE userId = ? AND ${mayStay()}`).bind(userId).first();
  // If this fails, the timer does it later
  if (!isWelcome) await takeOut(chat.id, [userId]).catch((error) => console.error("Channel error:", error));
}

/** Takes people out of the channel, and tells them why. They can come back with the same link when they have Premium again */
async function takeOut(channel: number, ids: string[]) {
  const { results } = await d1()
    .prepare(
      `SELECT id, name, EXISTS (SELECT 1 FROM premium WHERE userId = u.id) AS hadPremium
       FROM users u WHERE id IN (SELECT value FROM json_each(?)) AND ${IS_REACHABLE}`
    )
    .bind(JSON.stringify(ids))
    .all<{ id: string; name: string; hadPremium: number }>();
  const stickers: Stickers = results.length ? await findStickers().catch(() => ({})) : {};
  for (const userId of ids) {
    // Without `only_if_banned` this takes out whoever is in there, and bans nobody
    const isOut = await callBotApi("unbanChatMember", { chat_id: channel, user_id: Number(toChat(userId)) }).then(
      () => true,
      (error) => {
        if (isAboutBot(error)) throw error;
        console.error("Channel error:", error); // an administrator of the channel, or an account that is gone
        return false;
      }
    );
    await forget(userId);
    const student = results.find(({ id }) => id === userId);
    if (isOut && student) await write(userId, writeOut(student.hadPremium ? "ended" : "never", toFirstName(student.name)), stickers);
  }
}

/** True if the bot may not do it at all, or should wait. Then it makes no sense to go on */
const isAboutBot = (error: unknown) =>
  !(error instanceof BotApiError) || error.code !== 400 || /not enough rights|admin_required|chat not found/i.test(error.description);

/** Whether the message has arrived. A problem with it must not stop the others */
const write = (userId: string, message: Message, stickers: Stickers) =>
  writeTo(userId, (chat) => sendMessage(chat, message, stickers, isNight())).then(
    (reason) => reason === null,
    (error) => {
      console.error("Channel error:", error);
      return false;
    }
  );

/** For the timer. Returns whether there was something to do */
export async function lookAfterChannel(): Promise<boolean> {
  const channel = await getChannel();
  if (!channel) return false;
  try {
    const { results } = await d1()
      .prepare(`SELECT userId FROM channel_members m WHERE NOT ${mayStay()} LIMIT ?`)
      .bind(OUT_AT_ONCE)
      .all<{ userId: string }>();
    if (results.length === 0) return await askForMembers(channel.id);
    await takeOut(channel.id, results.map(({ userId }) => userId));
    return true;
  } catch (error) {
    // Probably the bot has lost its rights there. The admins see that, and the timer comes again in ten minutes
    console.error("Channel error:", error);
    return false;
  }
}

/** Finds the students who were in the channel before the bot */
async function askForMembers(channel: number): Promise<boolean> {
  const after = await readMeta(ASKED);
  if (after === null) return false;
  const { results } = await d1()
    .prepare("SELECT id FROM users WHERE id LIKE 'tg-%' AND id > ? ORDER BY id LIMIT ?")
    .bind(after, ASK_AT_ONCE)
    .all<{ id: string }>();
  const found: string[] = [];
  const ask = async (userId: string) => {
    try {
      const { status } = await callBotApi<{ status: string }>("getChatMember", { chat_id: channel, user_id: Number(toChat(userId)) });
      if (status === "member") found.push(userId);
    } catch (error) {
      if (isAboutBot(error)) throw error;
    }
  };
  for (let i = 0; i < results.length; i += 8) await Promise.all(results.slice(i, i + 8).map(({ id }) => ask(id)));
  await addMembers(found);
  const isDone = results.length < ASK_AT_ONCE;
  await (isDone ? d1().prepare("DELETE FROM meta WHERE key = ?").bind(ASKED) : writeMeta(ASKED, results[results.length - 1].id)).run();
  return true;
}

// ─── Before Premium ends ───

/** SQL for the students (users u) for whom Telegram takes the next month by itself */
const RENEWS = "EXISTS (SELECT 1 FROM star_payments WHERE userId = u.id AND refunded = 0 AND renews = 1 AND expiresAt > ?1)";

/** For the timer: writes to those whose Premium ends in a few days. Returns whether there was something to do */
export async function sendPremiumNotes(): Promise<boolean> {
  const hour = tashkentHour();
  if (hour < FROM_HOUR || hour >= TO_HOUR) return false;
  const now = Date.now();
  const inDays = (days: number) => new Date(now + days * DAY_MS).toISOString();
  const { results } = await d1()
    .prepare(
      `SELECT * FROM (
         SELECT u.id, u.name, max(p.expiresAt) AS until, iif(max(p.expiresAt) <= ?2, ${NOTE_STEPS[1]}, ${NOTE_STEPS[0]}) AS step
         FROM premium p JOIN users u ON u.id = p.userId
         WHERE p.expiresAt > ?1 AND ${IS_REACHABLE} AND NOT ${RENEWS}
         GROUP BY u.id HAVING until <= ?3 AND (step = ${NOTE_STEPS[1]} OR NOT ${IS_SILENT})
       ) due
       WHERE NOT EXISTS (SELECT 1 FROM premium_notes n WHERE n.userId = due.id AND n.step <= due.step AND n.sentAt > ?4)
       ORDER BY until LIMIT ?5`
    )
    .bind(inDays(0), inDays(NOTE_STEPS[1]), inDays(NOTE_STEPS[0]), now - QUIET_MS, WRITE_AT_ONCE)
    .all<{ id: string; name: string; until: string; step: NoteStep }>();
  if (results.length === 0) return false;
  const stickers = await findStickers().catch(() => ({}));
  const today = tashkentDay();
  for (const { id, name, until, step } of results) {
    await saveNote(id, step, now); // before, so that nobody gets it twice if the timer asks twice
    const lastDay = new Date(Date.parse(until) + 5 * HOUR_MS).toISOString().slice(0, 10);
    const days = Math.round((Date.parse(lastDay) - Date.parse(today)) / DAY_MS);
    await write(id, writeEnding({ step, days, name: toFirstName(name), turn: Math.floor(now / DAY_MS) }), stickers);
  }
  return true;
}

const saveNote = (userId: string, step: number, now: number) =>
  d1()
    .prepare("INSERT INTO premium_notes (userId, step, sentAt) VALUES (?1, ?2, ?3) ON CONFLICT(userId, step) DO UPDATE SET sentAt = ?3")
    .bind(userId, step, now)
    .run();

/** Telegram tells it when a student cancels the subscription, takes that back, or has not enough Stars for the next month */
export async function onSubscription(userId: string, state: string) {
  await d1()
    .prepare("UPDATE star_payments SET renews = ? WHERE userId = ? AND expiresAt > ?")
    .bind(+(state === "active"), userId, new Date(Date.now() - PATIENCE_MS).toISOString())
    .run();
  if (state !== "failed") return;
  const student = await d1().prepare(`SELECT name FROM users u WHERE id = ? AND ${IS_REACHABLE}`).bind(userId).first<{ name: string }>();
  if (student) await write(userId, writeFailed(toFirstName(student.name)), await findStickers().catch(() => ({})));
}
