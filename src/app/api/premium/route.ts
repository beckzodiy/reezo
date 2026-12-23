import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createPremiumInvoice, getPremiumUntil } from "@/lib/payments";

export const runtime = "edge";

/** Creates a Telegram Stars invoice link for the current Telegram user. */
export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  if (!user.id.startsWith("tg-")) {
    return NextResponse.json({ error: "Premium faqat Telegram orqali olinadi" }, { status: 400 });
  }
  try {
    if (await getPremiumUntil(user.id)) {
      return NextResponse.json({ error: "Sizda Premium allaqachon bor" }, { status: 409 });
    }
    return NextResponse.json({ invoiceUrl: await createPremiumInvoice(user.id) });
  } catch (error) {
    console.error("Premium invoice error:", error);
    return NextResponse.json({ error: "To'lovni ochib bo'lmadi. Keyinroq urinib ko'ring." }, { status: 500 });
  }
}
