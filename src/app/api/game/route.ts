import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { claimDailyBonus, getGameState } from "@/lib/game";

export const dynamic = "force-dynamic";
export const runtime = "edge";

async function respond(claimBonus: boolean) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    if (claimBonus) await claimDailyBonus(user.id);
    return NextResponse.json(await getGameState(user.id));
  } catch (error) {
    console.error("Game state error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}

/** XP, streak and leaderboards of the current user. */
export const GET = () => respond(false);

/** Claims today's bonus (once a day) and returns the new state. */
export const POST = () => respond(true);
