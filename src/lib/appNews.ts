// Since the evening of 29 December 2026 there are no hearts any more. Whoever had learned here before is told once, and asked to
// invite friends. After the last day this file can go, with components/tg/intro/News.tsx.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { tashkentDay } from "./time";

/** When the hearts went. Whoever came later never saw them */
const CHANGED = "2026-12-29T16:34:30Z";
/** The last day on which it is said */
const LAST = "2027-01-31";
/** In `rewards_seen`, so that it does not come again on any device */
const SEEN = "no-hearts-2026-12-29";

export interface News {
  kind: "news";
}

export async function getNews(userId: string): Promise<News | null> {
  if (tashkentDay() > LAST) return null;
  const row = await getRequestContext()
    .env.DB.prepare(
      // Most have seen it, and AND looks at nothing else then
      `SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM rewards_seen WHERE userId = ?1 AND reward = ?3)
       AND EXISTS (SELECT 1 FROM users WHERE id = ?1 AND createdAt < ?2)
       AND EXISTS (SELECT 1 FROM xp_events WHERE userId = ?1)`
    )
    .bind(userId, CHANGED, SEEN)
    .first();
  return row ? { kind: "news" } : null;
}

export async function markNews(userId: string) {
  await getRequestContext()
    .env.DB.prepare("INSERT OR IGNORE INTO rewards_seen (userId, reward, createdAt) VALUES (?, ?, ?)")
    .bind(userId, SEEN, Date.now())
    .run();
}
