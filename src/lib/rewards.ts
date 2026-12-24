// The rewards for learning. Shared by the server and the Mini App, so keep it free of server imports.

/** What the rewards depend on */
export interface Results {
  /** Finished lessons, of the course and videos */
  lessons: number;
  bestStreak: number;
  xp: number;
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
    id: "gem",
    name: "Olmos",
    goal: "7 kun ketma-ket bonus oling",
    done: "7 kun ketma-ket bonus olgan",
    target: 7,
    count: (r) => Math.min(7, r.bestStreak),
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
    id: "car",
    name: "Orzu mashinasi",
    goal: "5000 XP to'plang",
    done: "5000 XP to'plagan",
    target: 5000,
    count: (r) => r.xp,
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
  REWARDS.map(({ count, ...reward }) => ({ ...reward, current: count(results) }));

export const isUnlocked = (r: Reward) => r.current >= r.target;
