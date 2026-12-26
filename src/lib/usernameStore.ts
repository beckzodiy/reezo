import { getRequestContext } from "@cloudflare/next-on-pages";
import { IS_FINDABLE, IS_SHOWN, SHOWN_PHOTO } from "./db";
import { getPremiumUntil } from "./payments";
import { DEFAULT_BADGE } from "./profile";
import {
  HIGHEST_PRICE,
  MAX_USERNAMES,
  USERNAME_PRICES,
  type FoundStudent,
  type OwnUsername,
  type UsernameOffer,
  type UsernameShop,
} from "./usernames";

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

/** What a student has and what can be bought */
export async function getShop(userId: string): Promise<UsernameShop> {
  const db = d1();
  const [mine, offers, prices] = await db.batch([
    readMine(userId),
    db.prepare("SELECT name, price FROM usernames WHERE userId IS NULL ORDER BY price DESC, name"),
    readPrices(),
  ]);
  return {
    mine: (mine.results as (Omit<OwnUsername, "isMain"> & { isMain: number })[]).map((r) => ({ ...r, isMain: r.isMain === 1 })),
    offers: offers.results as UsernameOffer[],
    prices: toPrices(prices.results[0]),
  };
}

/** Somebody has the name, or an admin sells it */
export const isTaken = async (name: string): Promise<boolean> =>
  (await d1().prepare("SELECT 1 FROM usernames WHERE name = ?").bind(name).first()) !== null;

// ─── The names of a student ───

