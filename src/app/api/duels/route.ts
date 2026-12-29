import { NextResponse } from "next/server";
import { acceptCall, callStudent, closeCall, getDuelLink, getDuels, getLinkedCall, leaveDuel, markDuelSeen } from "@/lib/duelStore";
import { findStudent } from "@/lib/profileStore";
import { readBody, refuse, withUser } from "@/lib/respond";
import { countShields } from "@/lib/shieldStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The shields come after the duels, because a duel that has just ended can bring one */
async function getState(userId: string) {
  const duels = await getDuels(userId);
  return { duels, shields: await countShields(userId) };
}

/** The duels of the student, and with ?call=<id> what the link of an invitation leads to */
export const GET = (request: Request) =>
  withUser(async (user) => {
    const id = new URL(request.url).searchParams.get("call");
    return NextResponse.json({ ...(await getState(user.id)), ...(id && { call: await getLinkedCall(user.id, id) }) });
  });

/**
 * Does what `action` says: "call" invites the student with this `publicId`, "link" makes a link for a friend, "accept" starts
 * the duel with this `id`, "close" declines it or takes it back, "leave" ends it before its time, and "seen" is for a result that the student
 * has seen.
 */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { action, publicId, id } = await readBody(request);
    if (action === "link") return NextResponse.json({ link: await getDuelLink(user.id) });
    if (action === "call") {
      const friend = typeof publicId === "string" ? await findStudent(publicId) : null;
      if (!friend) return refuse("Bunday profil topilmadi", 404);
      const problem = await callStudent(user.id, friend);
      if (problem) return refuse(problem, 409);
    } else if (typeof id !== "string") {
      return refuse("Noto'g'ri so'rov", 400);
    } else if (action === "accept") {
      const problem = await acceptCall(user.id, id);
      if (problem) return refuse(problem, 409);
    } else if (action === "close") {
      await closeCall(user.id, id);
    } else if (action === "leave") {
      await leaveDuel(user.id, id);
    } else if (action === "seen") {
      await markDuelSeen(user.id, id);
    } else {
      return refuse("Noto'g'ri so'rov", 400);
    }
    return NextResponse.json(await getState(user.id));
  });
