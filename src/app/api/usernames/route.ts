import { NextResponse } from "next/server";
import { getCoins } from "@/lib/coins";
import type { User } from "@/lib/db";
import { getPremiumUntil } from "@/lib/payments";
import { isRequestId, readBody, refuse, withUser } from "@/lib/respond";
import { getUsernameProblem, toUsername } from "@/lib/usernames";
import {
  buyUsername,
  dropFreeUsername,
  getShop,
  isTaken,
  setMainUsername,
  takeUsername,
  type UsernameRefusal,
} from "@/lib/usernameStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

const TAKEN = "Bu username band. Boshqasini tanlang";
const REFUSALS: Record<UsernameRefusal, { error: string; status: number }> = {
  premium: { error: "Qo'shimcha username'lar Premium obunachilar uchun", status: 403 },
  full: { error: "Sizda username'lar yetarli", status: 409 },
  first: { error: "Avval bepul username'ni tanlang", status: 409 },
  price: { error: "Narx o'zgargan. Sahifani qayta oching", status: 409 },
  taken: { error: TAKEN, status: 409 },
  poor: { error: "Hisobingizda QCOIN yetarli emas", status: 402 },
};

const refuseName = (reason: UsernameRefusal) => {
  const { error, status } = REFUSALS[reason];
  return NextResponse.json({ error, reason }, { status });
};

/** Why this student cannot have the name, apart from somebody else having it */
async function getProblem(user: User, name: string): Promise<string | null> {
  const isAdmin = user.role === "admin";
  const problem = getUsernameProblem(name, { isPremium: (await getPremiumUntil(user.id)) !== null, isAdmin });
  if (problem) return problem;
  // Strangers could write to a child in Telegram. An admin knows what that means
  const own = user.notes?.match(/@(\w+)/)?.[1].toLowerCase();
  return !isAdmin && own === name ? "Bu Telegram username'ingiz. Xavfsizligingiz uchun boshqasini tanlang" : null;
}

/** What the student has and can buy (see UsernameShop), or with ?name=… only whether that name can be taken */
export const GET = (request: Request) =>
  withUser(async (user) => {
    const typed = new URL(request.url).searchParams.get("name");
    if (typed === null) return NextResponse.json(await getShop(user.id));
    const name = toUsername(typed);
    return NextResponse.json({ problem: (await getProblem(user, name)) ?? ((await isTaken(name)) ? TAKEN : null) });
  });

/**
 * Body: { action, name }, where `action` is "take" for the free username, "main" for the one that is shown first,
 * "drop" to give the free one back, or "buy" for another one. That also needs { price, requestId }.
 */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { action, name: typed, price, requestId } = await readBody(request);
    const name = typeof typed === "string" ? toUsername(typed) : "";
    if (action === "take") {
      const problem = await getProblem(user, name);
      if (problem) return refuse(problem, 400);
      const refusal = await takeUsername(user.id, name);
      if (refusal) return refuseName(refusal);
    } else if (action === "buy") {
      if (!isRequestId(requestId)) return refuse("Noto'g'ri so'rov", 400);
      // Special names were checked by an admin
      const isSpecial = (await getShop(user.id)).offers.some((offer) => offer.name === name);
      const problem = isSpecial ? null : await getProblem(user, name);
      if (problem) return refuse(problem, 400);
      const refusal = await buyUsername(user.id, name, price, requestId);
      if (refusal) return refuseName(refusal);
    } else if (action === "main") {
      await setMainUsername(user.id, name);
    } else if (action === "drop") {
      await dropFreeUsername(user.id);
    } else {
      return refuse("Noto'g'ri so'rov", 400);
    }
    const [shop, coins] = await Promise.all([getShop(user.id), getCoins(user.id)]);
    return NextResponse.json({ shop, coins });
  });
