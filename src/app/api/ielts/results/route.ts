import { NextResponse } from "next/server";
import { saveResult } from "@/lib/ielts/store";
import { readBody, refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** Body: { requestId, skill, item, answers, seconds } after a part of Listening or a text of Reading. Gives { result, gain } */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const result = await saveResult(user, await readBody(request));
    return result ? NextResponse.json(result) : refuse("Noto'g'ri so'rov", 400);
  });
