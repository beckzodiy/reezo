import { NextResponse } from "next/server";
import { getReferrals } from "@/lib/referralStore";
import { withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The invitation of the student, and the friends who have come with it */
export const GET = () => withUser(async (user) => NextResponse.json(await getReferrals(user.id)));
