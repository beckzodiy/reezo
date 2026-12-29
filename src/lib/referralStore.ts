import { getRequestContext } from "@cloudflare/next-on-pages";
import { findStickers, sendMessage, type Message } from "./botApi";
import { SHOWN_PHOTO, type User } from "./db";
import { DUEL_PARAM } from "./duels";
import { findCaller } from "./duelStore";
import { giveGift } from "./gifts";
import { getChatLink } from "./payments";
import { PROFILE_PARAM, toFirstName } from "./profile";
import { DAYS_PER_GIFT, EARLY_GIFT, FRIENDS_PER_GIFT, INVITE_PARAM, type Referrals } from "./referrals";
import { writeTo } from "./reach";
import { SHIELD_NAME } from "./streak";
import { isNight, tashkentDay } from "./time";

/** An account is new for so long. Otherwise a friend would be lost if the very first answer does not arrive */
const NEW_MS = 10 * 60 * 1000;
/** How many friends the student sees */
const SHOWN = 50;
const GIVER = "Qooduq";
/** Stands where otherwise the id of an admin stands */
const NO_ADMIN = "referrals";
const THANKS = (count: number) => `${count} ta do'stingizni olib keldingiz. Rahmat!`;
/** `gifts` came for the first `count` friends */
const writeNews = (name: string, count: number, gifts: string[]): Message => ({
  sticker: "love",
  text: `Barakalla${name && `, ${name}`}! 🎉\n\nTaklifingiz bilan ${count} ta do'stingiz Qooduqqa qo'shildi. Va'da qilingan sovg'a tayyor: ${gifts.join(" va ")}.\n\nKeyingisi: ${
    count < EARLY_GIFT.friends
      ? `${EARLY_GIFT.friends} ta do'stga ${toPremium(EARLY_GIFT.days)}`
      : `${count < FRIENDS_PER_GIFT ? "" : "yana "}${FRIENDS_PER_GIFT} ta do'stga ${toPremium(DAYS_PER_GIFT)}`
  }.`,
  button: "🎁 Ilovani ochish",
});
const toPremium = (days: number) => `${days} kunlik Premium 👑`;

function d1() {
  return getRequestContext().env.DB;
}

/** Classes had links until 29 December 2026. Whoever still comes through one counts as invited by whom it belongs to */
const CLASS_LINK = /^c_[0-9a-f]{16}_([\w-]+)$/;

/** Whose link it is. It counts whether the friend has sent the invitation, the own profile or a duel */
async function toPublicId(param: string | undefined): Promise<string | undefined> {
  if (param?.startsWith(DUEL_PARAM)) return findCaller(param.slice(DUEL_PARAM.length));
  const ofClass = param?.match(CLASS_LINK);
  if (ofClass) return ofClass[1];
  const kind = [INVITE_PARAM, PROFILE_PARAM].find((start) => param?.startsWith(start));
  return kind && param!.slice(kind.length);
}

/** Remembers who has brought somebody, and only the first one. ?1 is the new student, ?2 the time and ?3 whose link it is */
const ADD_REFERRAL = `INSERT OR IGNORE INTO referrals (userId, inviterId, createdAt)
  SELECT ?1, id, ?2 FROM users WHERE publicId = ?3 AND id <> ?1 AND status = 'active'`;

/** Whose link somebody has used */
export interface Sender {
  name: string;
  isMe: boolean;
  /** Who comes has no account yet, so there is a gift after the first lesson */
  isNew: boolean;
}

/**
 * Somebody starts the bot, maybe through the link of a student. Who has no account yet gets one when the app opens, and only
 * then the friend counts. Returns whose link it was, or null.
 */
export async function meetByLink(userId: string, param: string | undefined): Promise<Sender | null> {
  const publicId = await toPublicId(param);
  if (!publicId) return null;
  const db = d1();
  const [, senders, accounts] = await db.batch([
    db.prepare(`${ADD_REFERRAL} AND NOT EXISTS (SELECT 1 FROM users WHERE id = ?1)`).bind(userId, Date.now(), publicId),
    db.prepare("SELECT id, name FROM users WHERE publicId = ? AND status = 'active'").bind(publicId),
    db.prepare("SELECT 1 FROM users WHERE id = ?").bind(userId),
  ]);
  const sender = senders.results[0] as { id: string; name: string } | undefined;
  return sender ? { name: toFirstName(sender.name), isMe: sender.id === userId, isNew: accounts.results.length === 0 } : null;
}

/**
 * A student has opened the app. If the account is new, whoever has brought them gets the thanks: through a link to the bot
 * (see above), or `param` of one that has opened the app. Accounts that were there before bring nothing.
 */
export async function addReferral(user: User, param: string | undefined): Promise<void> {
  if (Date.now() - Date.parse(user.createdAt) > NEW_MS) return;
  const publicId = await toPublicId(param);
  if (publicId) await d1().prepare(ADD_REFERRAL).bind(user.id, Date.now(), publicId).run();
  const inviter = await d1().prepare("SELECT inviterId AS id FROM referrals WHERE userId = ?").bind(user.id).first<{ id: string }>();
  // The new student does not have to wait for what the bot writes to somebody else
  if (inviter) getRequestContext().ctx.waitUntil(rewardFriends(inviter.id).catch((error) => console.error("Referral gift error:", error)));
}

/** Gives what the friends have brought and what has not been given yet, and the bot tells it. Returns whether there was something */
async function rewardFriends(inviterId: string): Promise<boolean> {
  const inviter = await d1()
    .prepare(
      `SELECT name,
              (SELECT count(*) FROM referrals r JOIN users f ON f.id = r.userId
               WHERE r.inviterId = u.id AND f.status = 'active') AS friends,
              (SELECT json_group_array(id) FROM premium_gifts WHERE userId = u.id AND adminId = ?2) AS given
       FROM users u WHERE id = ?1 AND status = 'active'`
    )
    .bind(inviterId, NO_ADMIN)
    .first<{ name: string; friends: number; given: string }>();
  if (!inviter || inviter.friends === 0) return false;

  const given: string[] = JSON.parse(inviter.given);
  const news: { friends: number; gift: string }[] = [];
  const { meta } = await d1()
    .prepare(
      // Before there were shields for it, the first friend had brought coins
      `INSERT OR IGNORE INTO shields (userId, id, day) SELECT ?1, 'friend', ?2
       WHERE NOT EXISTS (SELECT 1 FROM coin_events WHERE userId = ?1 AND kind = 'invite' AND ref = 'friend')`
    )
    .bind(inviterId, tashkentDay())
    .run();
  if (meta.changes > 0) news.push({ friends: 1, gift: `“${SHIELD_NAME}” 🧊` });
  // The ids are the same for the same friends, so each comes only once. A whole class can come at the same moment
  const gifts = [
    { id: `referrals-${inviterId}-early`, ...EARLY_GIFT },
    ...Array.from({ length: Math.floor(inviter.friends / FRIENDS_PER_GIFT) }, (_, i) => ({
      id: `referrals-${inviterId}-${i + 1}`,
      friends: (i + 1) * FRIENDS_PER_GIFT,
      days: DAYS_PER_GIFT,
    })),
  ].filter(({ id, friends }) => friends <= inviter.friends && !given.includes(id));
  for (const { id, friends, days } of gifts) {
    const isNew = await giveGift({ id, userId: inviterId, adminId: NO_ADMIN, giver: GIVER, message: THANKS(friends), days });
    if (isNew) news.push({ friends, gift: toPremium(days) });
  }
  if (news.length === 0) return false;

  const text = writeNews(toFirstName(inviter.name), news[news.length - 1].friends, news.map(({ gift }) => gift));
  // Whoever has never started the bot, or has blocked it, sees the gift in the app
  const stickers = await findStickers().catch(() => ({}));
  await writeTo(inviterId, (chat) => sendMessage(chat, text, stickers, isNight())).catch((error) =>
    console.error("Referral message error:", error)
  );
  return true;
}

/** What the student sends to friends. Whoever opens it for the first time counts as invited */
export async function getInviteLink(userId: string): Promise<string> {
  const user = await d1().prepare("SELECT publicId FROM users WHERE id = ?").bind(userId).first<{ publicId: string }>();
  return getChatLink(INVITE_PARAM + user!.publicId);
}

/** Friends who have come through this student and are still here */
export async function countFriends(userId: string): Promise<number> {
  const row = await d1()
    .prepare("SELECT count(*) AS n FROM referrals r JOIN users u ON u.id = r.userId WHERE r.inviterId = ? AND u.status = 'active'")
    .bind(userId)
    .first<{ n: number }>();
  return row!.n;
}

export async function getReferrals(userId: string): Promise<Referrals> {
  // Only if something went wrong when the last friend came
  const hasNews = await rewardFriends(userId).catch((error) => {
    console.error("Referral gift error:", error);
    return false;
  });
  const db = d1();
  const [counts, xp, friends] = await db.batch([
    db
      .prepare("SELECT count(*) AS n FROM referrals r JOIN users u ON u.id = r.userId WHERE r.inviterId = ? AND u.status = 'active'")
      .bind(userId),
    db.prepare("SELECT coalesce(sum(xp), 0) AS xp FROM xp_events WHERE userId = ? AND kind = 'friends'").bind(userId),
    db
      .prepare(
        `SELECT u.publicId, u.name, ${SHOWN_PHOTO} AS photoUrl
         FROM referrals r JOIN users u ON u.id = r.userId
         LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
         WHERE r.inviterId = ? AND u.status = 'active' ORDER BY r.createdAt DESC, u.id LIMIT ?`
      )
      .bind(userId, SHOWN),
  ]);
  return {
    link: await getInviteLink(userId),
    count: (counts.results[0] as { n: number }).n,
    xp: (xp.results[0] as { xp: number }).xp,
    hasNews,
    friends: (friends.results as Referrals["friends"]).map((friend) => ({ ...friend, name: friend.name.split(" ")[0] })),
  };
}
