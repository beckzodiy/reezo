import { NextResponse } from "next/server";
import { PERIODS } from "@/lib/periods";
import { getRating } from "@/lib/rating";
import { refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The students, those with the most XP first: /api/rating?period=week, and then &after=100 for the next ones */
export const GET = (request: Request) =>
  withUser(async (user) => {
    const { searchParams } = new URL(request.url);
    const period = PERIODS.find((p) => p === searchParams.get("period"));
    const after = Number(searchParams.get("after") ?? 0);
    if (!period || !Number.isSafeInteger(after) || after < 0) return refuse("Noto'g'ri so'rov", 400);
    return NextResponse.json(await getRating(user, period, after));
  });
