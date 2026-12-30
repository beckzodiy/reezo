import { getRequestContext } from "@cloudflare/next-on-pages";
import type { News } from "./appNews";
import { COURSE_LESSONS, LEVELS } from "./course";
import { findPlace, levelOf, type CourseState } from "./coursePlace";
import type { User } from "./db";
import type { DuelState } from "./duels";
import { getDuels } from "./duelStore";
import { getIntro, type Intro } from "./gifts";
import { award, type LearningEvent } from "./learning";
import { isNewYear } from "./newYearStore";
import type { ChannelTask } from "./openChannel";
import { getChannelTask } from "./openChannelStore";
import { getPremium, getPremiumUntil, opensTalks } from "./payments";
import { getBonusXp } from "./premium";
import { IS_SPEAKER } from "./reach";
import { IS_RETIRED, REWARDS, type Results } from "./rewards";
import { EXAM, SKILL_NAMES } from "./skills";
import type { StoryTask } from "./story";
import { getStoryTask } from "./storyStore";
import { assignShields, countBestStreak, countStreak, type Shield } from "./streak";
import { addDays, getWeekday, tashkentDay } from "./time";
import { MISTAKES_PER_DAY, XP } from "./xp";

/** What was done in one week */
export interface Week {
  lessons: number;
  xp: number;
  /** Days on which something was done */
  days: number;
}

export interface GameState extends CourseState {
  xp: number;
  /** XP for learning today. The daily bonus, the story, the channel and XP from friends do not count for the goal of the day */
  todayXp: number;
  streak: number;
  /** Something was done today, so the streak goes on */
  isTodayDone: boolean;
  /** This week from Monday to Sunday: something was done, a shield has saved the day, or neither */
  calendar: ("done" | "saved" | null)[];
  /** Today's place in the calendar */
  weekday: number;
  thisWeek: Week;
  lastWeek: Week;
  /** Shields that are not used yet */
  shields: number;
  /** A shield has saved the streak yesterday */
  wasSaved: boolean;
  bonusClaimed: boolean;
  /** What today's bonus has brought, and before that what it would bring */
  bonusXp: number;
  /** Today's story with the video of Bo'ta, or null if there is no such task */
  story: StoryTask | null;
  /** What this story has brought, and before that what it would bring */
  storyXp: number;
  /** Today's XP for being in the open channel, or null if there is no such task */
  channel: ChannelTask | null;
  duels: DuelState;
  /** Snow and lights, as long as an admin has them on for everybody */
  isNewYear: boolean;
  /** ISO date, or null without Premium */
  premiumUntil: string | null;
  /** Who has given the Premium, or null if the student pays for it */
  premiumGiver: string | null;
  /** May talk in the tab "Native", with native speakers and with Bo'ta AI: with a subscription or a gift of more than a week, and those who work here */
  hasTalks: boolean;
  /** Is one of the native speakers, and has the talks with students there. They learn nothing here, so nothing asks them to */
  isSpeaker: boolean;
  /** Somebody has written in a talk that was not opened since then */
  hasTalkNews: boolean;
  /** What the student has to see first, before anything else */
  intro: Exclude<Intro, News> | null;
  /** After that there are news. Not in `intro`, because an app that was opened before would show its old news */
  hasNews: boolean;
  /**
   * The level of English that the student has chosen, or a higher one that was reached in the course since then. From 0 for
   * A1. Null if nobody has asked yet
   */
  level: number | null;
  /** Ids of the finished exercises and scenes, and of the exam if it was passed */
  exercisesDone: string[];
  /** The best results of lessons, exercises and the exam in percent, by their ids */
  scores: Record<string, number>;
  /** Names of the words and sentences that were answered wrong, the oldest first */
  mistakes: string[];
  /** What a session with them is worth now, because only the first ones of a day count */
  mistakesXp: number;
  /** Ids of the decks of flashcards that have brought XP today */
  decksToday: string[];
  /** The student has bought something while there was a shop */
  hasThings: boolean;
  /** What the rewards depend on */
  results: Results;
  /** Ids of the rewards that the student has been congratulated on */
  seenRewards: string[];
}

function d1() {
  return getRequestContext().env.DB;
}

// ─── Progress ───

/** The same as IS_ACTIVE and IS_LEARNING in xp.ts */
const isActive = ({ kind }: LearningEvent) => kind !== "story" && kind !== "channel" && kind !== "friends";
const isLearning = (event: LearningEvent) => isActive(event) && event.kind !== "bonus";
const EXERCISE_KINDS: string[] = [...SKILL_NAMES, EXAM, "ielts", "film"];

