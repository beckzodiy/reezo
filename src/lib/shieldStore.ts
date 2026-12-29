import { getRequestContext } from "@cloudflare/next-on-pages";
import { tashkentDay } from "./time";

const d1 = () => getRequestContext().env.DB;

/**
 * Gives a shield for the streak. The same id never brings two. The first lesson of an invited student brings one as well, which
 * the database does by itself, see migrations/0032_simple.sql
 */
export const giveShield = (userId: string, id: string) =>
  d1()
    .prepare("INSERT OR IGNORE INTO shields (userId, id, day) SELECT id, ?, ? FROM users WHERE id = ?")
    .bind(id, tashkentDay(), userId);

/** Those that are not used yet */
export async function countShields(userId: string): Promise<number> {
  const row = await d1().prepare("SELECT count(*) AS n FROM shields WHERE userId = ? AND usedFor IS NULL").bind(userId).first<{ n: number }>();
  return row!.n;
}
