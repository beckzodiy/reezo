import { getRequestContext } from "@cloudflare/next-on-pages";
import { getCoins } from "./coins";
import { COURSE_LESSONS } from "./course";
import { PHOTO_URL } from "./db";
import type { GardenState } from "./garden";
import { getGarden } from "./gardenStore";
import { FULL_HEARTS, regrow, toHearts, type HeartCount, type Hearts } from "./hearts";
import { getPremiumUntil } from "./payments";
import { BONUS_XP, PREMIUM_BONUS_XP } from "./premium";
import { DEFAULT_BADGE } from "./profile";
import type { Results } from "./rewards";
import { tashkentDay } from "./time";

export const LESSON_XP = 50;
const LEADERBOARD_SIZE = 20;

export interface LeaderboardEntry {
  /** Opens the profile, see /api/profile. Null for somebody who has not come back since there are profiles */
  publicId: string | null;
  name: string;
  photoUrl: string | null;
  xp: number;
  isMe: boolean;
  /** The badge next to the name, or null without Premium */
  badge: string | null;
}

export interface Leaderboard {
  top: LeaderboardEntry[];
  myRank: number | null;
}

export interface GameState {
  xp: number;
  streak: number;
  /** Longest streak ever, so an earned reward is never lost */
  bestStreak: number;
  bonusClaimed: boolean;
  /** What today's bonus is worth for this user */
  bonusXp: number;
  /** ISO date, or null without Premium */
  premiumUntil: string | null;
  /** Ids of the finished lessons of the course */
  courseDone: string[];
  hearts: Hearts;
  garden: GardenState;
  /** QCOIN */
  coins: number;
  month: Leaderboard;
  year: Leaderboard;
}

function d1() {
  return getRequestContext().env.DB;
}

/** "lesson" is a video, "course" a lesson of the course, and "practice" one that was done again. */
type EventKind = "lesson" | "bonus" | "course" | "practice";

async function award(userId: string, kind: EventKind, ref: string, xp: number) {
  await d1()
    .prepare("INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day) VALUES (?, ?, ?, ?, ?)")
    .bind(userId, kind, ref, xp, tashkentDay())
    .run();
}

export const awardLesson = (userId: string, lessonId: string) =>
  award(userId, "lesson", lessonId, LESSON_XP);

export async function claimDailyBonus(userId: string) {
  const isPremium = (await getPremiumUntil(userId)) !== null;
  await award(userId, "bonus", tashkentDay(), isPremium ? PREMIUM_BONUS_XP : BONUS_XP);
}

/**
 * Rewards a lesson of the course. One that was finished before gives no XP, but waters the tree.
 * Returns false if a lesson before it is not finished yet.
 */
export async function finishCourseLesson(userId: string, lessonId: unknown): Promise<boolean> {
  const index = COURSE_LESSONS.findIndex((l) => l.id === lessonId);
  if (index === -1) return false;
  const { id } = COURSE_LESSONS[index];
  const { results } = await d1()
    .prepare("SELECT ref FROM xp_events WHERE userId = ? AND kind = 'course'")
    .bind(userId)
    .all<{ ref: string }>();
  const done = new Set(results.map((r) => r.ref));
  if (done.has(id)) await award(userId, "practice", `${id} ${tashkentDay()}`, 0);
  else if (COURSE_LESSONS.slice(0, index).every((l) => done.has(l.id))) await award(userId, "course", id, LESSON_XP);
  else return false;
  return true;
}

// ─── Hearts ───

async function getHeartCount(userId: string): Promise<HeartCount> {
  const row = await d1()
    .prepare("SELECT count, since FROM hearts WHERE userId = ?")
    .bind(userId)
    .first<HeartCount>();
  return row ?? FULL_HEARTS;
}

/** Takes one heart for a wrong answer, unless the student has Premium. */
export async function loseHeart(userId: string): Promise<Hearts> {
  const now = Date.now();
  const [stored, premiumUntil] = await Promise.all([getHeartCount(userId), getPremiumUntil(userId)]);
  if (premiumUntil) return toHearts(stored, now, true);
  const { count, since } = regrow(stored, now);
  const left = { count: Math.max(0, count - 1), since };
  await d1()
    .prepare(
      `INSERT INTO hearts (userId, count, since) VALUES (?, ?, ?)
       ON CONFLICT(userId) DO UPDATE SET count = excluded.count, since = excluded.since`
    )
    .bind(userId, left.count, left.since)
    .run();
  return toHearts(left, now, false);
}

