import { getRequestContext } from "@cloudflare/next-on-pages";
import { IS_FINDABLE, IS_SHOWN, SHOWN_PHOTO } from "./db";
import { DEFAULT_BADGE } from "./profile";
import { addDays, getWeekday, tashkentDay } from "./time";

/** From Monday, from the first of the month, or everything */
export const PERIODS = ["week", "month", "all"] as const;
export type Period = (typeof PERIODS)[number];

const TOP_SIZE = 50;

export interface RatingEntry {
  place: number;
  /** Opens the profile, see /api/students. Null if the student does not want that, or has not come back since there are profiles */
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
  /** The own entry, also if it is not among the first ones, and the XP of the student one place higher */
  me: (RatingEntry & { nextXp: number | null }) | null;
}

function getStart(period: Period): string {
  const today = tashkentDay();
  if (period === "week") return addDays(today, -getWeekday(today));
  return period === "month" ? `${today.slice(0, 7)}-01` : "";
}

export async function getRating(userId: string, period: Period): Promise<Rating> {
  const { results } = await getRequestContext()
    .env.DB.prepare(
      `WITH sums AS (
         SELECT userId, sum(xp) AS xp, sum(CASE WHEN day < ?1 THEN xp ELSE 0 END) AS before
         FROM xp_events WHERE day >= ?2 GROUP BY userId HAVING sum(xp) > 0
       ), places AS (
         SELECT u.id, u.publicId, u.name, u.photoUrl, s.xp, s.before,
                row_number() OVER now AS place, lag(s.xp) OVER now AS nextXp,
                row_number() OVER (ORDER BY s.before DESC, u.createdAt, u.id) AS placeBefore
         FROM sums s JOIN users u ON u.id = s.userId
         WHERE ${IS_SHOWN}
         WINDOW now AS (ORDER BY s.xp DESC, u.createdAt, u.id)
       )
       SELECT u.id, u.name, u.xp, u.place, u.nextXp,
              CASE WHEN ${IS_FINDABLE} OR u.id = ?6 THEN u.publicId END AS publicId,
              CASE WHEN u.before > 0 THEN u.placeBefore - u.place END AS moved,
              ${SHOWN_PHOTO} AS photoUrl,
              CASE WHEN ${IS_FINDABLE} OR u.id = ?6
                   THEN (SELECT name FROM usernames WHERE userId = u.id AND isMain = 1) END AS username,
              CASE WHEN EXISTS (SELECT 1 FROM premium WHERE userId = u.id AND expiresAt > ?3)
                   THEN coalesce(p.badge, ?4) END AS badge
       FROM places u LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
       WHERE u.place <= ?5 OR u.id = ?6 ORDER BY u.place`
    )
    .bind(tashkentDay(), getStart(period), new Date().toISOString(), DEFAULT_BADGE, TOP_SIZE, userId)
    .all<Omit<RatingEntry, "isMe"> & { id: string; nextXp: number | null }>();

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
    top: results.filter((r) => r.place <= TOP_SIZE).map(toEntry),
    me: mine ? { ...toEntry(mine), nextXp: mine.nextXp } : null,
  };
}
