// Duels: two students compete for a week by learning. The database itself counts their XP, see migrations/0025_duels.sql.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { findStickers, sendMessage, type Message } from "./botApi";
import { SHOWN_PHOTO } from "./db";
import {
  CALL_DAYS,
  CALLS_PER_DAY,
  DUEL_DAYS,
  DUEL_LEAST,
  DUEL_PARAM,
  LEFT_DAYS,
  type DuelState,
  type LinkedCall,
  type Rival,
} from "./duels";
import { getChatLink } from "./payments";
import { splitName, toFirstName } from "./profile";
import { IS_REACHABLE, IS_SILENT, writeTo } from "./reach";
import { giveShield } from "./shieldStore";
import { SHIELD_NAME } from "./streak";
import { isNight, tashkentDay } from "./time";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
/** A link that is sent now can still be used for so long */
const LINK_LEFT_MS = 2 * DAY_MS;
/** Whoever has said no is not asked again by the same student for so long */
const REST_MS = 7 * DAY_MS;
/** How many invitations a student sees */
const SHOWN = 5;
/** How many duels one call of the timer looks after: Cloudflare allows 50 requests in it, and 50 queries, and every duel takes up to six */
const AT_ONCE = 5;
/** Later than that the message about the last day is not worth it */
const LAST_DAY_LEAST_MS = 2 * HOUR_MS;

function d1() {
  return getRequestContext().env.DB;
}

/** SQL for a duel (d) of ?1 that is running at the time ?2. Everybody has only one at a time */
const isRunning = (...users: string[]) =>
  `d.state = 'running' AND d.endsAt > ?2 AND (${users.map((user) => `d.callerId = ${user} OR d.friendId = ${user}`).join(" OR ")})`;

/** The state of a duel that one of them has left. `endsAt` is the time at which that happened */
const LEFT = "'callerLeft', 'friendLeft'";
/** SQL for whether one of these two has left a duel with the other one a short time ago, for which `since` stands */
const wasLeft = (one: string, other: string, since: string) =>
  `EXISTS (SELECT 1 FROM duels l WHERE l.state IN (${LEFT}) AND l.endsAt > ${since}
     AND ((l.callerId = ${one} AND l.friendId = ${other}) OR (l.callerId = ${other} AND l.friendId = ${one})))`;

const nameOf = (name: string) => splitName(name).first;
/** Of the other one, when the bot writes about them */
const callThem = (name: string) => toFirstName(name) || "Do'stingiz";

// ─── What the student sees ───

interface Row {
  id: string;
  state: "open" | "running" | "done" | "callerLeft" | "friendLeft";
  isCaller: number;
  endsAt: number | null;
  callerXp: number;
  friendXp: number;
  /** Null while nobody has accepted a link, and if the account is gone */
  publicId: string | null;
  name: string | null;
  photoUrl: string | null;
}

const toRival = ({ publicId, name, photoUrl }: Pick<Row, "publicId" | "name" | "photoUrl">): Rival | null =>
  publicId ? { publicId, name: nameOf(name!), photoUrl } : null;

/** Whether a duel with this result brings a shield */
const bringsShield = (mine: number, theirs: number) => mine >= DUEL_LEAST && mine >= theirs;

