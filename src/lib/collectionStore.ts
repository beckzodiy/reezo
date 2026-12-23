import { getRequestContext } from "@cloudflare/next-on-pages";
import {
  getItem,
  isOnSale,
  NOTE_LENGTH,
  type CatalogItem,
  type Collectible,
  type PublicCollectible,
  type PublicProfile,
} from "./collectibles";
import { getPremiumUntil } from "./payments";

function d1() {
  return getRequestContext().env.DB;
}

type Row = Omit<Collectible, "onProfile" | "hidden"> & { userId: string; onProfile: number; hidden: number };

const toCollectible = ({ userId, onProfile, hidden, ...row }: Row): Collectible => ({
  ...row,
  onProfile: onProfile === 1,
  hidden: hidden === 1,
});

/** The things of a student that are still in the catalog, the newest first */
export async function listCollectibles(userId: string): Promise<Collectible[]> {
  const { results } = await d1()
    .prepare("SELECT * FROM collectibles WHERE userId = ? ORDER BY createdAt DESC")
    .bind(userId)
    .all<Row>();
  return results.filter((row) => getItem(row.item)).map(toCollectible);
}

/** How many of each item have been sold to all students together */
export async function countSold(): Promise<Record<string, number>> {
  const { results } = await d1()
    .prepare("SELECT item, count(*) AS sold FROM collectibles GROUP BY item")
    .all<{ item: string; sold: number }>();
  return Object.fromEntries(results.map((r) => [r.item, r.sold]));
}

// ─── Buying ───

/** Why something could not be bought */
export type BuyRefusal = "price" | "premium" | "ended" | "soldOut" | "poor";

const LETTERS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"; // without I, L, O and U, which are easy to mix up
export const ID_PATTERN = new RegExp(`^[${LETTERS}]{12}$`);

