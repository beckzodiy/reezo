// Students bring their friends. Shared by the server and the Mini App, so keep it free of server imports.

/** So many new students bring Premium for so many days, and every further ones as many again */
export const FRIENDS_PER_GIFT = 7;
export const DAYS_PER_GIFT = 7;

/** t.me/<bot>?startapp=i_<public id> opens the Mini App and tells who has sent the new student */
export const INVITE_PARAM = "i_";

export interface Referrals {
  /** What the student sends to friends */
  link: string;
  /** New students who have come through it */
  count: number;
  /** The last ones of them, the newest first */
  friends: {
    /** Opens the profile, see /api/students. Null if the friend does not want that */
    publicId: string | null;
    /** First name only, and the picture if it is shown to others */
    name: string;
    photoUrl: string | null;
  }[];
}
