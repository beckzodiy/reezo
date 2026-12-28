import { NextResponse } from "next/server";
import { giveCertificate, shareCertificate } from "@/lib/ielts/certificates";
import { readBody, refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** Body: { attemptId, name }. Gives out the certificate for a finished mock exam */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { attemptId, name } = await readBody(request);
    const certificate = await giveCertificate(user, attemptId, name);
    return typeof certificate === "string" ? refuse(certificate, 409) : NextResponse.json(certificate);
  });

/** Body: { number, picture, isForChat } with the JPEG that the app has drawn, as Base64. Gives it an address for a story or a message */
export const PUT = (request: Request) =>
  withUser(async (user) => {
    const { number, picture, isForChat } = await readBody(request);
    const card = await shareCertificate(user, number, picture, isForChat === true);
    return card ? NextResponse.json(card) : refuse("Bu rasm to'g'ri kelmadi", 400);
  });
