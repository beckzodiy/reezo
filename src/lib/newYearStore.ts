// The New Year mode: snow and lights in the Mini App of everybody, see components/tg/newyear. It stays until an admin
// switches it off.

import { getRequestContext } from "@cloudflare/next-on-pages";

/** In `meta` as long as the mode is on */
const KEY = "newYear";

const d1 = () => getRequestContext().env.DB;

export async function isNewYear(): Promise<boolean> {
  return (await d1().prepare("SELECT 1 FROM meta WHERE key = ?").bind(KEY).first()) !== null;
}

export async function setNewYear(isOn: boolean) {
  const sql = isOn ? "INSERT OR IGNORE INTO meta (key, value) VALUES (?, '1')" : "DELETE FROM meta WHERE key = ?";
  await d1().prepare(sql).bind(KEY).run();
}