export async function getDuels(userId: string): Promise<DuelState> {
  const now = Date.now();
  const load = () =>
    d1()
      .prepare(
        `SELECT d.id, d.state, d.callerId = ?1 AS isCaller, d.endsAt, d.callerXp, d.friendXp, u.publicId, u.name, ${SHOWN_PHOTO} AS photoUrl
         FROM duels d
         LEFT JOIN users u ON u.id = CASE WHEN d.callerId = ?1 THEN d.friendId ELSE d.callerId END
         LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
         WHERE (d.callerId = ?1 OR d.friendId = ?1)
           AND (d.state = 'running' OR (d.state = 'open' AND d.createdAt > ?2)
             OR (d.state = 'done' AND CASE WHEN d.callerId = ?1 THEN d.callerSeen ELSE d.friendSeen END = 0)
             OR (d.state = 'friendLeft' AND d.callerId = ?1 AND d.callerSeen = 0)
             OR (d.state = 'callerLeft' AND d.friendId = ?1 AND d.friendSeen = 0))
         ORDER BY d.createdAt DESC`
      )
      .bind(userId, now - CALL_DAYS * DAY_MS)
      .all<Row>();
  let { results: rows } = await load();
  // The timer comes only every ten minutes
  const over = rows.filter((row) => row.state === "running" && row.endsAt! <= now);
  if (over.length > 0) {
    for (const { id } of over) await finishDuel(id);
    rows = (await load()).results;
  }

  const known = rows.filter((row) => row.publicId);
  const current = known.find((row) => row.state === "running") ?? known.find((row) => row.state !== "open");
  const hasLeft = current?.state === "callerLeft" || current?.state === "friendLeft";
  const [mine, theirs] = !current ? [0, 0] : current.isCaller ? [current.callerXp, current.friendXp] : [current.friendXp, current.callerXp];
  const open = rows.flatMap((row) => {
    const rival = toRival(row);
    return row.state === "open" && rival ? [{ id: row.id, rival, isCaller: row.isCaller === 1 }] : [];
  });
  return {
    duel: current
      ? {
          id: current.id,
          rival: toRival(current)!,
          mine,
          theirs,
          endsIn: current.state === "running" ? current.endsAt! - now : null,
          hasLeft,
          hasPrize: hasLeft ? mine >= DUEL_LEAST : current.state === "done" && bringsShield(mine, theirs),
        }
      : null,
    calls: open.filter((call) => !call.isCaller).slice(0, SHOWN).map(({ id, rival }) => ({ id, rival })),
    sent: open.filter((call) => call.isCaller).map(({ id, rival }) => ({ id, rival }))[0] ?? null,
  };
}

/** What the link of an invitation leads to */
export async function getLinkedCall(userId: string, id: string): Promise<LinkedCall> {
  const row = await d1()
    .prepare(
      `SELECT d.state = 'open' AND d.createdAt > ?2 AND (d.friendId IS NULL OR d.friendId = ?3) AS isOpen, d.callerId = ?3 AS isMine,
              u.publicId, u.name, ${SHOWN_PHOTO} AS photoUrl
       FROM duels d JOIN users u ON u.id = d.callerId AND u.status = 'active'
       LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
       WHERE d.id = ?1`
    )
    .bind(id, Date.now() - CALL_DAYS * DAY_MS, userId)
    .first<Pick<Row, "publicId" | "name" | "photoUrl"> & { isOpen: number; isMine: number }>();
  if (!row) return { state: "gone", rival: null };
  if (row.isMine) return { state: "mine" };
  const rival = toRival(row)!;
  return row.isOpen ? { state: "open", id, rival } : { state: "gone", rival };
}

// ─── Inviting ───

const REFUSED = {
  self: "O'zingiz bilan duel qilib bo'lmaydi",
  busy: "Sizda duel ketyapti. Avval uni tugating yoki undan chiqing.",
  theyAreBusy: (name: string) => `${name} hozir boshqa duelda. Keyinroq chaqiring.`,
  noToday: `Bir kunda ko'pi bilan ${CALLS_PER_DAY} ta o'quvchini chaqirish mumkin. Ertaga yana chaqirasiz.`,
  declined: (name: string) => `${name} yaqinda rad etgan. Boshqa do'stingizni chaqiring.`,
  theyCall: (name: string) => `${name} sizni allaqachon chaqirgan. Taklifini qabul qiling!`,
  wasLeft: (name: string) => `${name} bilan duelni biringiz tark etgansiz. ${LEFT_DAYS} kundan keyin yana bellashasiz.`,
  gone: "Bu taklif endi amal qilmaydi",
};

