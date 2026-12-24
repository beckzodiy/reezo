import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { getUserById } from "@/lib/db";
import { endGifts, giveGift } from "@/lib/gifts";
import { getPremium } from "@/lib/payments";
import { GIFT_DAYS, GIFT_MESSAGE_LENGTH, GIVER_LENGTH } from "@/lib/premium";
import { isRequestId, readBody, refuse } from "@/lib/respond";
import { cleanText } from "@/lib/text";

export const runtime = "edge";

/** Gives Premium to a student. Body: { giver, message, days, requestId } */
export const POST = (request: Request, { params }: { params: { id: string } }) =>
  withAdmin(async (admin) => {
    const { giver, message, days, requestId } = await readBody(request);
    const length = GIFT_DAYS.find((option) => option === days);
    if (!length || !isRequestId(requestId)) return refuse("Noto'g'ri so'rov", 400);
    const name = cleanText(giver, GIVER_LENGTH);
    if (!name) return refuse("Kim sovg'a qilayotganini yozing", 400);
    if (!(await getUserById(params.id))) return refuse("Foydalanuvchi topilmadi", 404);
    await giveGift({
      id: requestId,
      userId: params.id,
      adminId: admin.id,
      giver: name,
      message: cleanText(message, GIFT_MESSAGE_LENGTH),
      days: length,
    });
    return NextResponse.json({ premium: await getPremium(params.id) });
  });

/** Turns the Premium of the gifts off. What was paid with Stars stays, so `premium` can still be there. */
export const DELETE = (_request: Request, { params }: { params: { id: string } }) =>
  withAdmin(async () => {
    await endGifts(params.id);
    return NextResponse.json({ premium: await getPremium(params.id) });
  });
