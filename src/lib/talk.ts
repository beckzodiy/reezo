// Talks with native speakers in the tab "Native". Shared by the server and the Mini App.

import type { Voice } from "./native";

export const TEXT_LENGTH = 500;
/** Of a recording, in seconds */
export const LONGEST_VOICE = 60;
/** Whoever has written so many messages within an hour has to wait for an answer */
export const MOST_UNANSWERED = 20;
/** Recordings are deleted after so many days */
export const VOICE_DAYS = 30;
/** How many messages are loaded at once */
export const PAGE_LENGTH = 40;
export const ABOUT_LENGTH = 60;

export type Side = "student" | "speaker";

export interface TalkMessage {
  id: number;
  from: Side;
  /** Empty if it is a recording */
  text: string;
  /** Length of a recording */
  seconds: number | null;
  /** In milliseconds */
  at: number;
}

/** The other one in a talk */
export interface Partner {
  name: string;
  /** Only of speakers. Nobody sees the pictures of students */
  photoUrl: string | null;
  /** Where a speaker is from, or the level of a student */
  about: string;
}

/** A line in the list of talks. A speaker with whom the student has not talked yet has no `talk` */
export interface TalkEntry {
  partner: Partner;
  /** Of a speaker, to begin a talk */
  speaker: string | null;
  talk: { id: string; lastText: string; lastAt: number; isNew: boolean; isClosed: boolean } | null;
}

/** What the tab "Native" shows about talks */
export type TalkState =
  | { side: "speaker"; entries: TalkEntry[] }
  /** `voice` is null until the student has said who they are. `isReady` tells whether there is any speaker at all */
  | { side: "student"; isReady: boolean; voice: Voice | null; entries: TalkEntry[] };

/** Why nothing can be written. "premium" if the one of the student has ended */
export type Obstacle = "closed" | "premium" | "gone";

export interface Talk {
  side: Side;
  partner: Partner;
  /** The newest ones, or those before or after the ones that the app has */
  messages: TalkMessage[];
  /** There are older ones */
  hasMore: boolean;
  obstacle: Obstacle | null;
}

/** A talk as admins see it */
export interface TalkReport {
  id: string;
  student: string;
  speaker: string;
  voice: Voice;
  lastAt: number;
  closedAt: number | null;
  /** Who has reported it, or null if an admin has closed it */
  reportedBy: Side | null;
}

const LINK = /https?:|www\.|\bt\.me\b|\b[\w-]+\.(com|ru|uz|net|org)\b/i;
const HANDLE = /(^|\s)@\w{3,}|\w@\w/;
/** Nine digits are a phone number of Uzbekistan without its country */
const PHONE = /\d(?:[\s().+-]{0,2}\d){8,}/;

/** Whether a message has an address in it. Talks stay here, where admins can look after them */
export const hasContact = (text: string) => LINK.test(text) || HANDLE.test(text) || PHONE.test(text);
