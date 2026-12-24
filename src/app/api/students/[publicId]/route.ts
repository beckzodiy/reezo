import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPublicProfile } from "@/lib/profileStore";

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
