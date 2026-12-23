import type { Lesson } from "@/lib/db";

export type { GameState, Leaderboard } from "@/lib/game";

export type TgLesson = Lesson & { isCompleted: boolean };

export interface TgUser {
  name: string;
  course: string;
  photoUrl: string | null;
}

export type Tab = "home" | "rating" | "tree" | "collection" | "profile";
/** A screen opened on top of the tab */
export type Overlay = "course" | "lessons" | "premium";
export type View = Tab | Overlay;
