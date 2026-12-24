import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCoins } from "@/lib/coins";
import { SPECIES, SUPPLIES } from "@/lib/garden";
import { actInGarden, getGarden, type GardenAction, type Refusal } from "@/lib/gardenStore";
import { getPremiumUntil } from "@/lib/payments";
import { isRequestId } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

const REFUSALS: Record<Refusal, { error: string; status: number }> = {
  premium: { error: "Bu daraxt Premium bilan ochiladi", status: 403 },
  empty: { error: "Omborda bu mahsulot qolmagan", status: 409 },
  useless: { error: "Daraxtga hozir bu kerak emas", status: 409 },
  noChest: { error: "Ochilmagan sandiq yo'q", status: 409 },
  noRoom: { error: "Omborda joy yo'q. Avval daraxtni parvarish qiling", status: 409 },
  notFull: { error: "Savat hali to'lmagan", status: 409 },
};

/** Only what is on the lists reaches the garden */
function toAction({ action, species, item }: { action?: unknown; species?: unknown; item?: unknown }): GardenAction | null {
  const tree = SPECIES.find((s) => s === species);
  const supply = SUPPLIES.find((s) => s === item);
  if (action === "species") return tree ? { action, species: tree } : null;
  if (action === "use") return supply ? { action, item: supply } : null;
  return action === "openChest" || action === "sell" ? { action } : null;
}

async function withUser(respond: (userId: string, isPremium: boolean) => Promise<NextResponse>) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    return await respond(user.id, (await getPremiumUntil(user.id)) !== null);
  } catch (error) {
    console.error("Garden error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}

/** How the garden is now */
export const GET = () =>
  withUser(async (userId, isPremium) => {
    const garden = await getGarden(userId, isPremium);
    return NextResponse.json({ garden, coins: await getCoins(userId) });
  });

/** Chooses a tree, uses a product, opens a chest or sells the full basket. */
export const POST = (request: Request) =>
  withUser(async (userId, isPremium) => {
    const body = (await request.json().catch(() => null)) ?? {};
    const command = toAction(body);
    const { requestId } = body;
    if (!command || !isRequestId(requestId)) {
      return NextResponse.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
    }
    const reply = await actInGarden(userId, isPremium, requestId, command);
    if (typeof reply === "string") {
      const { error, status } = REFUSALS[reply];
      return NextResponse.json({ error }, { status });
    }
    return NextResponse.json({ ...reply, coins: await getCoins(userId) });
  });
