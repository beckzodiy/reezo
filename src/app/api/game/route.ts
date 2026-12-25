import { NextResponse } from "next/server";
import { isLevel } from "@/lib/coursePlace";
import { getGameState, markRewards } from "@/lib/game";
import { markIntro } from "@/lib/gifts";
import { buyShield, chooseLevel, claimDailyBonus } from "@/lib/learning";
import { isRequestId, readBody, refuse, withUser } from "@/lib/respond";
import { REWARDS } from "@/lib/rewards";
import { MAX_SHIELDS } from "@/lib/streak";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** XP, streak, hearts, garden and everything else that the Mini App shows of the current user */
export const GET = () => withUser(async (user) => NextResponse.json(await getGameState(user.id)));

/**
 * Claims today's bonus (once a day), or does what `action` says:
 * "shield" buys a shield for the streak, "seen" marks rewards that the student has been congratulated on,
 * "intro" does the same for an introduction (see Intro), and "level" saves the level of English. With `isStart` the
 * course goes on from there.
 */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { action, requestId, rewards, kind, id, level, isStart } = await readBody(request);
    if (action === "shield") {
      if (!isRequestId(requestId)) return refuse("Noto'g'ri so'rov", 400);
      const problem = await buyShield(user.id, requestId);
      if (problem === "poor") return refuse("QCOIN yetarli emas", 409);
      if (problem === "full") return refuse(`Bir vaqtda ko'pi bilan ${MAX_SHIELDS} ta qalqon bo'ladi`, 409);
    } else if (action === "seen") {
      const isAsked = (reward: { id: string }) => Array.isArray(rewards) && rewards.includes(reward.id);
      await markRewards(user.id, REWARDS.filter(isAsked).map((r) => r.id));
    } else if (action === "intro") {
      await markIntro(user.id, kind, id);
    } else if (action === "level") {
      if (!isLevel(level)) return refuse("Noto'g'ri so'rov", 400);
      await chooseLevel(user.id, level, isStart === true);
    } else {
      await claimDailyBonus(user.id);
    }
    return NextResponse.json(await getGameState(user.id));
  });
