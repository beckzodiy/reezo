// How every kind of tree looks: its shape, its bark and its leaves
import type { Species } from "@/lib/garden";
import type { LeafLook } from "./foliage";
import { round, type Habit } from "./plant";

export type TreeSpecies = Exclude<Species, "sunflower">;

interface Kind {
  habit: Habit;
  bark: string;
  leaf: LeafLook;
  seed: number;
}

const LEAF: LeafLook = {
  count: 6,
  half: 0.38,
  from: 0.24,
  to: 0.68,
  gap: 1.15,
  hang: 0.1,
  fold: 0.32,
  curl: 0.16,
  gloss: 0.6,
  tint: [0.78, 0.8, 0.66],
  young: [1.12, 1.06, 0.66],
};

const HABIT: Habit = {
  height: 3.95,
  width: 1.78,
  base: 0.3,
  outline: round(0.42, 0.22, 2.2),
  lumps: 0.16,
  stems: 1,
  limbs: 8,
  twigs: 7,
  shoots: 6,
  trunk: 0.62,
  fork: [0.42, 0.98],
  girth: 0.17,
  angle: [1.25, 0.5],
  rise: 0.35,
  droop: 0.12,
  crook: 0.5,
  leaf: 0.165,
};

export const TREES: Record<TreeSpecies, Kind> = {
  // Broad and round on a short trunk
  apple: { habit: HABIT, bark: "apple", leaf: LEAF, seed: 7 },
  // Tall, with limbs that rise steeply and leaves that hang
  cherry: {
    habit: { ...HABIT, height: 4.5, width: 1.5, base: 0.27, outline: round(0.36, 0.2, 1.8), limbs: 10, trunk: 0.9, fork: [0.28, 0.98], angle: [0.92, 0.4], rise: 0.6, droop: 0.2, crook: 0.2, girth: 0.15, leaf: 0.215 },
    bark: "cherry",
    leaf: { ...LEAF, half: 0.27, from: 0.26, to: 0.7, hang: 0.55, curl: 0.24, tint: [0.62, 0.72, 0.62], young: [1.25, 0.95, 0.6], gloss: 0.8 },
    seed: 21,
  },
  // A bush with several stems and small shiny leaves
  pomegranate: {
    habit: { ...HABIT, height: 3.15, width: 1.5, base: 0.1, outline: round(0.52, 0.3, 2), lumps: 0.24, stems: 4, limbs: 4, twigs: 4, shoots: 5, trunk: 0.85, fork: [0.24, 0.98], angle: [0.9, 0.45], rise: 0.1, droop: 0.05, crook: 0.6, girth: 0.085, leaf: 0.155 },
    bark: "pomegranate",
    leaf: { ...LEAF, count: 7, half: 0.15, from: 0.3, to: 0.7, gap: 1.5, fold: 0.22, tint: [0.42, 0.55, 0.4], young: [1.05, 0.62, 0.35], gloss: 1.5 },
    seed: 5,
  },
  // Low and wide like an umbrella
  apricot: {
    habit: { ...HABIT, height: 3.6, width: 1.9, base: 0.38, outline: round(0.5, 0.12, 3.6), lumps: 0.12, limbs: 7, twigs: 7, trunk: 0.55, fork: [0.5, 0.98], angle: [1.1, 0.7], rise: 0.05, droop: 0.24, crook: 0.36, girth: 0.18, leaf: 0.195 },
    bark: "apricot",
    leaf: { ...LEAF, count: 5, half: 0.37, from: 0.16, to: 0.6, hang: 0.42, fold: 0.26, tint: [0.5, 0.62, 0.42], young: [1.15, 0.85, 0.5], gloss: 0.7 },
    seed: 33,
  },
  // An open cup with long narrow leaves
  peach: {
    habit: { ...HABIT, height: 3.35, width: 1.7, base: 0.26, outline: round(0.68, 0.06, 2.6), lumps: 0.2, limbs: 6, twigs: 7, trunk: 0.4, fork: [0.6, 1], angle: [0.95, 0.75], rise: 0.45, droop: 0.3, crook: 0.3, girth: 0.16, leaf: 0.27 },
    bark: "peach",
    leaf: { ...LEAF, count: 6, half: 0.14, from: 0.28, to: 0.7, gap: 0.85, hang: 0.75, fold: 0.5, curl: 0.42, tint: [0.75, 0.98, 0.55], young: [1.3, 1.35, 0.7], gloss: 0.7 },
    seed: 12,
  },
  // Slender like a flame, all limbs point up
  pear: {
    habit: { ...HABIT, height: 4.75, width: 1.2, base: 0.2, outline: (u) => Math.pow(Math.max(0, 1 - u), 0.72) * Math.min(1, 0.55 + u * 3), lumps: 0.14, limbs: 13, twigs: 4, trunk: 0.95, fork: [0.2, 0.98], angle: [0.8, 0.35], rise: 0.75, droop: 0.02, crook: 0.25, girth: 0.15, leaf: 0.18 },
    bark: "pear",
    leaf: { ...LEAF, half: 0.31, from: 0.26, to: 0.62, hang: 0.18, tint: [0.62, 0.72, 0.62], young: [1.05, 1.1, 0.7], gloss: 1.3 },
    seed: 41,
  },
  // Uneven and airy, with some long shoots
  lemon: {
    habit: { ...HABIT, height: 3.5, width: 1.45, base: 0.2, outline: round(0.45, 0.25, 2), lumps: 0.42, limbs: 8, twigs: 5, trunk: 0.6, fork: [0.3, 0.98], angle: [1.05, 0.4], rise: 0.5, droop: 0.02, crook: 0.4, girth: 0.12, leaf: 0.235 },
    bark: "citrus",
    leaf: { ...LEAF, count: 5, half: 0.25, from: 0.3, to: 0.72, hang: 0.12, fold: 0.42, tint: [0.42, 0.6, 0.3], young: [1.1, 1.15, 0.5], gloss: 1.9 },
    seed: 52,
  },
  // A dense, low ball
  mandarin: {
    habit: { ...HABIT, height: 3.05, width: 1.58, base: 0.14, outline: round(0.42, 0.35, 2.4), lumps: 0.1, limbs: 9, twigs: 6, trunk: 0.55, fork: [0.3, 0.98], angle: [1.2, 0.4], rise: 0.3, droop: 0.08, crook: 0.35, girth: 0.13, leaf: 0.19 },
    bark: "citrus",
    leaf: { ...LEAF, half: 0.22, from: 0.3, to: 0.72, hang: 0.1, fold: 0.36, tint: [0.42, 0.55, 0.42], young: [0.95, 1.05, 0.55], gloss: 1.8 },
    seed: 64,
  },
};
