import { NextResponse } from "next/server";
import { saveReminds } from "@/lib/ielts/bot";
import { getIeltsState, saveGoal } from "@/lib/ielts/store";
import { readBody, refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** All that the IELTS app shows of a student */
export const GET = () => withUser(async (user) => NextResponse.json(await getIeltsState(user)));

/** Body: { target, examDay } with the band that the student wants, and the day of the exam or null. Or { reminds } alone */
export const PUT = (request: Request) =>
  withUser(async (user) => {
    const body = await readBody(request);
    if (typeof body.reminds === "boolean") {
      await saveReminds(user.id, body.reminds);
      return NextResponse.json({ success: true });
    }
    return (await saveGoal(user.id, body)) ? NextResponse.json({ success: true }) : refuse("Noto'g'ri so'rov", 400);
  });
