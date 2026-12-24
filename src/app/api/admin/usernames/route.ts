import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { readBody, refuse } from "@/lib/respond";
import { getUsernameProblem, MAX_USERNAMES, toUsername } from "@/lib/usernames";
import { getNameSettings, isPrice, offerUsername, setPrices } from "@/lib/usernameStore";

export const runtime = "edge";

const PRICE = "Narx 1 dan 100 000 QCOIN gacha bo'ladi";

/** The prices of additional usernames, and the special ones that admins sell */
export const GET = () => withAdmin(async () => NextResponse.json(await getNameSettings()));

/** Body: { prices }, one for the second username, the third and so on */
export const PUT = (request: Request) =>
  withAdmin(async () => {
    const { prices } = await readBody(request);
    if (!Array.isArray(prices) || prices.length !== MAX_USERNAMES - 1 || !prices.every(isPrice)) return refuse(PRICE, 400);
    await setPrices(prices);
    return NextResponse.json(await getNameSettings());
  });

/** Puts a special username up for sale, or changes its price. Body: { name, price } */
export const POST = (request: Request) =>
  withAdmin(async () => {
    const { name: typed, price } = await readBody(request);
    if (typeof typed !== "string") return refuse("Noto'g'ri so'rov", 400);
    const name = toUsername(typed);
    const problem = getUsernameProblem(name, { isPremium: true, isAdmin: true });
    if (problem) return refuse(problem, 400);
    if (!isPrice(price)) return refuse(PRICE, 400);
    if (!(await offerUsername(name, price))) return refuse("Bu username band", 409);
    return NextResponse.json(await getNameSettings());
  });
