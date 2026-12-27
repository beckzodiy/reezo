// How students present themselves, see components/tg/profile.
// Shared by the server and the Mini App, so keep it free of server imports.

import type { PublicCollectible } from "./collectibles";
import type { SeenTree } from "./garden";
import type { Goal } from "./xp";

export const NAME_LENGTH = 32; // each of the two names
export const BIO_LENGTH = 70;
/** Uploaded pictures are square JPEGs of this size in pixels */
export const PHOTO_SIZE = 320;
export const PHOTO_BYTES = 100_000;

/** The badge of everybody who has Premium and has not chosen another one */
export const DEFAULT_BADGE = "seal-check";
export const COLORS = ["blue", "aqua", "green", "peach", "rose", "slate"] as const;
export const PATTERNS = ["star", "leaf", "book-open", "moon", "tree-palm", "globe", "snowflake"] as const;

export type Color = (typeof COLORS)[number];
export type Pattern = (typeof PATTERNS)[number];

/** What Premium adds to a profile. The choice is kept, but not shown, when Premium has ended. */
export interface Look {
  badge: string;
  emoji: string | null;
  color: Color | null;
  pattern: Pattern | null;
}

export interface MyProfile extends Look {
  publicId: string;
  name: string;
  /** Without @, the main one first. They have nothing to do with Telegram */
  usernames: string[];
  isAdmin: boolean;
  /** Teachers and admins can make private tests */
  canTeach: boolean;
  course: string;
  /** Only the student sees it */
  phone: string;
  photoUrl: string | null;
  /** The picture was uploaded here, so it is not the one of Telegram */
  hasOwnPhoto: boolean;
  bio: string;
  // Whether other students see it
  showPhoto: boolean;
  showTree: boolean;
  showAwards: boolean;
  showThings: boolean;
  /** Username in Telegram, without @. Null if there is none */
  telegram: string | null;
  /** Others can open the profile in Telegram. Off until the student wants it */
  showTelegram: boolean;
  /** XP that the student wants to earn every day */
  goal: Goal;
  /** The bot writes when the student stays away */
  reminders: boolean;
  givers: Giver[];
}

/** What students can change themselves */
export type ProfileChanges = Partial<
  Look &
    Pick<MyProfile, "name" | "bio" | "showPhoto" | "showTree" | "showAwards" | "showThings" | "showTelegram" | "goal" | "reminders">
>;

/** Somebody who has given Premium to a student. For as long as the gift is, everybody sees it on that student's profile */
export interface Giver {
  publicId: string;
  /** First name only */
  name: string;
  photoUrl: string | null;
  days: number;
  /** When the name goes away, in milliseconds */
  shownUntil: number;
}

/** The profile of a student as other students see it */
export interface PublicProfile {
  /** First name only */
  name: string;
  usernames: string[];
  /** Username in Telegram, or null if the student does not show it */
  telegram: string | null;
  photoUrl: string | null;
  bio: string;
  /** Null without Premium */
  look: Look | null;
  /** Null if it is not shown, or if there is none yet */
  tree: SeenTree | null;
  /** Ids of the rewards */
  awards: string[];
  items: PublicCollectible[];
  givers: Giver[];
  /** Others can give Premium to this student, see STUDENT_GIFTS */
  takesGifts: boolean;
}

/** Other students see only the first name, which ends at the first space. This keeps two first names together. */
export const joinName = (first: string, last: string) => `${first.replace(/ /g, "\u00a0")} ${last}`.trim();

export function splitName(name: string): { first: string; last: string } {
  const [first, ...rest] = name.split(" ");
  return { first: first.replace(/\u00a0/g, " "), last: rest.join(" ") };
}

/** Telegram does not have to tell a name. Then the account gets this one */
export const NO_NAME = "O'quvchi";
/** What the bot calls a student, or an empty text if we do not know the name */
export const toFirstName = (name: string) => (name === NO_NAME ? "" : splitName(name).first);

/** Opens the profile in Telegram, and not the chat */
export const toTelegramLink = (telegram: string) => `https://t.me/${telegram}?profile`;

/** t.me/<bot>?start=u_<public id> opens the chat with a button for the profile, and with "startapp" the profile itself */
export const PROFILE_PARAM = "u_";
