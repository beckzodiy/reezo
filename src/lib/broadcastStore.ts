// Messages of the admins to all students. The page of the admin sends them bit by bit, and the timer in workers/reminders goes
// on if that page is closed.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { appButton, BotApiError, callBotApi, linkButton } from "./botApi";
import type { Broadcast, Reach, SentBroadcast } from "./broadcast";
import { IS_REACHABLE, writeTo } from "./reach";
import { isNight } from "./time";

/** How many students one call writes to: Cloudflare allows 50 requests in it, and 50 queries */
const WRITE_TO = 30;
/** Telegram allows 30 messages in a second */
const AT_ONCE = 8;
/** How many old messages the admins see */
const SHOWN = 20;
/** After that nobody gets it any more */
const LIFE_MS = 24 * 60 * 60 * 1000;
/** A call that takes longer than this has been cut off */
const CALL_MS = 10 * 60 * 1000;

/** SQL for the students (users u) who don't want messages that they have not asked for */
const IS_SILENT = "coalesce((SELECT reminders FROM profiles WHERE userId = u.id), 1) = 0";

function d1() {
  return getRequestContext().env.DB;
}

const toParams = ({ text, button, link }: Broadcast) => ({
  text,
  ...(button && { reply_markup: link ? linkButton(button, link) : appButton(button) }),
});

/** Sends it to one admin only, who wants to see what the students get. Throws what Telegram says against it */
export const sendTry = (adminId: string, broadcast: Broadcast) =>
  writeTo(adminId, (chat) => callBotApi("sendMessage", { chat_id: chat, ...toParams(broadcast) }));

