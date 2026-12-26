// The garden of the life tree: how lessons, care and time change it, and what a harvest is worth.
// Shared by the server and the Mini App, so keep it free of server imports.

import type { Learning } from "./xp";

export const SPECIES = ["apple", "cherry", "pomegranate", "apricot", "peach", "pear", "lemon", "mandarin", "sunflower"] as const;
export type Species = (typeof SPECIES)[number];
/** The tree that everybody has. All others need Premium. */
export const FREE_SPECIES: Species = "apple";

export const SUPPLIES = ["water", "food", "medicine"] as const;
export type Supply = (typeof SUPPLIES)[number];
export type Supplies = Record<Supply, number>;

/** Fruits on a full tree, and what a full basket of them brings in QCOIN */
export const HARVEST: Record<Species, { fruits: number; price: number }> = {
  apple: { fruits: 28, price: 10 },
  cherry: { fruits: 40, price: 12 },
  pomegranate: { fruits: 18, price: 12 },
  apricot: { fruits: 34, price: 12 },
  peach: { fruits: 24, price: 12 },
  pear: { fruits: 26, price: 12 },
  lemon: { fruits: 28, price: 12 },
  mandarin: { fruits: 40, price: 12 },
  sunflower: { fruits: 60, price: 12 },
};

/** Everything that decides how fast the garden changes. Values of the tree go from 0 to 100. */
export const RULES = {
  growth: {
    /** Points for everything that can be finished */
    points: {
      lesson: 1,
      course: 1,
      practice: 0.5,
      mistakes: 0.5,
      cards: 0.5,
      reading: 1,
      listening: 1,
      writing: 1,
      speaking: 1,
      film: 1,
      exam: 2,
      ielts: 2,
    } satisfies Record<Learning, number>,
    /** More for the first lesson of a day, if there was one on the day before too */
    habit: 0.5,
    /** A tree needs days to grow, not hours */
    perDay: 4,
    /** Points at which the seven stages start */
    stages: [0, 2, 6, 11, 17, 19, 24],
    /** After a harvest the tree flowers again */
    afterHarvest: 17,
    /** How much of the points a tree in this condition can use */
    factor: { healthy: 1, attention: 0.7, unhealthy: 0.35, severe: 0, dormant: 0 },
    /** Good soil lets it grow faster */
    fed: { from: 60, factor: 1.2 },
  },
  /** Lost in one day */
  thirst: 10,
  hunger: 5,
  /** Change of the health in one day */
  health: {
    recovery: 12,
    /** Below this much water the tree suffers, the more the drier it is */
    dryBelow: 30,
    decline: [4, 12],
    /** Without food it gets no better than this */
    hungryBelow: 15,
    hungryMax: 70,
  },
  fruit: { dryBelow: 15, sickBelow: 35, decline: 20, recovery: 12 },
  /** Hours until all ripe fruits lie in the basket */
  basketHours: 6,
  care: {
    /** What one portion does, and up to which value it is useful */
    water: { gives: 45, until: 85 },
    food: { gives: 45, until: 80 },
    medicine: { gives: 35, until: 76 },
  },
  start: { hydration: 80, nutrition: 70, supplies: { water: 2, food: 1, medicine: 0 } },
  chests: {
    /** One of this many finished things brings a chest */
    oneIn: 10,
    /** Chances before the needs of the tree are looked at */
    weights: { water: 60, food: 28, medicine: 12 },
    /** The warehouse holds this many of each */
    room: 12,
  },
} as const;

// ─── The tree ───

/** What time, care and lessons change */
export interface Tree {
  /** Points from lessons. More than the last stage needs is kept for the next harvest. */
  growth: number;
  /** From 0 to 100 */
  hydration: number;
  nutrition: number;
  health: number;
  /** Condition of the fruits */
  fruit: number;
  /** Share of the ripe fruits that lies in the basket, from 0 to 1 */
  basket: number;
}

export type Condition = "healthy" | "attention" | "unhealthy" | "severe" | "dormant";

const between = (value: number, from: number, to: number) => Math.min(to, Math.max(from, value));

export function getCondition({ health, hydration, nutrition }: Tree): Condition {
  if (health < 8) return "dormant";
  if (health < 28) return "severe";
  if (health < 52) return "unhealthy";
  if (health < 76 || hydration < RULES.health.dryBelow || nutrition < RULES.health.hungryBelow) return "attention";
  return "healthy";
}

