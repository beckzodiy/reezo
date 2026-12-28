import { NextResponse } from "next/server";
import { saveAnswer } from "@/lib/ielts/store";
import { refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** An answer, or a piece of it, like in the mock exam: base64 as plain text. In the address: ?type=audio/webm&piece=0&last=1 */
export const PUT = (request: Request, { params }: { params: { id: string; question: string } }) =>
  withUser(async (user) => {
    const { searchParams } = new URL(request.url);
    const [question, piece] = [Number(params.question), Number(searchParams.get("piece"))];
    if (![question, piece].every((n) => Number.isInteger(n) && n >= 0 && n < 20)) return refuse("Noto'g'ri so'rov", 400);
    const isSaved = await saveAnswer(user, params.id, question, piece, searchParams.get("type") ?? "", await request.text(), searchParams.get("last") === "1");
    return isSaved ? NextResponse.json({ success: true }) : refuse("Javob saqlanmadi", 409);
  });
