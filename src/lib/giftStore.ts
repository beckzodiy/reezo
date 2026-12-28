// Premium that a student gives to one of the best, paid with Telegram Stars

import { getRequestContext } from "@cloudflare/next-on-pages";
import { callBotApi, ensureWebhook, findStickers, sendMessage, toChat, type Message } from "./botApi";
import { getUserById, type User } from "./db";
import { giveGift } from "./gifts";
import { GIFT_PLACES, STUDENT_GIFTS } from "./premium";
import { toFirstName } from "./profile";
import { getBestPlace } from "./rating";
import { writeTo } from "./reach";
import { isNight } from "./time";

const PREFIX = "gift";
/** Stands where otherwise the id of an admin stands */
const NO_ADMIN = "stars";
const NO_NAME = "Do'stingiz";
const REFUSED = {
  self: "O'zingizga sovg'a qilib bo'lmaydi",
  place: `Premium faqat reytingdagi eng yaxshi ${GIFT_PLACES} o'quvchiga sovg'a qilinadi`,
  payer: "Bu to'lov boshqa hisob uchun yaratilgan. Sovg'ani o'z ilovangizdan qiling.",
  price: "Sovg'a narxi o'zgardi. Uni ilovada qaytadan tanlang.",
};

export interface StarGift {
  days: number;
  giverId: string;
  userId: string;
}

const writeNews = (name: string, giver: string, days: number): Message => ({
  sticker: "love",
  text: `${name ? `${name}, sizga` : "Sizga"} sovg'a bor! 🎁\n\n${giver} sizga ${days} kunlik Premium sovg'a qildi 👑\n\nIlovani oching, u sizni kutyapti!`,
  button: "🎁 Sovg'ani ochish",
});

function d1() {
  return getRequestContext().env.DB;
}

export async function canGetGift(userId: string): Promise<boolean> {
  const place = await getBestPlace(userId);
  return place !== null && place <= GIFT_PLACES;
}

/** What the payment for a gift is for, or null if it is for something else */
export function readGift(payload: string): StarGift | null {
  const [prefix, days, giverId, userId] = payload.split(":");
  return prefix === PREFIX && userId ? { days: Number(days), giverId, userId } : null;
}

/** Why a gift can't be paid, or null. An invoice stays valid, so all of this is asked again right before the payment. */
export async function checkGift({ giverId, userId }: Pick<StarGift, "giverId" | "userId">, payerId: string): Promise<string | null> {
  if (giverId !== payerId) return REFUSED.payer;
  if (giverId === userId) return REFUSED.self;
  return (await canGetGift(userId)) ? null : REFUSED.place;
}

/** Like checkGift(), but right before the payment: links with an earlier price can still be opened */
export async function checkGiftPayment(gift: StarGift, payerId: string, stars: number): Promise<string | null> {
  const isPriceOfToday = STUDENT_GIFTS.some((option) => option.days === gift.days && option.stars === stars);
  return isPriceOfToday ? checkGift(gift, payerId) : REFUSED.price;
}

export async function createGiftInvoice(giver: User, receiver: User, { days, stars }: (typeof STUDENT_GIFTS)[number]): Promise<string> {
  await ensureWebhook(); // without it payments can't be confirmed
  return callBotApi<string>("createInvoiceLink", {
    title: `Sovg'a: ${days} kunlik Premium`,
    description: `${toFirstName(receiver.name) || "O'quvchi"} uchun ${days} kunlik Qooduq Premium. Bir marta to'lanadi, o'zi yangilanmaydi.`,
    payload: [PREFIX, days, giver.id, receiver.id].join(":"),
    provider_token: "", // empty for Telegram Stars
    currency: "XTR",
    prices: [{ label: `Premium, ${days} kun`, amount: stars }],
  });
}

/** Telegram repeats what it tells until it is answered. The gift comes only once, and so does the message about it. */
export async function onGiftPaid({ days, giverId, userId }: StarGift, chargeId: string, stars: number): Promise<void> {
  const [giver, receiver] = await Promise.all([getUserById(giverId), getUserById(userId)]);
  // The account was deleted while the gift was being paid
  if (!receiver) {
    await callBotApi("refundStarPayment", { user_id: Number(toChat(giverId)), telegram_payment_charge_id: chargeId });
    return;
  }
  const name = toFirstName(giver?.name ?? "") || NO_NAME;
  const isNew = await giveGift({ id: chargeId, userId, adminId: NO_ADMIN, giver: name, message: "", days, paid: { giverId, stars } });
  if (!isNew) return;
  const tell = async () => {
    const stickers = await findStickers().catch(() => ({}));
    await writeTo(userId, (chat) => sendMessage(chat, writeNews(toFirstName(receiver.name), name, days), stickers, isNight()));
  };
  // Whoever has no chat with the bot sees the gift in the app
  getRequestContext().ctx.waitUntil(tell().catch((error) => console.error("Gift message error:", error)));
}

/** The money has gone back, so the gift ends */
export async function onGiftRefunded(chargeId: string): Promise<void> {
  await d1()
    .prepare("UPDATE premium_gifts SET endedAt = coalesce(endedAt, ?), stars = 0 WHERE id = ? AND giverId IS NOT NULL")
    .bind(Date.now(), chargeId)
    .run();
}
