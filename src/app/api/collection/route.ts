import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCoins } from "@/lib/coins";
import { getItem } from "@/lib/collectibles";
import { buy, countSold, listCollectibles, type BuyRefusal } from "@/lib/collectionStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

const REFUSALS: Record<BuyRefusal, { error: string; status: number }> = {
  price: { error: "Narx o'zgargan. Ilovani qayta oching", status: 409 },
  premium: { error: "Bu buyum Premium obunachilarga sotiladi", status: 403 },
  ended: { error: "Bu buyum hozir sotuvda emas", status: 409 },
  soldOut: { error: "Bu buyumning hammasi sotib bo'lingan", status: 409 },
  poor: { error: "Hisobingizda QCOIN yetarli emas", status: 402 },
};

/** What the student owns, and how many of each item are sold */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    const [items, sold] = await Promise.all([listCollectibles(user.id), countSold()]);
    return NextResponse.json({ items, sold });
  } catch (error) {
    console.error("Collection error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}

/** Buys one piece with QCOIN. Body: { item, variant, price, requestId }, where price is what the student saw. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  const body = (await request.json().catch(() => null)) ?? {};
  const item = getItem(body.item);
  const variant = item?.variants.find((v) => v.id === body.variant);
  if (!item || !variant || typeof body.requestId !== "string" || !/^[\w-]{8,64}$/.test(body.requestId)) {
    return NextResponse.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  }
  try {
    const bought = await buy(user.id, item, variant.id, body.price, body.requestId);
    if (typeof bought === "string") {
      const { error, status } = REFUSALS[bought];
      return NextResponse.json({ error, reason: bought }, { status });
    }
    const [coins, sold] = await Promise.all([getCoins(user.id), countSold()]);
    return NextResponse.json({ collectible: bought, coins, sold });
  } catch (error) {
    console.error("Purchase error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
