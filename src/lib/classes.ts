// Classes compete every week. Shared by the server and the Mini App, so keep it free of server imports.

/** A class takes part in a week as soon as so many of its students have learned something */
export const CLASS_LEAST = 5;
export const CLASS_MOST = 50;
/** QCOIN for everybody in the best class of a week */
export const CLASS_PRIZE = 20;
/** Whoever has given less XP than that gets none, so that nobody wins by doing nothing */
export const CLASS_PRIZE_LEAST = 300;
export const CLASS_NAME = { min: 2, max: 24 };
/** So many classes can be founded by one student in one day */
export const CLASSES_PER_DAY = 3;
/** So many classes are listed */
export const SHOWN_CLASSES = 10;

/**
 * t.me/<bot>?start=c_<id of the class>_<public id of who has sent it> opens the chat with the bot, and its button the class.
 * Everybody in a class sends their own link, because whoever comes through it counts as their friend
 */
export const CLASS_PARAM = "c_";
export const toClassParam = (id: string, publicId: string) => `${CLASS_PARAM}${id}_${publicId}`;
export function readClassParam(param: string | undefined): { id: string; publicId: string | undefined } | null {
  const match = param?.match(/^c_([0-9a-f]{16})(?:_([\w-]+))?$/);
  return match ? { id: match[1], publicId: match[2] } : null;
}

/** On the first page */
export interface MyClass {
  name: string;
  /** This week, all students together */
  xp: number;
  members: number;
}

export interface Classmate {
  publicId: string;
  /** First name only, and the picture if it is shown to others */
  name: string;
  photoUrl: string | null;
  /** This week */
  xp: number;
  isMe: boolean;
  /** Looks after the class, and can take others out of it */
  isHead: boolean;
}

export interface RankedClass {
  id: string;
  name: string;
  place: number;
  xp: number;
  members: number;
}

export interface ClassState {
  mine:
    | (MyClass & {
        id: string;
        /** Null until enough of its students have learned this week */
        place: number | null;
        /** How many have learned this week */
        learners: number;
        /** Those with the most XP first */
        classmates: Classmate[];
      })
    | null;
  /** The best ones of this week */
  best: RankedClass[];
  /** The best one of last week */
  winner: { name: string; xp: number } | null;
  /** Milliseconds until the week is over */
  endsIn: number;
}

/** The class behind a link */
export interface LinkedClass {
  id: string;
  name: string;
  members: number;
  xp: number;
}
