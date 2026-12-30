import { NextResponse } from "next/server";
import { answer, getTurnsLeft, readTurn, type Refusal } from "@/lib/botaAiStore";
import { readBody, refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

const REFUSALS: Record<Refusal, [text: string, status: number]> = {
  closed: ["Bo'ta AI to'liq Premium bilan ochiladi", 403],
  used: ["Bugungi suhbat tugadi. Ertaga davom etamiz!", 429],
  silent: ["Ovozingiz eshitilmadi. Yana bir marta ayting.", 422],
  busy: ["Bo'ta AI hozir javob bera olmadi. Qayta urinib ko'ring.", 503],
};
const refuseFor = (reason: Refusal) => refuse(...REFUSALS[reason]);

/** How many answers are left today */
export const GET = () =>
  withUser(async (user) => {
    const left = await getTurnsLeft(user);
    return left === null ? refuseFor("closed") : NextResponse.json({ left });
  });

/** Body: { topic, level, lines: [{ who, text }], recording } or with `text` in place of the recording. Answers what the student has said */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const turn = readTurn(await readBody(request));
    if (!turn) return refuse("Noto'g'ri so'rov", 400);
    const reply = await answer(user, turn);
    return typeof reply === "string" ? refuseFor(reply) : NextResponse.json(reply);
  });
