import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { getReach, listBroadcasts, sendNext } from "@/lib/broadcastStore";

export const runtime = "edge";

/** Sends a message to the next students. The page calls it again and again, until the message is finished */
export const POST = (_request: Request, { params }: { params: { id: string } }) =>
  withAdmin(async () => {
    const { isPaused } = await sendNext(params.id);
    const [reach, broadcasts] = await Promise.all([getReach(), listBroadcasts()]);
    return NextResponse.json({ isPaused, reach, broadcasts });
  });