/** The same request always gets the same id. That is why it never buys anything twice. */
async function toPurchaseId(userId: string, requestId: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${userId} ${requestId}`);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(hash.slice(0, 12), (byte) => LETTERS[byte % 32]).join("");
}

/**
 * Buys one piece. The payment, the balance it needs and the new entry in the collection belong to
 * one transaction: either all of it happens or nothing.
 */
export async function buy(
  userId: string,
  item: CatalogItem,
  variant: string,
  shownPrice: number,
  requestId: string
): Promise<Collectible | BuyRefusal> {
  const db = d1();
  const id = await toPurchaseId(userId, requestId);
  const isPaid = await db
    .prepare("SELECT 1 FROM coin_events WHERE userId = ? AND kind = 'purchase' AND ref = ?")
    .bind(userId, id)
    .first();
  if (!isPaid) {
    if (shownPrice !== item.price) return "price";
    if (!isOnSale(item)) return "ended";
    if (item.access.type === "premium" && !(await getPremiumUntil(userId))) return "premium";
  }

  const isCounted = item.kind === "counted";
  const stock = item.access.type === "limited" ? item.access.total : null;
  const [, , , owned, sold] = await db.batch([
    // Pays, if the balance and the stock are enough
    db
      .prepare(
        `INSERT OR IGNORE INTO coin_events (userId, kind, ref, amount, detail, createdAt)
         SELECT ?1, 'purchase', ?2, -?3, ?4, ?5
         WHERE (SELECT coalesce(sum(amount), 0) FROM coin_events WHERE userId = ?1) >= ?3
           AND (?6 IS NULL OR (SELECT count(*) FROM collectibles WHERE item = ?4) < ?6)`
      )
      .bind(userId, id, item.price, item.id, Date.now(), stock),
    // Gives what was paid for. Without the payment there is no row to take it from
    db
      .prepare(
        `INSERT OR IGNORE INTO collectibles (id, userId, item, variant, number, quantity, paid, createdAt)
         SELECT ref, userId, detail, ?3, (SELECT coalesce(max(number), 0) + 1 FROM collectibles WHERE item = detail),
                1, -amount, createdAt
         FROM coin_events
         WHERE userId = ?1 AND kind = 'purchase' AND ref = ?2
           AND (?4 = 0 OR NOT EXISTS (SELECT 1 FROM collectibles c WHERE c.userId = ?1 AND c.item = detail))`
      )
      .bind(userId, id, variant, isCounted ? 1 : 0),
    // Counted pieces: the entry is as big as the number of payments
    db
      .prepare(
        `UPDATE collectibles SET (quantity, paid) =
           (SELECT count(*), -sum(amount) FROM coin_events e
            WHERE e.userId = ?1 AND e.kind = 'purchase' AND e.detail = ?2)
         WHERE userId = ?1 AND item = ?2 AND ?3 = 1`
      )
      .bind(userId, item.id, isCounted ? 1 : 0),
    db
      .prepare(
        `SELECT c.* FROM collectibles c JOIN coin_events e
           ON e.userId = c.userId AND e.kind = 'purchase' AND e.ref = ?2 AND e.detail = c.item
         WHERE c.userId = ?1 AND (c.id = ?2 OR ?3 = 1)`
      )
      .bind(userId, id, isCounted ? 1 : 0),
    db.prepare("SELECT count(*) AS sold FROM collectibles WHERE item = ?").bind(item.id),
  ]);
  const row = owned.results[0] as Row | undefined;
  if (row) return toCollectible(row);
  return stock !== null && (sold.results[0] as { sold: number }).sold >= stock ? "soldOut" : "poor";
}

// ─── Showing and hiding ───

export interface CollectibleChanges {
  onProfile?: boolean;
  hidden?: boolean;
  note?: string;
}

/** Takes only valid values from a request, or returns null. */
export function toChanges(body: Record<string, unknown>): CollectibleChanges | null {
  const { onProfile, hidden, note } = body;
  const changes: CollectibleChanges = {};
  if (typeof onProfile === "boolean") changes.onProfile = onProfile;
  if (typeof hidden === "boolean") changes.hidden = hidden;
  if (typeof note === "string") changes.note = note.replace(/\s+/g, " ").trim().slice(0, NOTE_LENGTH);
  // Something hidden cannot be shown on the profile, so asking for that shows it again
  if (changes.onProfile) changes.hidden = false;
  return Object.keys(changes).length > 0 ? changes : null;
}

/** Changes something that the student owns. Returns null if there is no such thing. */
export async function changeCollectible(
  userId: string,
  id: string,
  { onProfile, hidden, note }: CollectibleChanges
): Promise<Collectible | null> {
  const row = await d1()
    .prepare(
      `UPDATE collectibles
       SET onProfile = coalesce(?, onProfile), hidden = coalesce(?, hidden), note = coalesce(?, note)
       WHERE id = ? AND userId = ? RETURNING *`
    )
    .bind(onProfile === undefined ? null : +onProfile, hidden === undefined ? null : +hidden, note ?? null, id, userId)
    .first<Row>();
  return row && toCollectible(row);
}

/** What everybody may see of a student. What the student does not show never leaves the server, not even how much it is. */
export async function getPublicProfile(publicId: string): Promise<PublicProfile | null> {
  const user = await d1()
    .prepare("SELECT id, name, photoUrl FROM users WHERE publicId = ? AND role = 'student' AND status = 'active'")
    .bind(publicId)
    .first<{ id: string; name: string; photoUrl: string | null }>();
  if (!user) return null;
  const [collectibles, premiumUntil] = await Promise.all([listCollectibles(user.id), getPremiumUntil(user.id)]);
  return {
    name: user.name.split(" ")[0],
    photoUrl: user.photoUrl,
    isPremium: premiumUntil !== null,
    items: collectibles
      .filter((c) => c.onProfile && !c.hidden)
      .map(
        ({ id, item, variant, number, quantity, createdAt }): PublicCollectible => ({
          id,
          item,
          variant,
          number,
          quantity,
          createdAt,
        })
      ),
  };
}
