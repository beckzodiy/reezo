import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { updateUser } from "@/lib/db";
import { getMyProfile } from "@/lib/profileStore";
import { verifyContact } from "@/lib/telegramAuth";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** Saves the own phone number. Body: { response }, which Telegram signs when somebody shares it. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  const body = await request.json().catch(() => null);
  try {
    const phone = typeof body?.response === "string" ? await verifyContact(user.id, body.response) : null;
    if (!phone) return NextResponse.json({ error: "Telefon raqamini tekshirib bo'lmadi" }, { status: 400 });
    await updateUser(user.id, { phone });
    return NextResponse.json({ profile: await getMyProfile(user.id) });
  } catch (error) {
    console.error("Phone error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    await updateUser(user.id, { phone: "" });
    return NextResponse.json({ profile: await getMyProfile(user.id) });
  } catch (error) {
    console.error("Phone error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
