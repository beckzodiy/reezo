import { getRequestContext } from "@cloudflare/next-on-pages";

export interface User {
  id: string;
  username: string;
  /** Empty for Telegram accounts and the main admin, who never log in with it */
  passwordHash: string;
  plainPassword?: string;
  name: string;
  phone?: string;
  /** Teachers learn like students, and can make private tests, see tests.ts. Admins can do that too */
  role: "admin" | "teacher" | "student";
  /** An admin who may appoint other admins, and whom nobody can lock out */
  isOwner?: boolean;
  status: "active" | "blocked";
  course: string;
  notes?: string;
  createdAt: string;
  lastLogin?: string;
  completedLessons: string[];
  /** Telegram profile picture */
  photoUrl?: string | null;
  /** Username in Telegram, without @. Others see it only if the student shows it */
  telegram?: string | null;
  /** 1 for somebody who has only ever opened the IELTS app, see src/lib/ielts */
  onlyIelts?: number;
}

export interface Lesson {
  id: string;
  postId: string;
  messageId: number;
  title: string;
  description: string;
  videoId?: string;
  videoSrc?: string;
  thumbSrc?: string;
  duration?: string;
  views?: string;
  publishedAt: string;
  youtubeUrl?: string;
  telegramUrl?: string;
  embedUrl: string;
  order: number;
}

/** The main admin account created by the first migration. */
export const MAIN_ADMIN_ID = "admin-1";

export type UserRow = Omit<User, "completedLessons" | "isOwner"> & { completedLessons: string | null; isOwner: number };
type LessonRow = Omit<Lesson, "order"> & { lesson_order: number };

function d1() {
  return getRequestContext().env.DB;
}

export function toUser(row: UserRow): User {
  return { ...row, isOwner: row.isOwner === 1, completedLessons: JSON.parse(row.completedLessons || "[]") };
}

// ─── Users ───

/** SQL for the picture of a student: the uploaded one (photos ph), or else the one of Telegram (users u) */
export const PHOTO_URL = "coalesce('/api/photo/' || ph.id, u.photoUrl)";
/** The same for others, if the student shows it (profiles p) */
export const SHOWN_PHOTO = `CASE WHEN p.showPhoto = 0 THEN NULL ELSE ${PHOTO_URL} END`;

/** SQL for the accounts (users u) that the students of Qooduq can see. Admins learn here too, but the main admin is only a login */
export const IS_SHOWN = `u.status = 'active' AND u.id <> '${MAIN_ADMIN_ID}' AND u.onlyIelts = 0`;

export async function getUserById(id: string): Promise<User | null> {
  const row = await d1().prepare("SELECT * FROM users WHERE id = ?").bind(id).first<UserRow>();
  return row && toUser(row);
}

export async function getUserByUsername(username: string): Promise<User | null> {
  const row = await d1()
    .prepare("SELECT * FROM users WHERE lower(username) = lower(?)")
    .bind(username)
    .first<UserRow>();
  return row && toUser(row);
}

export async function listUsers(): Promise<User[]> {
  const { results } = await d1().prepare("SELECT * FROM users ORDER BY createdAt").all<UserRow>();
  return results.map(toUser);
}

// The public id opens the profile for others, who must not see the Telegram id
const insertUserSql = `INSERT INTO users
  (id, username, passwordHash, plainPassword, name, phone, role, status, course, notes, completedLessons, createdAt, lastLogin, photoUrl, telegram, onlyIelts, publicId)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, lower(hex(randomblob(8))))`;

function bindUser(statement: D1PreparedStatement, u: User) {
  return statement.bind(
    u.id,
    u.username,
    u.passwordHash,
    u.plainPassword ?? null,
    u.name,
    u.phone ?? null,
    u.role,
    u.status,
    u.course,
    u.notes ?? null,
    JSON.stringify(u.completedLessons),
    u.createdAt,
    u.lastLogin ?? null,
    u.photoUrl ?? null,
    u.telegram ?? null,
    u.onlyIelts ?? 0
  );
}

export async function insertUser(user: User): Promise<void> {
  await bindUser(d1().prepare(insertUserSql), user).run();
}

/** Creates the user, or only updates lastLogin and what Telegram tells if the id is already registered. */
export async function insertOrTouchUser(user: User): Promise<User> {
  const sql = `${insertUserSql} ON CONFLICT(id) DO UPDATE SET lastLogin = excluded.lastLogin,
    photoUrl = excluded.photoUrl, telegram = excluded.telegram, onlyIelts = min(onlyIelts, excluded.onlyIelts),
    publicId = coalesce(publicId, excluded.publicId) RETURNING *`;
  const row = await bindUser(d1().prepare(sql), user).first<UserRow>();
  if (!row) throw new Error("User was not saved");
  return toUser(row);
}

