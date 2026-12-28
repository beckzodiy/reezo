// XP, streak and leagues of ELEVEL. All of it is counted here on the server. An exercise becomes one row of ielts_work, and
// a trigger of the database does the sums (migrations/0031_elevel.sql), so that reading them stays cheap.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { roundBand } from "../bands";
import { SHOWN_PHOTO } from "../db";
import { getStart } from "../periods";
import { toFirstName } from "../profile";
import { assignShields, countBestStreak, countStreak, type Shield } from "../streak";
import { addDays, tashkentDay } from "../time";
import {
  AGAIN,
  getMoves,
  GROUP_SIZE,
  LEAGUE_STUDENTS,
  LEAST_XP,
  MOST_FREEZES,
  MOST_XP,
  SHOWN_WEEKS,
  type Gain,
  type IeltsDay,
  type League,
  type Progress,
} from ".";

/** In `meta`: the Monday of the week in which the leagues began */
const LEAGUES_KEY = "elevelLeagues";
/** For somebody whose level nobody knows yet */
const MIDDLE_BAND = 5.5;
const NO_NAME = "O'quvchi";

function d1() {
  return getRequestContext().env.DB;
}

// ─── Streak ───

type DayRow = IeltsDay & { seconds: number; right: number; total: number };

/** Uses freezes for days that were missed just now. `days` are those with something done */
async function settleFreezes(userId: string, days: string[], today: string): Promise<{ saved: Set<string>; left: number }> {
  const { results } = await d1()
    .prepare("SELECT id, day, usedFor FROM ielts_extras WHERE userId = ? AND kind = 'freeze' AND isRefunded = 0")
    .bind(userId)
    .all<Shield>();
  const used = assignShields(new Set(days), results, today);
  if (used.length)
    await d1().batch(used.map(({ id, usedFor }) => d1().prepare("UPDATE ielts_extras SET usedFor = ? WHERE id = ? AND usedFor IS NULL").bind(usedFor, id)));
  const all = results.map((freeze) => used.find(({ id }) => id === freeze.id) ?? freeze);
  return { saved: new Set(all.flatMap(({ usedFor }) => usedFor ?? [])), left: all.filter(({ usedFor }) => !usedFor).length };
}

/** With Premium there are always some freezes at the start of a month */
export async function fillFreezes(userId: string): Promise<void> {
  const today = tashkentDay();
  const month = today.slice(0, 7);
  // They count from the first of the month, but not from before Premium began
  await d1()
    .prepare(
      `INSERT OR IGNORE INTO ielts_extras (id, userId, kind, day, stars, createdAt)
       SELECT 'premium-' || ?1 || '-' || ?2 || '-' || n.value, ?1, 'freeze', max(?2 || '-01', (
           SELECT min(day) FROM (
             SELECT substr(createdAt, 1, 10) AS day FROM star_payments WHERE userId = ?1 AND refunded = 0 AND expiresAt > ?3
             UNION ALL SELECT date(createdAt / 1000, 'unixepoch') FROM premium_gifts WHERE userId = ?1 AND endedAt IS NULL AND expiresAt > ?3))), 0, ?4
       FROM json_each(?5) n
       WHERE EXISTS (SELECT 1 FROM premium WHERE userId = ?1 AND expiresAt > ?3)
         AND n.value > (SELECT count(*) FROM ielts_extras WHERE userId = ?1 AND kind = 'freeze' AND usedFor IS NULL AND isRefunded = 0)`
    )
    .bind(userId, month, new Date().toISOString(), Date.now(), JSON.stringify(Array.from({ length: MOST_FREEZES }, (_, i) => i + 1)))
    .run();
}

const sum = <Key extends string>(rows: Record<Key, number>[], key: Key) => rows.reduce((all, row) => all + row[key], 0);

