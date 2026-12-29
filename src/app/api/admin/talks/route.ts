import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { readBody, refuse } from "@/lib/respond";
import { closeTalk, getTalkReports, readTalk } from "@/lib/talkStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The speakers and the last talks, or with ?id=<talk> the messages of one */
export const GET = (request: Request) =>
  withAdmin(async () => {
    const query = new URL(request.url).searchParams;
    const id = query.get("id");
    if (!id) return NextResponse.json(await getTalkReports());
    const talk = await readTalk(id, Number(query.get("before")) || undefined);
    return talk ? NextResponse.json(talk) : refuse("Suhbat topilmadi", 404);
  });

/** Body: { id, isClosed } */
export const PUT = (request: Request) =>
  withAdmin(async (admin) => {
    const { id, isClosed } = await readBody(request);
    if (typeof id !== "string" || typeof isClosed !== "boolean") return refuse("Noto'g'ri so'rov", 400);
    await closeTalk(admin.id, id, isClosed);
    return NextResponse.json(await getTalkReports());
  });
