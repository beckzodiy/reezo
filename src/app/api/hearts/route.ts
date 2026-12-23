import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loseHeart } from "@/lib/game";

export const runtime = "edge";

/** Takes one heart after a wrong answer and returns how many are left. */
export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    return NextResponse.json(await loseHeart(user.id));
  } catch (error) {
    console.error("Hearts error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
