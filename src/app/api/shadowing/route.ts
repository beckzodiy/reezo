import { NextResponse } from "next/server";
import { countShadowing } from "@/lib/learning";
import { withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The student has said a sentence after a native speaker. The recording itself stays on the phone */
export const POST = () =>
  withUser(async (user) => NextResponse.json({ score: await countShadowing(user.id) }));
