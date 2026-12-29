// The rewards for learning. Shared by the server and the Mini App, so keep it free of server imports.

import { EXAM_PASS } from "./xp";

/** What the rewards depend on */
export interface Results {
  /** Finished lessons of the course and videos */
  lessons: number;
  /** Lessons of the course without a mistake */
  perfect: number;
  /** Finished units of the course */
  units: number;
  /** How many of the four skills have been practiced */
  skills: number;
  isExamPassed: boolean;
  bestStreak: number;
  xp: number;
  isPremium: boolean;
  /** Ids of the rewards that nobody can get any more, but this student has */
  kept: string[];
}

export interface Reward {
  id: string;
  name: string;
  /** What to do for it */
  goal: string;
  /** What has been done for it, for the profile */
  done: string;
  target: number;
  current: number;
}

/** The tree and the shop went away on 29 December 2026. Their rewards are only shown to those who have them */
const RETIRED = { isRetired: true, goal: "", target: 1 } as const;

/** Their pictures are in public/tg. The ids are in the database, so they must never change. */
export const REWARDS: readonly (Omit<Reward, "current"> & { count: (results: Results) => number; isRetired?: true })[] = [
  {
    id: "roses",
    name: "Atirgullar",
    goal: "Birinchi darsni yakunlang",
    done: "Birinchi darsni yakunlagan",
    target: 1,
    count: (r) => r.lessons,
  },
  {
    id: "target",
    name: "Aniq nishon",
    goal: "Kursdagi bitta darsni xatosiz tugating",
    done: "Darsni xatosiz tugatgan",
    target: 1,
    count: (r) => r.perfect,
  },
  {
    id: "sprout",
    name: "Yashil barg",
    ...RETIRED,
    done: "Hayot daraxtini o'stirgan",
    count: (r) => +r.kept.includes("sprout"),
  },
  {
    id: "flag",
    name: "Birinchi cho'qqi",
    goal: "Kursning bitta bo'limini yakunlang",
    done: "Kursning birinchi bo'limini yakunlagan",
    target: 1,
    count: (r) => r.units,
  },
  {
    id: "compass",
    name: "Kashfiyotchi",
    goal: "To'rt xil mashqning har biridan bittadan bajaring",
    done: "To'rt xil mashqni ham sinab ko'rgan",
    target: 4,
    count: (r) => r.skills,
  },
  {
    id: "gem",
    name: "Olmos",
    goal: "7 kun ketma-ket o'rganing",
    done: "7 kun ketma-ket o'rgangan",
    target: 7,
    count: (r) => r.bestStreak,
  },
  {
    id: "crown",
    name: "Oltin toj",
    goal: "1000 XP to'plang",
    done: "1000 XP to'plagan",
    target: 1000,
    count: (r) => r.xp,
  },
  {
    id: "harvest",
    name: "Usta bog'bon",
    ...RETIRED,
    done: "Birinchi hosilini sotgan",
    count: (r) => +r.kept.includes("harvest"),
  },
  {
    id: "bag",
    name: "Birinchi xarid",
    ...RETIRED,
    done: "Marketdan birinchi buyumini olgan",
    count: (r) => +r.kept.includes("bag"),
  },
  {
    id: "diploma",
    name: "Diplom",
    goal: `To'liq sinovdan kamida ${EXAM_PASS}% oling`,
    done: "To'liq sinovdan o'tgan",
    target: 1,
    count: (r) => (r.isExamPassed ? 1 : 0),
  },
  {
    id: "car",
    name: "Orzu mashinasi",
    goal: "5000 XP to'plang",
    done: "5000 XP to'plagan",
    target: 5000,
    count: (r) => r.xp,
  },
  {
    id: "flame",
    name: "So'nmas olov",
    goal: "30 kun ketma-ket o'rganing",
    done: "30 kun ketma-ket o'rgangan",
    target: 30,
    count: (r) => r.bestStreak,
  },
  {
    id: "trophy",
    name: "Premium kubok",
    goal: "Premium obunani oling",
    done: "Premium obunasi bor",
    target: 1,
    count: (r) => (r.isPremium ? 1 : 0),
  },
];

export const isUnlocked = (r: Reward) => r.current >= r.target;

export const listRewards = (results: Results): Reward[] =>
  REWARDS.flatMap(({ count, isRetired, ...rest }) => {
    const reward = { ...rest, current: Math.min(rest.target, count(results)) };
    return isRetired && !isUnlocked(reward) ? [] : [reward];
  });

/** SQL for the ones among the rewards of a student that nobody can get any more */
export const IS_RETIRED = `reward IN (${REWARDS.filter((r) => r.isRetired)
  .map(({ id }) => `'${id}'`)
  .join(", ")})`;
