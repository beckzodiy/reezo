import { NextResponse } from "next/server";
import { checkWriting } from "@/lib/ielts/store";
import { readBody, refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** Body: { requestId, task, text, seconds }. The answer takes some seconds, because the AI reads the text first. Asking again meanwhile gives { isMarking } */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const work = await checkWriting(user, await readBody(request));
    return typeof work === "string" ? refuse(work, 409) : NextResponse.json(work);
  });
