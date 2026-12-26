import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { ensureWebhook } from "@/lib/botApi";
import { getReach } from "@/lib/broadcastStore";
import { checkReach } from "@/lib/reach";
import { readBody } from "@/lib/respond";

export const runtime = "edge";

/** Asks Telegram who has blocked the bot, some students at a time. Body: { after }, which is `next` of the call before */
export const POST = (request: Request) =>
  withAdmin(async () => {
    const { after } = await readBody(request);
    // From then on the bot hears of it by itself
    if (!after) await ensureWebhook().catch((error) => console.error("Webhook error:", error));
    const { next } = await checkReach(typeof after === "string" ? after : "");
    return NextResponse.json({ next, reach: await getReach() });
  });
