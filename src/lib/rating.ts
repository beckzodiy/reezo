import { getRequestContext } from "@cloudflare/next-on-pages";
import { IS_SHOWN, SHOWN_PHOTO } from "./db";
import { getStart, PERIODS, type Period } from "./periods";
import { DEFAULT_BADGE } from "./profile";
import { NOTE_PLACES, type RatingNote } from "./ratingNotes";
import { getNotes, type Viewer } from "./ratingNoteStore";
import { tashkentDay } from "./time";

/** How many students come at once. The page asks for the next ones when somebody scrolls that far */
const PAGE_SIZE = 40;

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
 * inside of the database reads everybody several times more. The sums of all students are also kept for a short time in `meta`,
 * so that not everybody who opens the ranking has them read again.
 */
const FRESH_MS = 3 * 60_000;
/** In `meta` */
const KEY = "standings";

/** What one student has earned in each period and today */
type Sums = { id: string; createdAt: string; today: number } & Record<Period, number>;

const sumOf = (name: string, period: Period | "day", start: string) =>
  `LEFT JOIN xp_sums ${name} ON ${name}.period = '${period}' AND ${name}.start = ${start} AND ${name}.userId = u.id`;
/** Needs the first days of the week and the month, and today */
const SUMS = `SELECT u.id, u.createdAt, coalesce(a.xp, 0) AS "all", coalesce(m.xp, 0) AS month, coalesce(w.xp, 0) AS week, coalesce(t.xp, 0) AS today
  FROM users u ${sumOf("a", "all", "''")} ${sumOf("m", "month", "?2")} ${sumOf("w", "week", "?1")} ${sumOf("t", "day", "?3")}
  WHERE ${IS_SHOWN}`;

/** All who are in the ranking. The numbers of the others can be a few minutes old, but those of this student are the newest */
async function getSums(userId: string): Promise<Sums[]> {
  const db = getRequestContext().env.DB;
  const today = tashkentDay();
  const starts = [getStart("week"), getStart("month"), today];
  const [own, kept] = await db.batch([
    db.prepare(`${SUMS} AND u.id = ?4`).bind(...starts, userId),
    db.prepare("SELECT value FROM meta WHERE key = ?").bind(KEY),
  ]);
  const row = kept.results[0] as { value: string } | undefined;
  const stored = row && (JSON.parse(row.value) as { day: string; at: number; sums: Sums[] });
  if (stored && stored.day === today && Math.abs(Date.now() - stored.at) < FRESH_MS)
    return stored.sums.filter(({ id }) => id !== userId).concat(own.results as unknown as Sums[]);

  const { results } = await db.prepare(SUMS).bind(...starts).all<Sums>();
  await db
    .prepare("INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2")
    .bind(KEY, JSON.stringify({ day: today, at: Date.now(), sums: results }))
    .run();
  return results;
}

const toStanding = ({ id, createdAt }: Sums, xp: number): Standing => ({ id, createdAt, xp: Math.max(xp, 0) });

/** The best of the places that a student has in the rankings of the three periods */
export async function getBestPlace(userId: string): Promise<number | null> {
  const sums = await getSums(userId);
  if (!sums.some(({ id }) => id === userId)) return null;
  const places = PERIODS.map((period) => {
    const all = sums.map((row) => toStanding(row, row[period]));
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
  const sums = await getSums(viewer.id);
  const students = sums.map((row) => toStanding(row, row[period])).sort(byPlace);
  const yesterday = sums.map((row) => toStanding(row, row[period] - row.today)).sort(byPlace);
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
