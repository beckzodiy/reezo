import { getRequestContext } from "@cloudflare/next-on-pages";
import { IS_SHOWN, SHOWN_PHOTO } from "./db";
import { DEFAULT_BADGE } from "./profile";
import { addDays, getWeekday, tashkentDay } from "./time";

/** From Monday, from the first of the month, or everything */
export const PERIODS = ["week", "month", "all"] as const;
export type Period = (typeof PERIODS)[number];

/** How many students come at once. The page asks for the next ones when somebody scrolls that far */
const PAGE_SIZE = 100;

export interface RatingEntry {
  place: number;
  /** Opens the profile, see /api/students. Null for somebody who has not come back since there are profiles */
  publicId: string | null;
  name: string;
  username: string | null;
  photoUrl: string | null;
  xp: number;
  isMe: boolean;
  /** The badge next to the name, or null without Premium */
  badge: string | null;
  /** Places won or lost since yesterday. Null for somebody who had no XP in this period yesterday */
  moved: number | null;
}

export interface Rating {
  top: RatingEntry[];
  /** How many students there are in all */
  count: number;
  /** The own entry, also if it is not among these, and the XP of the student one place higher. Null only for the main admin */
  me: (RatingEntry & { nextXp: number | null }) | null;
}

function getStart(period: Period): string {
  const today = tashkentDay();
  if (period === "week") return addDays(today, -getWeekday(today));
  return period === "month" ? `${today.slice(0, 7)}-01` : "";
}

/** The best of the places that a student has in the rankings of the three periods */
export async function getBestPlace(userId: string): Promise<number | null> {
  // The same order as in getRating()
  const row = await getRequestContext()
    .env.DB.prepare(
      `WITH sums AS (
         SELECT userId, sum(xp) AS ever, sum(CASE WHEN day >= ?1 THEN xp ELSE 0 END) AS month, sum(CASE WHEN day >= ?2 THEN xp ELSE 0 END) AS week
         FROM xp_events GROUP BY userId
       ), places AS (
         SELECT u.id,
                row_number() OVER (ORDER BY max(coalesce(s.ever, 0), 0) DESC, u.createdAt, u.id) AS ever,
                row_number() OVER (ORDER BY max(coalesce(s.month, 0), 0) DESC, u.createdAt, u.id) AS month,
                row_number() OVER (ORDER BY max(coalesce(s.week, 0), 0) DESC, u.createdAt, u.id) AS week
         FROM users u LEFT JOIN sums s ON s.userId = u.id
         WHERE ${IS_SHOWN}
       )
       SELECT min(ever, month, week) AS place FROM places WHERE id = ?3`
    )
    .bind(getStart("month"), getStart("week"), userId)
    .first<{ place: number }>();
  return row && row.place;
}

/** Every student has a place, also without XP: with the same XP, who joined first is higher. `after` is the last place that the page has already */
export async function getRating(userId: string, period: Period, after = 0): Promise<Rating> {
  const { results } = await getRequestContext()
    .env.DB.prepare(
      `WITH sums AS (
         SELECT userId, sum(xp) AS xp, sum(CASE WHEN day < ?1 THEN xp ELSE 0 END) AS before
         FROM xp_events WHERE day >= ?2 GROUP BY userId
       ), students AS (
         -- A fine can cost more than somebody has earned in this period
         SELECT u.id, u.publicId, u.name, u.photoUrl, u.createdAt, max(coalesce(s.xp, 0), 0) AS xp, max(coalesce(s.before, 0), 0) AS before
         FROM users u LEFT JOIN sums s ON s.userId = u.id
         WHERE ${IS_SHOWN}
       ), places AS (
         SELECT *, count(*) OVER () AS count, row_number() OVER now AS place, lag(xp) OVER now AS nextXp,
                row_number() OVER (ORDER BY before DESC, createdAt, id) AS placeBefore
         FROM students
         WINDOW now AS (ORDER BY xp DESC, createdAt, id)
       )
       SELECT u.id, u.publicId, u.name, u.xp, u.place, u.nextXp, u.count,
              CASE WHEN u.before > 0 AND u.xp > 0 THEN u.placeBefore - u.place END AS moved,
              ${SHOWN_PHOTO} AS photoUrl,
              (SELECT name FROM usernames WHERE userId = u.id AND isMain = 1) AS username,
              CASE WHEN EXISTS (SELECT 1 FROM premium WHERE userId = u.id AND expiresAt > ?3)
                   THEN coalesce(p.badge, ?4) END AS badge
       FROM places u LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
       WHERE (u.place > ?5 AND u.place <= ?5 + ${PAGE_SIZE}) OR u.id = ?6 ORDER BY u.place`
    )
    .bind(tashkentDay(), getStart(period), new Date().toISOString(), DEFAULT_BADGE, after, userId)
    .all<Omit<RatingEntry, "isMe"> & { id: string; nextXp: number | null; count: number }>();

  const toEntry = ({ id, publicId, name, username, photoUrl, xp, place, badge, moved }: (typeof results)[number]): RatingEntry => ({
    place,
    publicId,
    name: name.split(" ")[0], // other students see the first name only
    username,
    photoUrl,
    xp,
    isMe: id === userId,
    badge,
    moved,
  });
  const mine = results.find((r) => r.id === userId);
  return {
    top: results.filter((r) => r.place > after && r.place <= after + PAGE_SIZE).map(toEntry),
    count: results[0]?.count ?? 0,
    me: mine ? { ...toEntry(mine), nextXp: mine.nextXp } : null,
  };
}
