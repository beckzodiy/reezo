import { NextResponse } from "next/server";
import { isFromTimer, sendReminders } from "@/lib/reminders";
import { readBody, refuse } from "@/lib/respond";

export const runtime = "edge";

/** The timer in workers/reminders calls this again and again, until `next` is null. Body: { after } */
export async function POST(request: Request) {
  if (!(await isFromTimer(request.headers.get("x-timer-key")))) return refuse("Ruxsat berilmagan", 403);
  const { after } = await readBody(request);
  try {
    return NextResponse.json(await sendReminders(typeof after === "string" ? after : ""));
  } catch (error) {
    console.error("Reminder error:", error);
    return refuse("Tizimda xatolik yuz berdi", 500);
  }
}