/** Invites a student, and takes back the invitation before it. Returns why that is not possible, or null */
export async function callStudent(userId: string, friend: { id: string; name: string }): Promise<string | null> {
  if (friend.id === userId) return REFUSED.self;
  const now = Date.now();
  const db = d1();
  const name = callThem(friend.name);
  const [mine, theirs, today, answers, left] = await db.batch([
    db.prepare(`SELECT 1 FROM duels d WHERE ${isRunning("?1")}`).bind(userId, now),
    db.prepare(`SELECT 1 FROM duels d WHERE ${isRunning("?1")}`).bind(friend.id, now),
    db.prepare("SELECT 1 FROM duels WHERE callerId = ? AND friendId IS NOT NULL AND createdAt > ?").bind(userId, now - DAY_MS),
    db
      .prepare(
        `SELECT state FROM duels WHERE (callerId = ?1 AND friendId = ?2 AND state = 'declined' AND createdAt > ?3)
           OR (callerId = ?2 AND friendId = ?1 AND state = 'open' AND createdAt > ?4)`
      )
      .bind(userId, friend.id, now - REST_MS, now - CALL_DAYS * DAY_MS),
    db.prepare(`SELECT 1 WHERE ${wasLeft("?1", "?2", "?3")}`).bind(userId, friend.id, now - LEFT_DAYS * DAY_MS),
  ]);
  if (mine.results.length > 0) return REFUSED.busy;
  if (theirs.results.length > 0) return REFUSED.theyAreBusy(name);
  if (left.results.length > 0) return REFUSED.wasLeft(name);
  const answer = (answers.results as { state: string }[])[0]?.state;
  if (answer) return answer === "open" ? REFUSED.theyCall(name) : REFUSED.declined(name);
  if (today.results.length >= CALLS_PER_DAY) return REFUSED.noToday;

  // The bot writes to nobody about a second invitation within a day. The app shows them all
  const isFirst = !(await db
    .prepare("SELECT 1 FROM duels WHERE friendId = ? AND createdAt > ? AND startedAt IS NULL")
    .bind(friend.id, now - DAY_MS)
    .first());
  await db.batch([
    db.prepare("UPDATE duels SET state = 'cancelled' WHERE callerId = ? AND friendId IS NOT NULL AND state = 'open'").bind(userId),
    db.prepare("INSERT INTO duels (id, callerId, friendId, createdAt) VALUES (?, ?, ?, ?)").bind(newId(), userId, friend.id, now),
  ]);
  if (isFirst) tellLater([{ to: friend.id, about: userId, write: writeCall }]);
  return null;
}

/** Short, because it stands in a link. 16 letters of the alphabet that Telegram allows there */
const newId = () => crypto.randomUUID().replace(/-/g, "").slice(0, 16);

/** The link with which the student invites a friend, who may be new here. The first one to accept it gets the duel */
export async function getDuelLink(userId: string): Promise<string> {
  const now = Date.now();
  const old = await d1()
    .prepare("SELECT id FROM duels WHERE callerId = ? AND friendId IS NULL AND state = 'open' AND createdAt > ?")
    .bind(userId, now - CALL_DAYS * DAY_MS + LINK_LEFT_MS)
    .first<{ id: string }>();
  const id = old?.id ?? newId();
  if (!old) await d1().prepare("INSERT INTO duels (id, callerId, createdAt) VALUES (?, ?, ?)").bind(id, userId, now).run();
  return getChatLink(DUEL_PARAM + id);
}

/** Who has sent the link of a duel */
export async function findCaller(id: string): Promise<string | undefined> {
  const row = await d1()
    .prepare("SELECT u.publicId FROM duels d JOIN users u ON u.id = d.callerId WHERE d.id = ?")
    .bind(id)
    .first<{ publicId: string }>();
  return row?.publicId;
}

// ─── Answering ───

