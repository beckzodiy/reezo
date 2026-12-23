import type { Lesson } from "@/lib/db";

export type { GameState, Leaderboard } from "@/lib/game";

export type TgLesson = Lesson & { isCompleted: boolean };

export interface TgUser {
  name: string;
  course: string;
  photoUrl: string | null;
}

export interface HeartState {
  left: number;
  /** When the next heart is back, by the clock of this phone. 0 if none is missing */
  nextAt: number;
  /** With Premium */
  unlimited: boolean;
}

/** Opens Telegram's payment. Resolves to a message for the student, or null if there is nothing to say. */
export type BuyPremium = () => Promise<string | null>;

export type Tab = "home" | "rating" | "tree" | "collection" | "profile";
/** Parts of the collection tab */
export type ShelfName = "shop" | "mine" | "rewards";
/** A screen opened on top of the tab */
export type Overlay = "course" | "lessons" | "premium" | "coins";
export type View = Tab | Overlay;
