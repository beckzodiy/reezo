import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getMiniAppLink } from "@/lib/payments";
import { PROFILE_PARAM } from "@/lib/profile";
import { getMyProfile } from "@/lib/profileStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The link that opens the own profile for others, for the QR code */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    const { publicId } = await getMyProfile(user.id);
    return NextResponse.json({ link: await getMiniAppLink(PROFILE_PARAM + publicId) });
  } catch (error) {
    console.error("Profile link error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
