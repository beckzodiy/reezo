import { NextResponse } from "next/server";
import type { User } from "@/lib/db";
import { readBody, refuse, withUser } from "@/lib/respond";
import { cleanText } from "@/lib/text";
import { finishTest, NO_TEST, startTest, visitTest } from "@/lib/testStore";
import { MOST } from "@/lib/tests";

export const dynamic = "force-dynamic";
export const runtime = "edge";

type Params = { params: { id: string } };

async function show(user: User, id: string) {
  const visit = await visitTest(user, id);
  return visit ? NextResponse.json({ visit }) : refuse(NO_TEST, 404);
}

/** A test as a student sees it who has the link, see TestVisit */
export const GET = (_request: Request, { params }: Params) => withUser((user) => show(user, params.id));

/** Body: { action: "start", name } or { action: "finish", answers } */
export const POST = (request: Request, { params }: Params) =>
  withUser(async (user) => {
    const { action, name, answers } = await readBody(request);
    if (action === "start") {
      const written = cleanText(name, MOST.name);
      if (!written) return refuse("Ismingizni yozing", 400);
      await startTest(user, params.id, written);
    } else if (action === "finish" && Array.isArray(answers)) {
      await finishTest(user, params.id, answers);
    } else {
      return refuse("Noto'g'ri so'rov", 400);
    }
    return show(user, params.id);
  });
