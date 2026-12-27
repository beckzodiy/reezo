import { getRequestContext } from "@cloudflare/next-on-pages";
import { getApology, markApology, type Apology } from "./apology";
import { SHOWN_PHOTO } from "./db";
import type { Giver } from "./profile";

const DAY_MS = 24 * 60 * 60 * 1000;

function d1() {
  return getRequestContext().env.DB;
}

export interface Gift {
  /** The same id never gives Premium twice */
  id: string;
  userId: string;
  /** Who has given it: the id of an admin, "referrals" for friends who came, see referralStore.ts, or "stars" */
  adminId: string;
  /** The name that the student reads */
  giver: string;
  message: string;
  days: number;
  /** Another student has paid for it */
  paid?: { giverId: string; stars: number };
}

/** SQL for a date as toISOString() writes it, so that both can be compared */
export const toIsoSql = (...date: string[]) => `strftime('%Y-%m-%dT%H:%M:%fZ', ${date.join(", ")})`;

/** Gives Premium to a student. It is added to the end of what the student already has. Returns false if it was given before. */
export async function giveGift({ id, userId, adminId, giver, message, days, paid }: Gift): Promise<boolean> {
  const now = Date.now();
  const { meta } = await d1()
    .prepare(
      // In one step, so that two gifts at the same moment follow each other
      `INSERT OR IGNORE INTO premium_gifts (id, userId, giver, message, adminId, createdAt, expiresAt, giverId, stars, shownUntil)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ${toIsoSql("max(coalesce(max(expiresAt), ''), ?7)", "?8")}, ?9, ?10, ?11
       FROM premium WHERE userId = ?2`
    )
    .bind(
      id,
      userId,
      giver,
      message,
      adminId,
      now,
      new Date(now).toISOString(),
      `+${days} days`,
      paid?.giverId ?? null,
      paid?.stars ?? 0,
      paid ? now + days * DAY_MS : null
    )
    .run();
  return meta.changes > 0;
}

/** Those who have given Premium to this student not longer ago than their gift lasts, the latest ones first */
export async function listGivers(userId: string): Promise<Giver[]> {
  const { results } = await d1()
    .prepare(
      `SELECT u.publicId, u.name, ${SHOWN_PHOTO} AS photoUrl, g.shownUntil,
              CAST(round((g.shownUntil - g.createdAt) / ${DAY_MS}.0) AS INTEGER) AS days, max(g.createdAt) AS latest
       FROM premium_gifts g JOIN users u ON u.id = g.giverId
       LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
       WHERE g.userId = ? AND g.shownUntil > ? AND g.endedAt IS NULL AND u.status = 'active'
       GROUP BY u.id ORDER BY latest DESC`
    )
    .bind(userId, Date.now())
    .all<Giver & { latest: number }>();
  return results.map(({ latest, ...giver }) => ({ ...giver, name: giver.name.split(" ")[0] }));
}

/** Ends the gifts of admins and those for friends who came. Premium that somebody has paid for goes on. */
export async function endGifts(userId: string): Promise<void> {
  const now = new Date();
  await d1()
    .prepare("UPDATE premium_gifts SET endedAt = ? WHERE userId = ? AND giverId IS NULL AND endedAt IS NULL AND expiresAt > ?")
    .bind(now.getTime(), userId, now.toISOString())
    .run();
}

// ─── What a student sees once ───

/** An introduction over the whole app, see components/tg/intro */
export type Intro = TreeIntro | Apology;
/** Those with the island of the life tree */
export type TreeIntro =
  | { kind: "welcome" }
  /** Premium was just bought */
  | { kind: "premium" }
  /** Premium from an admin or another student, or for friends who came */
  | { kind: "gift"; id: string; giver: string; message: string };

/** The next introduction that the student has not seen yet. Gifts come first. */
export async function getIntro(userId: string): Promise<Intro | null> {
  const db = d1();
  const now = new Date().toISOString();
  const [gifts, payments, users] = await db.batch([
    db
      .prepare(
        `SELECT id, giver, message FROM premium_gifts
         WHERE userId = ? AND seenAt IS NULL AND endedAt IS NULL AND expiresAt > ? ORDER BY createdAt LIMIT 1`
      )
      .bind(userId, now),
    db.prepare("SELECT 1 FROM star_payments WHERE userId = ? AND isNew = 1 AND refunded = 0 AND expiresAt > ?").bind(userId, now),
    db.prepare("SELECT 1 FROM users WHERE id = ? AND welcomedAt IS NULL").bind(userId),
  ]);
  const gift = gifts.results[0] as { id: string; giver: string; message: string } | undefined;
  if (gift) return { kind: "gift", ...gift };
  if (payments.results.length > 0) return { kind: "premium" };
  return users.results.length > 0 ? { kind: "welcome" } : getApology(userId);
}

/** Remembers that the student has seen an introduction, so that it does not come again on any device. */
export async function markIntro(userId: string, kind: unknown, id: unknown): Promise<void> {
  const db = d1();
  if (kind === "welcome") {
    await db.prepare("UPDATE users SET welcomedAt = ? WHERE id = ? AND welcomedAt IS NULL").bind(Date.now(), userId).run();
  } else if (kind === "sorry") {
    await markApology(userId);
  } else if (kind === "premium") {
    await db.prepare("UPDATE star_payments SET isNew = 0 WHERE userId = ?").bind(userId).run();
  } else if (kind === "gift" && typeof id === "string") {
    await db
      .prepare("UPDATE premium_gifts SET seenAt = ? WHERE userId = ? AND id = ? AND seenAt IS NULL")
      .bind(Date.now(), userId, id)
      .run();
  }
}
