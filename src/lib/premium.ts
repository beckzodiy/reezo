// Shared by the server and the Mini App, so keep it free of server imports.

/** Price of 30 days of Premium in Telegram Stars. */
export const PREMIUM_STARS = 75;

/** The only subscription period Telegram allows: 30 days. */
export const PREMIUM_PERIOD_SECONDS = 2592000;

export const BONUS_XP = 100;
export const PREMIUM_BONUS_XP = 200;

// What an admin can give to a student

/** Days of Premium */
export const GIFT_DAYS = [7, 30, 90, 365] as const;
export const GIVER_LENGTH = 40;
export const GIFT_MESSAGE_LENGTH = 120;
