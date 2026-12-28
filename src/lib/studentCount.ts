import { getRequestContext } from "@cloudflare/next-on-pages";

const d1 = () => getRequestContext().env.DB;

/** D1 counts every row that it reads, so the students are counted anew only once an hour. In between the number is in `meta` */
const FRESH_MS = 60 * 60_000;
const KEY = "studentCount";

/** How many students there are, for the website. Teachers and admins are not among them */
export async function countStudents(): Promise<number> {
  const row = await d1().prepare("SELECT value FROM meta WHERE key = ?").bind(KEY).first<{ value: string }>();
  const kept = row && (JSON.parse(row.value) as { at: number; count: number });
  if (kept && Math.abs(Date.now() - kept.at) < FRESH_MS) return kept.count;

  const count = (await d1().prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'student' AND status = 'active' AND onlyIelts = 0").first<{ n: number }>())?.n ?? 0;
  await d1()
    .prepare("INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2")
    .bind(KEY, JSON.stringify({ at: Date.now(), count }))
    .run();
  return count;
}
