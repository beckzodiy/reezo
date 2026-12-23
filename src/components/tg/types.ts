import type { Lesson } from "@/lib/db";

export type TgLesson = Lesson & { isCompleted: boolean };

export interface TgUser {
  name: string;
  course: string;
}
