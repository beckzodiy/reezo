// Shared by the server and the Mini App, so keep it free of server imports.

/** Price of 30 days of Premium in Telegram Stars. */
export const PREMIUM_STARS = 99;
/** About what so many Stars cost in Uzbekistan. Telegram itself sells them, at its own price */
export const PREMIUM_PRICE = "24 900 so'm";

/** The only subscription period Telegram allows: 30 days. */
export const PREMIUM_PERIOD_SECONDS = 2592000;

/** The daily bonus grows with the streak: 100 XP, and so much more for every day in a row, also the first one */
const BONUS_XP = 100;
export const BONUS_STEP = 0.5;
/** With Premium the bonus is twice as large, and so it also grows twice as fast: 201, 202, 203 … */
const PREMIUM_TIMES = 2;
export const PREMIUM_BONUS_STEP = BONUS_STEP * PREMIUM_TIMES;
/** `day` is 1 on the first day of a streak */
export const getBonusXp = (day: number, isPremium: boolean) => (BONUS_XP + day * BONUS_STEP) * (isPremium ? PREMIUM_TIMES : 1);

/** What a student can give to another one: days of Premium, and their price in Telegram Stars. It does not renew itself */
export const STUDENT_GIFTS = [
  // As much for a day as in a whole month: 23.1
  { days: 7, stars: Math.round((PREMIUM_STARS * 7) / 30) },
  { days: 30, stars: PREMIUM_STARS },
] as const;
/** Only those who have one of so many places in the ranking can get it */
export const GIFT_PLACES = 10;

// What an admin can give to a student

/** Days of Premium */
export const GIFT_DAYS = [7, 30, 90, 365] as const;
export const GIVER_LENGTH = 40;
export const GIFT_MESSAGE_LENGTH = 120;
