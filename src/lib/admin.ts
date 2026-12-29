import { getRequestContext } from "@cloudflare/next-on-pages";
import { LEVELS } from "./course";
import { listUsers, MAIN_ADMIN_ID, PHOTO_URL, type User } from "./db";
import { getNumbers } from "./game";
import { getMockBan } from "./mockStore";
import { getPremium, listPremium, type PremiumStatus } from "./payments";
import { refuse, withUser } from "./respond";
import { countShields } from "./shieldStore";
import { getTalker, type Talker } from "./talkStore";
import { addDays, tashkentDay, tashkentMidnight } from "./time";
import type { OwnUsername } from "./usernames";
import { IS_LEARNING } from "./xp";

const DAY_MS = 24 * 60 * 60 * 1000;

function d1() {
  return getRequestContext().env.DB;
}

/** Answers a request of an admin. */
export const withAdmin = (answer: (admin: User) => Promise<Response>) =>
  withUser(async (user) => (user.role === "admin" ? answer(user) : refuse("Ruxsat berilmagan", 403)));

/** Admins cannot change each other. Only an owner can, and nobody can lock out an owner. */
export const canManage = (admin: User, target: User) =>
  target.role !== "admin" || (!!admin.isOwner && !target.isOwner);

export const NOT_ALLOWED = "Admin hisobini faqat bosh admin o'zgartiradi";

// ─── Accounts ───

/** One account in the list of the admins */
export interface Account {
  id: string;
  /** Login for the website */
  username: string;
  /** Kept so that admins can send it to the student. Empty if the admin who asks may not manage this account. */
  plainPassword: string;
  name: string;
  phone: string;
  role: User["role"];
  isOwner: boolean;
  status: User["status"];
  course: string;
  notes: string;
  createdAt: string;
  lastLogin?: string;
  /** In milliseconds, or null if there is no session any more */
  lastSeen: number | null;
  isPremium: boolean;
  photoUrl: string | null;
  /** Uploaded in the Mini App, so it is not the one of Telegram */
  hasOwnPhoto: boolean;
  bio: string;
  /** What others find the student by, the main one first */
  usernames: OwnUsername[];
  xp: number;
  /** Videos that were watched */
  completedCount: number;
}

interface Extra {
  id: string;
  photoUrl: string | null;
  hasOwnPhoto: number;
  bio: string | null;
  xp: number | null;
  lastSeen: number | null;
}

/** Adds what stands in other tables, for the admin who asks. `only` is the id of the user if there is just one */
async function toAccounts(
  admin: User,
  users: User[],
  premium: Map<string, PremiumStatus>,
  only: string | null = null
): Promise<Account[]> {
  const db = d1();
  const [extras, names] = await db.batch([
    db
      .prepare(
        `SELECT u.id, ${PHOTO_URL} AS photoUrl, ph.id IS NOT NULL AS hasOwnPhoto, p.bio,
                (SELECT sum(xp) FROM xp_events WHERE userId = u.id) AS xp,
                (SELECT max(lastSeen) FROM sessions WHERE userId = u.id) AS lastSeen
         FROM users u LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
         WHERE ?1 IS NULL OR u.id = ?1`
      )
      .bind(only),
    db
      .prepare(
        `SELECT userId, name, kind, isMain FROM usernames
         WHERE userId IS NOT NULL AND (?1 IS NULL OR userId = ?1) ORDER BY isMain DESC, createdAt`
      )
      .bind(only),
  ]);
  const extraOf = new Map((extras.results as Extra[]).map((r) => [r.id, r]));
  const usernames = names.results as { userId: string; name: string; kind: OwnUsername["kind"]; isMain: number }[];
  return users.map((u) => {
    const extra = extraOf.get(u.id);
    return {
      id: u.id,
      username: u.username,
      plainPassword: (canManage(admin, u) && u.plainPassword) || "",
      name: u.name,
      phone: u.phone || "",
      role: u.role,
      isOwner: !!u.isOwner,
      status: u.status,
      course: u.course,
      notes: u.notes || "",
      createdAt: u.createdAt,
      lastLogin: u.lastLogin,
      lastSeen: extra?.lastSeen ?? null,
      isPremium: premium.has(u.id),
      photoUrl: extra?.photoUrl ?? null,
      hasOwnPhoto: extra?.hasOwnPhoto === 1,
      bio: extra?.bio ?? "",
      usernames: usernames
        .filter((n) => n.userId === u.id)
        .map(({ name, kind, isMain }) => ({ name, kind, isMain: isMain === 1 })),
      xp: extra?.xp ?? 0,
      completedCount: u.completedLessons.length,
    };
  });
}

