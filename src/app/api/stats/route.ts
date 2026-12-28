import { NextResponse } from "next/server";
import { refuse } from "@/lib/respond";
import { countStudents } from "@/lib/studentCount";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The numbers that the website shows to everybody */
export async function GET() {
  try {
    return NextResponse.json({ students: await countStudents() }, { headers: { "Cache-Control": "public, max-age=600" } });
  } catch (error) {
    console.error("Stats error:", error);
    return refuse("Tizimda xatolik yuz berdi", 503);
  }
}
