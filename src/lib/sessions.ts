import { getRequestContext } from "@cloudflare/next-on-pages";
import { toUser, type User, type UserRow } from "./db";

/** A device on which somebody is logged in */
export interface Session {
  device: string;
  /** In the Mini App, and not on the website */
  inTelegram: boolean;
  /** In milliseconds */
  lastSeen: number;
  /** The one that asks */
  isCurrent: boolean;
}

const HOUR = 60 * 60 * 1000;

function d1() {
  return getRequestContext().env.DB;
}

const SYSTEMS = { iPhone: /iPhone/, iPad: /iPad/, Android: /Android/, Windows: /Windows/, Mac: /Macintosh/, Linux: /Linux/ };
// Most browsers also name the ones that they are made from, so Chrome and Safari come last
const BROWSERS = { Edge: /Edg/, Opera: /OPR\//, Yandex: /YaBrowser/, Samsung: /SamsungBrowser/, Firefox: /Firefox|FxiOS/, Chrome: /Chrome|CriOS/, Safari: /Safari/ };

const find = (names: Record<string, RegExp>, agent: string) => Object.keys(names).find((name) => names[name].test(agent));

/** Names the device from what its browser says about itself. */
function describeDevice(agent: string, inTelegram: boolean): string {
  // Telegram for Android tells the model: "… Telegram-Android/11.3.3 (Samsung SM-A546E; Android 14; SDK 34; HIGH)"
  const model = inTelegram && agent.match(/Telegram-Android\/\S+ \(([^;)]+)/)?.[1];
  const parts = model ? [model.slice(0, 50)] : [!inTelegram && find(BROWSERS, agent), find(SYSTEMS, agent)];
  return parts.filter(Boolean).join(", ") || "Noma'lum qurilma";
}

/** Remembers a login. Returns the id of the session. */
export async function saveSession(userId: string, agent: string, inTelegram: boolean, duration: number): Promise<string> {
  const now = Date.now();
  const db = d1();
  const [, saved] = await db.batch([
    db.prepare("DELETE FROM sessions WHERE userId = ? AND expiresAt < ?").bind(userId, now),
    db
      .prepare(
        `INSERT INTO sessions (id, userId, device, inTelegram, lastSeen, expiresAt) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (userId, device) WHERE inTelegram = 1
         DO UPDATE SET lastSeen = excluded.lastSeen, expiresAt = excluded.expiresAt
         RETURNING id`
      )
      .bind(crypto.randomUUID(), userId, describeDevice(agent, inTelegram), inTelegram ? 1 : 0, now, now + duration),
  ]);
  return (saved.results[0] as { id: string }).id;
}

/** Whose session it is, or null if it has been ended. */
export async function getSessionUser(id: string): Promise<User | null> {
  const row = await d1()
    .prepare("SELECT u.*, s.lastSeen AS seen FROM sessions s JOIN users u ON u.id = s.userId WHERE s.id = ?")
    .bind(id)
    .first<UserRow & { seen: number }>();
  if (!row) return null;
  const { seen, ...user } = row;
  const now = Date.now();
  if (now - seen > HOUR) await d1().prepare("UPDATE sessions SET lastSeen = ? WHERE id = ?").bind(now, id).run();
  return toUser(user);
}

/** The device that asks comes first, then the others from the newest to the oldest. */
export async function listSessions(userId: string, currentId: string): Promise<Session[]> {
  const { results } = await d1()
    .prepare(
      `SELECT device, inTelegram, lastSeen, id = ?2 AS isCurrent FROM sessions
       WHERE userId = ?1 AND expiresAt > ?3 ORDER BY isCurrent DESC, lastSeen DESC`
    )
    .bind(userId, currentId, Date.now())
    .all<{ device: string; inTelegram: number; lastSeen: number; isCurrent: number }>();
  return results.map((s) => ({ ...s, inTelegram: s.inTelegram === 1, isCurrent: s.isCurrent === 1 }));
}

export async function endSession(id: string): Promise<void> {
  await d1().prepare("DELETE FROM sessions WHERE id = ?").bind(id).run();
}

export async function endOtherSessions(userId: string, currentId: string): Promise<void> {
  await d1().prepare("DELETE FROM sessions WHERE userId = ? AND id <> ?").bind(userId, currentId).run();
}
