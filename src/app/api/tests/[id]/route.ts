import { NextResponse } from "next/server";
import { readBody, refuse } from "@/lib/respond";
import { deleteTest, getTest, NO_TEST, openTest, saveTest, toTestDraft, withTeacher } from "@/lib/testStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

type Params = { params: { id: string } };

/** An own test with its results, see TestDetails */
export const GET = (_request: Request, { params }: Params) =>
  withTeacher(async (teacher) => {
    const test = await getTest(teacher.id, params.id);
    return test ? NextResponse.json({ test }) : refuse(NO_TEST, 404);
  });

/** Body: a TestDraft, or only { isOpen } */
export const PUT = (request: Request, { params }: Params) =>
  withTeacher(async (teacher) => {
    const body = await readBody(request);
    if (typeof body.isOpen === "boolean") {
      return (await openTest(teacher.id, params.id, body.isOpen)) ? NextResponse.json({ success: true }) : refuse(NO_TEST, 404);
    }
    const draft = toTestDraft(body);
    if (!draft) return refuse("Testda to'ldirilmagan joy bor", 400);
    const reason = await saveTest(teacher.id, params.id, draft);
    if (reason === "missing") return refuse(NO_TEST, 404);
    if (reason === "shape") return refuse("Testni o'quvchilar boshlagan, shuning uchun savol va variantlar soni o'zgarmaydi", 409);
    return NextResponse.json({ success: true });
  });

export const DELETE = (_request: Request, { params }: Params) =>
  withTeacher(async (teacher) =>
    (await deleteTest(teacher.id, params.id)) ? NextResponse.json({ success: true }) : refuse(NO_TEST, 404)
  );
