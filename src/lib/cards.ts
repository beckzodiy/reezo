// Pictures with a result of the student, for a story or a chat. Shared by the server and the Mini App, so keep it free of
// server imports. The app draws them (components/tg/share/drawCard.ts), the server keeps them for a day (cardStore.ts).

import type { Period } from "./periods";
import { BOT_NAME } from "./story";

/** As large as a story on a phone */
export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;
/** The most letters that the picture can have as Base64. Most have about 250 000 */
export const CARD_LENGTH = 1_000_000;

/** Up to this place in the ranking there is a picture of it */
export const CARD_PLACES = 10;
/** From so many days on a streak is something to show */
export const SHARED_STREAK = 3;

export type Card =
  | { kind: "place"; period: Period; place: number; xp: number }
  | { kind: "mock"; overall: string; parts: { name: string; band: string }[] }
  | { kind: "level"; level: string; lessons: number; xp: number }
  | { kind: "streak"; days: number; xp: number };

export interface SentCard {
  /** The whole address of the picture, for a story */
  url: string;
  /** Telegram's message with the picture that is ready to be sent, or null if Telegram can't do that */
  messageId: string | null;
}

/** Beside the picture. In a story the bot has to be mentioned, and at most 200 characters fit */
export const CARD_TEXT = "Ingliz tilini Qooduqda o'ynab o'rganyapman 🐪 Sen ham qo'shil!";
export const writeCardStory = (link: string) => `${CARD_TEXT} ${BOT_NAME}\n\n${link}`;
export const CARD_BUTTON = "🐪 Qooduqqa qo'shilish";
