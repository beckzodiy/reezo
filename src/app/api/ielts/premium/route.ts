import { NextResponse } from "next/server";
import { hasIeltsBot } from "@/lib/ielts/bot";
import { createPremiumInvoice, getPremiumUntil } from "@/lib/payments";
import { refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** An invoice for Premium, which is the same as in Qooduq */
export const POST = () =>
  withUser(async (user) => {
    if (!user.id.startsWith("tg-")) return refuse("Premium faqat Telegram orqali olinadi", 400);
    if (await getPremiumUntil(user.id)) return refuse("Sizda Premium allaqachon bor", 409);
    return NextResponse.json({ invoiceUrl: await createPremiumInvoice(user.id, hasIeltsBot() ? "ielts" : "qooduq") });
  });
