import { NextResponse } from "next/server";
import { startSession } from "@/lib/auth";
import type { BotName } from "@/lib/botApi";
import { hasIeltsBot } from "@/lib/ielts/bot";
import { enterIelts } from "@/lib/ielts/store";
import { addReferral } from "@/lib/referralStore";
import { readBody, refuse } from "@/lib/respond";
import { loginTelegramUser, verifyInitData, type TelegramProfile } from "@/lib/telegramAuth";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** Which bot has opened the app. Usually its own, but a button of Qooduq's bot can lead here too */
async function findVisitor(initData: string): Promise<{ profile: TelegramProfile; bot: BotName } | null> {
  for (const bot of hasIeltsBot() ? (["ielts", "qooduq"] as const) : (["qooduq"] as const)) {
    const profile = await verifyInitData(initData, bot);
    if (profile) return { profile, bot };
  }
  return null;
}

/** Body: { initData } from the IELTS app. The account is the same as in Qooduq, because Telegram gives both bots the same id */
export async function POST(request: Request) {
  try {
    const { initData } = await readBody(request);
    const visitor = typeof initData === "string" ? await findVisitor(initData) : null;
    if (!visitor) return refuse(hasIeltsBot() ? "Telegram orqali kirib bo'lmadi. Ilovani qayta oching." : "Bot hali ulanmagan.", 401);
    const { profile, bot } = visitor;
    const user = await loginTelegramUser(profile, bot);
    if (user.status === "blocked") return refuse("Hisobingiz bloklangan.", 403);
    await enterIelts(user.id, bot === "ielts" && profile.canWrite === true);
    // If this fails, the new student can learn all the same
    await addReferral(user, profile.startParam).catch((error) => console.error("Referral error:", error));
    return NextResponse.json({ token: await startSession(user, true) });
  } catch (error) {
    console.error("IELTS login error:", error);
    return refuse("Tizimda xatolik yuz berdi", 500);
  }
}
