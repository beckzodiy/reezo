import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { PHOTO_BYTES } from "@/lib/profile";
import { getMyProfile, removePhoto, savePhoto } from "@/lib/profileStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** Uploads a profile picture. The body is the JPEG that the Mini App has made of it. */
export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  const isTooBig = Number(request.headers.get("content-length")) > PHOTO_BYTES;
  try {
    if (isTooBig || !(await savePhoto(user.id, await request.arrayBuffer()))) {
      return NextResponse.json({ error: "Bu rasm to'g'ri kelmadi" }, { status: 400 });
    }
    return NextResponse.json({ profile: await getMyProfile(user.id) });
  } catch (error) {
    console.error("Photo error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}

/** Removes the uploaded picture. The one of Telegram is shown again. */
export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    await removePhoto(user.id);
    return NextResponse.json({ profile: await getMyProfile(user.id) });
  } catch (error) {
    console.error("Photo error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
