import { NextResponse } from "next/server";
import { getWebhookSecret } from "@/lib/botApi";
import { sameBytes } from "@/lib/crypto";
import { handleIeltsUpdate } from "@/lib/ielts/bot";

export const runtime = "edge";

/** Telegram calls this for payments and commands of the IELTS bot */
export async function POST(request: Request) {
  const encoder = new TextEncoder();
  const received = request.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!sameBytes(encoder.encode(received), encoder.encode(await getWebhookSecret("ielts")))) {
    return NextResponse.json({ error: "Ruxsat berilmagan" }, { status: 403 });
  }
  // An error must become a 500 here: Telegram then sends the payment again
  const answer = await handleIeltsUpdate(await request.json());
  return NextResponse.json(answer ?? {});
}
