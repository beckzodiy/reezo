import { NextResponse } from "next/server";
import { saveVoice } from "@/lib/mockStore";
import { refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** An answer of Speaking, or a piece of it: base64 as plain text. In the address: ?type=audio/webm&piece=0&last=1 */
export const PUT = (request: Request, { params }: { params: { id: string; question: string } }) =>
  withUser(async (user) => {
    const { searchParams } = new URL(request.url);
    const [question, piece] = [Number(params.question), Number(searchParams.get("piece"))];
    if (![question, piece].every((n) => Number.isInteger(n) && n >= 0 && n < 50)) return refuse("Noto'g'ri so'rov", 400);
    const isSaved = await saveVoice(user, params.id, question, piece, searchParams.get("type") ?? "", await request.text(), searchParams.get("last") === "1");
    return isSaved ? NextResponse.json({ success: true }) : refuse("Javob saqlanmadi", 409);
  });
