import { getRequestContext } from "@cloudflare/next-on-pages";
import { getPremiumUntil } from "./payments";

const DAY_MS = 24 * 60 * 60 * 1000;

function d1() {
  return getRequestContext().env.DB;
}

export interface Gift {
  /** The same id never gives Premium twice */
  id: string;
  userId: string;
  /** Who has given it: the id of an admin, or "referrals" for friends who came, see referralStore.ts */
  adminId: string;
  /** The name that the student reads */
  giver: string;
  message: string;
  days: number;
}

/** Gives Premium to a student. It is added to the end of what the student already has. Returns false if it was given before. */
export async function giveGift({ id, userId, adminId, giver, message, days }: Gift): Promise<boolean> {
  const now = Date.now();
  const until = await getPremiumUntil(userId);
  const start = until ? Date.parse(until) : now;
  const { meta } = await d1()
    .prepare(
      `INSERT OR IGNORE INTO premium_gifts (id, userId, giver, message, adminId, createdAt, expiresAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(id, userId, giver, message, adminId, now, new Date(start + days * DAY_MS).toISOString())
    .run();
  return meta.changes > 0;
}

/** Ends all gifts of a student. Premium that was paid for goes on. */
export async function endGifts(userId: string): Promise<void> {
  const now = new Date();
  await d1()
    .prepare("UPDATE premium_gifts SET endedAt = ? WHERE userId = ? AND endedAt IS NULL AND expiresAt > ?")
    .bind(now.getTime(), userId, now.toISOString())
    .run();
}

// ─── What a student sees once ───

/** An introduction over the whole app, see components/tg/intro */
export type Intro =
  | { kind: "welcome" }
  /** Premium was just bought */
  | { kind: "premium" }
  /** Premium from an admin, or for friends who came */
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
  return users.results.length > 0 ? { kind: "welcome" } : null;
}

/** Remembers that the student has seen an introduction, so that it does not come again on any device. */
export async function markIntro(userId: string, kind: unknown, id: unknown): Promise<void> {
  const db = d1();
  if (kind === "welcome") {
    await db.prepare("UPDATE users SET welcomedAt = ? WHERE id = ? AND welcomedAt IS NULL").bind(Date.now(), userId).run();
  } else if (kind === "premium") {
    await db.prepare("UPDATE star_payments SET isNew = 0 WHERE userId = ?").bind(userId).run();
  } else if (kind === "gift" && typeof id === "string") {
    await db
      .prepare("UPDATE premium_gifts SET seenAt = ? WHERE userId = ? AND id = ? AND seenAt IS NULL")
      .bind(Date.now(), userId, id)
      .run();
  }
}
