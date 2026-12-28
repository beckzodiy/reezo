import { NextResponse } from "next/server";
import { finishTalk } from "@/lib/ielts/store";
import { refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** All answers have been sent. The answer takes up to a minute, because the AI listens first. Asking again meanwhile gives { isMarking } */
export const POST = (_: Request, { params }: { params: { id: string } }) =>
  withUser(async (user) => {
    const work = await finishTalk(user.id, params.id);
    return typeof work === "string" ? refuse(work, 409) : NextResponse.json(work);
  });
