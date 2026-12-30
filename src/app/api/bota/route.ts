import { NextResponse } from "next/server";
import { PLANS } from "@/lib/botaAi";
import { answer, getPlan, getTurnsLeft, readTurn, type Refusal } from "@/lib/botaAiStore";
import { readBody, refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

const REFUSALS: Record<Refusal, [text: string, status: number]> = {
  used: ["Bo'ta AI bugunga charchadi. Ertaga davom etamiz!", 429],
  silent: ["Ovozingiz eshitilmadi. Yana bir marta ayting.", 422],
  busy: ["Bo'ta AI hozir javob bera olmadi. Qayta urinib ko'ring.", 503],
};

/** How many answers are left today, and whether they have a voice */
export const GET = () =>
  withUser(async (user) => {
    const plan = await getPlan(user);
    return NextResponse.json({ left: await getTurnsLeft(user.id, plan), hasVoice: plan === PLANS.full });
  });

/** Body: { topic, level, lines: [{ who, text }], recording } or with `text` in place of the recording. Answers what the student has said */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const turn = readTurn(await readBody(request));
    if (!turn) return refuse("Noto'g'ri so'rov", 400);
    const reply = await answer(user, turn);
    return typeof reply === "string" ? refuse(...REFUSALS[reply]) : NextResponse.json(reply);
  });
