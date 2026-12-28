import { NextResponse } from "next/server";
import { goOnSending } from "@/lib/broadcastStore";
import { lookAfterChannel, sendPremiumNotes } from "@/lib/channelStore";
import { lookAfterClasses } from "@/lib/classStore";
import { lookAfterDuels } from "@/lib/duelStore";
import { warnOfLimit } from "@/lib/limitStore";
import { lookAfterIeltsBot } from "@/lib/ielts/bot";
import { lookAfterElevel } from "@/lib/ielts/news";
import { lookAfterIelts } from "@/lib/ielts/store";
import { lookAfterMocks } from "@/lib/mockStore";
import { findOpenChannel } from "@/lib/openChannelStore";
import { greetNewcomers, isFromTimer } from "@/lib/reminders";
import { refuse } from "@/lib/respond";
import { lookAfterStories } from "@/lib/storyStore";

export const runtime = "edge";

/** The timer in workers/reminders calls this every ten minutes, and again until `next` is null */
export async function POST(request: Request) {
  if (!(await isFromTimer(request.headers.get("x-timer-key")))) return refuse("Ruxsat berilmagan", 403);
  try {
    // One thing in each call, because together they would need too many requests
    const isMore = (await lookAfterStories()) || (await greetNewcomers()) || (await goOnSending()) || (await lookAfterChannel()) || (await sendPremiumNotes()) || (await lookAfterMocks()) || (await lookAfterDuels()) || (await lookAfterClasses()) || (await lookAfterElevel());
    if (!isMore) {
      await warnOfLimit().catch((error) => console.error("Limit error:", error));
      await findOpenChannel();
      await lookAfterIelts();
      await lookAfterIeltsBot().catch((error) => console.error("IELTS bot error:", error));
    }
    return NextResponse.json({ next: isMore ? "" : null });
  } catch (error) {
    console.error("Timer error:", error);
    return refuse("Tizimda xatolik yuz berdi", 500);
  }
}