/** Starts the duel. Returns why that is not possible, or null */
export async function acceptCall(userId: string, id: string): Promise<string | null> {
  const now = Date.now();
  const db = d1();
  // In one step, so that neither of them can get into two duels at the same moment
  const { meta } = await db
    .prepare(
      `UPDATE duels SET state = 'running', friendId = ?1, startedAt = ?2, endsAt = ?3
       WHERE id = ?4 AND state = 'open' AND createdAt > ?5 AND callerId <> ?1 AND (friendId IS NULL OR friendId = ?1)
         AND EXISTS (SELECT 1 FROM users WHERE id = duels.callerId AND status = 'active')
         AND NOT EXISTS (SELECT 1 FROM duels d WHERE ${isRunning("?1", "duels.callerId")})
         AND NOT ${wasLeft("?1", "duels.callerId", "?6")}`
    )
    .bind(userId, now, now + DUEL_DAYS * DAY_MS, id, now - CALL_DAYS * DAY_MS, now - LEFT_DAYS * DAY_MS)
    .run();
  if (meta.changes === 0) return findProblem(userId, id, now);
  const duel = await db.prepare("SELECT callerId FROM duels WHERE id = ?").bind(id).first<{ callerId: string }>();
  // What both of them have sent to others can't be accepted now
  await db
    .prepare("UPDATE duels SET state = 'cancelled' WHERE state = 'open' AND callerId IN (?, ?)")
    .bind(userId, duel!.callerId)
    .run();
  tellLater([{ to: duel!.callerId, about: userId, write: writeStart }]);
  return null;
}

async function findProblem(userId: string, id: string, now: number): Promise<string> {
  const db = d1();
  const [call, mine] = await db.batch([
    db
      .prepare(
        `SELECT u.name, EXISTS (SELECT 1 FROM duels d WHERE ${isRunning("u.id")}) AS isBusy, ${wasLeft("?3", "u.id", "?4")} AS wasLeft
         FROM duels c JOIN users u ON u.id = c.callerId WHERE c.id = ?1`
      )
      .bind(id, now, userId, now - LEFT_DAYS * DAY_MS),
    db.prepare(`SELECT 1 FROM duels d WHERE ${isRunning("?1")}`).bind(userId, now),
  ]);
  if (mine.results.length > 0) return REFUSED.busy;
  const caller = call.results[0] as { name: string; isBusy: number; wasLeft: number } | undefined;
  if (caller?.wasLeft) return REFUSED.wasLeft(callThem(caller.name));
  return caller?.isBusy ? REFUSED.theyAreBusy(callThem(caller.name)) : REFUSED.gone;
}

/** The student does not want to, or takes back the own invitation */
export async function closeCall(userId: string, id: string) {
  await d1()
    .prepare(
      `UPDATE duels SET state = CASE WHEN callerId = ?1 THEN 'cancelled' ELSE 'declined' END
       WHERE id = ?2 AND state = 'open' AND (callerId = ?1 OR friendId = ?1)`
    )
    .bind(userId, id)
    .run();
}

export async function markDuelSeen(userId: string, id: string) {
  await d1()
    .prepare(
      `UPDATE duels SET callerSeen = max(callerSeen, callerId = ?1), friendSeen = max(friendSeen, friendId = ?1)
       WHERE id = ?2 AND state IN ('done', ${LEFT}) AND (callerId = ?1 OR friendId = ?1)`
    )
    .bind(userId, id)
    .run();
}

// ─── The end ───

/**
 * The student does not want to go on. The other one has won, however many XP both have, so that nobody can take the shield away
 * from a winner by leaving on the last day. If the time is already over, nothing happens, and the result counts
 */
