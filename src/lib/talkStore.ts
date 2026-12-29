// Talks between students and native speakers, see migrations/0033_talks.sql.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { findStickers, sendMessage, type Message } from "./botApi";
import { LEVELS } from "./course";
import { PHOTO_URL, type User } from "./db";
import { isVoice } from "./mockStore";
import type { Voice } from "./native";
import { getPremium, opensNative } from "./payments";
import { splitName, toFirstName } from "./profile";
import { IS_REACHABLE, IS_SILENT, tellAdmins, writeTo } from "./reach";
import { ABOUT_LENGTH, hasContact, LONGEST_VOICE, MOST_UNANSWERED, PAGE_LENGTH, TEXT_LENGTH, VOICE_DAYS } from "./talk";
import type { Obstacle, Partner, Side, Talk, TalkEntry, TalkMessage, TalkReport, TalkState } from "./talk";
import { cleanText } from "./text";
import { isNight } from "./time";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
/** Whoever has the talk open sees a message before that, so the bot does not write about it */
const TELL_AFTER_MS = 20_000;

function d1() {
  return getRequestContext().env.DB;
}

export const isVoiceGroup = (voice: unknown): voice is Voice => voice === "men" || voice === "women";

// ─── The lists ───

interface Line {
  id: string | null;
  publicId: string;
  name: string;
  photoUrl: string | null;
  about: string;
  level: number | null;
  lastText: string;
  lastAt: number;
  isNew: number;
  isClosed: number;
}

/** Speakers have their whole name and a picture, of students the speakers only see the first name */
const toPartner = (side: Side, { name, photoUrl, about, level }: Pick<Line, "name" | "photoUrl" | "about" | "level">): Partner =>
  side === "speaker"
    ? { name: name.replace(/\u00a0/g, " "), photoUrl, about }
    : { name: toFirstName(name) || "Student", photoUrl: null, about: LEVELS[level ?? -1]?.name ?? "" };

const toEntry = (side: Side, line: Line): TalkEntry => ({
  partner: toPartner(side, line),
  speaker: side === "speaker" ? line.publicId : null,
  talk: line.id === null ? null : { id: line.id, lastText: line.lastText, lastAt: line.lastAt, isNew: line.isNew === 1, isClosed: line.isClosed === 1 },
});

const LINE = "t.id, u.publicId, u.name, t.lastText, t.lastAt, t.closedAt IS NOT NULL AS isClosed";

/** What the tab shows. Whoever may not use it only learns whether there is somebody to talk with */
export async function getTalks(user: User): Promise<TalkState> {
  const db = d1();
  const me = await db.prepare("SELECT voice, isSpeaker FROM talkers WHERE userId = ?").bind(user.id).first<{ voice: Voice; isSpeaker: number }>();
  if (me?.isSpeaker) {
    const { results } = await db
      .prepare(
        `SELECT ${LINE}, NULL AS photoUrl, '' AS about, u.englishLevel AS level, t.speakerSeen < t.lastId AS isNew
         FROM talks t JOIN users u ON u.id = t.studentId WHERE t.speakerId = ? AND t.lastId > 0 ORDER BY t.lastAt DESC LIMIT 100`
      )
      .bind(user.id)
      .all<Line>();
    return { side: "speaker", entries: results.map((line) => toEntry("student", line)) };
  }
  const isReady = !!(await db.prepare("SELECT 1 FROM talkers WHERE isSpeaker = 1").first());
  const voice = me?.voice ?? null;
  if (!isReady || !voice || !(await isOpenFor(user))) return { side: "student", isReady, voice, entries: [] };
  const { results } = await db
    .prepare(
      `SELECT ${LINE}, ${PHOTO_URL} AS photoUrl, k.about, NULL AS level, t.studentSeen < t.lastId AS isNew
       FROM talkers k JOIN users u ON u.id = k.userId LEFT JOIN photos ph ON ph.userId = u.id
       LEFT JOIN talks t ON t.speakerId = k.userId AND t.studentId = ?1 AND t.lastId > 0
       WHERE k.isSpeaker = 1 AND k.voice = ?2 AND (t.id IS NOT NULL OR u.status = 'active') ORDER BY t.lastAt IS NULL, t.lastAt DESC, k.createdAt`
    )
    .bind(user.id, voice)
    .all<Line>();
  return { side: "student", isReady, voice, entries: results.map((line) => toEntry("speaker", line)) };
}

