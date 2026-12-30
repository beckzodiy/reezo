import { NextResponse } from "next/server";
import { goOnSending } from "@/lib/broadcastStore";
import { lookAfterChannel, sendPremiumNotes } from "@/lib/channelStore";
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
import { lookAfterTalks } from "@/lib/talkStore";
import { sendWords } from "@/lib/wordQuizStore";

export const runtime = "edge";

/** Everything after it has to be done too if the bot can't send the words of the morning */
const askWords = () =>
  sendWords().catch((error) => {
    console.error("Word quiz error:", error);
    return false;
  });

/** The timer in workers/reminders calls this every ten minutes, and again until `next` is null */
export async function POST(request: Request) {
  if (!(await isFromTimer(request.headers.get("x-timer-key")))) return refuse("Ruxsat berilmagan", 403);
  try {
    // One thing in each call, because together they would need too many requests
    const isMore = (await lookAfterStories()) || (await greetNewcomers()) || (await askWords()) || (await goOnSending()) || (await lookAfterChannel()) || (await sendPremiumNotes()) || (await lookAfterMocks()) || (await lookAfterDuels()) || (await lookAfterElevel());
    if (!isMore) {
      await warnOfLimit().catch((error) => console.error("Limit error:", error));
      await findOpenChannel();
      await lookAfterIelts();
      await lookAfterTalks();
      await lookAfterIeltsBot().catch((error) => console.error("IELTS bot error:", error));
    }
    return NextResponse.json({ next: isMore ? "" : null });
  } catch (error) {
    console.error("Timer error:", error);
    return refuse("Tizimda xatolik yuz berdi", 500);
  }
}
