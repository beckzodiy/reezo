import { NextResponse } from "next/server";
import { refuse, withUser } from "@/lib/respond";
import { SEARCH_FROM, toUsername } from "@/lib/usernames";
import { findStudents } from "@/lib/usernameStore";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** Finds students by the beginning of their username: ?search=… */
export const GET = (request: Request) =>
  withUser(async () => {
    const search = new URL(request.url).searchParams.get("search");
    // The link to a profile that was cut off leads here too
    if (search === null) return refuse("Bunday profil topilmadi", 404);
    const letters = toUsername(search);
    const isUseful = letters.length >= SEARCH_FROM && /^[a-z0-9_]+$/.test(letters);
    return NextResponse.json({ students: isUseful ? await findStudents(letters) : [] });
  });
