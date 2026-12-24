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
  /** Stage of the tree, from 0 to 6 */
  stage: number;
  harvests: number;
  /** Things from the shop */
  purchases: number;
  isPremium: boolean;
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

/** Their pictures are in public/tg. The ids are in the database, so they must never change. */
export const REWARDS: readonly (Omit<Reward, "current"> & { count: (results: Results) => number })[] = [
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
    goal: "Daraxtingizni 2-bosqichga yetkazing",
    done: "Hayot daraxtini o'stirgan",
    target: 1,
    count: (r) => r.stage,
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
    goal: "Birinchi hosilni soting",
    done: "Birinchi hosilini sotgan",
    target: 1,
    count: (r) => r.harvests,
  },
  {
    id: "bag",
    name: "Birinchi xarid",
    goal: "Marketdan biror narsa oling",
    done: "Marketdan birinchi buyumini olgan",
    target: 1,
    count: (r) => r.purchases,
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

export const listRewards = (results: Results): Reward[] =>
  REWARDS.map(({ count, ...reward }) => ({ ...reward, current: Math.min(reward.target, count(results)) }));

export const isUnlocked = (r: Reward) => r.current >= r.target;
