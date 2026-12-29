import type { Lesson } from "@/lib/db";
import type { EXAM, Skill } from "@/lib/skills";

export type { GameState } from "@/lib/game";

export type TgLesson = Lesson & { isCompleted: boolean };

export interface HeartState {
  left: number;
  /** When the next heart is back, by the clock of this phone. 0 if none is missing */
  nextAt: number;
  /** With Premium */
  unlimited: boolean;
}

/** Opens Telegram's payment. Resolves to a message for the student, or null if there is nothing to say. */
export type BuyPremium = () => Promise<string | null>;

/** The map with the lessons of the course is the first one */
export type Tab = "map" | "exercises" | "rating" | "profile";
/** A page opened instead of the tab. `EXAM` is the IELTS mock exam, and "practice" the tests for getting ready, which it leads to */
export type Overlay = "lessons" | "cards" | "film" | Skill | typeof EXAM | "practice";
/** Everything that a button can lead to. The last three slide in over what is open, see profile/Screens.tsx */
export type View = Tab | Overlay | "premium" | "invite" | "duel";
