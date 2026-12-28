// The test copy has no server and no database. This answers the same requests on the phone itself, with made-up students.

import { COURSE, COURSE_LESSONS } from "@/lib/course";
import { isPastStart, levelOf } from "@/lib/coursePlace";
import type { GameState } from "@/lib/game";
import { FULL_HEARTS, toHearts } from "@/lib/hearts";
import type { Period } from "@/lib/periods";
import { getBonusXp } from "@/lib/premium";
import type { MyProfile } from "@/lib/profile";
import type { Rating, RatingEntry } from "@/lib/rating";
import { getWeekday, tashkentDay } from "@/lib/time";
import { getXp, MISTAKES_PER_DAY, XP, type Learning } from "@/lib/xp";
import type { Send } from "@/components/tg/useApi";

export const NOT_HERE = "Bu test nusxa. Bu tugma hali ishlamaydi.";

interface Saved {
  done: string[];
  exercises: string[];
  scores: Record<string, number>;
  mistakes: string[];
  mistakesDone: number;
  decks: string[];
  level: number;
  startLevel: number | null;
  /** XP from before the test, and what has come since */
  xp: number;
  won: number;
  todayXp: number;
  lessonsThisWeek: number;
  bonusClaimed: boolean;
  goal: MyProfile["goal"];
}

/** How far the made-up student is at the start */
const START: Saved = {
  done: COURSE_LESSONS.slice(0, 7).map(({ id }) => id),
  exercises: ["reading-1", "listening-1", "listening-2"],
  scores: {},
  mistakes: [],
  mistakesDone: 0,
  decks: [],
  level: 0,
  startLevel: null,
  xp: 780,
  won: 0,
  todayXp: 30,
  lessonsThisWeek: 3,
  bonusClaimed: false,
  goal: 100,
};
const STREAK = 5;

const KEY = "qooduq-test";
let saved: Saved | null = null;
function load(): Saved {
  try {
    saved ??= { ...START, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    saved = START;
  }
  return saved!;
}
function save(changes: Partial<Saved>) {
  saved = { ...load(), ...changes };
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Then it is only kept until the page is closed
  }
}
export function startAgain() {
  saved = START;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing was kept
  }
}

const earn = (xp: number) => {
  const { won, todayXp } = load();
  save({ won: won + xp, todayXp: todayXp + xp });
};

/** Hearts are full again after every lesson, so that a test never has to wait */
let hearts = FULL_HEARTS;

