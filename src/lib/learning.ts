import { getRequestContext } from "@cloudflare/next-on-pages";
import { COURSE, COURSE_LESSONS } from "./course";
import { canFinish, isPastStart } from "./coursePlace";
import { getItem } from "./exercises";
import { getPremiumUntil } from "./payments";
import { BONUS_XP, PREMIUM_BONUS_XP } from "./premium";
import { EXAM, getIelts, getSkill, isOneOf, SCENES } from "./skills";
import { MAX_SHIELDS, SHIELD_PRICE } from "./streak";
import { tashkentDay } from "./time";
import { DECKS_PER_DAY, EXAM_PASS, getXp, IELTS_LEAST, MISTAKES_PER_DAY, XP, type Learning } from "./xp";

/** One thing that a student has done. The row in the database makes sure that nothing counts twice. */
export interface LearningEvent {
  /**
   * "story" has the video of Bo'ta (story.ts), "test" is a private test of a teacher (tests.ts), and "friends" are XP that
   * came from invited friends (referrals.ts)
   */
  kind: Learning | "bonus" | "story" | "test" | "friends";
  /** Id of the lesson. For what can be done again it ends with the day */
  ref: string;
  xp: number;
  /** YYYY-MM-DD, Tashkent time */
  day: string;
}

function d1() {
  return getRequestContext().env.DB;
}

const award = (userId: string, kind: LearningEvent["kind"], ref: string, xp: number) =>
  d1()
    .prepare("INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day) VALUES (?, ?, ?, ?, ?)")
    .bind(userId, kind, ref, xp, tashkentDay());

export async function awardLesson(userId: string, lessonId: string) {
  await award(userId, "lesson", lessonId, XP.lesson).run();
}

export async function claimDailyBonus(userId: string) {
  const isPremium = (await getPremiumUntil(userId)) !== null;
  await award(userId, "bonus", tashkentDay(), isPremium ? PREMIUM_BONUS_XP : BONUS_XP).run();
}

/** What an id like "film-3" stands for, apart from the lessons of the course */
function getExerciseKind(id: string) {
  if (id === EXAM) return "exam";
  const ielts = getIelts(id);
  if (ielts) return ielts.passage ? "reading" : "ielts";
  return isOneOf(id, "film", SCENES) ? "film" : getSkill(id);
}

/**
 * Rewards a lesson of the course, an exercise, a deck of flashcards or the exam. Returns false if the student can't open
 * that lesson yet. `score` is in percent, and `mistakes` are the names of what was answered wrong.
 */
export async function finishLesson(userId: string, id: unknown, score: unknown, mistakes: unknown): Promise<boolean> {
  if (typeof id !== "string") return false;
  if (isOneOf(id, "cards", COURSE.length)) {
    await finishDeck(userId, id);
    return true;
  }
  const isCourse = COURSE_LESSONS.some((l) => l.id === id);
  const kind = isCourse ? "course" : getExerciseKind(id);
  if (!kind) return false;
  const db = d1();
  const [events, users] = await db.batch([
    db.prepare("SELECT ref FROM xp_events WHERE userId = ? AND kind = ?").bind(userId, kind),
    db.prepare("SELECT startLevel FROM users WHERE id = ?").bind(userId),
  ]);
  const done = (events.results as { ref: string }[]).map((r) => r.ref);
  const isRepeat = done.includes(id);
  const place = { courseDone: done, startLevel: (users.results[0] as { startLevel: number | null }).startLevel };
  if (isCourse && !isRepeat && !canFinish(place, id)) return false;

  const percent = toPercent(score);
  // Every line of a scene can be skipped, and that is worth nothing
  if (percent === 0) return true;
  const isFailed = (percent ?? 0) < (kind === "exam" ? EXAM_PASS : getIelts(id) ? IELTS_LEAST : 0);
  await db.batch([
    isRepeat || isFailed
      ? award(userId, "practice", `${id} ${tashkentDay()}`, getXp("practice", percent))
      : award(userId, kind, id, getXp(kind, percent)),
    ...(isCourse && isPastStart(place, id) ? [db.prepare("UPDATE users SET startLevel = NULL WHERE id = ?").bind(userId)] : []),
    ...saveScore(userId, id, percent),
    ...rememberMistakes(userId, mistakes),
  ]);
  return true;
}

/** Rewards a deck of flashcards: each one once a day, and only a few of them */
async function finishDeck(userId: string, id: string) {
  await d1()
    .prepare(
      `INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day)
       SELECT ?1, 'cards', ?2 || ' ' || ?3, ?4, ?3
       WHERE (SELECT count(*) FROM xp_events WHERE userId = ?1 AND kind = 'cards' AND day = ?3) < ?5`
    )
    .bind(userId, id, tashkentDay(), XP.cards, DECKS_PER_DAY)
    .run();
}

