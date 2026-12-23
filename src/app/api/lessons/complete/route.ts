import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { setCompletedLessons } from "@/lib/db";

export const runtime = "edge";

export async function POST(request: Request) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  }

  try {
    const { lessonId, completed } = await request.json();
    if (!lessonId) {
      return NextResponse.json({ error: "Dars ID talab qilinadi" }, { status: 400 });
    }

    const others = currentUser.completedLessons.filter((id) => id !== lessonId);
    const completedLessons = completed !== false ? [...others, lessonId] : others;
    await setCompletedLessons(currentUser.id, completedLessons);

    return NextResponse.json({
      success: true,
      completedLessons,
    });
  } catch (error) {
    console.error("Complete lesson error:", error);
    return NextResponse.json(
      { error: "Statusni yangilashda xatolik yuz berdi" },
      { status: 500 }
    );
  }
}