// ─── The whole state ───

async function getLeaderboard(userId: string, since: string): Promise<Leaderboard> {
  const { results } = await d1()
    .prepare(
      `WITH scores AS (
         SELECT u.id, u.publicId, u.name, sum(e.xp) AS xp,
                row_number() OVER (ORDER BY sum(e.xp) DESC, u.createdAt) AS place,
                CASE WHEN p.showPhoto = 0 THEN NULL ELSE ${PHOTO_URL} END AS photoUrl,
                CASE WHEN EXISTS (SELECT 1 FROM star_payments s
                                  WHERE s.userId = u.id AND s.refunded = 0 AND s.expiresAt > ?)
                     THEN coalesce(p.badge, ?) END AS badge
         FROM xp_events e JOIN users u ON u.id = e.userId
         LEFT JOIN profiles p ON p.userId = u.id LEFT JOIN photos ph ON ph.userId = u.id
         WHERE e.day >= ? AND e.xp > 0 AND u.role = 'student' AND u.status = 'active'
         GROUP BY u.id
       )
       SELECT * FROM scores WHERE place <= ? OR id = ? ORDER BY place`
    )
    .bind(new Date().toISOString(), DEFAULT_BADGE, since, LEADERBOARD_SIZE, userId)
    .all<{
      id: string;
      publicId: string | null;
      name: string;
      photoUrl: string | null;
      xp: number;
      place: number;
      badge: string | null;
    }>();

  return {
    // Other students see the first name only
    top: results
      .filter((r) => r.place <= LEADERBOARD_SIZE)
      .map((r) => ({
        publicId: r.publicId,
        name: r.name.split(" ")[0],
        photoUrl: r.photoUrl,
        xp: r.xp,
        isMe: r.id === userId,
        badge: r.badge,
      })),
    myRank: results.find((r) => r.id === userId)?.place ?? null,
  };
}

/** Consecutive days with a claimed bonus, ending today or yesterday. */
function countStreak(days: Set<string>): number {
  let streak = 0;
  let offset = days.has(tashkentDay()) ? 0 : -1;
  while (days.has(tashkentDay(offset))) {
    streak++;
    offset--;
  }
  return streak;
}

function countBestStreak(days: Set<string>): number {
  let best = 0;
  let run = 0;
  let previous = 0;
  for (const day of Array.from(days).sort()) {
    const time = Date.parse(day);
    run = time - previous === 24 * 60 * 60 * 1000 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = time;
  }
  return best;
}

/** Everything a student has done, the oldest first */
async function getProgress(userId: string) {
  const { results: events } = await d1()
    .prepare("SELECT kind, ref, xp, day FROM xp_events WHERE userId = ? ORDER BY day")
    .bind(userId)
    .all<{ kind: EventKind; ref: string; xp: number; day: string }>();
  const refs = (kind: EventKind) => events.filter((e) => e.kind === kind).map((e) => e.ref);
  const bonusDays = new Set(refs("bonus"));
  return {
    xp: events.reduce((sum, e) => sum + e.xp, 0),
    streak: countStreak(bonusDays),
    bestStreak: countBestStreak(bonusDays),
    bonusClaimed: bonusDays.has(tashkentDay()),
    courseDone: refs("course"),
  };
}

/** What the rewards depend on. The videos are not in it, because they belong to the user. */
export async function getResults(userId: string): Promise<Omit<Results, "isPremium">> {
  const { xp, bestStreak, courseDone } = await getProgress(userId);
  return { xp, bestStreak, lessons: courseDone.length };
}

export async function getGameState(userId: string): Promise<GameState> {
  const today = tashkentDay();
  const premium = getPremiumUntil(userId);
  const [progress, hearts, premiumUntil, garden, coins, month, year] = await Promise.all([
    getProgress(userId),
    getHeartCount(userId),
    premium,
    premium.then((until) => getGarden(userId, until !== null)),
    getCoins(userId),
    getLeaderboard(userId, `${today.slice(0, 7)}-01`),
    getLeaderboard(userId, `${today.slice(0, 4)}-01-01`),
  ]);
  return {
    ...progress,
    bonusXp: premiumUntil ? PREMIUM_BONUS_XP : BONUS_XP,
    premiumUntil,
    hearts: toHearts(hearts, Date.now(), premiumUntil !== null),
    garden,
    coins,
    month,
    year,
  };
}
