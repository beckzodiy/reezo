import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { checkGift, createGiftInvoice } from "@/lib/giftStore";
import { STUDENT_GIFTS } from "@/lib/premium";
import { findStudent, getPublicProfile } from "@/lib/profileStore";
import { readBody, refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/**
 * The profile of another student, with only what that student shows. It is not under /api/profile, where the
 * own profile is, because the id can come from a link and must never lead there.
 */
export async function GET(_request: Request, { params }: { params: { publicId: string } }) {
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    const profile = await getPublicProfile(params.publicId);
    if (!profile) return NextResponse.json({ error: "Bunday profil topilmadi" }, { status: 404 });
    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Profile error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}

/** Creates the invoice for Premium as a gift to this student. Body: { days } */
export const POST = (request: Request, { params }: { params: { publicId: string } }) =>
  withUser(async (user) => {
    const { days } = await readBody(request);
    const gift = STUDENT_GIFTS.find((option) => option.days === days);
    if (!gift) return refuse("Noto'g'ri so'rov", 400);
    if (!user.id.startsWith("tg-")) return refuse("Premium faqat Telegram orqali sovg'a qilinadi", 400);
    const student = await findStudent(params.publicId);
    if (!student) return refuse("Bunday profil topilmadi", 404);
    const problem = await checkGift({ giverId: user.id, userId: student.id }, user.id);
    if (problem) return refuse(problem, 409);
    return NextResponse.json({ invoiceUrl: await createGiftInvoice(user, student, gift) });
  });
