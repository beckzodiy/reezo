// Whom the bot can write to, and who has blocked it

import { getRequestContext } from "@cloudflare/next-on-pages";
import { BotApiError, callBotApi, findStickers, sendMessage, toChat, toUserId, type Message } from "./botApi";

/** "closed" if there is no chat with the student */
export type Unreachable = "blocked" | "closed";

function d1() {
  return getRequestContext().env.DB;
}

/** SQL for the students (users u) who have an open chat with the bot, as far as it knows */
export const IS_REACHABLE = `u.id LIKE 'tg-%' AND u.status = 'active' AND u.onlyIelts = 0 AND NOT EXISTS (SELECT 1 FROM unreachable WHERE userId = u.id)`;

/** SQL for the students (users u) who don't want messages that they have not asked for */
export const IS_SILENT = "coalesce((SELECT reminders FROM profiles WHERE userId = u.id), 1) = 0";

/** SQL for the native speakers (users u), who learn nothing here and read no Uzbek */
export const IS_SPEAKER = "EXISTS (SELECT 1 FROM talkers WHERE userId = u.id AND isSpeaker = 1)";

function findReason(error: unknown): Unreachable | null {
  if (!(error instanceof BotApiError)) return null;
  if (error.code === 403) return error.message.includes("blocked") ? "blocked" : "closed";
  return error.code === 400 && error.message.includes("chat not found") ? "closed" : null;
}

export async function setUnreachable(userId: string, reason: Unreachable) {
  await d1()
    .prepare(
      `INSERT INTO unreachable (userId, reason, since) SELECT id, ?2, ?3 FROM users WHERE id = ?1
       ON CONFLICT(userId) DO UPDATE SET reason = excluded.reason, since = excluded.since WHERE reason <> excluded.reason`
    )
    .bind(userId, reason, Date.now())
    .run();
}

export async function setReachable(userId: string) {
  await d1().prepare("DELETE FROM unreachable WHERE userId = ?").bind(userId).run();
}

/**
 * Writes to a student. Returns null if that has worked, or why the student can't be reached, which is remembered. Throws if
 * it is not because of the student.
 */
export async function writeTo(userId: string, write: (chat: string) => Promise<unknown>): Promise<Unreachable | null> {
  try {
    await write(toChat(userId));
    return null;
  } catch (error) {
    const reason = findReason(error);
    if (!reason) throw error;
    await setUnreachable(userId, reason);
    return reason;
  }
}

/** Writes to the admins, after the answer has been sent */
export function tellAdmins(message: Message) {
  const write = async () => {
    const [{ results }, stickers] = await Promise.all([
      d1().prepare(`SELECT id FROM users u WHERE role = 'admin' AND ${IS_REACHABLE} LIMIT 10`).all<{ id: string }>(),
      findStickers().catch(() => ({})),
    ]);
    await Promise.all(results.map(({ id }) => writeTo(id, (chat) => sendMessage(chat, message, stickers)).catch(() => {})));
  };
  getRequestContext().ctx.waitUntil(write().catch((error) => console.error("Message to the admins:", error)));
}

/** Telegram tells it when somebody blocks the bot, or comes back */
export async function onMembership({ chat, new_chat_member }: { chat: { id: number; type: string }; new_chat_member: { status: string } }) {
  if (chat.type !== "private") return;
  if (new_chat_member.status === "kicked") await setUnreachable(toUserId(chat.id), "blocked");
  else await setReachable(toUserId(chat.id));
}

/** Cloudflare allows 50 requests in one call, and 50 queries */
const LOOK_AT = 30;
const AT_ONCE = 8;

/**
 * Finds out who has blocked the bot without writing anything: "typing" is refused in the same way as a message. `next` is
 * where the next call has to go on, or null if everybody has had a turn.
 */
export async function checkReach(after: string): Promise<{ next: string | null }> {
  const { results } = await d1()
    .prepare("SELECT id FROM users WHERE id LIKE 'tg-%' AND id > ? AND status = 'active' AND onlyIelts = 0 ORDER BY id LIMIT ?")
    .bind(after, LOOK_AT)
    .all<{ id: string }>();
  const reachable: string[] = [];
  for (let i = 0; i < results.length; i += AT_ONCE) {
    await Promise.all(
      results.slice(i, i + AT_ONCE).map(async ({ id }) => {
        const reason = await writeTo(id, (chat) => callBotApi("sendChatAction", { chat_id: chat, action: "typing" }));
        if (!reason) reachable.push(id);
      })
    );
  }
  await d1().prepare("DELETE FROM unreachable WHERE userId IN (SELECT value FROM json_each(?))").bind(JSON.stringify(reachable)).run();
  return { next: results.length === LOOK_AT ? results[LOOK_AT - 1].id : null };
}