export async function updateUser(
  id: string,
  changes: Partial<
    Pick<User, "name" | "phone" | "course" | "notes" | "role" | "status" | "passwordHash" | "plainPassword" | "lastLogin">
  >
): Promise<void> {
  const entries = Object.entries(changes).filter(([, value]) => value !== undefined);
  if (entries.length === 0) return;
  // Column names come from the typed keys above, never from the request
  const columns = entries.map(([column]) => `${column} = ?`).join(", ");
  await d1()
    .prepare(`UPDATE users SET ${columns} WHERE id = ?`)
    .bind(...entries.map(([, value]) => value as string), id)
    .run();
}

export async function setCompletedLessons(id: string, lessonIds: string[]): Promise<void> {
  await d1()
    .prepare("UPDATE users SET completedLessons = ? WHERE id = ?")
    .bind(JSON.stringify(lessonIds), id)
    .run();
}

/** Tables with rows of single users, apart from the payments, which are kept for the accounts */
const USER_TABLES = [
  "xp_events",
  "xp_sums",
  "hearts",
  "gardens",
  "chests",
  "coin_events",
  "collectibles",
  "profiles",
  "photos",
  "sessions",
  "scores",
  "mistakes",
  "shields",
  "rewards_seen",
  "premium_gifts",
  "usernames",
  "reminders",
  "referrals",
  "unreachable",
  "broadcast_receivers",
  "stories",
  "test_results",
  "premium_notes",
  "mock_attempts",
  "rating_notes",
  "rating_note_reactions",
  "rating_note_tries",
  "class_members",
  "class_xp",
  "cards",
  "ielts_students",
  "ielts_results",
  "talkers",
  "bota_turns",
  "word_quiz",
  "wordle",
  "widget_views",
];

/** Returns false if there was no such user. */
export async function deleteUser(id: string): Promise<boolean> {
  const db = d1();
  const [users] = await db.batch([
    db.prepare("DELETE FROM users WHERE id = ?").bind(id),
    db.prepare("DELETE FROM referrals WHERE inviterId = ?").bind(id),
    db.prepare("DELETE FROM duels WHERE callerId = ?1 OR friendId = ?1").bind(id),
    db.prepare("DELETE FROM test_results WHERE testId IN (SELECT id FROM tests WHERE teacherId = ?)").bind(id),
    db.prepare("DELETE FROM tests WHERE teacherId = ?").bind(id),
    db.prepare("DELETE FROM mock_voices WHERE attemptId IN (SELECT id FROM mock_attempts WHERE userId = ?1 UNION ALL SELECT id FROM ielts_results WHERE userId = ?1)").bind(id),
    db.prepare("DELETE FROM talk_voices WHERE messageId IN (SELECT m.id FROM talks t JOIN talk_messages m ON m.talkId = t.id WHERE t.studentId = ?1 OR t.speakerId = ?1)").bind(id),
    db.prepare("DELETE FROM talk_messages WHERE talkId IN (SELECT id FROM talks WHERE studentId = ?1 OR speakerId = ?1)").bind(id),
    db.prepare("DELETE FROM talks WHERE studentId = ?1 OR speakerId = ?1").bind(id),
    db.prepare("DELETE FROM rating_note_reactions WHERE noteId IN (SELECT id FROM rating_notes WHERE userId = ?)").bind(id),
    ...USER_TABLES.map((table) => db.prepare(`DELETE FROM ${table} WHERE userId = ?`).bind(id)),
  ]);
  return users.meta.changes > 0;
}

// ─── Lessons ───

export async function getLessons(): Promise<Lesson[]> {
  const { results } = await d1()
    .prepare("SELECT * FROM lessons ORDER BY lesson_order")
    .all<LessonRow>();
  return results.map(({ lesson_order, ...lesson }) => ({ ...lesson, order: lesson_order }));
}

export async function getLastSync(): Promise<string | null> {
  const row = await d1()
    .prepare("SELECT value FROM meta WHERE key = 'lastSync'")
    .first<{ value: string }>();
  return row?.value ?? null;
}

/** Replaces the whole lesson list in one transaction. */
export async function saveLessons(lessons: Lesson[]): Promise<void> {
  const db = d1();
  const insert = db.prepare(`INSERT INTO lessons
    (id, postId, messageId, title, description, videoId, thumbSrc, duration, views, publishedAt, youtubeUrl, embedUrl, lesson_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  await db.batch([
    db.prepare("DELETE FROM lessons"),
    ...lessons.map((l) =>
      insert.bind(
        l.id,
        l.postId,
        l.messageId,
        l.title,
        l.description,
        l.videoId ?? null,
        l.thumbSrc ?? null,
        l.duration ?? null,
        l.views ?? null,
        l.publishedAt,
        l.youtubeUrl ?? null,
        l.embedUrl,
        l.order
      )
    ),
    db
      .prepare("INSERT INTO meta (key, value) VALUES ('lastSync', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
      .bind(new Date().toISOString()),
  ]);
}
