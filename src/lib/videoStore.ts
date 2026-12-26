import { getRequestContext } from "@cloudflare/next-on-pages";

// The private channel with video lessons, for students with Premium. Its link stands only in the database, because
// everybody could read it in the code.
const KEY = "videoChannel";

const d1 = () => getRequestContext().env.DB;

/** Null as long as no admin has set it */
export async function getVideoChannel(): Promise<string | null> {
  const row = await d1().prepare("SELECT value FROM meta WHERE key = ?").bind(KEY).first<{ value: string }>();
  return row?.value ?? null;
}

export async function setVideoChannel(link: string | null): Promise<void> {
  await (link
    ? d1().prepare("INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2").bind(KEY, link)
    : d1().prepare("DELETE FROM meta WHERE key = ?").bind(KEY)
  ).run();
}
