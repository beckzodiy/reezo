/** YYYY-MM-DD in Tashkent (UTC+5, no daylight saving). */
export function tashkentDay(offsetDays = 0): string {
  const hours = 5 + offsetDays * 24;
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString().slice(0, 10);
}