function getGame(): GameState {
  const my = load();
  const weekday = getWeekday(tashkentDay());
  const xp = my.xp + my.won;
  const units = COURSE.filter(({ lessons }) => lessons.every(({ id }) => my.done.includes(id))).length;
  return {
    courseDone: my.done,
    startLevel: my.startLevel,
    xp,
    todayXp: my.todayXp,
    streak: STREAK,
    isTodayDone: true,
    calendar: Array.from({ length: 7 }, (_, day) => (day <= weekday && day > weekday - STREAK ? "done" : null)),
    weekday,
    thisWeek: { lessons: my.lessonsThisWeek, xp: 190 + my.won, days: Math.min(STREAK, weekday + 1) },
    lastWeek: { lessons: 6, xp: 340, days: 4 },
    shields: 0,
    wasSaved: false,
    bonusClaimed: my.bonusClaimed,
    bonusXp: getBonusXp(STREAK, false),
    story: null,
    storyXp: 0,
    channel: null,
    duels: { duel: null, calls: [], sent: null },
    myClass: null,
    isNewYear: false,
    premiumUntil: null,
    premiumGiver: null,
    intro: null,
    level: my.level,
    exercisesDone: my.exercises,
    scores: my.scores,
    mistakes: my.mistakes,
    mistakesXp: my.mistakesDone < MISTAKES_PER_DAY ? XP.mistakes : 0,
    decksToday: my.decks,
    hearts: toHearts(hearts, Date.now(), false),
    // The players ask for these two. They never change here, so nothing of them is ever shown
    garden: {
      species: "apple",
      chosen: "apple",
      growth: 0,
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
    results: {
      lessons: my.done.length,
      perfect: 2 + Object.values(my.scores).filter((score) => score === 100).length,
      units,
      skills: new Set(my.exercises.map((id) => id.split("-")[0])).size,
      isExamPassed: false,
      bestStreak: STREAK,
      xp,
      stage: 0,
      harvests: 0,
      purchases: 0,
      isPremium: false,
    },
    seenRewards: [],
  };
}

function finish(id: string, score: number | undefined, mistakes: string[] = []) {
  const my = load();
  const percent = score ?? null;
  const lesson = COURSE_LESSONS.find((one) => one.id === id);
  if (lesson) {
    const isNew = !my.done.includes(id);
    const isPast = isPastStart({ courseDone: my.done, startLevel: my.startLevel }, id);
    save({
      done: isNew ? [...my.done, id] : my.done,
      startLevel: isPast ? null : my.startLevel,
      level: isNew ? Math.max(my.level, levelOf(lesson)) : my.level,
      lessonsThisWeek: my.lessonsThisWeek + 1,
    });
    earn(getXp(isNew ? "course" : "practice", percent));
  } else {
    const kind = id.split("-")[0];
    const isDeck = kind === "cards";
    const isNew = isDeck ? !my.decks.includes(id) : !my.exercises.includes(id);
    if (isDeck) save({ decks: isNew ? [...my.decks, id] : my.decks });
    else save({ exercises: isNew ? [...my.exercises, id] : my.exercises });
    earn(getXp(isNew && kind in XP ? (kind as Learning) : "practice", percent));
  }
  if (score !== undefined) save({ scores: { ...load().scores, [id]: Math.max(score, load().scores[id] ?? 0) } });
  remember(mistakes);
}

const remember = (names: string[]) => save({ mistakes: Array.from(new Set([...load().mistakes, ...names])) });

const getProfile = (): MyProfile => ({
  publicId: "test",
  name: "Test O'quvchi",
  usernames: [],
  isAdmin: false,
  canTeach: false,
  course: "Ingliz tili",
  phone: "",
  photoUrl: null,
  hasOwnPhoto: false,
  bio: "",
  showPhoto: true,
  showTree: false,
  showAwards: true,
  showThings: false,
  telegram: null,
  showTelegram: false,
  goal: load().goal,
  reminders: true,
  givers: [],
  badge: "seal-check",
  emoji: null,
  color: null,
  pattern: null,
});

const OTHERS = ["Madina", "Sardor", "Nilufar", "Jasur", "Dilnoza", "Bekzod", "Aziza", "Temur", "Malika", "Islom", "Zarina", "Otabek"];
const TIMES: Record<Period, number> = { week: 1, month: 3, all: 6 };

function getRating(period: Period): Rating {
  const { won, xp } = load();
  const mine = { week: 190, month: 520, all: xp }[period] + won;
  const all = [
    ...OTHERS.map((name, i) => ({ name: `${name} (demo)`, xp: (460 - i * 37) * TIMES[period], isMe: false })),
    { name: "Test O'quvchi", xp: mine, isMe: true },
  ].sort((a, b) => b.xp - a.xp);
  const top = all.map((one, i): RatingEntry => ({ ...one, place: i + 1, publicId: null, username: null, photoUrl: null, badge: null, moved: null }));
  const at = top.findIndex(({ isMe }) => isMe);
  return { top, count: top.length, me: { ...top[at], nextXp: at ? top[at - 1].xp : null } };
}

function answer(path: string, method: string, body: Record<string, unknown>): unknown {
  const { pathname, searchParams } = new URL(path, "https://test");
  switch (`${method} ${pathname}`) {
    case "GET /api/game":
      hearts = FULL_HEARTS;
      return getGame();
    case "POST /api/game":
      if (body.action === "level") save({ level: body.level as number, ...(body.isStart ? { startLevel: body.level as number } : {}) });
      else if (!body.action && !load().bonusClaimed) {
        // Like the real one, the bonus does not count for the goal of the day
        save({ bonusClaimed: true, won: load().won + getBonusXp(STREAK, false) });
      }
      return getGame();
    case "POST /api/course":
      finish(body.lessonId as string, body.score as number | undefined, body.mistakes as string[] | undefined);
      return getGame();
    case "PUT /api/mistakes":
      remember(body.mistakes as string[]);
      return {};
    case "POST /api/mistakes": {
      const my = load();
      if (my.mistakesDone < MISTAKES_PER_DAY) earn(getXp("mistakes", body.score as number));
      save({ mistakes: my.mistakes.filter((name) => !(body.solved as string[]).includes(name)), mistakesDone: my.mistakesDone + 1 });
      return getGame();
    }
    case "POST /api/hearts":
      hearts = { count: Math.max(0, hearts.count - 1), since: Date.now() };
      return toHearts(hearts, Date.now(), false);
    case "GET /api/profile":
      return { profile: getProfile() };
    case "PATCH /api/profile":
      if (typeof body.goal === "number") save({ goal: body.goal as MyProfile["goal"] });
      return { profile: getProfile() };
    case "GET /api/rating":
      return getRating((searchParams.get("period") ?? "week") as Period);
  }
  throw new Error(NOT_HERE);
}

/** Takes the place of `request` in useApi.ts. Nothing ever leaves the phone */
export const send = (async (path: string, method = "GET", body: object = {}) => {
  await new Promise((resolve) => setTimeout(resolve, 150));
  return answer(path, method, body as Record<string, unknown>);
}) as Send;
