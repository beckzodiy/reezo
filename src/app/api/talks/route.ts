import { NextResponse } from "next/server";
import { readBody, refuse, withUser } from "@/lib/respond";
import { chooseVoice, getTalks, isVoiceGroup, openTalk } from "@/lib/talkStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The talks with native speakers, see TalkState */
export const GET = () => withUser(async (user) => NextResponse.json(await getTalks(user)));

/** Body: { voice } says with whom the student wants to talk, { speaker } opens the talk with that one and answers with its id */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { voice, speaker } = await readBody(request);
    if (typeof speaker === "string") {
      const id = await openTalk(user, speaker);
      return id ? NextResponse.json({ id }) : refuse("Bu suhbatdosh bilan yozishib bo'lmaydi", 409);
    }
    if (!isVoiceGroup(voice)) return refuse("Noto'g'ri so'rov", 400);
    await chooseVoice(user.id, voice);
    return NextResponse.json(await getTalks(user));
  });
