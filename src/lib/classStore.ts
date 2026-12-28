// Classes that compete every week by learning. The database itself counts their XP, see migrations/0028_classes.sql.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { getAi } from "./ai";
import { findStickers, sendMessage, type Message } from "./botApi";
import {
  CLASS_LEAST,
  CLASS_MOST,
  CLASS_NAME,
  CLASS_PRIZE,
  CLASS_PRIZE_LEAST,
  CLASSES_PER_DAY,
  SHOWN_CLASSES,
  toClassParam,
  type Classmate,
  type ClassState,
  type LinkedClass,
  type MyClass,
  type RankedClass,
} from "./classes";
import { SHOWN_PHOTO } from "./db";
import { getChatLink } from "./payments";
import { getStart } from "./periods";
import { splitName } from "./profile";
import { canTry, cleanNote, isFit, LINK, LONG_NUMBER } from "./ratingNoteStore";
import { IS_REACHABLE, IS_SILENT, tellAdmins, writeTo } from "./reach";
import { addDays, isNight } from "./time";

const DAY_MS = 24 * 60 * 60 * 1000;
/** In `meta`: the last week whose winner has been found, and " paid" behind it while the bot still has to write to them */
const KEY = "classWeek";
const PAID = " paid";
/** To so many the bot writes in one call of the timer: Cloudflare allows 50 requests in it */
const TELL_AT_ONCE = 8;

const d1 = () => getRequestContext().env.DB;
const thisWeek = () => getStart("week");

/** Something that the student has to change. The message is for them */
export class ClassError extends Error {}

// ─── What the student sees ───

const MINE = `SELECT c.id, c.name, c.members, coalesce(w.xp, 0) AS xp, coalesce(w.learners, 0) AS learners
  FROM class_members m JOIN classes c ON c.id = m.classId LEFT JOIN class_weeks w ON w.week = ?2 AND w.classId = c.id WHERE m.userId = ?1`;

export async function getMyClass(userId: string): Promise<MyClass | null> {
  const row = await d1().prepare(MINE).bind(userId, thisWeek()).first<MyClass>();
  return row && { name: row.name, xp: row.xp, members: row.members };
}

export async function getClassState(userId: string): Promise<ClassState> {
  const db = d1();
  const week = thisWeek();
  const [mine, classmates, ranking, winners] = await db.batch([
    db.prepare(MINE).bind(userId, week),
    db
      .prepare(
        `SELECT u.publicId, u.name, ${SHOWN_PHOTO} AS photoUrl, coalesce(x.xp, 0) AS xp, u.id = ?1 AS isMe, m.joinedAt
         FROM class_members m JOIN users u ON u.id = m.userId AND u.status = 'active'
         LEFT JOIN class_xp x ON x.week = ?2 AND x.classId = m.classId AND x.userId = m.userId
         LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
         WHERE m.classId = (SELECT classId FROM class_members WHERE userId = ?1) ORDER BY xp DESC, m.joinedAt, u.id`
      )
      .bind(userId, week),
    db
      .prepare(
        `SELECT c.id, c.name, c.members, w.xp FROM class_weeks w JOIN classes c ON c.id = w.classId
         WHERE w.week = ? AND w.learners >= ${CLASS_LEAST} ORDER BY w.xp DESC, c.createdAt`
      )
      .bind(week),
    db
      .prepare("SELECT c.name, w.xp FROM class_weeks w JOIN classes c ON c.id = w.classId WHERE w.week = ? AND w.isWinner = 1")
      .bind(addDays(week, -7)),
  ]);
  const own = mine.results[0] as (MyClass & { id: string; learners: number }) | undefined;
  const ranked = (ranking.results as Omit<RankedClass, "place">[]).map((row, i) => ({ ...row, place: i + 1 }));
  const rows = classmates.results as (Omit<Classmate, "isMe" | "isHead"> & { isMe: number; joinedAt: number })[];
  const first = Math.min(...rows.map(({ joinedAt }) => joinedAt));
  const head = rows.find(({ joinedAt }) => joinedAt === first);
  return {
    mine: own
      ? {
          ...own,
          place: ranked.find(({ id }) => id === own.id)?.place ?? null,
          classmates: rows.map(({ joinedAt: _, ...row }) => ({
            ...row,
            name: splitName(row.name).first,
            isMe: row.isMe === 1,
            isHead: row.publicId === head?.publicId,
          })),
        }
      : null,
    best: ranked.slice(0, SHOWN_CLASSES),
    winner: (winners.results[0] as ClassState["winner"] | undefined) ?? null,
    endsIn: Date.parse(`${addDays(week, 7)}T00:00:00+05:00`) - Date.now(),
  };
}

