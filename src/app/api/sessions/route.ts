import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { endOtherSessions, listSessions } from "@/lib/sessions";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The devices on which the student is logged in */
export async function GET() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    return NextResponse.json({ sessions: await listSessions(session.user.id, session.id) });
  } catch (error) {
    console.error("Sessions error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}

/** Logs out all devices but the one that asks */
export async function DELETE() {
  const session = await getCurrentSession();
  if (!session) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });
  try {
    await endOtherSessions(session.user.id, session.id);
    return NextResponse.json({ sessions: await listSessions(session.user.id, session.id) });
  } catch (error) {
    console.error("Sessions error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
