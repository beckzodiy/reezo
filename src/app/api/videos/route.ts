import { NextResponse } from "next/server";
import { getPremiumUntil } from "@/lib/payments";
import { refuse, withUser } from "@/lib/respond";
import { getVideoChannel } from "@/lib/videoStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The private channel with video lessons, only for students with Premium. The link is null if there is none yet */
export const GET = () =>
  withUser(async (user) =>
    (await getPremiumUntil(user.id)) ? NextResponse.json({ link: await getVideoChannel() }) : refuse("Bu Premium obunachilar uchun", 403)
  );