/** Everything a student has done, and the streak that comes from it */
async function getProgress(userId: string) {
  const db = d1();
  const [eventRows, shieldRows, scoreRows] = await db.batch([
    db.prepare("SELECT rowid, kind, ref, xp, day FROM xp_events WHERE userId = ? ORDER BY day").bind(userId),
    db.prepare("SELECT id, day, usedFor FROM shields WHERE userId = ?").bind(userId),
    db.prepare("SELECT ref, score FROM scores WHERE userId = ?").bind(userId),
  ]);
  const events = eventRows.results as (LearningEvent & { rowid: number })[];
  const today = tashkentDay();
  // A story, the channel and what friends bring change nothing but the XP
  const active = new Set(events.filter(isActive).map((e) => e.day));

  const old = shieldRows.results as Shield[];
  const newlyUsed = assignShields(active, old, today);
  const shields = old.map((shield) => newlyUsed.find((s) => s.id === shield.id) ?? shield);
  const saved = new Set(shields.flatMap((s) => s.usedFor ?? []));

  const getWeek = (monday: string): Week => {
    const inWeek = events.filter((e) => e.day >= monday && e.day < addDays(monday, 7));
    return {
      lessons: inWeek.filter(isLearning).length,
      xp: inWeek.reduce((sum, e) => sum + e.xp, 0),
      days: Array.from(active).filter((day) => day >= monday && day < addDays(monday, 7)).length,
    };
  };
  const weekday = getWeekday(today);
  const monday = addDays(today, -weekday);
  const mistakesToday = events.filter((e) => e.kind === "mistakes" && e.day === today).length;

  return {
    events,
    newlyUsed,
    state: {
      xp: events.reduce((sum, e) => sum + e.xp, 0),
      todayXp: events.filter((e) => e.day === today && isLearning(e)).reduce((sum, e) => sum + e.xp, 0),
      streak: countStreak(active, saved, today),
      isTodayDone: active.has(today),
      calendar: Array.from({ length: 7 }, (_, i) => {
        const day = addDays(monday, i);
        return active.has(day) ? "done" : saved.has(day) ? "saved" : null;
      }),
      weekday,
      thisWeek: getWeek(monday),
      lastWeek: getWeek(addDays(monday, -7)),
      shields: shields.filter((s) => !s.usedFor).length,
      wasSaved: saved.has(addDays(today, -1)),
      bonusClaimed: events.some((e) => e.kind === "bonus" && e.day === today),
      courseDone: events.filter((e) => e.kind === "course").map((e) => e.ref),
      exercisesDone: events.filter((e) => EXERCISE_KINDS.includes(e.kind)).map((e) => e.ref),
      scores: Object.fromEntries((scoreRows.results as { ref: string; score: number }[]).map((r) => [r.ref, r.score])),
      mistakesXp: mistakesToday < MISTAKES_PER_DAY ? XP.mistakes : 0,
      decksToday: events.filter((e) => e.kind === "cards" && e.day === today).map((e) => e.ref.split(" ")[0]),
    } satisfies Partial<GameState>,
    bestStreak: countBestStreak(active, saved),
  };
}

/** What the rewards depend on, from the numbers that belong to it */
function toResults({ events, state, bestStreak }: Awaited<ReturnType<typeof getProgress>>, seen: string[], isPremium: boolean): Results {
  const kinds = new Set<string>(events.map((e) => e.kind));
  return {
    lessons: events.filter((e) => e.kind === "lesson" || e.kind === "course").length,
    perfect: COURSE_LESSONS.filter((l) => state.scores[l.id] === 100).length,
    units: COURSE_LESSONS.filter((l) => l.isReview && state.courseDone.includes(l.id)).length,
    skills: SKILL_NAMES.filter((skill) => kinds.has(skill)).length,
    isExamPassed: kinds.has(EXAM),
    bestStreak,
    xp: state.xp,
    isPremium,
    kept: REWARDS.filter((r) => r.isRetired && seen.includes(r.id)).map((r) => r.id),
  };
}

/** The numbers of one student for the admins. Looking at them changes nothing. */
export async function getNumbers(userId: string) {
  const { events, state, bestStreak } = await getProgress(userId);
  const count = (...kinds: LearningEvent["kind"][]) => events.filter((e) => kinds.includes(e.kind)).length;
  return {
    xp: state.xp,
    weekXp: state.thisWeek.xp,
    streak: state.streak,
    bestStreak,
    /** Lessons of the course and videos */
    lessons: count("course", "lesson"),
    exercises: state.exercisesDone.length,
    /** Old lessons and mistakes that were done again, and flashcards */
    practice: count("practice", "mistakes", "cards"),
  };
}

/** What the rewards of another student depend on */
export async function getResults(userId: string, isPremium: boolean): Promise<Results> {
  const [progress, { results: kept }] = await Promise.all([
    getProgress(userId),
    d1().prepare(`SELECT reward FROM rewards_seen WHERE userId = ? AND ${IS_RETIRED}`).bind(userId).all<{ reward: string }>(),
  ]);
  return toResults(progress, kept.map((r) => r.reward), isPremium);
}

/** Marks rewards for which the student has been congratulated. */
export async function markRewards(userId: string, ids: string[]) {
  const insert = d1().prepare("INSERT OR IGNORE INTO rewards_seen (userId, reward, createdAt) VALUES (?, ?, ?)");
  if (ids.length > 0) await d1().batch(ids.map((id) => insert.bind(userId, id, Date.now())));
}

