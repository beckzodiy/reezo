import { addDays, getWeekday, tashkentDay } from "./time";

/** Of the ranking: from Monday, from the first of the month, or everything */
export const PERIODS = ["week", "month", "all"] as const;
export type Period = (typeof PERIODS)[number];

/** The first day of the one that is running, or "" for everything */
export function getStart(period: Period): string {
  const today = tashkentDay();
  if (period === "week") return addDays(today, -getWeekday(today));
  return period === "month" ? `${today.slice(0, 7)}-01` : "";
}
