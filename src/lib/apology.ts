// On 27 December 2026 the database had used up its free limit, and the app did not open until the next morning. Whoever had
// learned here before is told once that we are sorry. After the last day this file can go, with components/tg/intro/Apology.tsx.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { tashkentDay } from "./time";
import { IS_LEARNING } from "./xp";

const OUTAGE = "2026-12-27";
/** The days on which it is said */
const FIRST = "2026-12-28";
const LAST = "2026-12-31";
/** In `rewards_seen`, so that it does not come again on any device */
const SEEN = `sorry-${OUTAGE}`;
/** A shield with this id was given to all who would have lost their streak */
const SHIELD = `outage-${OUTAGE}`;

export interface Apology {
  kind: "sorry";
  /** Otherwise the date is named */
  isYesterday: boolean;
  /** The student got a free shield for that day */
  isStreakSaved: boolean;
}

export async function getApology(userId: string): Promise<Apology | null> {
  const today = tashkentDay();
  if (today < FIRST || today > LAST) return null;
  const row = await getRequestContext()
    .env.DB.prepare(
      // Most have seen it, and CASE does not read their events then
      `SELECT EXISTS (SELECT 1 FROM shields WHERE userId = ?1 AND id = ?2) AS isSaved
       WHERE CASE WHEN EXISTS (SELECT 1 FROM rewards_seen WHERE userId = ?1 AND reward = ?4) THEN 0
             ELSE EXISTS (SELECT 1 FROM xp_events WHERE userId = ?1 AND day <= ?3 AND ${IS_LEARNING}) END`
    )
    .bind(userId, SHIELD, OUTAGE, SEEN)
    .first<{ isSaved: number }>();
  return row && { kind: "sorry", isYesterday: today === FIRST, isStreakSaved: row.isSaved === 1 };
}

export async function markApology(userId: string) {
  await getRequestContext()
    .env.DB.prepare("INSERT OR IGNORE INTO rewards_seen (userId, reward, createdAt) VALUES (?, ?, ?)")
    .bind(userId, SEEN, Date.now())
    .run();
}
