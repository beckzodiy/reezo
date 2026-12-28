import { NextResponse } from "next/server";
import { getLeague, seeLeagueNews } from "@/lib/ielts/progress";
import { withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The own group of this week, the best student first */
export const GET = () => withUser(async (user) => NextResponse.json(await getLeague(user.id)));

/** The app has shown how the last week ended */
export const POST = () =>
  withUser(async (user) => {
    await seeLeagueNews(user.id);
    return NextResponse.json({ success: true });
  });
