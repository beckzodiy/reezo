import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { readBody, refuse } from "@/lib/respond";
import { getUsernameProblem, toUsername } from "@/lib/usernames";
import { keepUsername, listSpecialNames } from "@/lib/usernameStore";

export const runtime = "edge";

/** The names that admins keep back */
export const GET = () => withAdmin(async () => NextResponse.json({ special: await listSpecialNames() }));

/** Keeps a name back, so that no student can take it. Body: { name } */
export const POST = (request: Request) =>
  withAdmin(async () => {
    const { name: typed } = await readBody(request);
    if (typeof typed !== "string") return refuse("Noto'g'ri so'rov", 400);
    const name = toUsername(typed);
    const problem = getUsernameProblem(name, { isPremium: true, isAdmin: true });
    if (problem) return refuse(problem, 400);
    if (!(await keepUsername(name))) return refuse("Bu username band", 409);
    return NextResponse.json({ special: await listSpecialNames() });
  });
