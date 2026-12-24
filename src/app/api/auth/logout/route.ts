import { NextResponse } from "next/server";
import { getCurrentSession, removeAuthCookie } from "@/lib/auth";
import { endSession } from "@/lib/sessions";

export const runtime = "edge";

export async function POST() {
  const session = await getCurrentSession();
  if (session) await endSession(session.id);
  await removeAuthCookie();
  return NextResponse.json({ success: true });
}
