import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCoins, listCoinEvents } from "@/lib/coins";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The QCOIN balance of the current user and its latest changes. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    const [coins, events] = await Promise.all([getCoins(user.id), listCoinEvents(user.id)]);
    return NextResponse.json({ coins, events });
  } catch (error) {
    console.error("QCOIN error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
