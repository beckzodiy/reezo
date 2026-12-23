import { getRequestContext } from "@cloudflare/next-on-pages";
import { COURSE_LESSONS } from "./course";
import { getPremiumUntil } from "./payments";
import { BONUS_XP, PREMIUM_BONUS_XP } from "./premium";

export const LESSON_XP = 50;
const LEADERBOARD_SIZE = 20;

export interface LeaderboardEntry {
  name: string;
  photoUrl: string | null;
  xp: number;
  isMe: boolean;
  isPremium: boolean;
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
  month: Leaderboard;
  year: Leaderboard;
}

/** YYYY-MM-DD in Tashkent (UTC+5, no daylight saving). */
function tashkentDay(offsetDays = 0): string {
  const hours = 5 + offsetDays * 24;
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function d1() {
  return getRequestContext().env.DB;
}

async function award(userId: string, kind: "lesson" | "bonus" | "course", ref: string, xp: number) {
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

async function getCourseDone(userId: string): Promise<string[]> {
  const { results } = await d1()
    .prepare("SELECT ref FROM xp_events WHERE userId = ? AND kind = 'course'")
    .bind(userId)
    .all<{ ref: string }>();
  return results.map((r) => r.ref);
}

/** Rewards a lesson of the course. Returns false if a lesson before it is not finished yet. */
export async function finishCourseLesson(userId: string, lessonId: unknown): Promise<boolean> {
  const index = COURSE_LESSONS.findIndex((l) => l.id === lessonId);
  if (index === -1) return false;
  const done = await getCourseDone(userId);
  if (!COURSE_LESSONS.slice(0, index).every((l) => done.includes(l.id))) return false;
  await award(userId, "course", COURSE_LESSONS[index].id, LESSON_XP);
  return true;
}

async function getLeaderboard(userId: string, since: string): Promise<Leaderboard> {
  const { results } = await d1()
    .prepare(
      `WITH scores AS (
         SELECT u.id, u.name, u.photoUrl, sum(e.xp) AS xp,
                row_number() OVER (ORDER BY sum(e.xp) DESC, u.createdAt) AS place,
                EXISTS (SELECT 1 FROM star_payments p
                        WHERE p.userId = u.id AND p.refunded = 0 AND p.expiresAt > ?) AS isPremium
         FROM xp_events e JOIN users u ON u.id = e.userId
         WHERE e.day >= ? AND u.role = 'student' AND u.status = 'active'
         GROUP BY u.id
       )
       SELECT * FROM scores WHERE place <= ? OR id = ? ORDER BY place`
    )
    .bind(new Date().toISOString(), since, LEADERBOARD_SIZE, userId)
    .all<{
      id: string;
      name: string;
      photoUrl: string | null;
      xp: number;
      place: number;
      isPremium: number;
    }>();

  return {
    // Other students see the first name only
    top: results
      .filter((r) => r.place <= LEADERBOARD_SIZE)
      .map((r) => ({
        name: r.name.split(" ")[0],
        photoUrl: r.photoUrl,
        xp: r.xp,
        isMe: r.id === userId,
        isPremium: r.isPremium === 1,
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

export async function getGameState(userId: string): Promise<GameState> {
  const today = tashkentDay();
  const [total, bonuses, premiumUntil, courseDone, month, year] = await Promise.all([
    d1()
      .prepare("SELECT coalesce(sum(xp), 0) AS xp FROM xp_events WHERE userId = ?")
      .bind(userId)
      .first<{ xp: number }>(),
    d1()
      .prepare("SELECT ref FROM xp_events WHERE userId = ? AND kind = 'bonus'")
      .bind(userId)
      .all<{ ref: string }>(),
    getPremiumUntil(userId),
    getCourseDone(userId),
    getLeaderboard(userId, `${today.slice(0, 7)}-01`),
    getLeaderboard(userId, `${today.slice(0, 4)}-01-01`),
  ]);
  const days = new Set(bonuses.results.map((b) => b.ref));
  return {
    xp: total?.xp ?? 0,
    streak: countStreak(days),
    bestStreak: countBestStreak(days),
    bonusClaimed: days.has(today),
    bonusXp: premiumUntil ? PREMIUM_BONUS_XP : BONUS_XP,
    premiumUntil,
    courseDone,
    month,
    year,
  };
}
