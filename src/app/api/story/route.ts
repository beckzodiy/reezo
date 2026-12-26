import { NextResponse } from "next/server";
import { getInviteLink } from "@/lib/referralStore";
import { refuse, withUser } from "@/lib/respond";
import { getStoryTask, startStory } from "@/lib/storyStore";

export const runtime = "edge";

/** The student opens Telegram's window for a new story, with an invitation in it. The XP come when the bot sees that story */
export const POST = () =>
  withUser(async (user) => {
    if ((await getStoryTask(user.id))?.state !== "open") return refuse("Bugungi hikoya topshirig'i tugagan", 409);
    const link = await getInviteLink(user.id);
    await startStory(user.id);
    return NextResponse.json({ link });
  });
