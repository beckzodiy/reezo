import { NextResponse } from "next/server";
import { getMockState, startMock } from "@/lib/mockStore";
import { isRequestId, readBody, refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** Whether the exam is open for this student, what is going on, and the results: see MockState */
export const GET = () => withUser(async (user) => NextResponse.json(await getMockState(user)));

/** Starts the exam. Body: { pageId }. The answer is a MockPaper */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { pageId } = await readBody(request);
    if (!isRequestId(pageId)) return refuse("Noto'g'ri so'rov", 400);
    const paper = await startMock(user, pageId);
    return typeof paper === "string" ? refuse(paper, 409) : NextResponse.json(paper);
  });
