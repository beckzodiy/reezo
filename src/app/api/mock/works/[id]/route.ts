import { NextResponse } from "next/server";
import { getWork, markWork } from "@/lib/mockStore";
import { readBody, refuse } from "@/lib/respond";
import { withTeacher } from "@/lib/testStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

type Params = { params: { id: string } };
const GONE = "Bu ish allaqachon tekshirilgan";
const toKind = (kind: unknown) => (kind === "speaking" ? "speaking" : "writing");

/** ?kind=writing or speaking. The answer is a WritingWork or a SpeakingWork */
export const GET = (request: Request, { params }: Params) =>
  withTeacher(async (teacher) => {
    const work = await getWork(teacher.id, params.id, toKind(new URL(request.url).searchParams.get("kind")));
    return work ? NextResponse.json(work) : refuse(GONE, 404);
  });

/** Body: { kind: "writing", tasks, note } or { kind: "speaking", marks, note } */
export const POST = (request: Request, { params }: Params) =>
  withTeacher(async (teacher) => {
    const body = await readBody(request);
    return (await markWork(teacher.id, params.id, toKind(body.kind), body)) ? NextResponse.json({ success: true }) : refuse(GONE, 409);
  });
