import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { changeProfile, removePhoto } from "@/lib/profileStore";

export const runtime = "edge";

/** Removes the picture that a student has uploaded, and the bio. Other children see both. */
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "admin") return NextResponse.json({ error: "Ruxsat berilmagan" }, { status: 403 });
  try {
    if (!(await getUserById(params.id))) return NextResponse.json({ error: "Foydalanuvchi topilmadi" }, { status: 404 });
    await removePhoto(params.id);
    await changeProfile(params.id, { bio: "" });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin profile error:", error);
    return NextResponse.json({ error: "O'chirishda xatolik yuz berdi" }, { status: 500 });
  }
}
