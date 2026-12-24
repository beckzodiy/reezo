import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPremiumUntil } from "@/lib/payments";
import { changeProfile, getMyProfile, hasContact, needsPremium, toProfileChanges } from "@/lib/profileStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The own profile, with everything that only the student may see */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    return NextResponse.json({ profile: await getMyProfile(user.id) });
  } catch (error) {
    console.error("Profile error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}

/** Body: any of the ProfileChanges */
export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  const changes = toProfileChanges((await request.json().catch(() => null)) ?? {});
  if (!changes) return NextResponse.json({ error: "Noto'g'ri so'rov" }, { status: 400 });
  if (hasContact(changes)) {
    return NextResponse.json(
      { error: "Ism va bio'ga havola, @username yoki telefon raqami yozilmaydi. Bu xavfsizligingiz uchun." },
      { status: 400 }
    );
  }
  try {
    if (needsPremium(changes) && !(await getPremiumUntil(user.id))) {
      return NextResponse.json({ error: "Bu Premium obunachilar uchun" }, { status: 403 });
    }
    return NextResponse.json({ profile: await changeProfile(user.id, changes) });
  } catch (error) {
    console.error("Profile error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