export async function leaveDuel(userId: string, id: string) {
  const now = Date.now();
  const db = d1();
  // Together, so that the winner gets the shield. The second one looks at who has really left, if both press at the same moment
  const [left] = await db.batch([
    db
      .prepare(
        `UPDATE duels SET state = CASE WHEN callerId = ?1 THEN 'callerLeft' ELSE 'friendLeft' END, endsAt = ?3
         WHERE id = ?2 AND state = 'running' AND endsAt > ?3 AND (callerId = ?1 OR friendId = ?1)
         RETURNING id, callerId, friendId, callerXp, friendXp`
      )
      .bind(userId, id, now),
    db
      .prepare(
        `INSERT OR IGNORE INTO shields (userId, id, day)
         SELECT u.id, ?2, ?3 FROM duels d JOIN users u ON u.id = iif(d.state = 'callerLeft', d.friendId, d.callerId)
         WHERE d.id = ?1 AND d.state IN (${LEFT}) AND iif(d.state = 'callerLeft', d.friendXp, d.callerXp) >= ?4`
      )
      .bind(id, `duel-${id}`, tashkentDay(), DUEL_LEAST),
  ]);
  const [duel] = left.results as unknown as Ended[];
  if (!duel) return;
  const [winner, xp] = duel.callerId === userId ? [duel.friendId, duel.friendXp] : [duel.callerId, duel.callerXp];
  tellLater([{ to: winner, about: userId, write: writeLeft(xp) }]);
}

interface Ended {
  id: string;
  callerId: string;
  friendId: string;
  callerXp: number;
  friendXp: number;
}

/** Ends a duel whose time is over, and pays the prize. Whoever asks first also gets the messages to write, all others nothing */
async function finishDuel(id: string): Promise<Ended | null> {
  const now = Date.now();
  const db = d1();
  const duel = await db
    .prepare("SELECT id, callerId, friendId, callerXp, friendXp FROM duels WHERE id = ? AND state = 'running' AND endsAt <= ?")
    .bind(id, now)
    .first<Ended>();
  if (!duel) return null;
  const winners = [
    ...(bringsShield(duel.callerXp, duel.friendXp) ? [duel.callerId] : []),
    ...(bringsShield(duel.friendXp, duel.callerXp) ? [duel.friendId] : []),
  ];
  // Together, so that no duel can end without its prize. Asking twice changes nothing
  const [ended] = await db.batch([
    db.prepare("UPDATE duels SET state = 'done' WHERE id = ? AND state = 'running'").bind(id),
    ...winners.map((userId) => giveShield(userId, `duel-${id}`)),
  ]);
  if (ended.meta.changes === 0) return null;
  tellLater([
    { to: duel.callerId, about: duel.friendId, write: writeResult(duel.callerXp, duel.friendXp) },
    { to: duel.friendId, about: duel.callerId, write: writeResult(duel.friendXp, duel.callerXp) },
  ]);
  return duel;
}

/** The timer asks every ten minutes. Returns whether there may be more to do */
export async function lookAfterDuels(): Promise<boolean> {
  const now = Date.now();
  const { results: over } = await d1()
    .prepare("SELECT id FROM duels WHERE state = 'running' AND endsAt <= ? ORDER BY endsAt LIMIT ?")
    .bind(now, AT_ONCE)
    .all<{ id: string }>();
  for (const { id } of over) await finishDuel(id);
  if (over.length > 0) return true;

  if (isNight()) return false;
  const { results: ending } = await d1()
    .prepare(
      `UPDATE duels SET isLastDayTold = 1
       WHERE id IN (SELECT id FROM duels WHERE state = 'running' AND endsAt > ?1 AND endsAt <= ?2 AND isLastDayTold = 0 LIMIT ?3)
       RETURNING id, callerId, friendId, callerXp, friendXp`
    )
    .bind(now + LAST_DAY_LEAST_MS, now + DAY_MS, AT_ONCE)
    .all<Ended>();
  if (ending.length === 0) return false;
  tellLater(
    ending.flatMap(({ callerId, friendId, callerXp, friendXp }) => [
      { to: callerId, about: friendId, write: writeLastDay(callerXp, friendXp) },
      { to: friendId, about: callerId, write: writeLastDay(friendXp, callerXp) },
    ])
  );
  return true;
}

// ─── What the bot writes ───

const BUTTON = "⚔️ Duelni ochish";

