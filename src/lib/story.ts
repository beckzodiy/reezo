// The daily task to post the video of Bo'ta as a story. Shared by the server and the Mini App, so keep it free of server
// imports. The rules are in storyStore.ts

/** Once a day */
export const STORY_XP = 120;
export const BOT_NAME = "@Qooduqbot";

/** The story finds the bot through its name, so that has to stay in the text. Telegram allows 200 characters */
export const STORY_TEXT = `Ingliz tilini Bo'ta bilan o'rganyapman 🐪 ${BOT_NAME}`;
export const STORY_VIDEO = "https://qooduq.beckzodiy.com/story/bota-kutyapti.mp4";
/** A picture from it, for the app */
export const STORY_PICTURE = "/story/bota-kutyapti.webp";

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
