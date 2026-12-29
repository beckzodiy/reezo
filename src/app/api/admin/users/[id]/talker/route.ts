import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { getUserById } from "@/lib/db";
import { readBody, refuse } from "@/lib/respond";
import { getTalker, isVoiceGroup, setTalker } from "@/lib/talkStore";

export const runtime = "edge";

/** Body: { voice, isSpeaker, about }. Only the owner makes somebody a native speaker, because they talk with children */
export const PUT = (request: Request, { params }: { params: { id: string } }) =>
  withAdmin(async (admin) => {
    const { voice, isSpeaker, about } = await readBody(request);
    if (!isVoiceGroup(voice) || typeof isSpeaker !== "boolean") return refuse("Noto'g'ri so'rov", 400);
    if (!(await getUserById(params.id))) return refuse("Foydalanuvchi topilmadi", 404);
    const before = await getTalker(params.id);
    if ((isSpeaker || before?.isSpeaker) && !admin.isOwner) return refuse("Native speakerni faqat bosh admin tayinlaydi", 403);
    await setTalker(params.id, { voice, isSpeaker, about });
    return NextResponse.json({ talker: await getTalker(params.id) });
  });
