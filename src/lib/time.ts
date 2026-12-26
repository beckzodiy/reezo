const HOUR_MS = 60 * 60 * 1000;

/** The time in Tashkent (UTC+5, no daylight saving), to be read with the UTC methods */
const tashkentTime = () => new Date(Date.now() + 5 * HOUR_MS);

export const tashkentHour = () => tashkentTime().getUTCHours();

/** The bot writes at any time, but at night it does not ring */
export const isNight = () => tashkentHour() < 8 || tashkentHour() >= 21;

/** YYYY-MM-DD in Tashkent */
export const tashkentDay = (offsetDays = 0) => addDays(tashkentTime().toISOString().slice(0, 10), offsetDays);

/** When today has begun in Tashkent, in milliseconds */
export const tashkentMidnight = () => Date.parse(`${tashkentDay()}T00:00:00+05:00`);

export const addDays = (day: string, days: number) =>
  new Date(Date.parse(day) + days * 24 * HOUR_MS).toISOString().slice(0, 10);

/** 0 for Monday, 6 for Sunday */
export const getWeekday = (day: string) => (new Date(day).getUTCDay() + 6) % 7;
