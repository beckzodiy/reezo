import { NextResponse } from "next/server";
import { getGameState } from "@/lib/game";
import { finishLesson } from "@/lib/learning";
import { readBody, refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** Marks a lesson of the course, an exercise or the exam as finished and returns the new XP and progress. */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { lessonId, score, mistakes } = await readBody(request);
    if (!(await finishLesson(user.id, lessonId, score, mistakes))) return refuse("Bu dars hali ochilmagan", 409);
    return NextResponse.json(await getGameState(user.id));
  });
