import { NextResponse } from "next/server";
import { listCollectibles } from "@/lib/collectionStore";
import { withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** What the student has bought while there was a shop */
export const GET = () => withUser(async (user) => NextResponse.json({ items: await listCollectibles(user.id) }));
