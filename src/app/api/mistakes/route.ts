import { NextResponse } from "next/server";
import { getGameState } from "@/lib/game";
import { finishMistakes, saveMistakes } from "@/lib/learning";
import { readBody, withUser } from "@/lib/respond";

export const runtime = "edge";

/** Remembers what was answered wrong in a lesson that was not finished. */
export const PUT = (request: Request) =>
  withUser(async (user) => {
    const { mistakes } = await readBody(request);
    await saveMistakes(user.id, mistakes);
    return NextResponse.json({ success: true });
  });

/** Rewards a session with old mistakes. `solved` are the ones that were answered right this time, `score` is in percent. */
export const POST = (request: Request) =>
  withUser(async (user) => {
    const { solved, score } = await readBody(request);
    await finishMistakes(user.id, solved, score);
    return NextResponse.json(await getGameState(user.id));
  });
