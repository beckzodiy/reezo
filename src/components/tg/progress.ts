import type { GameState, TgLesson } from "./types";

/** Level n takes n × 100 XP, so the tree grows quickly at first and slower later. */
export function getLevel(xp: number) {
  let level = 1;
  let current = xp;
  while (current >= level * 100) {
    current -= level * 100;
    level++;
  }
  return { level, current, needed: level * 100 };
}

export const formatXp = (xp: number) =>
  xp >= 10000 ? `${(xp / 1000).toFixed(1)}K` : String(xp);

export interface Reward {
  id: string;
  name: string;
  goal: string;
  current: number;
  target: number;
}

export function getRewards(game: GameState, lessons: TgLesson[]): Reward[] {
  const completed = game.courseDone.length + lessons.filter((l) => l.isCompleted).length;
  return [
    { id: "roses", name: "Atirgullar", goal: "Birinchi darsni yakunlang", current: completed, target: 1 },
    { id: "gem", name: "Olmos", goal: "7 kun ketma-ket bonus oling", current: Math.min(7, game.bestStreak), target: 7 },
    { id: "crown", name: "Oltin toj", goal: "1000 XP to'plang", current: game.xp, target: 1000 },
    { id: "car", name: "Orzu mashinasi", goal: "5000 XP to'plang", current: game.xp, target: 5000 },
    { id: "trophy", name: "Premium kubok", goal: "Premium obunani oling", current: game.premiumUntil ? 1 : 0, target: 1 },
  ];
}

export const isUnlocked = (r: Reward) => r.current >= r.target;