const isOpenFor = async (user: Pick<User, "id" | "role">) => opensNative(user, await getPremium(user.id));

/** The student says whether they talk with men or with women. Only the first answer counts */
export async function chooseVoice(userId: string, voice: Voice) {
  await d1().prepare("INSERT OR IGNORE INTO talkers (userId, voice, createdAt) VALUES (?, ?, ?)").bind(userId, voice, Date.now()).run();
}

/** Finds the talk with a speaker, or begins it. Returns its id, or null if that is not possible */
export async function openTalk(user: User, speaker: string): Promise<string | null> {
  if (!(await isOpenFor(user))) return null;
  const now = Date.now();
  const row = await d1()
    .prepare(
      `INSERT INTO talks (id, studentId, speakerId, createdAt, lastAt)
       SELECT ?1, me.userId, k.userId, ?4, ?4 FROM users u JOIN talkers k ON k.userId = u.id AND k.isSpeaker = 1
       JOIN talkers me ON me.userId = ?2 AND me.isSpeaker = 0 AND me.voice = k.voice WHERE u.publicId = ?3
       ON CONFLICT (studentId, speakerId) DO UPDATE SET lastAt = lastAt RETURNING id`
    )
    .bind(crypto.randomUUID(), user.id, speaker, now)
    .first<{ id: string }>();
  return row?.id ?? null;
}

// ─── One talk ───

interface Row {
  id: string;
  studentId: string;
  speakerId: string;
  studentName: string;
  studentRole: User["role"];
  studentLevel: number | null;
  speakerName: string;
  speakerPhoto: string | null;
  about: string;
  /** Still a speaker, and for the same students */
  isThere: number;
  lastId: number;
  studentSeen: number;
  speakerSeen: number;
  closedAt: number | null;
  closedBy: string | null;
}

const find = (id: string) =>
  d1()
    .prepare(
      `SELECT t.*, s.name AS studentName, s.role AS studentRole, s.englishLevel AS studentLevel, u.name AS speakerName, ${PHOTO_URL} AS speakerPhoto, k.about,
              coalesce(k.isSpeaker = 1 AND u.status = 'active' AND k.voice = me.voice, 0) AS isThere
       FROM talks t JOIN users s ON s.id = t.studentId JOIN users u ON u.id = t.speakerId LEFT JOIN photos ph ON ph.userId = u.id
       LEFT JOIN talkers k ON k.userId = t.speakerId LEFT JOIN talkers me ON me.userId = t.studentId WHERE t.id = ?`
    )
    .bind(id)
    .first<Row>();

const sideOf = (row: Row, userId: string): Side | null => (userId === row.studentId ? "student" : userId === row.speakerId ? "speaker" : null);

async function findObstacle(row: Row): Promise<Obstacle | null> {
  if (row.closedAt) return "closed";
  if (!row.isThere) return "gone";
  return (await isOpenFor({ id: row.studentId, role: row.studentRole })) ? null : "premium";
}

type MessageRow = Omit<TalkMessage, "from" | "at"> & { senderId: string; createdAt: number };
const MESSAGE = "SELECT id, senderId, text, seconds, createdAt FROM talk_messages WHERE talkId = ?1";
const toMessage = (row: Row, { senderId, createdAt, ...message }: MessageRow): TalkMessage => ({
  ...message,
  from: senderId === row.studentId ? "student" : "speaker",
  at: createdAt,
});

/** The newest messages, or with `before` older ones */
async function getPage(row: Row, before = Number.MAX_SAFE_INTEGER) {
  const { results } = await d1()
    .prepare(`${MESSAGE} AND id < ?2 ORDER BY id DESC LIMIT ?3`)
    .bind(row.id, before, PAGE_LENGTH + 1)
    .all<MessageRow>();
  return { messages: results.slice(0, PAGE_LENGTH).reverse().map((message) => toMessage(row, message)), hasMore: results.length > PAGE_LENGTH };
}

