import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin";
import { BotApiError, ensureWebhook } from "@/lib/botApi";
import { BUTTON_LENGTH, TEXT_LENGTH, toLink, type Broadcast } from "@/lib/broadcast";
import { getReach, listBroadcasts, sendTry, startBroadcast } from "@/lib/broadcastStore";
import { isRequestId, readBody, refuse } from "@/lib/respond";

export const runtime = "edge";

/** Whom the bot can write to, and what was sent to all of them until now */
export const GET = () =>
  withAdmin(async () => {
    const [reach, broadcasts] = await Promise.all([getReach(), listBroadcasts()]);
    return NextResponse.json({ reach, broadcasts });
  });

/** A message for all students, or what is wrong with it */
function toBroadcast({ text, button, link }: Record<string, unknown>): Broadcast | string {
  if (typeof text !== "string" || !text.trim()) return "Xabar matnini yozing";
  if (text.length > TEXT_LENGTH) return `Matn ko'pi bilan ${TEXT_LENGTH} belgi bo'ladi`;
  if (button === null) return { text: text.trim(), button, link: null };
  if (typeof button !== "string" || !button.trim() || button.length > BUTTON_LENGTH) return "Tugmadagi so'zni yozing";
  if (link === null) return { text: text.trim(), button: button.trim(), link };
  const address = typeof link === "string" ? toLink(link) : null;
  return address ? { text: text.trim(), button: button.trim(), link: address } : "Havola noto'g'ri. Masalan: https://t.me/qooduq";
}

/**
 * Body: { text, button, link }, see Broadcast. With `isTry` only the admin who asks gets the message. Otherwise it needs an
 * `requestId`, and /api/admin/broadcasts/<requestId> then sends it bit by bit.
 */
export const POST = (request: Request) =>
  withAdmin(async (admin) => {
    const { requestId, isTry, ...body } = await readBody(request);
    const broadcast = toBroadcast(body);
    if (typeof broadcast === "string") return refuse(broadcast, 400);
    if (!isTry) {
      if (!isRequestId(requestId)) return refuse("Noto'g'ri so'rov", 400);
      // So that the bot hears who blocks it
      await ensureWebhook().catch((error) => console.error("Webhook error:", error));
      await startBroadcast(requestId, admin.id, broadcast);
      return NextResponse.json({ reach: await getReach(), broadcasts: await listBroadcasts() });
    }
    if (!admin.id.startsWith("tg-")) return refuse("O'zingizga yuborish uchun boshqaruvni Telegram'dagi ilovada oching", 400);
    try {
      if (await sendTry(admin.id, broadcast)) return refuse("Bot sizga yoza olmadi. Avval botni oching va /start bosing.", 409);
    } catch (error) {
      console.error("Broadcast sample error:", error);
      return refuse(error instanceof BotApiError ? `Telegram qabul qilmadi: ${error.description}` : "Telegram javob bermadi", 502);
    }
    return NextResponse.json({ success: true });
  });
