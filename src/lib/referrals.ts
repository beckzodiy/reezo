// Students bring their friends. Shared by the server and the Mini App, so keep it free of server imports.

/** So many new students bring Premium for so many days, and every further ones as many again */
export const FRIENDS_PER_GIFT = 7;
export const DAYS_PER_GIFT = 7;
/**
 * What the first friends bring before that, so that nobody has to wait for seven. The first one brings no Premium, because that
 * would open the mock exam, which takes two friends (MOCK_FRIENDS)
 */
export const FIRST_FRIEND_COINS = 10;
export const EARLY_GIFT = { friends: 3, days: 3 };

/**
 * QCOIN for the friend, after the first lesson. The database gives them by itself, so this has to be changed in the trigger of
 * migrations/0027_invite_gifts.sql as well
 */
export const WELCOME_COINS = 10;

/**
 * One of so many XP that a friend earns is given to whoever has brought the friend, which is 14.29 percent. The friend loses
 * nothing. migrations/0019_friend_xp.sql adds them up, so it has to be changed there as well
 */
export const FRIEND_XP_PART = 7;

/**
 * t.me/<bot>?start=i_<public id> opens the chat with the bot and tells who has sent the new student. Older links open the Mini
 * App at once, with "startapp"
 */
export const INVITE_PARAM = "i_";

export interface Referrals {
  /** What the student sends to friends */
  link: string;
  /** New students who have come through it */
  count: number;
  /** XP that they have brought until now */
  xp: number;
  /** A gift has just come, so the app has to ask for the coins and Premium again */
  hasNews: boolean;
  /** The last ones of them, the newest first */
  friends: {
    /** Opens the profile, see /api/students */
    publicId: string;
    /** First name only, and the picture if it is shown to others */
    name: string;
    photoUrl: string | null;
  }[];
}