/**
 * Opens a talk, and from then on it counts as read. The app asks again every few seconds with `after`, the last message that it
 * has, so that costs only a few rows.
 */
export async function getTalk(user: User, id: string, { after, before }: { after?: number; before?: number }): Promise<Talk | null> {
  const row = await find(id);
  const side = row && sideOf(row, user.id);
  if (!row || !side) return null;
  const isUpdate = after !== undefined;
  const page = !isUpdate
    ? await getPage(row, before)
    : {
        messages:
          row.lastId > after
            ? (await d1().prepare(`${MESSAGE} AND id > ?2 ORDER BY id LIMIT 200`).bind(id, after).all<MessageRow>()).results.map((message) => toMessage(row, message))
            : [],
        hasMore: false,
      };
  const column = side === "student" ? "studentSeen" : "speakerSeen";
  if (before === undefined && row[column] < row.lastId) {
    await d1().prepare(`UPDATE talks SET ${column} = max(${column}, ?) WHERE id = ?`).bind(row.lastId, id).run();
  }
  return { side, partner: partnerOf(row, side), ...page, obstacle: await findObstacle(row) };
}

const partnerOf = (row: Row, side: Side) =>
  side === "student"
    ? toPartner("speaker", { name: row.speakerName, photoUrl: row.speakerPhoto, about: row.about ?? "", level: null })
    : toPartner("student", { name: row.studentName, photoUrl: null, about: "", level: row.studentLevel });

/** Speakers read English, students Uzbek */
const REFUSED: Record<Side, Record<Obstacle | "contact" | "wait" | "wrong", string>> = {
  student: {
    closed: "Bu suhbat yopilgan",
    premium: "Yozish uchun to'liq Premium kerak",
    gone: "Bu suhbatdosh endi yozmaydi",
    contact: "Telefon raqam, havola va username yuborib bo'lmaydi",
    wait: "Juda ko'p xabar yubordingiz. Avval javobini kuting.",
    wrong: "Xabar yuborilmadi",
  },
  speaker: {
    closed: "This chat is closed",
    premium: "This student's subscription has ended",
    gone: "You can't write in this chat any more",
    contact: "Phone numbers, links and usernames can't be sent here",
    wait: "You have sent many messages. Please wait for an answer.",
    wrong: "The message was not sent",
  },
};

export type Draft = { requestId: string; text?: unknown; voice?: { type?: unknown; data?: unknown; seconds?: unknown } };

