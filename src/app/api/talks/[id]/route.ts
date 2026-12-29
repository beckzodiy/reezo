import { NextResponse } from "next/server";
import { isRequestId, readBody, refuse, withUser } from "@/lib/respond";
import { getTalk, reportTalk, writeMessage, type Draft } from "@/lib/talkStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

const NOT_FOUND = "Suhbat topilmadi";
type Params = { params: { id: string } };

/** One talk. With ?after=<id> only what is newer than that message, with ?before=<id> older ones */
export const GET = (request: Request, { params }: Params) =>
  withUser(async (user) => {
    const query = new URL(request.url).searchParams;
    const read = (name: string) => (/^\d{1,15}$/.test(query.get(name) ?? "") ? Number(query.get(name)) : undefined);
    const talk = await getTalk(user, params.id, { after: read("after"), before: read("before") });
    return talk ? NextResponse.json(talk) : refuse(NOT_FOUND, 404);
  });

/** Body: { requestId, text } or { requestId, voice: { type, data, seconds } } writes, { action: "report" } closes the talk */
export const POST = (request: Request, { params }: Params) =>
  withUser(async (user) => {
    const { action, requestId, text, voice } = await readBody(request);
    if (action === "report") return (await reportTalk(user, params.id)) ? NextResponse.json({ success: true }) : refuse(NOT_FOUND, 404);
    if (!isRequestId(requestId)) return refuse("Noto'g'ri so'rov", 400);
    const recording = typeof voice === "object" && voice !== null ? (voice as Draft["voice"]) : undefined;
    const answer = await writeMessage(user, params.id, { requestId, text, voice: recording });
    if (!answer) return refuse(NOT_FOUND, 404);
    return "error" in answer ? refuse(answer.error, 409) : NextResponse.json(answer);
  });