/** Remembers the message and whom it is for. The same id never does that twice */
export async function startBroadcast(id: string, adminId: string, { text, button, link }: Broadcast) {
  const db = d1();
  const now = Date.now();
  await db.batch([
    db
      .prepare("INSERT OR IGNORE INTO broadcasts (id, adminId, text, button, link, createdAt) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(id, adminId, text, button, link, now),
    db
      .prepare(
        `INSERT INTO broadcast_receivers (broadcastId, userId)
         SELECT b.id, u.id FROM broadcasts b JOIN users u ON ${IS_REACHABLE} AND NOT ${IS_SILENT}
         WHERE b.id = ?1 AND NOT EXISTS (SELECT 1 FROM broadcast_receivers WHERE broadcastId = ?1)`
      )
      .bind(id),
  ]);
}

/**
 * Writes to the next students. Whoever has had a turn never gets the message again, also if two calls run at once. Returns
 * whether it has to pause because Telegram has asked for that.
 */
export async function sendNext(id: string): Promise<{ isPaused: boolean }> {
  const db = d1();
  const broadcast = await db.prepare("SELECT text, button, link FROM broadcasts WHERE id = ? AND finishedAt IS NULL").bind(id).first<Broadcast>();
  if (!broadcast) return { isPaused: false };
  const { results } = await db
    .prepare(
      `UPDATE broadcast_receivers SET state = 'sending' WHERE broadcastId = ?1 AND userId IN
         (SELECT userId FROM broadcast_receivers WHERE broadcastId = ?1 AND state = 'waiting' LIMIT ?2)
       RETURNING userId`
    )
    .bind(id, WRITE_TO)
    .all<{ userId: string }>();

  const params = { ...toParams(broadcast), disable_notification: isNight() };
  const states = new Map(results.map(({ userId }) => [userId, "waiting"]));
  /** Telegram is too busy, or can't be reached */
  let problem: unknown = null;
  /** What Telegram does not like about the message */
  let refusal = "";
  for (let i = 0; i < results.length && !problem; i += AT_ONCE) {
    await Promise.all(
      results.slice(i, i + AT_ONCE).map(async ({ userId }) => {
        try {
          const reason = await writeTo(userId, (chat) => callBotApi("sendMessage", { chat_id: chat, ...params }));
          states.set(userId, reason ?? "sent");
        } catch (error) {
          const isRefused = error instanceof BotApiError && error.code === 400;
          if (isRefused) refusal = error.description;
          else problem = error;
          // Without an answer nobody knows whether it has arrived, and twice is worse than never
          if (isRefused || !(error instanceof BotApiError)) states.set(userId, "missed");
        }
      })
    );
  }
  if (states.size > 0)
    await db
      .prepare(
        `UPDATE broadcast_receivers SET state = (SELECT value ->> 1 FROM json_each(?1) WHERE value ->> 0 = userId)
         WHERE broadcastId = ?2 AND userId IN (SELECT value ->> 0 FROM json_each(?1))`
      )
      .bind(JSON.stringify(Array.from(states)), id)
      .run();
  if (problem || refusal) console.error("Broadcast error:", problem ?? refusal);

  // If not even one student could get it, the message itself is wrong
  const isWrong =
    refusal && !(await db.prepare("SELECT 1 FROM broadcast_receivers WHERE broadcastId = ? AND state = 'sent'").bind(id).first());
  if (isWrong) await finish(id, refusal);
  else
    await db
      .prepare(
        `UPDATE broadcasts SET finishedAt = ?2 WHERE id = ?1 AND finishedAt IS NULL AND NOT EXISTS
           (SELECT 1 FROM broadcast_receivers WHERE broadcastId = ?1 AND state IN ('waiting', 'sending'))`
      )
      .bind(id, Date.now())
      .run();
  return { isPaused: problem !== null };
}

const finish = (id: string, problem: string | null) =>
  d1().batch([
    d1().prepare("UPDATE broadcast_receivers SET state = 'missed' WHERE broadcastId = ? AND state IN ('waiting', 'sending')").bind(id),
    d1().prepare("UPDATE broadcasts SET finishedAt = ?, problem = ? WHERE id = ?").bind(Date.now(), problem, id),
  ]);

/** For the timer: goes on with a message whose page was closed. Returns whether there is more to do right now */
export async function goOnSending(): Promise<boolean> {
  const db = d1();
  const now = Date.now();
  const broadcast = await db
    .prepare("SELECT id, createdAt FROM broadcasts WHERE finishedAt IS NULL AND createdAt < ? ORDER BY createdAt LIMIT 1")
    .bind(now - CALL_MS)
    .first<{ id: string; createdAt: number }>();
  if (!broadcast) return false;
  const { id, createdAt } = broadcast;
  if (createdAt < now - LIFE_MS) {
    await finish(id, null);
    return true;
  }
  await db.prepare("UPDATE broadcast_receivers SET state = 'missed' WHERE broadcastId = ? AND state = 'sending'").bind(id).run();
  return !(await sendNext(id)).isPaused;
}

// ─── What the admins see ───

export async function getReach(): Promise<Reach> {
  const count = (from: string) => `(SELECT count(*) FROM users u WHERE ${from})`;
  const blocked = (reason: string) =>
    count(`u.status = 'active' AND EXISTS (SELECT 1 FROM unreachable WHERE userId = u.id AND reason = '${reason}')`);
  const row = await d1()
    .prepare(
      `SELECT ${count(`${IS_REACHABLE} AND NOT ${IS_SILENT}`)} AS receivers, ${count(`${IS_REACHABLE} AND ${IS_SILENT}`)} AS silent,
              ${blocked("blocked")} AS blocked, ${blocked("closed")} AS closed`
    )
    .first<Reach>();
  return row!;
}

export async function listBroadcasts(): Promise<SentBroadcast[]> {
  const count = (...states: string[]) => `coalesce(sum(r.state IN (${states.map((s) => `'${s}'`).join(", ")})), 0)`;
  const { results } = await d1()
    .prepare(
      `SELECT b.id, b.text, b.button, b.link, b.createdAt, b.problem, b.finishedAt IS NOT NULL AS isFinished,
              coalesce((SELECT name FROM users WHERE id = b.adminId), '') AS admin,
              ${count("waiting", "sending")} AS waiting, ${count("sent")} AS sent, ${count("blocked")} AS blocked,
              ${count("closed")} AS closed, ${count("missed")} AS missed
       FROM broadcasts b LEFT JOIN broadcast_receivers r ON r.broadcastId = b.id
       GROUP BY b.id ORDER BY b.createdAt DESC LIMIT ?`
    )
    .bind(SHOWN)
    .all<Omit<SentBroadcast, "isFinished"> & { isFinished: number }>();
  return results.map((row) => ({ ...row, isFinished: row.isFinished === 1 }));
}
