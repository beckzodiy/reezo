import { NextResponse } from "next/server";
import { sendNews } from "@/lib/news";
import { isFromTimer } from "@/lib/reminders";
import { readBody, refuse } from "@/lib/respond";

export const runtime = "edge";

/** Called by hand with a key like the one of the timer, until `next` is null. Body: { after, isSample } */
export async function POST(request: Request) {
  if (!(await isFromTimer(request.headers.get("x-timer-key")))) return refuse("Ruxsat berilmagan", 403);
  const { after, isSample } = await readBody(request);
  try {
    return NextResponse.json(await sendNews(typeof after === "string" ? after : "", isSample === true));
  } catch (error) {
    console.error("News error:", error);
    return refuse("Tizimda xatolik yuz berdi", 500);
  }
}
