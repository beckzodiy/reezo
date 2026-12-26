import { NextResponse } from "next/server";
import { readBody, refuse } from "@/lib/respond";
import { createTest, listTests, toTestDraft, withTeacher } from "@/lib/testStore";
import { MOST } from "@/lib/tests";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The own tests of a teacher */
export const GET = () => withTeacher(async (teacher) => NextResponse.json({ tests: await listTests(teacher.id) }));

/** Body: a TestDraft. Returns the id of the new test */
export const POST = (request: Request) =>
  withTeacher(async (teacher) => {
    const draft = toTestDraft(await readBody(request));
    if (!draft) return refuse("Testda to'ldirilmagan joy bor", 400);
    const id = await createTest(teacher.id, draft);
    return id ? NextResponse.json({ id }) : refuse(`Ko'pi bilan ${MOST.tests} ta test saqlanadi. Eskilarini o'chiring`, 409);
  });
