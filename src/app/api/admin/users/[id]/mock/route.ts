import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { forgiveMock } from "@/lib/mockStore";

export const runtime = "edge";

/** Lifts the ban from the IELTS mock exam */
export const DELETE = (_request: Request, { params }: { params: { id: string } }) =>
  withAdmin(async () => NextResponse.json({ success: await forgiveMock(params.id) }));