const { stages } = RULES.growth;
const FLOWERS_FROM = stages[4];
const FRUITS_FROM = stages[5];
export const RIPE_FROM = stages[6];

/** From 0 (seedling) to 6 (ready for the harvest) */
export const getStage = ({ growth }: Pick<Tree, "growth">) => stages.filter((from) => growth >= from).length - 1;

/** How far it is on the way to the next stage, from 0 to 1 */
export function getStageProgress(tree: Tree): number {
  const stage = getStage(tree);
  if (stage === stages.length - 1) return 1;
  return (tree.growth - stages[stage]) / (stages[stage + 1] - stages[stage]);
}

export const isBasketFull = (tree: Tree) => tree.basket >= 1;

/** The numbers move in steps of half an hour */
const STEP_MS = 30 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
/** After four months without the app nothing can change any more */
const LONGEST_MS = 120 * DAY_MS;

/** Lets time pass for a tree */
export function age(tree: Tree, ms: number): Tree {
  const t = { ...tree };
  for (let left = between(ms, 0, LONGEST_MS); left > 0; left -= STEP_MS) {
    const days = Math.min(left, STEP_MS) / DAY_MS;
    t.hydration = Math.max(0, t.hydration - RULES.thirst * days);
    t.nutrition = Math.max(0, t.nutrition - RULES.hunger * days);

    const { recovery, dryBelow, decline, hungryBelow, hungryMax } = RULES.health;
    if (t.hydration < dryBelow) {
      const dry = 1 - t.hydration / dryBelow;
      t.health = Math.max(0, t.health - (decline[0] + (decline[1] - decline[0]) * dry) * days);
    } else {
      const best = t.nutrition < hungryBelow ? hungryMax : 100;
      t.health = t.health > best ? Math.max(best, t.health - decline[0] * days) : Math.min(best, t.health + recovery * days);
    }

    const suffers = t.hydration < RULES.fruit.dryBelow || t.health < RULES.fruit.sickBelow;
    if (t.growth < FRUITS_FROM) t.fruit = 100;
    else t.fruit = between(t.fruit + (suffers ? -RULES.fruit.decline : RULES.fruit.recovery) * days, 0, 100);

    // A tree that suffers keeps its fruits until it is better
    const condition = getCondition(t);
    if (t.growth >= RIPE_FROM && condition !== "severe" && condition !== "dormant") {
      t.basket = Math.min(1, t.basket + (days * 24) / RULES.basketHours);
    }
  }
  return t;
}

/** What the tree makes of the points of a lesson */
export function getGrowthFactor(tree: Tree): number {
  const { factor, fed } = RULES.growth;
  const condition = getCondition(tree);
  return factor[condition] * (condition === "healthy" && tree.nutrition >= fed.from ? fed.factor : 1);
}

/** More growth than this waits for nothing: the next harvest would be ripe at once */
const MOST_GROWTH = RIPE_FROM + (RIPE_FROM - RULES.growth.afterHarvest) - 1;

export const grow = (tree: Tree, points: number): Tree => ({ ...tree, growth: Math.min(MOST_GROWTH, tree.growth + points) });

/** The tree after its basket was sold */
export const afterHarvest = (tree: Tree): Tree => ({
  ...tree,
  growth: RULES.growth.afterHarvest + (tree.growth - RIPE_FROM),
  basket: 0,
  fruit: 100,
});

// ─── Care ───

const CARES_FOR = { water: "hydration", food: "nutrition", medicine: "health" } as const;

/** Water on wet soil, or medicine for a healthy tree, would be wasted */
export const isUseful = (tree: Tree, supply: Supply) => tree[CARES_FOR[supply]] < RULES.care[supply].until;

export function care(tree: Tree, supply: Supply): Tree {
  const key = CARES_FOR[supply];
  return { ...tree, [key]: Math.min(100, tree[key] + RULES.care[supply].gives) };
}

// ─── Chests ───

/**
 * Does the lesson with this number bring a chest? One of every ten does, and which one changes from ten to ten.
 * It is not left to chance, because then some would wait for a very long time.
 */
