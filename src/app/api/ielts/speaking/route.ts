import { NextResponse } from "next/server";
import { openTalk } from "@/lib/ielts/store";
import { readBody, refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** Body: { item }. Begins a talk with the examiner */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const talk = await openTalk(user, (await readBody(request)).item);
    return typeof talk === "string" ? refuse(talk, 409) : NextResponse.json(talk);
  });
