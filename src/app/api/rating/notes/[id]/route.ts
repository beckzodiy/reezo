import { NextResponse } from "next/server";
import { react, removeNote } from "@/lib/ratingNoteStore";
import { REACTIONS } from "@/lib/ratingNotes";
import { readBody, refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

const GONE = "Bu fikr endi yo'q";

/** Reacts to a note: { reaction: "heart" | "fire" | "star" | null } → the note */
export const POST = (request: Request, { params }: { params: { id: string } }) =>
  withUser(async (user) => {
    const { reaction } = await readBody(request);
    const kind = REACTIONS.find((r) => r === reaction) ?? null;
    if (!kind && reaction !== null) return refuse("Noto'g'ri so'rov", 400);
    const note = await react(params.id, user, kind);
    return note ? NextResponse.json(note) : refuse(GONE, 404);
  });

export const DELETE = (_request: Request, { params }: { params: { id: string } }) =>
  withUser(async (user) => ((await removeNote(params.id, user)) ? NextResponse.json({ ok: true }) : refuse(GONE, 404)));
