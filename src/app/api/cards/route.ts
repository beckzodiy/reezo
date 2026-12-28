import { NextResponse } from "next/server";
import { sendCard } from "@/lib/cardStore";
import { getInviteLink } from "@/lib/referralStore";
import { readBody, refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The own invitation, which stands on the picture as a QR code */
export const GET = () => withUser(async (user) => NextResponse.json({ link: await getInviteLink(user.id) }));

/** Takes a `picture` to share: the JPEG that the Mini App has drawn, as Base64. With `isForChat` Telegram prepares a message with it */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { picture, isForChat } = await readBody(request);
    const card = typeof picture === "string" ? await sendCard(user.id, picture, isForChat === true) : null;
    return card ? NextResponse.json(card) : refuse("Bu rasm to'g'ri kelmadi", 400);
  });
