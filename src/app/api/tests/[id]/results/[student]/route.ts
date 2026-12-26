import { NextResponse } from "next/server";
import { refuse } from "@/lib/respond";
import { resetResult, withTeacher } from "@/lib/testStore";

export const runtime = "edge";

/** Lets a student try once more. `student` is the public id */
export const DELETE = (_request: Request, { params }: { params: { id: string; student: string } }) =>
  withTeacher(async (teacher) =>
    (await resetResult(teacher.id, params.id, params.student)) ? NextResponse.json({ success: true }) : refuse("Natija topilmadi", 404)
  );
