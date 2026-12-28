import { NextResponse } from "next/server";
import { hasIeltsBot } from "@/lib/ielts/bot";
import { createExtraInvoice, isExtraKind } from "@/lib/ielts/extras";
import { refuseExtra } from "@/lib/ielts/shop";
import { readBody, refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** Body: { kind } with "mock" or "freeze". An invoice in Telegram Stars for one of them */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { kind } = await readBody(request);
    if (!isExtraKind(kind)) return refuse("Noto'g'ri so'rov", 400);
    if (!user.id.startsWith("tg-") || !hasIeltsBot()) return refuse("To'lov faqat Telegram orqali ishlaydi", 400);
    const error = await refuseExtra(user.id, kind);
    return error ? refuse(error, 409) : NextResponse.json({ invoiceUrl: await createExtraInvoice(user.id, kind) });
  });
