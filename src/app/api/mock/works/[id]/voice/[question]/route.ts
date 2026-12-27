import { NextResponse } from "next/server";
import { getVoice } from "@/lib/mockStore";
import { refuse } from "@/lib/respond";
import { withTeacher } from "@/lib/testStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** One answer of Speaking: { type, pieces }, each piece in base64 */
export const GET = (_request: Request, { params }: { params: { id: string; question: string } }) =>
  withTeacher(async (teacher) => {
    const voice = await getVoice(teacher.id, params.id, Number(params.question));
    return voice ? NextResponse.json(voice) : refuse("Yozuv topilmadi", 404);
  });