/** The class that a link leads to */
export async function findClass(id: string): Promise<LinkedClass | null> {
  return d1()
    .prepare(
      `SELECT c.id, c.name, c.members, coalesce(w.xp, 0) AS xp FROM classes c
       LEFT JOIN class_weeks w ON w.week = ?2 AND w.classId = c.id WHERE c.id = ?1`
    )
    .bind(id, thisWeek())
    .first<LinkedClass>();
}

/** What a student sends to classmates. Returns null without a class */
export async function getClassLink(userId: string): Promise<string | null> {
  const row = await d1()
    .prepare("SELECT m.classId, u.publicId FROM class_members m JOIN users u ON u.id = m.userId WHERE m.userId = ?")
    .bind(userId)
    .first<{ classId: string; publicId: string }>();
  return row && getChatLink(toClassParam(row.classId, row.publicId));
}

// ─── Founding, joining and leaving ───

/** Leaves the old class, if there is one. The database counts the students of both */
const moveTo = (userId: string, classId: string) => [
  d1().prepare("DELETE FROM class_members WHERE userId = ?1 AND classId <> ?2").bind(userId, classId),
  d1().prepare("INSERT OR IGNORE INTO class_members (userId, classId, joinedAt) VALUES (?, ?, ?)").bind(userId, classId, Date.now()),
];

/** Short, because it stands in a link */
const newId = () => crypto.randomUUID().replace(/-/g, "").slice(0, 16);

/** Founds a class with this student in it. Everybody sees its name, so it is checked like the notes in the ranking. */
export async function foundClass(user: { id: string; name: string }, written: string): Promise<void> {
  const name = cleanNote(written);
  if (name.length < CLASS_NAME.min || name.length > CLASS_NAME.max)
    throw new ClassError(`Sinf nomi ${CLASS_NAME.min} tadan ${CLASS_NAME.max} tagacha belgidan iborat bo'lsin`);
  if (LINK.test(name) || LONG_NUMBER.test(name) || name.includes("@")) throw new ClassError("Sinf nomida havola yoki raqam yozib bo'lmaydi");
  const today = await d1()
    .prepare("SELECT count(*) AS n FROM classes WHERE creatorId = ? AND createdAt > ?")
    .bind(user.id, Date.now() - DAY_MS)
    .first<{ n: number }>();
  if (today!.n >= CLASSES_PER_DAY || !(await canTry(user.id))) throw new ClassError("Bugun juda ko'p urindingiz. Ertaga yana oching.");

  const isChecked = await isFit(getAi(), name, null).catch((error) => {
    console.error("Check of a class:", error);
    return null;
  });
  if (isChecked === false) throw new ClassError("Bu nom hammaga ko'rsatishga mos emas. Boshqacha yozing.");
  const id = newId();
  await d1().batch([
    d1().prepare("INSERT INTO classes (id, name, creatorId, createdAt) VALUES (?, ?, ?, ?)").bind(id, name, user.id, Date.now()),
    ...moveTo(user.id, id),
  ]);
  if (isChecked) return;
  tellAdmins({
    sticker: "read",
    text: `Yangi sinf: “${name}”\n\nOchgan: ${user.name}\n\nAI nomni tekshira olmadi, bir ko'rib qo'ying. Mos kelmasa, Sinflar jangida uni bosib o'chirib tashlang.`,
    button: "Ilovani ochish",
    page: "class",
  });
}

export async function joinClass(userId: string, id: string): Promise<void> {
  const linked = await findClass(id);
  if (!linked) throw new ClassError("Bunday sinf topilmadi");
  if (linked.members >= CLASS_MOST) throw new ClassError(`Bu sinf to'lgan: ko'pi bilan ${CLASS_MOST} o'quvchi`);
  await d1().batch(moveTo(userId, id));
}

export async function leaveClass(userId: string) {
  await d1().prepare("DELETE FROM class_members WHERE userId = ?").bind(userId).run();
}

/** Takes somebody out of the class. Only whoever looks after it can do that */
export async function removeClassmate(userId: string, publicId: string) {
  const { mine } = await getClassState(userId);
  if (!mine?.classmates.some(({ isMe, isHead }) => isMe && isHead)) throw new ClassError("Buni faqat sinf boshlig'i qila oladi");
  await d1()
    .prepare("DELETE FROM class_members WHERE classId = ? AND userId = (SELECT id FROM users WHERE publicId = ?) AND userId <> ?")
    .bind(mine.id, publicId, userId)
    .run();
}