export function bringsChest(userId: string, number: number): boolean {
  const { oneIn } = RULES.chests;
  let mix = 2166136261; // FNV-1a
  for (const letter of `${userId} ${Math.floor(number / oneIn)}`) mix = Math.imul(mix ^ letter.charCodeAt(0), 16777619);
  return number % oneIn === ((mix ^ (mix >>> 15)) >>> 0) % oneIn;
}

/** The chance of each product, from 0 to 1. Null if there is no room left for any of them. */
export function getChances(tree: Tree, supplies: Supplies): Supplies | null {
  const { weights, room } = RULES.chests;
  // A tree without water gets it for sure
  if (tree.hydration < RULES.health.dryBelow && supplies.water === 0) return { water: 1, food: 0, medicine: 0 };
  const need = { water: tree.hydration < 45 ? 1.6 : 1, food: tree.nutrition < 40 ? 1.6 : 1, medicine: tree.health < 60 ? 2.5 : 1 };
  // The more there is of something, the rarer it gets
  const parts = SUPPLIES.map((s) => weights[s] * need[s] * Math.max(0, 1 - supplies[s] / room));
  const sum = parts[0] + parts[1] + parts[2];
  return sum > 0 ? { water: parts[0] / sum, food: parts[1] / sum, medicine: parts[2] / sum } : null;
}

/** `random` is from 0 to 1 */
export function pickSupply(chances: Supplies, random: number): Supply {
  let left = random;
  for (const s of SUPPLIES) if ((left -= chances[s]) < 0) return s;
  return "water";
}

// ─── What the app shows ───

/** The garden of one student, as the server sends it */
export interface GardenState extends Tree {
  /** The tree on the island */
  species: Species;
  /** The tree that was chosen. It differs from the one on the island if Premium has ended. */
  chosen: Species;
  supplies: Supplies;
  /** Chests that are not opened yet */
  chests: number;
  /** Baskets sold so far */
  harvests: number;
}

/** How the tree is drawn. All numbers go from 0 to 1. */
export interface TreeLook {
  species: Species;
  growth: number;
  /** Open flowers, and how far the fruits are */
  bloom: number;
  fruit: number;
  /** Share of the fruits in the basket */
  picked: number;
  health: number;
  water: number;
  /** Condition of the fruits */
  quality: number;
}

/** A line through the given points */
function along(points: [number, number][], x: number): number {
  const next = points.findIndex(([at]) => at > x);
  if (next === 0) return points[0][1];
  if (next === -1) return points[points.length - 1][1];
  const [[x0, y0], [x1, y1]] = [points[next - 1], points[next]];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}

const SIZE: [number, number][] = [[0, 0.03], [stages[1], 0.2], [stages[2], 0.45], [stages[3], 0.8], [FLOWERS_FROM, 1]];
const BLOOM: [number, number][] = [[FLOWERS_FROM - 1.5, 0], [FLOWERS_FROM, 0.6], [FLOWERS_FROM + 1, 1], [FRUITS_FROM + 0.5, 1], [FRUITS_FROM + 2, 0]];
const FRUIT: [number, number][] = [[FRUITS_FROM - 0.5, 0], [FRUITS_FROM + 0.5, 0.18], [RIPE_FROM - 0.5, 0.9], [RIPE_FROM, 1]];

export function getLook(tree: Tree, species: Species): TreeLook {
  return {
    species,
    growth: along(SIZE, tree.growth),
    bloom: along(BLOOM, tree.growth),
    fruit: along(FRUIT, tree.growth),
    picked: tree.basket,
    health: tree.health / 100,
    water: tree.hydration / 100,
    quality: tree.fruit / 100,
  };
}

/** All that is seen of a tree, also by other students */
export interface SeenTree {
  look: TreeLook;
  /** From 0 to 6 */
  stage: number;
}

export const see = (tree: Tree, species: Species): SeenTree => ({ look: getLook(tree, species), stage: getStage(tree) });

/** Points that show each stage at its best */
const MODEL_POINTS = [0.5, 3.5, 8, 14, 18, 21, RIPE_FROM];

/** A healthy tree in one of the seven stages, which shows what can become of it */
export const getModelLook = (species: Species, stage: number, basket = 0): TreeLook =>
  getLook({ hydration: 80, nutrition: 80, health: 100, fruit: 100, growth: MODEL_POINTS[stage], basket }, species);
