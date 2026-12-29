import { NextResponse } from "next/server";
import { refuse, withUser } from "@/lib/respond";
import { getTalkVoice } from "@/lib/talkStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The recording of a message: { type, data }, in base64 */
export const GET = (_request: Request, { params }: { params: { id: string } }) =>
  withUser(async (user) => {
    const voice = await getTalkVoice(user, Number(params.id) || 0);
    return voice ? NextResponse.json(voice) : refuse("Yozuv topilmadi", 404);
  });
