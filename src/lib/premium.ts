// Shared by the server and the Mini App, so keep it free of server imports.

/** Price of 30 days of Premium in Telegram Stars. */
export const PREMIUM_STARS = 75;

/** The only subscription period Telegram allows: 30 days. */
export const PREMIUM_PERIOD_SECONDS = 2592000;

export const BONUS_XP = 100;
export const PREMIUM_BONUS_XP = 200;

/** What a student can give to another one: days of Premium, and their price in Telegram Stars. It does not renew itself */
export const STUDENT_GIFTS = [
  { days: 7, stars: 7 },
  { days: 30, stars: 30 },
] as const;
/** Only those who have one of so many places in the ranking can get it */
export const GIFT_PLACES = 10;

// What an admin can give to a student

/** Days of Premium */
export const GIFT_DAYS = [7, 30, 90, 365] as const;
export const GIVER_LENGTH = 40;
export const GIFT_MESSAGE_LENGTH = 120;
