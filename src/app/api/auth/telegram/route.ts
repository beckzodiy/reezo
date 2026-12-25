import { NextResponse } from "next/server";
import { setAuthCookie, startSession } from "@/lib/auth";
import { addReferral } from "@/lib/referralStore";
import { getBotId, loginTelegramUser, verifyIdToken, verifyInitData } from "@/lib/telegramAuth";

export const dynamic = "force-dynamic";
export const runtime = "edge";

/** The Client ID that the website's "Log in with Telegram" button needs. */
export async function GET() {
  try {
    return NextResponse.json({ clientId: Number(getBotId()) });
  } catch {
    return NextResponse.json({ clientId: null }); // the bot is not configured yet
  }
}

/** Body: { initData } from the Mini App, or { idToken } from the website button. */
export async function POST(request: Request) {
  try {
    const { initData, idToken } = await request.json();
    const isMiniApp = typeof initData === "string";
    const profile = isMiniApp
      ? await verifyInitData(initData)
      : typeof idToken === "string"
        ? await verifyIdToken(idToken)
        : null;

    if (!profile) {
      return NextResponse.json(
        { error: "Telegram orqali kirib bo'lmadi. Qaytadan urinib ko'ring." },
        { status: 401 }
      );
    }

    const user = await loginTelegramUser(profile);
    if (user.status === "blocked") {
      return NextResponse.json(
        { error: "Sizning hisobingiz bloklangan. Administratorga murojaat qiling." },
        { status: 403 }
      );
    }

    // If this fails, the new student can learn all the same
    await addReferral(user, profile.startParam).catch((error) => console.error("Referral error:", error));

    const token = await startSession(user, isMiniApp);
    if (isMiniApp) return NextResponse.json({ success: true, token });
    await setAuthCookie(token);
    return NextResponse.json({ success: true, redirectTo: user.role === "admin" ? "/admin" : "/dashboard" });
  } catch (error) {
    console.error("Telegram login error:", error);
    return NextResponse.json({ error: "Tizimda xatolik yuz berdi" }, { status: 500 });
  }
}