export async function listAccounts(admin: User): Promise<Account[]> {
  const [users, premium] = await Promise.all([listUsers(), listPremium()]);
  return toAccounts(admin, users, premium);
}

/** Everything about one account */
export interface AccountDetails {
  account: Account;
  numbers: Awaited<ReturnType<typeof getNumbers>> & { shields: number };
  premium: PremiumStatus | null;
  /** What the student has answered to the question about the level of English */
  level: string | null;
  /** How many new students this one has brought, and who has brought this one */
  friends: number;
  inviter: string | null;
  /** How often the student has left the IELTS mock exam, and until when that bans. Null if never */
  mockBan: { leaves: number; until: number } | null;
  /** With whom the student talks in the tab "Native", or that this is a native speaker. Null if nobody has said that yet */
  talker: Talker | null;
  /** What the admin who asks may do with it */
  canManage: boolean;
  canAppoint: boolean;
  /** Also their own account, to try it */
  canAppointSpeaker: boolean;
}

export async function getAccount(admin: User, target: User): Promise<AccountDetails> {
  const premium = await getPremium(target.id);
  const [[account], numbers, shields, mockBan, talker, more] = await Promise.all([
    toAccounts(admin, [target], new Map(premium ? [[target.id, premium]] : []), target.id),
    getNumbers(target.id),
    countShields(target.id),
    getMockBan(target.id),
    getTalker(target.id),
    d1()
      .prepare(
        `SELECT (SELECT englishLevel FROM users WHERE id = ?1) AS level,
                (SELECT count(*) FROM referrals r JOIN users u ON u.id = r.userId WHERE r.inviterId = ?1) AS friends,
                (SELECT u.name FROM referrals r JOIN users u ON u.id = r.inviterId WHERE r.userId = ?1) AS inviter`
      )
      .bind(target.id)
      .first<{ level: number | null; friends: number; inviter: string | null }>(),
  ]);
  return {
    account,
    numbers: { ...numbers, shields },
    premium,
    level: LEVELS[more?.level ?? -1]?.name ?? null,
    friends: more?.friends ?? 0,
    inviter: more?.inviter ?? null,
    mockBan,
    talker,
    canManage: canManage(admin, target),
    canAppoint: !!admin.isOwner && !target.isOwner,
    canAppointSpeaker: !!admin.isOwner,
  };
}

// ─── The whole school ───

export interface SchoolNumbers {
  /** Accounts that were open */
  seenToday: number;
  seenThisWeek: number;
  /** Accounts that were made in the last seven days */
  newThisWeek: number;
  /** Students who have finished something, and how many things that were */
  learnedToday: number;
  lessonsToday: number;
  /** Accounts with Premium, and those of them who pay for it */
  premium: number;
  premiumPaid: number;
  /** Telegram Stars that were paid until now */
  stars: number;
}

export async function getSchoolNumbers(): Promise<SchoolNumbers> {
  const midnight = tashkentMidnight();
  const row = await d1()
    .prepare(
      // Two numbers from one look at a table, because the free database only allows so many rows a day
      `SELECT
         seen.*,
         learned.*,
         (SELECT count(*) FROM users WHERE createdAt >= ?3 AND id <> ?4) AS newThisWeek,
         (SELECT count(DISTINCT userId) FROM premium WHERE expiresAt > ?6) AS premium,
         (SELECT count(DISTINCT userId) FROM premium WHERE expiresAt > ?6 AND giver IS NULL) AS premiumPaid,
         (SELECT coalesce(sum(stars), 0) FROM star_payments WHERE refunded = 0) + (SELECT coalesce(sum(stars), 0) FROM premium_gifts) AS stars
       FROM
         (SELECT count(DISTINCT iif(lastSeen >= ?1, userId, NULL)) AS seenToday, count(DISTINCT userId) AS seenThisWeek
          FROM sessions WHERE lastSeen >= ?2) seen,
         (SELECT count(DISTINCT userId) AS learnedToday, count(*) AS lessonsToday
          FROM xp_events WHERE day = ?5 AND ${IS_LEARNING}) learned`
    )
    .bind(
      midnight,
      midnight - 6 * DAY_MS,
      `${addDays(tashkentDay(), -6)}T`,
      MAIN_ADMIN_ID,
      tashkentDay(),
      new Date().toISOString()
    )
    .first<SchoolNumbers>();
  return row!;
}
