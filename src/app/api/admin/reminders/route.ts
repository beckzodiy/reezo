import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { sendSample } from "@/lib/reminders";
import { readBody, refuse } from "@/lib/respond";

export const runtime = "edge";

/** Sends one of the reminders to the admin who asks. Body: { number }, from 0 on */
export const POST = (request: Request) =>
  withAdmin(async (admin) => {
    if (!admin.id.startsWith("tg-")) return refuse("Buning uchun ilovani Telegram'da oching", 400);
    const { number } = await readBody(request);
    try {
      await sendSample(admin.id, admin.name, Number.isSafeInteger(number) ? Math.max(0, number as number) : 0);
    } catch (error) {
      console.error("Reminder sample error:", error);
      return refuse("Bot sizga yoza olmadi. Avval botni oching va /start bosing.", 502);
    }
    return NextResponse.json({ success: true });
  });
