import { NextResponse } from "next/server";
import { PERIODS } from "@/lib/periods";
import { canWriteNote, getRating } from "@/lib/rating";
import { NoteError, writeNote } from "@/lib/ratingNoteStore";
import { readBody, refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** One of the first three writes a note: { period, text } → the ranking with it */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const body = await readBody(request);
    const period = PERIODS.find((p) => p === body.period);
    if (!period || typeof body.text !== "string" || body.text.length > 1000) return refuse("Noto'g'ri so'rov", 400);
    const { me } = await getRating(user, period);
    if (!me || !canWriteNote(me)) return refuse("Fikrni faqat top 3 yozadi. Reytingda oldinga chiqing!", 403);
    try {
      await writeNote({ id: user.id, name: user.name }, period, body.text);
    } catch (error) {
      if (error instanceof NoteError) return refuse(error.message, 422);
      throw error;
    }
    return NextResponse.json(await getRating(user, period));
  });
