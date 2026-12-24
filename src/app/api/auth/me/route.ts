import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getMyProfile } from "@/lib/profileStore";

export const runtime = "edge";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      phone: user.phone,
      role: user.role,
      course: user.course,
      photoUrl: (await getMyProfile(user.id)).photoUrl,
      completedLessons: user.completedLessons || [],
      createdAt: user.createdAt,
    },
  });
}