/** Saves a message. Returns why that is not possible, or the message. Null if there is no such talk */
export async function writeMessage(user: User, id: string, { requestId, text, voice }: Draft): Promise<{ error: string } | { message: TalkMessage } | null> {
  const row = await find(id);
  const side = row && sideOf(row, user.id);
  if (!row || !side) return null;
  const texts = REFUSED[side];
  const obstacle = await findObstacle(row);
  if (obstacle) return { error: texts[obstacle] };

  const words = voice ? "" : cleanText(text, TEXT_LENGTH);
  const { type, data, seconds } = voice ?? {};
  const recording = typeof type === "string" && typeof data === "string" && isVoice(type, data) ? { type, data } : null;
  if (voice ? !recording : !words) return { error: texts.wrong };
  if (hasContact(words)) return { error: texts.contact };

  const db = d1();
  const now = Date.now();
  const { results: last } = await db
    .prepare("SELECT senderId, createdAt FROM talk_messages WHERE talkId = ? ORDER BY id DESC LIMIT ?")
    .bind(id, MOST_UNANSWERED)
    .all<{ senderId: string; createdAt: number }>();
  if (last.length === MOST_UNANSWERED && last.every(({ senderId, createdAt }) => senderId === user.id && createdAt > now - HOUR_MS)) return { error: texts.wait };

  const column = side === "student" ? "studentSeen" : "speakerSeen";
  const SAVED = "SELECT id FROM talk_messages WHERE talkId = ?1 AND requestId = ?2";
  const length = recording && Math.min(LONGEST_VOICE, Math.max(1, Math.round(Number(seconds)) || 1));
  const [, , , saved] = await db.batch([
    db
      .prepare("INSERT OR IGNORE INTO talk_messages (talkId, requestId, senderId, text, seconds, createdAt) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(id, requestId, user.id, words, length, now),
    recording
      ? db.prepare(`INSERT OR IGNORE INTO talk_voices (messageId, type, data, createdAt) SELECT id, ?3, ?4, ?5 FROM talk_messages WHERE talkId = ?1 AND requestId = ?2`).bind(id, requestId, recording.type, recording.data, now)
      : db.prepare("SELECT 1"),
    db
      .prepare(`UPDATE talks SET lastId = (${SAVED}), lastAt = ?3, lastText = ?4, ${column} = (${SAVED}) WHERE id = ?1 AND lastId < (${SAVED})`)
      .bind(id, requestId, now, words),
    db.prepare(`${MESSAGE} AND requestId = ?2`).bind(id, requestId),
  ]);
  const message = toMessage(row, (saved.results as MessageRow[])[0]);
  // Only about the first of several messages that wait there
  const theirs = side === "student" ? row.speakerSeen : row.studentSeen;
  if (theirs >= row.lastId) tellPartner(row, side, message.id);
  return { message };
}

/** The recording of a message, for the two who talk and for admins */
export async function getTalkVoice(user: User, messageId: number): Promise<{ type: string; data: string } | null> {
  return d1()
    .prepare(
      `SELECT v.type, v.data FROM talk_voices v JOIN talk_messages m ON m.id = v.messageId JOIN talks t ON t.id = m.talkId
       WHERE v.messageId = ?1 AND (?2 IN (t.studentId, t.speakerId) OR ?3)`
    )
    .bind(messageId, user.id, user.role === "admin" ? 1 : 0)
    .first<{ type: string; data: string }>();
}

/** One of the two does not want to go on. The talk is closed at once, and the admins look at it */
export async function reportTalk(user: User, id: string): Promise<boolean> {
  const row = await find(id);
  const side = row && sideOf(row, user.id);
  if (!row || !side) return false;
  const { meta } = await d1().prepare("UPDATE talks SET closedAt = ?, closedBy = ? WHERE id = ? AND closedAt IS NULL").bind(Date.now(), user.id, id).run();
  if (meta.changes > 0) {
    const [student, speaker] = [row.studentName, row.speakerName].map((name) => name.replace(/\u00a0/g, " "));
    tellAdmins({
      text: `⚠️ Native suhbatdan shikoyat\n\nO'quvchi: ${student}\nNative: ${speaker}\nShikoyat qilgan: ${side === "student" ? "o'quvchi" : "native"}\n\nSuhbat yopildi. O'qib, qaror qiling.`,
      button: "Suhbatni ko'rish",
      page: "talks",
    });
  }
  return true;
}

// ─── The bot ───

/** Writes to the other one if the message still waits after a moment */
function tellPartner(row: Row, from: Side, messageId: number) {
  const tell = async () => {
    await new Promise((resolve) => setTimeout(resolve, TELL_AFTER_MS));
    const [to, column] = from === "student" ? [row.speakerId, "speakerSeen"] : [row.studentId, "studentSeen"];
    const waits = await d1()
      .prepare(`SELECT 1 FROM talks t JOIN users u ON u.id = ?2 WHERE t.id = ?1 AND t.${column} < ?3 AND t.closedAt IS NULL AND ${IS_REACHABLE} AND NOT ${IS_SILENT}`)
      .bind(row.id, to, messageId)
      .first();
    if (!waits) return;
    const message: Message =
      from === "student"
        ? { text: `💬 ${toFirstName(row.studentName) || "A student"} has written to you on Qooduq.`, button: "Open the chat", page: "native" }
        : { text: `💬 ${splitName(row.speakerName).first} sizga yozdi. Javob berib, inglizchangizni mashq qiling!`, button: "Suhbatni ochish", page: "native" };
    await writeTo(to, (chat) => sendMessage(chat, message, {}, isNight()));
  };
  getRequestContext().ctx.waitUntil(tell().catch((error) => console.error("Talk message error:", error)));
}

// ─── Admins ───

export interface Talker {
  voice: Voice;
  isSpeaker: boolean;
  about: string;
}

export async function getTalker(userId: string): Promise<Talker | null> {
  const row = await d1().prepare("SELECT voice, isSpeaker, about FROM talkers WHERE userId = ?").bind(userId).first<{ voice: Voice; isSpeaker: number; about: string }>();
  return row && { ...row, isSpeaker: row.isSpeaker === 1 };
}

/** Appoints a speaker, dismisses one, or puts somebody into the other group. Then the talks with the group before are only to read */
export async function setTalker(userId: string, { voice, isSpeaker, about }: { voice: Voice; isSpeaker: boolean; about: unknown }) {
  const before = await getTalker(userId);
  const db = d1();
  const save = db
    .prepare(
      `INSERT INTO talkers (userId, voice, isSpeaker, about, createdAt) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (userId) DO UPDATE SET voice = excluded.voice, isSpeaker = excluded.isSpeaker, about = excluded.about`
    )
    .bind(userId, voice, isSpeaker ? 1 : 0, cleanText(about, ABOUT_LENGTH), Date.now());
  // Talks that nobody finds in the list any more must not count as new
  const isMoved = before && (before.voice !== voice || before.isSpeaker !== isSpeaker);
  const see = db.prepare("UPDATE talks SET studentSeen = lastId, speakerSeen = lastId WHERE studentId = ?1 OR speakerId = ?1").bind(userId);
  await db.batch(isMoved ? [save, see] : [save]);
  if (!isSpeaker || before?.isSpeaker) return;
  const greet = async () => {
    const stickers = await findStickers().catch(() => ({}));
    const text = "Welcome to Qooduq! 🎉\n\nYou are now one of our native speakers. Students from Uzbekistan will write to you here to practise their English. You can answer with text or your voice.";
    await writeTo(userId, (chat) => sendMessage(chat, { sticker: "hello", text, button: "Open my chats", page: "native" }, stickers, isNight()));
  };
  getRequestContext().ctx.waitUntil(greet().catch((error) => console.error("Speaker message error:", error)));
}

/** All speakers, and the last talks. Reported ones come first */
export async function getTalkReports(): Promise<{ speakers: { id: string; name: string; voice: Voice; about: string; talks: number }[]; talks: TalkReport[] }> {
  const db = d1();
  const [speakers, talks] = await db.batch([
    db.prepare(
      `SELECT u.id, u.name, k.voice, k.about, (SELECT count(*) FROM talks WHERE speakerId = u.id AND lastId > 0) AS talks
       FROM talkers k JOIN users u ON u.id = k.userId WHERE k.isSpeaker = 1 ORDER BY k.createdAt`
    ),
    db.prepare(
      `SELECT t.id, s.name AS student, u.name AS speaker, coalesce(k.voice, 'men') AS voice, t.lastAt, t.closedAt,
              CASE t.closedBy WHEN t.studentId THEN 'student' WHEN t.speakerId THEN 'speaker' END AS reportedBy
       FROM talks t JOIN users s ON s.id = t.studentId JOIN users u ON u.id = t.speakerId LEFT JOIN talkers k ON k.userId = t.speakerId
       WHERE t.lastId > 0 ORDER BY t.closedAt IS NULL, t.lastAt DESC LIMIT 100`
    ),
  ]);
  return { speakers: speakers.results as never, talks: talks.results as unknown as TalkReport[] };
}

/** The messages of any talk, for admins */
export async function readTalk(id: string, before?: number): Promise<{ messages: TalkMessage[]; hasMore: boolean } | null> {
  const row = await find(id);
  return row && getPage(row, before);
}

export async function closeTalk(adminId: string, id: string, isClosed: boolean) {
  await d1()
    .prepare("UPDATE talks SET closedAt = ?, closedBy = ? WHERE id = ?")
    .bind(isClosed ? Date.now() : null, isClosed ? adminId : null, id)
    .run();
}

/** The timer calls this. Old recordings are deleted */
export async function lookAfterTalks() {
  await d1()
    .prepare("DELETE FROM talk_voices WHERE createdAt < ?")
    .bind(Date.now() - VOICE_DAYS * DAY_MS)
    .run();
}