/** For admins, if the name is not fit for children. What the students have earned stays theirs */
export async function deleteClass(id: string) {
  const db = d1();
  await db.batch(["class_members WHERE classId", "class_xp WHERE classId", "class_weeks WHERE classId", "classes WHERE id"].map((where) => db.prepare(`DELETE FROM ${where} = ?`).bind(id)));
}

// ─── The end of a week ───

const setDone = (value: string) =>
  d1().prepare("INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2").bind(KEY, value);

/** The timer asks every ten minutes. Finds the best class of last week and pays the prize. Returns whether there may be more to do */
export async function lookAfterClasses(): Promise<boolean> {
  const week = addDays(thisWeek(), -7);
  const db = d1();
  const done = (await db.prepare("SELECT value FROM meta WHERE key = ?").bind(KEY).first<{ value: string }>())?.value;
  if (done === week) return false;
  if (done === week + PAID) return tellWinners(week);

  const { results } = await db
    .prepare(
      `SELECT w.classId, c.name FROM class_weeks w JOIN classes c ON c.id = w.classId
       WHERE w.week = ? AND w.learners >= ${CLASS_LEAST} ORDER BY w.xp DESC, c.createdAt LIMIT 2`
    )
    .bind(week)
    .all<{ classId: string; name: string }>();
  const [best] = results;
  // Alone nobody can win
  if (results.length < 2) {
    await setDone(week).run();
    return false;
  }
  // Together, so that nobody misses the prize. Doing it twice changes nothing
  await db.batch([
    db
      .prepare(
        `INSERT OR IGNORE INTO coin_events (userId, kind, ref, amount, detail, createdAt)
         SELECT x.userId, 'class', x.week, ?, ?, ? FROM class_xp x JOIN users u ON u.id = x.userId
         WHERE x.week = ? AND x.classId = ? AND x.xp >= ?`
      )
      .bind(CLASS_PRIZE, best.name, Date.now(), week, best.classId, CLASS_PRIZE_LEAST),
    db.prepare("UPDATE class_weeks SET isWinner = 1 WHERE week = ? AND classId = ?").bind(week, best.classId),
    setDone(week + PAID),
  ]);
  return true;
}

const writeNews = (name: string, xp: number): Message => ({
  sticker: "love",
  text: `“${name}” haftaning eng kuchli sinfi! 🏆\n\nSiz sinfingizga ${xp} XP olib keldingiz. +${CLASS_PRIZE} QCOIN hamyoningizda.\n\nYangi hafta boshlandi: birinchilikni boy bermang!`,
  button: "🏫 Sinfni ochish",
  page: "class",
});

/** Some of them in each call, and nobody at night */
async function tellWinners(week: string): Promise<boolean> {
  if (isNight()) return false;
  const db = d1();
  const best = await db
    .prepare("SELECT w.classId, c.name FROM class_weeks w JOIN classes c ON c.id = w.classId WHERE w.week = ? AND w.isWinner = 1")
    .bind(week)
    .first<{ classId: string; name: string }>();
  const { results } = await db
    .prepare(
      `UPDATE class_xp SET isTold = 1 WHERE week = ?1 AND classId = ?2 AND userId IN
         (SELECT userId FROM class_xp WHERE week = ?1 AND classId = ?2 AND xp >= ?3 AND isTold = 0 LIMIT ?4)
       RETURNING userId, xp`
    )
    .bind(week, best?.classId ?? "", CLASS_PRIZE_LEAST, TELL_AT_ONCE)
    .all<{ userId: string; xp: number }>();
  if (!best || results.length === 0) {
    await setDone(week).run();
    return false;
  }
  const { results: reachable } = await db
    .prepare(`SELECT u.id FROM users u WHERE u.id IN (SELECT value FROM json_each(?)) AND ${IS_REACHABLE} AND NOT ${IS_SILENT}`)
    .bind(JSON.stringify(results.map(({ userId }) => userId)))
    .all<{ id: string }>();
  const stickers = await findStickers().catch(() => ({}));
  await Promise.all(
    reachable.map(({ id }) => {
      const { xp } = results.find(({ userId }) => userId === id)!;
      return writeTo(id, (chat) => sendMessage(chat, writeNews(best.name, xp), stickers)).catch((error) => console.error("Class message error:", error));
    })
  );
  return true;
}