export async function getProgress(userId: string, isPremium: boolean): Promise<Progress> {
  const today = tashkentDay();
  const monday = getStart("week");
  await closeWeeks(monday);
  if (isPremium) await fillFreezes(userId);
  const db = d1();
  const [dayRows, student, news, open] = await db.batch([
    db.prepare("SELECT day, done, xp, seconds, right, total FROM ielts_days WHERE userId = ? ORDER BY day").bind(userId),
    db.prepare("SELECT league FROM ielts_students WHERE userId = ?").bind(userId),
    db.prepare("SELECT moved, place FROM ielts_seats WHERE userId = ? AND moved <> 0 AND isSeen = 0 ORDER BY week DESC LIMIT 1").bind(userId),
    db.prepare("SELECT 1 FROM meta WHERE key = ?").bind(LEAGUES_KEY),
  ]);
  const days = dayRows.results as unknown as DayRow[];
  const { saved, left } = await settleFreezes(userId, days.map(({ day }) => day), today);
  const active = new Set(days.map(({ day }) => day));
  const week = days.filter(({ day }) => day >= monday);
  const league = (student.results[0] as { league: number } | undefined)?.league ?? 0;
  const last = news.results[0] as { moved: 1 | -1; place: number } | undefined;
  return {
    today,
    days: days.filter(({ day }) => day >= addDays(monday, -7 * (SHOWN_WEEKS - 1))).map(({ day, done, xp }) => ({ day, done, xp })),
    saved: Array.from(saved),
    streak: countStreak(active, saved, today),
    bestStreak: countBestStreak(active, saved),
    freezes: left,
    total: { done: sum(days, "done"), xp: sum(days, "xp"), seconds: sum(days, "seconds"), right: sum(days, "right"), total: sum(days, "total") },
    week: { done: sum(week, "done"), xp: sum(week, "xp"), seconds: sum(week, "seconds") },
    league,
    isOpen: open.results.length > 0,
    news: last ? { league, ...last } : null,
  };
}

// ─── Something is done ───

export interface Done {
  /** The same one counts once */
  id: string;
  skill: keyof typeof MOST_XP;
  item: string;
  /** Between 0 and 1: right answers, or the band as a part of 9 */
  part: number;
  seconds: number;
  right?: number;
  total?: number;
}

/** Nobody works longer than that on one thing */
const MOST_SECONDS = 3 * 60 * 60;

/** Counts an exercise. Null if it was counted before, or for somebody who does not use this app */
export async function countWork(userId: string, { id, skill, item, part, seconds, right = 0, total = 0 }: Done): Promise<Gain | null> {
  const db = d1();
  const now = Date.now();
  const today = tashkentDay();
  const monday = getStart("week");
  await closeWeeks(monday);
  const student = await db
    .prepare(
      `SELECT s.mockBand, EXISTS (SELECT 1 FROM ielts_seats WHERE week = ?2 AND userId = ?1) AS hasSeat, EXISTS (SELECT 1 FROM ielts_work WHERE id = ?3) AS isOld
       FROM ielts_students s WHERE s.userId = ?1`
    )
    .bind(userId, monday, id)
    .first<{ mockBand: number | null; hasSeat: number; isOld: number }>();
  if (!student || student.isOld) return null;

  const most = Math.max(0, Math.min(1, part)) * MOST_XP[skill];
  const before = await findPlace(userId, monday);
  const [work] = (
    await db.batch([
      db
        .prepare(
          `INSERT OR IGNORE INTO ielts_work (id, userId, skill, item, day, xp, seconds, right, total, createdAt)
           SELECT ?1, ?2, ?3, ?4, ?5,
             CASE max(day) WHEN ?5 THEN 0 ELSE round(iif(max(day) IS NULL, 1, ${AGAIN}) * ?6) END, ?7, ?8, ?9, ?10
           FROM ielts_work WHERE userId = ?2 AND skill = ?3 AND item = ?4 AND xp > 0
           RETURNING xp`
        )
        .bind(id, userId, skill, item, today, most, Math.max(0, Math.min(MOST_SECONDS, Math.round(seconds))), right, total, now),
      ...(student.hasSeat ? [] : takeSeat(userId, monday, student.mockBand ?? (await findPracticeBand(userId)), id, now)),
    ])
  )[0].results as { xp: number }[];
  if (!work) return null;

  const { results: days } = await db.prepare("SELECT day, done FROM ielts_days WHERE userId = ?").bind(userId).all<{ day: string; done: number }>();
  const { saved } = await settleFreezes(userId, days.map(({ day }) => day), today);
  const place = await findPlace(userId, monday);
  return {
    xp: work.xp,
    streak: countStreak(new Set(days.map(({ day }) => day)), saved, today),
    isLonger: days.find(({ day }) => day === today)?.done === 1,
    place,
    isHigher: place !== null && before !== null && place < before,
  };
}