const writeCall = (name: string): Message => ({
  sticker: "hello",
  text: `${name} sizni ${DUEL_DAYS} kunlik duelga chaqirdi! ⚔️\n\nKim ko'proq dars qilib, ko'proq XP yig'sa, o'sha “${SHIELD_NAME}” yutadi: u seriyangizni bir kun saqlab qoladi.\n\nTaklif ${CALL_DAYS} kun amal qiladi.`,
  button: BUTTON,
  page: "duel",
});

const writeStart = (name: string): Message => ({
  sticker: "ok",
  text: `${name} duelni qabul qildi! ⚔️\n\nHisob 0 : 0. Sizda roppa-rosa ${DUEL_DAYS} kun bor, birinchi bo'lib dars qiling!`,
  button: BUTTON,
  page: "duel",
});

const writeScore = (name: string, mine: number, theirs: number) => `Siz: ${mine} XP\n${name}: ${theirs} XP`;

const writeLastDay =
  (mine: number, theirs: number) =>
  (name: string): Message => ({
    sticker: "tea",
    text: `Duelning oxirgi kuni! ⏳\n\n${writeScore(name, mine, theirs)}\n\n${
      mine > theirs
        ? "Siz oldindasiz. Bo'shashmang!"
        : mine < theirs
          ? `O'zib ketish uchun yana ${theirs - mine + 1} XP kerak. Hali ulgurasiz!`
          : "Hozircha teng. Bitta dars hammasini hal qiladi!"
    }`,
    button: BUTTON,
    page: "duel",
  });

const writeResult =
  (mine: number, theirs: number) =>
  (name: string): Message => {
    const hasPrize = bringsShield(mine, theirs);
    const title = mine > theirs ? "Siz yutdingiz! 🏆" : mine < theirs ? `Duel tugadi. Bu safar ${name} oldinda bo'ldi.` : "Duel durang tugadi! 🤝";
    const end =
      hasPrize
        ? `“${SHIELD_NAME}” sizniki. U seriyangizni bir kun saqlab qoladi.`
        : mine < theirs
          ? "Revansh qilamizmi?"
          : `Sovg'a uchun kamida ${DUEL_LEAST} XP kerak edi. Keyingi safar albatta!`;
    return {
      sticker: hasPrize ? "love" : "please",
      text: `${title}\n\n${writeScore(name, mine, theirs)}\n\n${end}`,
      button: BUTTON,
      page: "duel",
    };
  };

const writeLeft =
  (mine: number) =>
  (name: string): Message => ({
    sticker: mine >= DUEL_LEAST ? "love" : "please",
    text: `${name} dueldan chiqdi. Siz yutdingiz! 🏆\n\n${
      mine >= DUEL_LEAST
        ? `“${SHIELD_NAME}” sizniki. U seriyangizni bir kun saqlab qoladi.`
        : `Sovg'a uchun kamida ${DUEL_LEAST} XP kerak edi. Endi boshqa do'stingizni chaqiring!`
    }`,
    button: BUTTON,
    page: "duel",
  });

interface Letter {
  to: string;
  /** The other one, whose name stands in it */
  about: string;
  write: (name: string) => Message;
}

/** Nobody has to wait for it. Whoever has no chat with the bot, or has said /stop, sees everything in the app */
function tellLater(letters: Letter[]) {
  const tell = async () => {
    const stickers = await findStickers().catch(() => ({}));
    await Promise.all(
      letters.map(async ({ to, about, write }) => {
        const rival = await d1()
          .prepare(`SELECT r.name FROM users u, users r WHERE u.id = ?1 AND r.id = ?2 AND ${IS_REACHABLE} AND NOT ${IS_SILENT}`)
          .bind(to, about)
          .first<{ name: string }>();
        if (rival) await writeTo(to, (chat) => sendMessage(chat, write(callThem(rival.name)), stickers, isNight()));
      })
    );
  };
  getRequestContext().ctx.waitUntil(tell().catch((error) => console.error("Duel message error:", error)));
}
