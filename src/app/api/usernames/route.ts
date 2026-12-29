import { NextResponse } from "next/server";
import type { User } from "@/lib/db";
import { getPremiumUntil } from "@/lib/payments";
import { readBody, refuse, withUser } from "@/lib/respond";
import { getUsernameProblem, toUsername } from "@/lib/usernames";
import { dropFreeUsername, isTaken, listOwnNames, setMainUsername, takeUsername } from "@/lib/usernameStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

const TAKEN = "Bu username band. Boshqasini tanlang";

/** Why this student cannot have the name, apart from somebody else having it */
async function getProblem(user: User, name: string): Promise<string | null> {
  const isAdmin = user.role === "admin";
  const problem = getUsernameProblem(name, { isPremium: (await getPremiumUntil(user.id)) !== null, isAdmin });
  if (problem) return problem;
  // Strangers could write to a child in Telegram. An admin knows what that means
  const own = user.notes?.match(/@(\w+)/)?.[1].toLowerCase();
  return !isAdmin && own === name ? "Bu Telegram username'ingiz. Xavfsizligingiz uchun boshqasini tanlang" : null;
}

/** What the student has, or with ?name=… only whether that name can be taken */
export const GET = (request: Request) =>
  withUser(async (user) => {
    const typed = new URL(request.url).searchParams.get("name");
    if (typed === null) return NextResponse.json({ mine: await listOwnNames(user.id) });
    const name = toUsername(typed);
    return NextResponse.json({ problem: (await getProblem(user, name)) ?? ((await isTaken(name)) ? TAKEN : null) });
  });

/** Body: { action, name }, where `action` is "take" for a new free one, "main" for the one that is shown first, or "drop" to give the free one back */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { action, name: typed } = await readBody(request);
    const name = typeof typed === "string" ? toUsername(typed) : "";
    if (action === "take") {
      const problem = await getProblem(user, name);
      if (problem) return refuse(problem, 400);
      if (!(await takeUsername(user.id, name))) return refuse(TAKEN, 409);
    } else if (action === "main") {
      await setMainUsername(user.id, name);
    } else if (action === "drop") {
      await dropFreeUsername(user.id);
    } else {
      return refuse("Noto'g'ri so'rov", 400);
    }
    return NextResponse.json({ mine: await listOwnNames(user.id) });
  });
