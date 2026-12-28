import { NextResponse } from "next/server";
import { setIeltsChat } from "@/lib/ielts/bot";
import { withUser } from "@/lib/respond";

export const runtime = "edge";

/** The student has just allowed the bot to write. If that is not true, the first message fails and it is forgotten again */
export const POST = () =>
  withUser(async (user) => {
    await setIeltsChat(user.id, true);
    return NextResponse.json({ success: true });
  });
