import { NextResponse } from "next/server";
import { getRating, PERIODS } from "@/lib/rating";
import { refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The students with the most XP: /api/rating?period=week */
export const GET = (request: Request) =>
  withUser(async (user) => {
    const asked = new URL(request.url).searchParams.get("period");
    const period = PERIODS.find((p) => p === asked);
    if (!period) return refuse("Noto'g'ri so'rov", 400);
    return NextResponse.json(await getRating(user.id, period));
  });
