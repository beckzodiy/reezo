import { NextResponse } from "next/server";
import { listWorks } from "@/lib/mockStore";
import { withTeacher } from "@/lib/testStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** What waits for an examiner. Every teacher and every admin is one */
export const GET = () => withTeacher(async (teacher) => NextResponse.json({ works: await listWorks(teacher.id) }));
