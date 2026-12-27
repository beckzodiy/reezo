import { getRequestContext } from "@cloudflare/next-on-pages";
import { IS_SHOWN, SHOWN_PHOTO } from "./db";
import { getStart, type Period } from "./periods";
import { DEFAULT_BADGE } from "./profile";
import { NOTE_PLACES, type RatingNote } from "./ratingNotes";
import { getNotes, type Viewer } from "./ratingNoteStore";
import { tashkentDay } from "./time";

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
  /** What somebody at one of the first places tells everybody */
  note?: RatingNote;
}

export interface Rating {
  top: RatingEntry[];
  /** How many students there are in all */
  count: number;
  /** The own entry, also if it is not among these, and the XP of the student one place higher. Null only for the main admin */
  me: (RatingEntry & { nextXp: number | null }) | null;
}

/** What a student has earned in some time, never less than nothing: a fine can cost more than that */
interface Standing {
  id: string;
  createdAt: string;
  xp: number;
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
/** The order of the places: with the same XP, who joined first is higher */
const byPlace = (a: Standing, b: Standing) => b.xp - a.xp || compare(a.createdAt, b.createdAt) || compare(a.id, b.id);

/*
 * D1 counts every row that it reads, and only so many are free in a day. That is why the sums come from xp_sums, which triggers
 * keep up to date (migrations/0024_xp_sums.sql), and not from all of xp_events, and why the places are counted here: sorting
 * inside of the database reads everybody several times more.
 */
const sumOf = (name: string, period: string, start: string) =>
  `LEFT JOIN xp_sums ${name} ON ${name}.period = ${period} AND ${name}.start = ${start} AND ${name}.userId = u.id`;

/** The best of the places that a student has in the rankings of the three periods */
export async function getBestPlace(userId: string): Promise<number | null> {
  const { results } = await getRequestContext()
    .env.DB.prepare(
      `SELECT u.id, u.createdAt, coalesce(a.xp, 0) AS ever, coalesce(m.xp, 0) AS month, coalesce(w.xp, 0) AS week
       FROM users u ${sumOf("a", "'all'", "''")} ${sumOf("m", "'month'", "?1")} ${sumOf("w", "'week'", "?2")}
       WHERE ${IS_SHOWN}`
    )
    .bind(getStart("month"), getStart("week"))
    .all<{ id: string; createdAt: string; ever: number; month: number; week: number }>();
  if (!results.some(({ id }) => id === userId)) return null;
  const places = (["ever", "month", "week"] as const).map((key) => {
    const all = results.map(({ id, createdAt, [key]: xp }) => ({ id, createdAt, xp: Math.max(xp, 0) }));
    const me = all.find(({ id }) => id === userId)!;
    return 1 + all.filter((other) => byPlace(other, me) < 0).length;
  });
  return Math.min(...places);
}

/** Nobody stands at the top without XP */
export const canWriteNote = ({ place, xp }: { place: number; xp: number }) => place <= NOTE_PLACES && xp > 0;

/** Every student has a place, also without XP: with the same XP, who joined first is higher. `after` is the last place that the page has already */
export async function getRating(viewer: Viewer, period: Period, after = 0): Promise<Rating> {
  const db = getRequestContext().env.DB;
  const { results } = await db
    .prepare(
      `SELECT u.id, u.createdAt, coalesce(s.xp, 0) AS xp, coalesce(t.xp, 0) AS today
       FROM users u ${sumOf("s", "?1", "?2")} ${sumOf("t", "'day'", "?3")}
       WHERE ${IS_SHOWN}`
    )
    .bind(period, getStart(period), tashkentDay())
    .all<Standing & { today: number }>();
  const students = results.map((row) => ({ ...row, xp: Math.max(row.xp, 0) })).sort(byPlace);
  const yesterday = results.map((row) => ({ ...row, xp: Math.max(row.xp - row.today, 0) })).sort(byPlace);
  const before = new Map(yesterday.map(({ id, xp }, i) => [id, { xp, place: i + 1 }]));

  const mine = students.findIndex(({ id }) => id === viewer.id);
  const seen = students.slice(after, after + PAGE_SIZE);
  const details = await db
    .prepare(
      `SELECT u.id, u.publicId, u.name, ${SHOWN_PHOTO} AS photoUrl,
              (SELECT name FROM usernames WHERE userId = u.id AND isMain = 1) AS username,
              CASE WHEN EXISTS (SELECT 1 FROM premium WHERE userId = u.id AND expiresAt > ?2)
                   THEN coalesce(p.badge, ?3) END AS badge
       FROM users u LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
       WHERE u.id IN (SELECT value FROM json_each(?1))`
    )
    .bind(JSON.stringify([...seen.map(({ id }) => id), viewer.id]), new Date().toISOString(), DEFAULT_BADGE)
    .all<Pick<RatingEntry, "publicId" | "name" | "photoUrl" | "username" | "badge"> & { id: string }>();
  const people = new Map(details.results.map((row) => [row.id, row]));

  const authors = seen.filter(({ xp }, i) => canWriteNote({ place: after + i + 1, xp })).map(({ id }) => id);
  const notes = after === 0 ? await getNotes(period, authors, viewer) : null;
  /** Of the student at this index. Nothing for an account that was deleted a moment ago */
  const toEntry = (index: number): RatingEntry | null => {
    const { id, xp } = students[index];
    const person = people.get(id);
    if (!person) return null;
    const old = before.get(id)!;
    const place = index + 1;
    return {
      place,
      publicId: person.publicId,
      name: person.name.split(" ")[0], // other students see the first name only
      username: person.username,
      photoUrl: person.photoUrl,
      xp,
      isMe: id === viewer.id,
      badge: person.badge,
      moved: old.xp > 0 && xp > 0 ? old.place - place : null,
      note: notes?.get(id),
    };
  };
  const me = mine < 0 ? null : toEntry(mine);
  return {
    top: seen.flatMap((_, i) => toEntry(after + i) ?? []),
    count: students.length,
    me: me && { ...me, nextXp: students[mine - 1]?.xp ?? null },
  };
}
