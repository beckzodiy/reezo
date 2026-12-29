import { getRequestContext } from "@cloudflare/next-on-pages";
import { getItem, NOTE_LENGTH, type Collectible } from "./collectibles";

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

/** The ids are made of these: no I, L, O and U, which are easy to mix up */
export const ID_PATTERN = /^[0-9A-HJKMNP-TV-Z]{12}$/;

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
