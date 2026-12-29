import { NextResponse } from "next/server";
import { OLD_HEARTS } from "@/lib/game";

export const runtime = "edge";

/** Mistakes cost nothing any more. Only an app that was opened before that still asks, see game.ts */
export const POST = () => NextResponse.json(OLD_HEARTS);