/** Saves how much English the student knows. With `isStart` the course goes on from the beginning of that level. */
export async function chooseLevel(userId: string, level: number, isStart: boolean) {
  await d1()
    .prepare(`UPDATE users SET englishLevel = ?1${isStart ? ", startLevel = ?1" : ""} WHERE id = ?2`)
    .bind(level, userId)
    .run();
}

/** A result as it comes from the app, or null if it is not one */
const toPercent = (score: unknown) =>
  typeof score === "number" && score >= 0 && score <= 100 ? Math.round(score) : null;

/** Keeps the best score */
function saveScore(userId: string, ref: string, percent: number | null): D1PreparedStatement[] {
  if (percent === null) return [];
  return [
    d1()
      .prepare(
        `INSERT INTO scores (userId, ref, score) VALUES (?, ?, ?)
         ON CONFLICT(userId, ref) DO UPDATE SET score = max(score, excluded.score)`
      )
      .bind(userId, ref, percent),
  ];
}

// ─── Old mistakes ───

/** The names of words and sentences that the course really has */
const toItemNames = (names: unknown): string[] =>
  Array.isArray(names) ? names.filter((name) => typeof name === "string" && getItem(name)) : [];

const rememberMistakes = (userId: string, names: unknown) =>
  toItemNames(names).map((name) =>
    d1().prepare("INSERT OR IGNORE INTO mistakes (userId, item, createdAt) VALUES (?, ?, ?)").bind(userId, name, Date.now())
  );

/** Remembers the mistakes of a lesson that was not finished. */
export async function saveMistakes(userId: string, names: unknown) {
  const statements = rememberMistakes(userId, names);
  if (statements.length > 0) await d1().batch(statements);
}

/** Rewards a session with old mistakes, and forgets the ones that were answered right this time. */
export async function finishMistakes(userId: string, solved: unknown, score: unknown) {
  const db = d1();
  await db.batch([
    // Only for somebody who really had mistakes, and only a few times a day
    db
      .prepare(
        `INSERT OR IGNORE INTO xp_events (userId, kind, ref, xp, day)
         SELECT ?1, 'mistakes', ?2 || ' ' || n, ?3, ?2
         FROM (SELECT count(*) + 1 AS n FROM xp_events WHERE userId = ?1 AND kind = 'mistakes' AND day = ?2)
         WHERE n <= ?4 AND EXISTS (SELECT 1 FROM mistakes WHERE userId = ?1)`
      )
      .bind(userId, tashkentDay(), getXp("mistakes", toPercent(score)), MISTAKES_PER_DAY),
    db
      .prepare("DELETE FROM mistakes WHERE userId = ? AND item IN (SELECT value FROM json_each(?))")
      .bind(userId, JSON.stringify(toItemNames(solved))),
  ]);
}

// ─── Shields ───

/** Buys a shield for the streak. The same request never buys two. Returns why it is not possible, or null. */
export async function buyShield(userId: string, requestId: string): Promise<"full" | "poor" | null> {
  const db = d1();
  const [, , bought, held] = await db.batch([
    // Pays, if there is room for another one and the balance is enough
    db
      .prepare(
        `INSERT OR IGNORE INTO coin_events (userId, kind, ref, amount, detail, createdAt)
         SELECT ?1, 'shield', ?2, -?3, '', ?4
         WHERE (SELECT coalesce(sum(amount), 0) FROM coin_events WHERE userId = ?1) >= ?3
           AND (SELECT count(*) FROM shields WHERE userId = ?1 AND usedFor IS NULL) < ?5`
      )
      .bind(userId, requestId, SHIELD_PRICE, Date.now(), MAX_SHIELDS),
    // Gives what was paid for. Without the payment there is no row to take it from
    db
      .prepare(
        `INSERT OR IGNORE INTO shields (userId, id, day)
         SELECT userId, ref, ?3 FROM coin_events WHERE userId = ?1 AND kind = 'shield' AND ref = ?2`
      )
      .bind(userId, requestId, tashkentDay()),
    db.prepare("SELECT 1 FROM shields WHERE userId = ? AND id = ?").bind(userId, requestId),
    db.prepare("SELECT count(*) AS n FROM shields WHERE userId = ? AND usedFor IS NULL").bind(userId),
  ]);
  if (bought.results.length > 0) return null;
  return (held.results[0] as { n: number }).n >= MAX_SHIELDS ? "full" : "poor";
}
