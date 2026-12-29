// The streak: days in a row on which a student has learned something or taken the bonus. A shield saves
// the streak on a missed day. Shared by the server and the Mini App, so keep it free of server imports.

import { addDays } from "./time";

/** What the app and the bot call a shield. The first friend, the first lesson of an invited one and a duel bring them */
export const SHIELD_NAME = "Muz qalqon";

export interface Shield {
  id: string;
  /** The day on which the student got it */
  day: string;
  /** The missed day that it has saved, or null as long as it is not used */
  usedFor: string | null;
}

/**
 * Finds shields for the days that were missed just before today, one for each. A shield cannot save a day
 * before the student had it. If there are not enough for all days, the streak is lost anyway, so none is used.
 */
export function assignShields(active: Set<string>, shields: Shield[], today: string): Shield[] {
  const saved = new Set(shields.map((s) => s.usedFor));
  const left = shields.filter((s) => !s.usedFor).sort((a, b) => a.day.localeCompare(b.day));
  const missed: string[] = [];
  let day = addDays(today, -1);
  for (; !active.has(day) && !saved.has(day); day = addDays(day, -1)) {
    missed.unshift(day);
    if (missed.length > left.length) return [];
  }
  const isEnough = missed.every((missedDay, i) => left[i].day <= missedDay);
  return isEnough ? missed.map((missedDay, i) => ({ ...left[i], usedFor: missedDay })) : [];
}

/** Days in a row up to today or yesterday. A saved day keeps the row together, but does not make it longer. */
export function countStreak(active: Set<string>, saved: Set<string>, today: string): number {
  let streak = 0;
  let day = active.has(today) ? today : addDays(today, -1);
  for (; active.has(day) || saved.has(day); day = addDays(day, -1)) if (active.has(day)) streak++;
  return streak;
}

export function countBestStreak(active: Set<string>, saved: Set<string>): number {
  const days = new Set(Array.from(active).concat(Array.from(saved)));
  let best = 0;
  let streak = 0;
  let next = "";
  for (const day of Array.from(days).sort()) {
    if (day !== next) streak = 0;
    if (active.has(day)) streak++;
    best = Math.max(best, streak);
    next = addDays(day, 1);
  }
  return best;
}
