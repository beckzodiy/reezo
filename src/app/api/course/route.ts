import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { finishCourseLesson, getGameState } from "@/lib/game";

export const runtime = "edge";

/** Marks a lesson of the course as finished and returns the new XP and progress. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    const { lessonId } = await request.json();
    if (!(await finishCourseLesson(user.id, lessonId))) {
      return NextResponse.json({ error: "Bu dars hali ochilmagan" }, { status: 409 });
    }
    return NextResponse.json(await getGameState(user.id));
  } catch (error) {
    console.error("Course error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
