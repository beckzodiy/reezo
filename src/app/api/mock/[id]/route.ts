import { NextResponse } from "next/server";
import { beatMock, finishSpeaking, NO_MOCK, returnToMock, startSpeaking } from "@/lib/mockStore";
import { isRequestId, readBody, refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

const TOO_LATE = "Imtihonga qaytish vaqti o'tib ketdi";

/**
 * What the page of a running exam sends. Body: { action, pageId, … }
 * - beat: { answers, tasks, awayMs, skip?, leaves? }, answered with a MockPulse
 * - return: after the page was closed. Answered with what the exam needs, a MockPaper or SpeakingPaper
 * - speak: starts Speaking, answered with a SpeakingPaper
 * - finish: all answers of Speaking have been sent
 */
export const POST = (request: Request, { params }: { params: { id: string } }) =>
  withUser(async (user) => {
    const body = await readBody(request);
    const { action, pageId } = body;
    if (!isRequestId(pageId)) return refuse("Noto'g'ri so'rov", 400);
    switch (action) {
      case "beat": {
        const pulse = await beatMock(user, params.id, body);
        return pulse ? NextResponse.json(pulse) : refuse(NO_MOCK, 404);
      }
      case "return": {
        const paper = await returnToMock(user, params.id, pageId);
        return paper ? NextResponse.json(paper) : refuse(TOO_LATE, 409);
      }
      case "speak": {
        const paper = await startSpeaking(user, params.id, pageId);
        return paper ? NextResponse.json(paper) : refuse("Speaking'ni hozir boshlab bo'lmaydi", 409);
      }
      case "finish":
        return (await finishSpeaking(user, params.id)) ? NextResponse.json({ success: true }) : refuse("Hamma javob yetib kelmadi", 409);
      default:
        return refuse("Noto'g'ri so'rov", 400);
    }
  });
