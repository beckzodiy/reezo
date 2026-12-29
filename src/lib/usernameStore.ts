import { getRequestContext } from "@cloudflare/next-on-pages";
import { IS_SHOWN, SHOWN_PHOTO } from "./db";
import { DEFAULT_BADGE } from "./profile";
import type { FoundStudent, OwnUsername } from "./usernames";

function d1() {
  return getRequestContext().env.DB;
}

const readMine = (userId: string) =>
  d1().prepare("SELECT name, kind, isMain FROM usernames WHERE userId = ? ORDER BY isMain DESC, createdAt, name").bind(userId);

/** The usernames of one student, the main one first */
export async function listNames(userId: string): Promise<string[]> {
  const { results } = await readMine(userId).all<{ name: string }>();
  return results.map((r) => r.name);
}

/** The same with everything about them */
export async function listOwnNames(userId: string): Promise<OwnUsername[]> {
  const { results } = await readMine(userId).all<Omit<OwnUsername, "isMain"> & { isMain: number }>();
  return results.map((r) => ({ ...r, isMain: r.isMain === 1 }));
}

/** Somebody has the name, or an admin keeps it back */
export const isTaken = async (name: string): Promise<boolean> =>
  (await d1().prepare("SELECT 1 FROM usernames WHERE name = ?").bind(name).first()) !== null;

// ─── The names of a student ───

/** Gives a student the free username, or another one in its place. Returns whether the student has it now. */
export async function takeUsername(userId: string, name: string): Promise<boolean> {
  const db = d1();
  const [, , own] = await db.batch([
    db.prepare("UPDATE OR IGNORE usernames SET name = ? WHERE userId = ? AND kind = 'free'").bind(name, userId),
    // Does nothing if the student has a free one already, see the indexes of the table
    db
      .prepare(
        `INSERT OR IGNORE INTO usernames (name, userId, kind, isMain, createdAt)
         SELECT ?1, ?2, 'free', NOT EXISTS (SELECT 1 FROM usernames WHERE userId = ?2), ?3`
      )
      .bind(name, userId, Date.now()),
    db.prepare("SELECT 1 FROM usernames WHERE name = ? AND userId = ? AND kind = 'free'").bind(name, userId),
  ]);
  return own.results.length > 0;
}

export async function setMainUsername(userId: string, name: string): Promise<void> {
  const db = d1();
  await db.batch([
    db
      .prepare(
        `UPDATE usernames SET isMain = 0
         WHERE userId = ?1 AND isMain = 1 AND EXISTS (SELECT 1 FROM usernames WHERE userId = ?1 AND name = ?2)`
      )
      .bind(userId, name),
    db.prepare("UPDATE usernames SET isMain = 1 WHERE userId = ? AND name = ?").bind(userId, name),
  ]);
}

/** If the main one is gone, the oldest one of the others takes its place */
const chooseMain = (userId: string) =>
  d1()
    .prepare(
      `UPDATE usernames SET isMain = 1
       WHERE name = (SELECT name FROM usernames WHERE userId = ?1 ORDER BY createdAt, name LIMIT 1)
         AND NOT EXISTS (SELECT 1 FROM usernames WHERE userId = ?1 AND isMain = 1)`
    )
    .bind(userId);

/** Gives the free username back, so that nobody finds the student by it. */
export async function dropFreeUsername(userId: string): Promise<void> {
  await d1().batch([d1().prepare("DELETE FROM usernames WHERE userId = ? AND kind = 'free'").bind(userId), chooseMain(userId)]);
}

// ─── Finding students ───

const MOST_FOUND = 20;

/** Students whose username begins with these letters, the shortest names first */
export async function findStudents(letters: string): Promise<FoundStudent[]> {
  // The sign ~ comes after everything that can be in a username
  const { results } = await d1()
    .prepare(
      `SELECT n.name AS username, u.publicId, u.name, ${SHOWN_PHOTO} AS photoUrl,
              CASE WHEN EXISTS (SELECT 1 FROM premium WHERE userId = u.id AND expiresAt > ?2)
                   THEN coalesce(p.badge, ?3) END AS badge
       FROM usernames n JOIN users u ON u.id = n.userId
            LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
       WHERE n.name >= ?1 AND n.name < ?1 || '~' AND u.publicId IS NOT NULL AND ${IS_SHOWN}
       ORDER BY length(n.name), n.name LIMIT ?4`
    )
    .bind(letters, new Date().toISOString(), DEFAULT_BADGE, MOST_FOUND * 2)
    .all<FoundStudent>();
  // Somebody with several names is found once
  return results
    .filter((r, i) => results.findIndex((other) => other.publicId === r.publicId) === i)
    .slice(0, MOST_FOUND)
    .map((r) => ({ ...r, name: r.name.split(" ")[0] }));
}

// ─── What admins decide ───

/** A name that nobody can take by themselves, with the student who has it from the time when it could be bought */
export interface SpecialUsername {
  name: string;
  owner: string | null;
}

export async function listSpecialNames(): Promise<SpecialUsername[]> {
  const { results } = await d1()
    .prepare(
      `SELECT n.name, u.name AS owner FROM usernames n LEFT JOIN users u ON u.id = n.userId
       WHERE n.kind = 'special' ORDER BY n.userId IS NOT NULL, n.createdAt DESC`
    )
    .all<SpecialUsername>();
  return results;
}

/** Keeps a name back, so that no student can take it. Returns false if somebody has it already. */
export async function keepUsername(name: string): Promise<boolean> {
  const { meta } = await d1()
    .prepare("INSERT OR IGNORE INTO usernames (name, userId, kind, price, createdAt) VALUES (?, NULL, 'special', 0, ?)")
    .bind(name, Date.now())
    .run();
  return meta.changes > 0;
}

/** Who has the name: the id of a user, null if an admin keeps it back, or undefined if there is no such name */
export async function getNameOwner(name: string): Promise<string | null | undefined> {
  const row = await d1().prepare("SELECT userId FROM usernames WHERE name = ?").bind(name).first<{ userId: string | null }>();
  return row ? row.userId : undefined;
}

/** Lets everybody take a name again that was kept back, or takes it away from its owner. */
export async function removeUsername(name: string, owner: string | null): Promise<void> {
  const db = d1();
  await db.batch([db.prepare("DELETE FROM usernames WHERE name = ?").bind(name), ...(owner ? [chooseMain(owner)] : [])]);
}
