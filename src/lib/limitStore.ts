// The database is free until it has read or written so many rows on one day. After that nothing works until midnight UTC, as on
// 27 December 2026, so the bot warns the admins before.

import { getRequestContext } from "@cloudflare/next-on-pages";
import type { Message } from "./botApi";
import { tellAdmins } from "./reach";

/** Rows that D1 allows on one day, for all databases of the account together: https://developers.cloudflare.com/d1/platform/pricing */
const LIMITS = { rowsRead: 5_000_000, rowsWritten: 100_000 };
/** From this part on the bot writes, once a day */
const WARN_FROM = 0.8;
/** In `meta`: the day (UTC) of the last warning */
const KEY = "limitWarning";
const STATISTICS_URL = "https://api.cloudflare.com/client/v4/graphql";
const PLANS_URL = "https://dash.cloudflare.com/?to=/:account/workers/plans";
const QUERY = `query ($account: String!, $day: Date!) {
  viewer { accounts(filter: { accountTag: $account }) {
    d1AnalyticsAdaptiveGroups(limit: 1, filter: { date: $day }) { sum { rowsRead rowsWritten } }
  } }
}`;

type Rows = typeof LIMITS;

function d1() {
  return getRequestContext().env.DB;
}

/** What the whole account has used on this day. Cloudflare counts a few minutes behind */
async function getUsage(account: string, token: string, day: string): Promise<Rows> {
  const res = await fetch(STATISTICS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: QUERY, variables: { account, day } }),
    next: { revalidate: 0 },
  });
  const { data, errors } = (await res.json()) as {
    data: { viewer: { accounts: { d1AnalyticsAdaptiveGroups: { sum: Rows }[] }[] } } | null;
    errors: { message: string }[] | null;
  };
  if (!data?.viewer.accounts[0]) throw new Error(errors?.[0]?.message ?? `No statistics, status ${res.status}`);
  // Nothing has been used yet right after midnight
  return data.viewer.accounts[0].d1AnalyticsAdaptiveGroups[0]?.sum ?? { rowsRead: 0, rowsWritten: 0 };
}

const formatRows = (rows: number) =>
  rows >= 1_000_000 ? `${(rows / 1_000_000).toFixed(1).replace(".", ",").replace(",0", "")} mln` : `${Math.round(rows / 1000)} ming`;

const writeWarning = (percent: number, used: number, limit: number, what: string): Message => ({
  text: `⚠️ Ma'lumotlar bazasining bugungi bepul limiti ${percent}% ishlatildi: ${formatRows(limit)} qatordan ${formatRows(used)} ${what}.\n\nLimit tugasa, Qooduq Toshkent vaqti bilan 05:00 gacha ochilmaydi.\n\nTo'xtab qolmasligi uchun Cloudflare'da Workers Paid tarifini yoqing (oyiga $5).`,
  button: "Tarifni ochish",
  link: PLANS_URL,
});

/**
 * Tells the admins if the free limit is nearly used up. Without the secret CLOUDFLARE_STATS_TOKEN nobody is warned, which is
 * right as soon as the account has Workers Paid.
 */
export async function warnOfLimit(): Promise<void> {
  const { CLOUDFLARE_STATS_TOKEN: token, CLOUDFLARE_ACCOUNT: account } = getRequestContext().env;
  if (!token || !account) return;
  const day = new Date().toISOString().slice(0, 10);
  const last = await d1().prepare("SELECT value FROM meta WHERE key = ?").bind(KEY).first<{ value: string }>();
  if (last?.value === day) return;

  const used = await getUsage(account, token, day);
  const part = (key: keyof Rows) => used[key] / LIMITS[key];
  const key = part("rowsRead") >= part("rowsWritten") ? "rowsRead" : "rowsWritten";
  if (part(key) < WARN_FROM) return;
  await d1()
    .prepare("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .bind(KEY, day)
    .run();
  tellAdmins(writeWarning(Math.floor(part(key) * 100), used[key], LIMITS[key], key === "rowsRead" ? "o'qildi" : "yozildi"));
}
