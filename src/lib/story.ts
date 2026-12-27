// The daily task to post a video of Bo'ta as a story. Shared by the server and the Mini App, so keep it free of server
// imports. The rules are in storyStore.ts

import { tashkentDay } from "./time";

/** What a story brings, once a day, until an admin sets another number */
export const STORY_XP = 120;
export const STORY_XP_LIMITS = { min: 10, max: 1000 };
export const BOT_NAME = "@Qooduqbot";

/**
 * The bot only sees a story that mentions it, so its name has to stay beside the invitation. Telegram allows 200 characters,
 * and only people with Telegram Premium can post links that open with a tap (see StorySheet)
 */
export const writeStory = (link: string) => `Ingliz tilini Bo'ta bilan o'rganyapman 🐪 ${BOT_NAME}\n\nMenga qo'shiling: ${link}`;
export const STORY_LINK_NAME = "Qooduqqa qo'shilish";

/** The videos in public/story, each with a picture from it. Everybody has the same one on a day, and then the next one comes */
export const STORIES = ["ielts-cheki", "bota-kutyapti", "bitta-odam-kam", "bota-film", "sozma-soz", "bota-yiglasa", "bota-3d"];
const DAY_MS = 24 * 60 * 60 * 1000;

/** Telegram fetches the video itself, so it needs the whole address. The picture is for the app */
export function getStory(day = tashkentDay()) {
  const name = STORIES[(Date.parse(day) / DAY_MS) % STORIES.length];
  return { video: `https://qooduq.beckzodiy.com/story/${name}.mp4`, picture: `/story/${name}.webp` };
}

/** "done" once the bot has seen today's story, "deleted" if that was taken down too early */
export type StoryTask = "open" | "done" | "deleted";

/** A story as admins see it */
export interface StoryReport {
  userId: string;
  name: string;
  /** When the student has pressed the button in the app */
  startedAt: number;
  /** "started" as long as the bot has not seen it, "unchecked" if it can't look whether it is still there */
  state: "started" | "seen" | "stayed" | "deleted" | "unchecked";
  /** What Telegram has answered to the bot */
  note: string;
  /** Opens it in Telegram, if the student has a username there */
  link: string | null;
}