/** Gives a student the free username, or another one in its place. Returns null if the student has it now. */
export async function takeUsername(userId: string, name: string): Promise<"taken" | "full" | null> {
  const db = d1();
  const [, , own, names] = await db.batch([
    db.prepare("UPDATE OR IGNORE usernames SET name = ? WHERE userId = ? AND kind = 'free'").bind(name, userId),
    // Does nothing if the student has a free one already, see the indexes of the table
    db
      .prepare(
        `INSERT OR IGNORE INTO usernames (name, userId, kind, isMain, createdAt)
         SELECT ?1, ?2, 'free', NOT EXISTS (SELECT 1 FROM usernames WHERE userId = ?2), ?3
         WHERE (SELECT count(*) FROM usernames WHERE userId = ?2) < ?4`
      )
      .bind(name, userId, Date.now(), MAX_USERNAMES),
    db.prepare("SELECT 1 FROM usernames WHERE name = ? AND userId = ? AND kind = 'free'").bind(name, userId),
    db.prepare("SELECT 1 FROM usernames WHERE name = ?").bind(name),
  ]);
  if (own.results.length > 0) return null;
  return names.results.length > 0 ? "taken" : "full";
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

// ─── Buying another one ───

/** Why a username could not be bought */
export type UsernameRefusal = "premium" | "full" | "first" | "price" | "taken" | "poor";

/**
 * Buys one more username: a special one that an admin offers, or any that is free. The payment and the name
 * belong to one transaction, and the same request never buys twice. Returns null if the student has it now.
 */
export async function buyUsername(
  userId: string,
  name: string,
  shownPrice: unknown,
  requestId: string
): Promise<UsernameRefusal | null> {
  const db = d1();
  const isPaid = await db
    .prepare("SELECT 1 FROM coin_events WHERE userId = ? AND kind = 'username' AND ref = ?")
    .bind(userId, requestId)
    .first();
  if (isPaid) return null;

  const [{ mine, offers, prices }, premiumUntil] = await Promise.all([getShop(userId), getPremiumUntil(userId)]);
  const offer = offers.find((o) => o.name === name);
  if (!premiumUntil) return "premium";
  if (mine.length >= MAX_USERNAMES) return "full";
  if (!offer && !mine.some((own) => own.kind === "free")) return "first";
  const price = offer ? offer.price : prices[mine.length - 1];
  if (price !== shownPrice) return "price";

  const [, , owned, balance, names] = await db.batch([
    // Pays, if the balance is enough and nothing of what was read above has changed
    db
      .prepare(
        `INSERT OR IGNORE INTO coin_events (userId, kind, ref, amount, detail, createdAt)
         SELECT ?1, 'username', ?2, -?3, ?4, ?5
         WHERE (SELECT coalesce(sum(amount), 0) FROM coin_events WHERE userId = ?1) >= ?3
           AND (SELECT count(*) FROM usernames WHERE userId = ?1) = ?6
           AND NOT EXISTS (SELECT 1 FROM usernames WHERE name = ?4 AND (userId IS NOT NULL OR ?7 = 0 OR price <> ?3))`
      )
      .bind(userId, requestId, price, name, Date.now(), mine.length, offer ? 1 : 0),
    // Gives what was paid for. Without the payment there is no row to take it from
    db
      .prepare(
        `INSERT INTO usernames (name, userId, kind, price, isMain, createdAt)
         SELECT detail, userId, 'extra', -amount, NOT EXISTS (SELECT 1 FROM usernames WHERE userId = ?1), createdAt
         FROM coin_events WHERE userId = ?1 AND kind = 'username' AND ref = ?2
         ON CONFLICT (name) DO UPDATE
           SET userId = excluded.userId, isMain = excluded.isMain, createdAt = excluded.createdAt`
      )
      .bind(userId, requestId),
    db.prepare("SELECT 1 FROM usernames WHERE name = ? AND userId = ?").bind(name, userId),
    db.prepare("SELECT coalesce(sum(amount), 0) AS coins FROM coin_events WHERE userId = ?").bind(userId),
    db.prepare("SELECT 1 FROM usernames WHERE name = ?").bind(name),
  ]);
  if (owned.results.length > 0) return null;
  if ((balance.results[0] as { coins: number }).coins < price) return "poor";
  return names.results.length > 0 ? "taken" : "price";
}

// ─── Finding students ───

const MOST_FOUND = 20;

/** Students who want to be found and whose username begins with these letters, the shortest names first */
export async function findStudents(letters: string): Promise<FoundStudent[]> {
  // The sign ~ comes after everything that can be in a username
  const { results } = await d1()
    .prepare(
      `SELECT n.name AS username, u.publicId, u.name, ${SHOWN_PHOTO} AS photoUrl,
              CASE WHEN EXISTS (SELECT 1 FROM premium WHERE userId = u.id AND expiresAt > ?2)
                   THEN coalesce(p.badge, ?3) END AS badge
       FROM usernames n JOIN users u ON u.id = n.userId
            LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
       WHERE n.name >= ?1 AND n.name < ?1 || '~' AND u.publicId IS NOT NULL AND ${IS_SHOWN} AND ${IS_FINDABLE}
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

const readPrices = () => d1().prepare("SELECT value FROM meta WHERE key = 'usernamePrices'");
const toPrices = (row: unknown): number[] => (row ? JSON.parse((row as { value: string }).value) : [...USERNAME_PRICES]);

export const isPrice = (price: unknown): price is number =>
  Number.isInteger(price) && (price as number) > 0 && (price as number) <= HIGHEST_PRICE;

export async function setPrices(prices: number[]): Promise<void> {
  await d1()
    .prepare(
      "INSERT INTO meta (key, value) VALUES ('usernamePrices', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
    )
    .bind(JSON.stringify(prices))
    .run();
}

/** A special name with the student who has bought it */
export type SpecialUsername = UsernameOffer & { owner: string | null };

export async function getNameSettings(): Promise<{ prices: number[]; special: SpecialUsername[] }> {
  const db = d1();
  const [prices, special] = await db.batch([
    readPrices(),
    db.prepare(
      `SELECT n.name, n.price, u.name AS owner FROM usernames n LEFT JOIN users u ON u.id = n.userId
       WHERE n.kind = 'special' ORDER BY n.userId IS NOT NULL, n.createdAt DESC`
    ),
  ]);
  return { prices: toPrices(prices.results[0]), special: special.results as SpecialUsername[] };
}

/** Puts a name up for sale, or changes its price. Returns false if somebody has it already. */
export async function offerUsername(name: string, price: number): Promise<boolean> {
  const { meta } = await d1()
    .prepare(
      `INSERT INTO usernames (name, userId, kind, price, createdAt) VALUES (?, NULL, 'special', ?, ?)
       ON CONFLICT (name) DO UPDATE SET price = excluded.price WHERE usernames.userId IS NULL`
    )
    .bind(name, price, Date.now())
    .run();
  return meta.changes > 0;
}

/** Who has the name: the id of a user, null if it is for sale, or undefined if there is no such name */
export async function getNameOwner(name: string): Promise<string | null | undefined> {
  const row = await d1().prepare("SELECT userId FROM usernames WHERE name = ?").bind(name).first<{ userId: string | null }>();
  return row ? row.userId : undefined;
}

/** Takes a name out of the shop, or away from its owner, who then gets the QCOIN back. */
export async function removeUsername(name: string, owner: string | null): Promise<void> {
  const db = d1();
  const now = Date.now();
  await db.batch([
    db
      .prepare(
        `INSERT INTO coin_events (userId, kind, ref, amount, detail, createdAt)
         SELECT userId, 'username', 'back ' || name || ' ' || ?2, price, name, ?2 FROM usernames
         WHERE name = ?1 AND userId IS NOT NULL AND price > 0`
      )
      .bind(name, now),
    db.prepare("DELETE FROM usernames WHERE name = ?").bind(name),
    ...(owner ? [chooseMain(owner)] : []),
  ]);
}
