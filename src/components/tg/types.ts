import type { Lesson } from "@/lib/db";

export type { GameState, Leaderboard } from "@/lib/game";

export type TgLesson = Lesson & { isCompleted: boolean };

export interface TgUser {
  name: string;
  course: string;
  photoUrl: string | null;
}

export type Tab = "home" | "rating" | "tree" | "collection" | "profile";
export type View = Tab | "lessons" | "premium";