/** The mean of the newest bands in every skill */
async function findPracticeBand(userId: string): Promise<number> {
  const { results } = await d1()
    .prepare("SELECT band, max(createdAt) FROM ielts_results WHERE userId = ? AND status = 'done' AND band IS NOT NULL GROUP BY skill")
    .bind(userId)
    .all<{ band: number }>();
  return results.length ? roundBand(sum(results, "band") / results.length) : MIDDLE_BAND;
}

/** Keeps the band of a mock exam, which says more about the level than practice */
export async function saveMockBand(userId: string, band: number): Promise<void> {
  await d1().prepare("UPDATE ielts_students SET mockBand = ? WHERE userId = ?").bind(band, userId).run();
}

// ─── Leagues ───

/**
 * The first exercise of a week leads into the group of the own league whose level is nearest. A group that gets too large is
 * parted into a stronger and a weaker one, so nobody ever starts in an empty group while others are there.
 */
function takeSeat(userId: string, week: string, band: number, workId: string, now: number) {
  const db = d1();
  const own = "(SELECT groupId FROM ielts_seats WHERE week = ?1 AND userId = ?2)";
  return [
    db
      .prepare(
        `INSERT OR IGNORE INTO ielts_seats (week, userId, league, groupId, band, xp, reachedAt)
         SELECT ?1, ?2, s.league, coalesce(
             (SELECT groupId FROM ielts_seats WHERE week = ?1 AND league = s.league GROUP BY groupId ORDER BY abs(avg(band) - ?3), count(*) LIMIT 1),
             lower(hex(randomblob(6)))), ?3, (SELECT xp FROM ielts_work WHERE id = ?4), ?5
         FROM ielts_students s WHERE s.userId = ?2`
      )
      .bind(week, userId, band, workId, now),
    db
      .prepare(
        `UPDATE ielts_seats SET groupId = ?3 WHERE week = ?1 AND userId IN (
           SELECT userId FROM (
             SELECT userId, row_number() OVER (ORDER BY band DESC, reachedAt) AS n, count(*) OVER () AS size
             FROM ielts_seats WHERE week = ?1 AND league = (SELECT league FROM ielts_seats WHERE week = ?1 AND userId = ?2) AND groupId = ${own})
           WHERE size > ${GROUP_SIZE} AND n <= size / 2)`
      )
      .bind(week, userId, crypto.randomUUID().slice(0, 12)),
    db
      .prepare(
        `INSERT OR IGNORE INTO meta (key, value)
         SELECT ?1, ?2 WHERE NOT EXISTS (SELECT 1 FROM meta WHERE key = ?1) AND (SELECT count(*) FROM ielts_seats WHERE week = ?2) >= ${LEAGUE_STUDENTS}`
      )
      .bind(LEAGUES_KEY, week),
  ];
}

interface Seat {
  userId: string;
  league: number;
  groupId: string;
  xp: number;
  reachedAt: number;
}
const byPlace = (a: Seat, b: Seat) => b.xp - a.xp || a.reachedAt - b.reachedAt || (a.userId < b.userId ? -1 : 1);

/** The group of a student in this week. Blocked accounts are not in it */
const IN_GROUP = `FROM ielts_seats me JOIN ielts_seats s ON s.week = me.week AND s.league = me.league AND s.groupId = me.groupId
  JOIN users u ON u.id = s.userId AND u.status = 'active' WHERE me.week = ?1 AND me.userId = ?2`;

/** Null while there are no leagues, and before the first exercise of the week */
async function findPlace(userId: string, week: string): Promise<number | null> {
  const { results } = await d1()
    .prepare(`SELECT s.userId, s.xp, s.reachedAt ${IN_GROUP} AND EXISTS (SELECT 1 FROM meta WHERE key = ?3)`)
    .bind(week, userId, LEAGUES_KEY)
    .all<Seat>();
  const place = results.sort(byPlace).findIndex((seat) => seat.userId === userId);
  return place < 0 ? null : place + 1;
}

