import { NextResponse } from "next/server";
import { getGameState } from "@/lib/game";
import { collectChannelXp, getChannelTask } from "@/lib/openChannelStore";
import { refuse, withUser } from "@/lib/respond";

export const runtime = "edge";

/** The student collects the XP of today for being in the open channel. Whoever is not in it is told so */
export const POST = () =>
  withUser(async (user) => {
    if (!(await getChannelTask(user.id))) return refuse("Bu topshiriq hozircha yopiq", 409);
    const place = await collectChannelXp(user.id);
    if (!place) return refuse("Hozir tekshirib bo'lmadi. Birozdan so'ng qayta urinib ko'ring.", 502);
    return NextResponse.json({ isMember: place === "in", game: await getGameState(user.id) });
  });
