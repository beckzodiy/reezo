import { NextResponse } from "next/server";
import { refuse, withUser } from "@/lib/respond";
import { getStoryTask, startStory } from "@/lib/storyStore";

export const runtime = "edge";

/** The student opens Telegram's window for a new story. The XP come when the bot sees that story */
export const POST = () =>
  withUser(async (user) => {
    if ((await getStoryTask(user.id)) !== "open") return refuse("Bugungi hikoya topshirig'i tugagan", 409);
    await startStory(user.id);
    return NextResponse.json({ success: true });
  });