/** The shields that have saved a day since the last visit */
async function saveShields(userId: string, used: Shield[]) {
  const update = d1().prepare("UPDATE shields SET usedFor = ? WHERE userId = ? AND id = ? AND usedFor IS NULL");
  if (used.length > 0) await d1().batch(used.map((s) => update.bind(s.usedFor, userId, s.id)));
}

// ─── The daily bonus ───

/** What today's bonus is worth, or what it was worth. It counts for the streak itself, so without it today is one day more */
function getTodaysBonus({ events, state }: Awaited<ReturnType<typeof getProgress>>, isPremium: boolean): number {
  const taken = events.find((e) => e.kind === "bonus" && e.day === tashkentDay());
  return taken?.xp ?? getBonusXp(state.streak + +!state.isTodayDone, isPremium);
}

export async function claimDailyBonus(userId: string) {
  const [progress, premiumUntil] = await Promise.all([getProgress(userId), getPremiumUntil(userId)]);
  await award(userId, "bonus", tashkentDay(), getTodaysBonus(progress, premiumUntil !== null)).run();
}

// ─── The whole state ───

/** Nobody runs out of hearts any more, so an old app shows as many as with Premium */
export const OLD_HEARTS = { left: 5, nextIn: 0, unlimited: true };

/**
 * An app that was opened before 29 December 2026 still draws the tree and the coins, and one from before the evening of that day
 * the hearts. Both would break without these numbers at the end of a lesson. They can go in January, with api/hearts
 */
const FOR_OLD_APPS = {
  garden: {
    species: "apple",
    chosen: "apple",
    growth: 1,
    hydration: 100,
    nutrition: 100,
    health: 100,
    fruit: 100,
    basket: 0,
    supplies: { water: 0, food: 0, medicine: 0 },
    chests: 0,
    harvests: 0,
  },
  coins: 0,
  myClass: null,
  hearts: OLD_HEARTS,
};
const OLD_RESULTS = { stage: 0, harvests: 0, purchases: 0 };

/** SQL for whether somebody (users u) is a native speaker, and whether there is something new in one of the talks */
const TALKS = `${IS_SPEAKER} AS isSpeaker,
  EXISTS (SELECT 1 FROM talks WHERE studentId = u.id AND studentSeen < lastId) OR EXISTS (SELECT 1 FROM talks WHERE speakerId = u.id AND speakerSeen < lastId) AS hasTalkNews`;

export async function getGameState(userId: string): Promise<GameState> {
  const db = d1();
  // Before the rest, because a duel that has just ended can bring a shield
  const [premium, duels] = await Promise.all([getPremium(userId), getDuels(userId)]);
  const isPremium = premium !== null;
  const [progress, intro, story, channel, newYear, [mistakes, seen, levels]] = await Promise.all([
    getProgress(userId),
    getIntro(userId),
    getStoryTask(userId),
    getChannelTask(userId),
    isNewYear(),
    db.batch([
      db.prepare("SELECT item FROM mistakes WHERE userId = ? ORDER BY createdAt, item").bind(userId),
      db.prepare("SELECT reward FROM rewards_seen WHERE userId = ?").bind(userId),
      db
        .prepare(`SELECT englishLevel AS level, startLevel, role, EXISTS (SELECT 1 FROM collectibles WHERE userId = u.id) AS hasThings, ${TALKS} FROM users u WHERE id = ?`)
        .bind(userId),
    ]),
  ]);
  await saveShields(userId, progress.newlyUsed);
  const seenRewards = (seen.results as { reward: string }[]).map((r) => r.reward);
  const { level, startLevel, role, ...is } = levels.results[0] as Pick<GameState, "level" | "startLevel"> & Pick<User, "role"> & Record<"hasThings" | "isSpeaker" | "hasTalkNews", number>;
  const isSpeaker = is.isSpeaker === 1;
  const hasTalks = await opensTalks({ id: userId, role }, premium);
  const { current } = findPlace({ courseDone: progress.state.courseDone, startLevel });
  return {
    ...progress.state,
    level: level === null ? null : Math.max(level, current ? levelOf(current) : LEVELS.length - 1),
    startLevel,
    bonusXp: getTodaysBonus(progress, isPremium),
    story: story?.state ?? null,
    storyXp: story?.xp ?? 0,
    channel,
    duels,
    isNewYear: newYear,
    premiumUntil: premium?.until ?? null,
    premiumGiver: premium && !premium.isPaid ? premium.giver : null,
    hasTalks,
    isSpeaker,
    hasTalkNews: is.hasTalkNews === 1 && (hasTalks || isSpeaker),
    intro: isSpeaker || intro?.kind === "news" ? null : intro,
    hasNews: !isSpeaker && intro?.kind === "news",
    mistakes: (mistakes.results as { item: string }[]).map((r) => r.item),
    hasThings: is.hasThings === 1,
    seenRewards,
    ...FOR_OLD_APPS,
    results: { ...toResults(progress, seenRewards, isPremium), ...OLD_RESULTS },
  };
}
