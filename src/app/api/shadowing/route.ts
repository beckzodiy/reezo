import { NextResponse } from "next/server";
import { countShadowing } from "@/lib/learning";
import { refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The student has said a sentence after a native speaker. The recording itself stays on the phone */
export const POST = () =>
  withUser(async (user) => {
    const score = await countShadowing(user);
    return score === null ? refuse("Native to'liq Premium bilan ochiladi", 403) : NextResponse.json({ score });
  });
