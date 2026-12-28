import { NextResponse } from "next/server";
import { getWork } from "@/lib/ielts/store";
import { refuse, withUser } from "@/lib/respond";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The marks and the feedback for something that was written or said */
export const GET = (_: Request, { params }: { params: { id: string } }) =>
  withUser(async (user) => {
    const work = await getWork(user.id, params.id);
    return work ? NextResponse.json(work) : refuse("Bunday natija topilmadi", 404);
  });
