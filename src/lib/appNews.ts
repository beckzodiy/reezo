// On 29 December 2026 the app became simpler: no tree, no QCOIN, no shop and no classes. Whoever had learned here before is told
// once, together with what became of the QCOIN (migrations/0032_simple.sql). After the last day this file can go, with
// components/tg/intro/News.tsx.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { tashkentDay } from "./time";

const CHANGED = "2026-12-29";
/** The last day on which it is said */
const LAST = "2027-01-31";
/** In `rewards_seen`, so that it does not come again on any device */
const SEEN = `simple-${CHANGED}`;

export interface News {
  kind: "news";
  /** So many shields came for the QCOIN of the student */
  shields: number;
}

export async function getNews(userId: string): Promise<News | null> {
  if (tashkentDay() > LAST) return null;
  const row = await getRequestContext()
    .env.DB.prepare(
      // Most have seen it, and CASE looks at nothing else then
      `SELECT (SELECT count(*) FROM shields WHERE userId = ?1 AND id LIKE 'coins-%') AS shields
       WHERE CASE WHEN EXISTS (SELECT 1 FROM rewards_seen WHERE userId = ?1 AND reward = ?3) THEN 0
             ELSE EXISTS (SELECT 1 FROM xp_events WHERE userId = ?1 AND day < ?2) END`
    )
    .bind(userId, CHANGED, SEEN)
    .first<{ shields: number }>();
  return row && { kind: "news", shields: row.shields };
}

export async function markNews(userId: string) {
  await getRequestContext()
    .env.DB.prepare("INSERT OR IGNORE INTO rewards_seen (userId, reward, createdAt) VALUES (?, ?, ?)")
    .bind(userId, SEEN, Date.now())
    .run();
}