export async function getLeague(userId: string): Promise<League> {
  const db = d1();
  const monday = getStart("week");
  const endsAt = Date.parse(`${addDays(monday, 7)}T00:00:00+05:00`);
  const isOpen = await db.prepare("SELECT 1 FROM meta WHERE key = ?").bind(LEAGUES_KEY).first();
  if (!isOpen) {
    const row = await db.prepare("SELECT count(*) AS active FROM ielts_seats WHERE week = ?").bind(monday).first<{ active: number }>();
    return { endsAt, members: [], active: row!.active };
  }
  const { results } = await db
    .prepare(
      `SELECT s.userId, s.xp, s.reachedAt, u.name, ${SHOWN_PHOTO} AS photoUrl
       ${IN_GROUP.replace(" WHERE", " LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id WHERE")}`
    )
    .bind(monday, userId)
    .all<Seat & { name: string; photoUrl: string | null }>();
  return {
    endsAt,
    // Others see the first name only
    members: results.sort(byPlace).map((seat) => ({ name: toFirstName(seat.name) || NO_NAME, photoUrl: seat.photoUrl, xp: seat.xp, isMe: seat.userId === userId })),
    active: null,
  };
}

/** Ends the weeks before this one: every group gets its places, and some change the league. Twice does no harm */
export async function closeWeeks(monday = getStart("week")): Promise<void> {
  const db = d1();
  const { results } = await db
    .prepare(
      `SELECT s.week, s.userId, s.league, s.groupId, s.xp, s.reachedAt, coalesce(u.status, '') = 'active' AS isActive
       FROM ielts_seats s LEFT JOIN users u ON u.id = s.userId WHERE s.place IS NULL AND s.week < ?`
    )
    .bind(monday)
    .all<Seat & { week: string; isActive: number }>();
  if (!results.length) return;
  const opened = await db.prepare("SELECT value FROM meta WHERE key = ?").bind(LEAGUES_KEY).first<{ value: string }>();
  const groups = new Map<string, typeof results>();
  for (const seat of results) {
    const key = `${seat.week} ${seat.league} ${seat.groupId}`;
    groups.set(key, [...(groups.get(key) ?? []), seat]);
  }
  const ends = Array.from(groups.values()).flatMap((group) => {
    const seats = group.filter(({ isActive }) => isActive).sort(byPlace);
    const isReal = !!opened && group[0].week >= opened.value;
    const { up, down } = isReal ? getMoves(seats.length, group[0].league) : { up: 0, down: 0 };
    return group.map(({ week, userId, league, xp }) => {
      const at = seats.findIndex((seat) => seat.userId === userId);
      const moved = at < 0 ? 0 : at < up && xp >= LEAST_XP ? 1 : at >= seats.length - down ? -1 : 0;
      return { week, userId, place: at + 1, moved, league: league + moved };
    });
  });
  const list = JSON.stringify(ends);
  const field = (name: string) => `value ->> '$.${name}'`;
  await db.batch([
    // Only those that are still open, in case somebody else has just closed them
    db
      .prepare(
        `UPDATE ielts_students SET league = e.league FROM (SELECT ${field("week")} AS week, ${field("userId")} AS userId, ${field("league")} AS league, ${field("moved")} AS moved FROM json_each(?1)) e
         WHERE ielts_students.userId = e.userId AND e.moved <> 0
           AND EXISTS (SELECT 1 FROM ielts_seats WHERE week = e.week AND userId = e.userId AND place IS NULL)`
      )
      .bind(list),
    db
      .prepare(
        `UPDATE ielts_seats SET place = e.place, moved = e.moved FROM (SELECT ${field("week")} AS week, ${field("userId")} AS userId, ${field("place")} AS place, ${field("moved")} AS moved FROM json_each(?1)) e
         WHERE ielts_seats.week = e.week AND ielts_seats.userId = e.userId AND ielts_seats.place IS NULL`
      )
      .bind(list),
  ]);
}

/** The app has shown how the week ended */
export async function seeLeagueNews(userId: string): Promise<void> {
  await d1().prepare("UPDATE ielts_seats SET isSeen = 1, isTold = 1 WHERE userId = ? AND moved <> 0 AND isSeen = 0").bind(userId).run();
}
