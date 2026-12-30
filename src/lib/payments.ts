import { getRequestContext } from "@cloudflare/next-on-pages";
import { appButton, callBotApi, ensureWebhook, toUserId, type BotName } from "./botApi";
import { onWidgetQuery, type WidgetQuery } from "./widgetQueries";
import { connectChannel, onChannelMember, onSubscription, type MemberUpdate, type SharedChat } from "./channelStore";
import type { User } from "./db";
import { checkGiftPayment, onGiftPaid, onGiftRefunded, readGift } from "./giftStore";
import { toIsoSql } from "./gifts";
import { DUEL_DAYS, DUEL_PARAM } from "./duels";
import { SHORT_PREMIUM_DAYS } from "./native";
import { onOwnMembership } from "./openChannelStore";
import { PREMIUM_PERIOD_SECONDS, PREMIUM_PRICE, PREMIUM_STARS, STUDENT_GIFTS } from "./premium";
import { PROFILE_PARAM } from "./profile";
import { onMembership, setReachable } from "./reach";
import { meetByLink } from "./referralStore";
import { resumeReminders, switchReminders, welcome } from "./reminders";
import { onStory, type StoryMessage } from "./storyStore";
import { SHIELD_NAME } from "./streak";
import { SUPPORT, SUPPORT_LINK } from "./support";
import { guessWord, openWordle } from "./wordleStore";
import { onButtonTap, type ButtonTap } from "./wordQuizStore";

const PAYLOAD_PREFIX = "premium:";
const DAY_MS = 24 * 60 * 60 * 1000;

function d1() {
  return getRequestContext().env.DB;
}

// ─── Premium status ───

/** Premium that is running, bought or given by an admin (see gifts.ts) */
export interface PremiumStatus {
  /** ISO date */
  until: string;
  /** Some of it was paid with Stars, so Telegram renews it */
  isPaid: boolean;
  /** Who has given the part that ends last, or null if that was paid for */
  giver: string | null;
}

// `giver` belongs to the row with the biggest date: SQLite does that for a query with one max()
const PREMIUM = `SELECT userId, max(expiresAt) AS until, count(*) > count(giver) AS isPaid, giver
  FROM premium WHERE expiresAt > ?1`;
type PremiumRow = Omit<PremiumStatus, "isPaid"> & { userId: string; isPaid: number };
const toStatus = ({ until, isPaid, giver }: PremiumRow): PremiumStatus => ({ until, isPaid: isPaid === 1, giver });

export async function getPremium(userId: string): Promise<PremiumStatus | null> {
  const row = await d1()
    .prepare(`${PREMIUM} AND userId = ?2 GROUP BY userId`)
    .bind(new Date().toISOString(), userId)
    .first<PremiumRow>();
  return row && toStatus(row);
}

/** ISO date until which the user has Premium, or null. */
export const getPremiumUntil = async (userId: string): Promise<string | null> => (await getPremium(userId))?.until ?? null;

/**
 * Whether Premium that was not paid with Stars opens the talks in the tab "Native": one of the gifts has to be longer than a week by itself.
 * Every gift is added to the end of what the student already had, so its dates alone don't tell how long it is
 */
async function hasLongGift(userId: string): Promise<boolean> {
  const { results } = await d1()
    .prepare(
      `SELECT createdAt, expiresAt, endedAt IS NULL AS isOpen FROM premium_gifts WHERE userId = ?1
       UNION ALL SELECT unixepoch(createdAt) * 1000, expiresAt, 0 FROM star_payments WHERE userId = ?1 ORDER BY createdAt`
    )
    .bind(userId)
    .all<{ createdAt: number; expiresAt: string; isOpen: number }>();
  let end = 0;
  return results.some(({ createdAt, expiresAt, isOpen }) => {
    const until = Date.parse(expiresAt);
    const days = Math.round((until - Math.max(createdAt, end)) / DAY_MS);
    end = Math.max(end, until);
    return isOpen === 1 && until > Date.now() && days > SHORT_PREMIUM_DAYS;
  });
}

/** Whether somebody may talk in the tab "Native", with native speakers and with Bo'ta AI: with a subscription or a gift of more than a week, and those who work here */
export const opensTalks = async ({ id, role }: Pick<User, "id" | "role">, premium: PremiumStatus | null): Promise<boolean> =>
  role !== "student" || (premium !== null && (premium.isPaid || (await hasLongGift(id))));

/** Everybody who has Premium, by the ids of the users */
export async function listPremium(): Promise<Map<string, PremiumStatus>> {
  const { results } = await d1().prepare(`${PREMIUM} GROUP BY userId`).bind(new Date().toISOString()).all<PremiumRow>();
  return new Map(results.map((row) => [row.userId, toStatus(row)]));
}

// ─── The bot ───

const getLink = async (way: "start" | "startapp", param: string): Promise<string> => {
  const { username } = await callBotApi<{ username: string }>("getMe");
  return `https://t.me/${username}?${way}=${param}`;
};

/** A link that opens the Mini App in Telegram and gives it a parameter */
export const getMiniAppLink = (param: string) => getLink("startapp", param);

/** A link that opens the chat with the bot first. Whoever presses "Start" there can get its messages from then on */
export const getChatLink = (param: string) => getLink("start", param);

const INVOICES = {
  qooduq: { title: "Qooduq Premium", description: "30 kunlik Premium obuna. Har 30 kunda avtomatik yangilanadi." },
  ielts: { title: "ELEVEL Premium", description: "30 kunlik obuna. Qooduqda ham ishlaydi. Har 30 kunda avtomatik yangilanadi." },
};

/** It is the same Premium in both apps, whichever bot takes the Stars */
export async function createPremiumInvoice(userId: string, bot: BotName = "qooduq"): Promise<string> {
  await ensureWebhook(bot); // without it payments can't be confirmed
  return callBotApi<string>(
    "createInvoiceLink",
    {
      ...INVOICES[bot],
      payload: PAYLOAD_PREFIX + userId,
      provider_token: "", // empty for Telegram Stars
      currency: "XTR",
      prices: [{ label: "Premium, 30 kun", amount: PREMIUM_STARS }],
      subscription_period: PREMIUM_PERIOD_SECONDS,
    },
    bot
  );
}

// ─── Webhook updates ───

export interface Update {
  /** Somebody taps a button under a message of the bot */
  callback_query?: ButtonTap;
  /** Or something in one of its widgets */
  widget_query?: WidgetQuery;
  pre_checkout_query?: { id: string; from: { id: number }; total_amount: number; invoice_payload: string };
  /** Somebody comes into a channel where the bot is an administrator, or leaves it */
  chat_member?: MemberUpdate;
  subscription?: { user: { id: number }; invoice_payload: string; state: string };
  my_chat_member?: { chat: { id: number; type: string; username?: string }; new_chat_member: { status: string } };
  message?: {
    message_id: number;
    date: number;
    chat: { id: number; type: string };
    text?: string;
    successful_payment?: {
      total_amount: number;
      invoice_payload: string;
      telegram_payment_charge_id: string;
      subscription_expiration_date?: number;
      is_recurring?: boolean;
      is_first_recurring?: boolean;
    };
    chat_shared?: SharedChat;
    refunded_payment?: { telegram_payment_charge_id: string };
    story?: StoryMessage["story"];
  };
}

export const SUPPORT_TEXT = `To'lov bo'yicha yordam: ${SUPPORT}, info@qooduq.uz yoki +998 77 028 0039.\n\nXabaringizda to'lov sanasi va kvitansiyadagi tranzaksiya raqamini yozing.`;

/** For whoever writes to the bot, where nobody reads it */
const HELP_TEXT = `Bu yerga yozilgan xabarlarni hech kim o'qimaydi 🙈\n\nSavol, taklif yoki muammo bo'lsa, bizga yozing: ${SUPPORT}`;
const HELP_BUTTON = { inline_keyboard: [[{ text: "💬 Yordamga yozish", url: SUPPORT_LINK }]] };

export const TERMS_TEXT = `Qooduq Premium shartlari

• Narxi: ${PREMIUM_STARS} Telegram Stars (taxminan ${PREMIUM_PRICE}), 30 kunga.
• Obuna har 30 kunda avtomatik yangilanadi.
• Sovg'a qilingan Premium (${STUDENT_GIFTS.map(({ days, stars }) => `${days} kun: ${stars} Stars`).join(", ")}) bir marta to'lanadi va o'zi yangilanmaydi.
• Obunani istalgan vaqtda Telegram sozlamalarida, "Stars" bo'limida bekor qilish mumkin. Premium to'langan muddat oxirigacha ishlaydi.
• 18 yoshga to'lmagan bo'lsangiz, to'lovdan oldin ota-onangizdan ruxsat oling.
• Savollar va pulni qaytarish: /paysupport`;

const STOP_TEXT =
  "Mayli, endi darslarni eslatmayman, kunlik so'z ham yubormayman 🤐\n\nFikringiz o'zgarsa, /start bosing yoki ilovada Profil → Eslatmalar bo'limidan yoqing.";

const HELLO = "Qooduqqa xush kelibsiz! 👋\n\n";
const HELLO_TEXT = `${HELLO}Ingliz tilini o'rganishni boshlash uchun ilovani oching.`;
const INVITED_TEXT = (name: string, isNew: boolean) =>
  `${HELLO}${name || "Do'stingiz"} sizni ingliz tilini birga o'ynab o'rganishga taklif qildi.\n\n${
    isNew ? `Birinchi darsingizdan keyin “${SHIELD_NAME}” sovg'a olasiz 🎁 U bir kun dars qilmasangiz ham seriyangizni saqlab qoladi.\n\n` : ""
  }Boshlash uchun ilovani oching.`;
const PROFILE_TEXT = (name: string) =>
  `${HELLO}${name || "Do'stingiz"} sizga Qooduqdagi profilini yubordi. Ko'rish uchun pastdagi tugmani bosing.`;

const DUEL_TEXT = (name: string) =>
  `${HELLO}${name || "Do'stingiz"} sizni ${DUEL_DAYS} kunlik duelga chaqirdi! ⚔️\n\nKim ko'proq dars qilib, ko'proq XP yig'sa, o'sha “${SHIELD_NAME}” yutadi. Boshlash uchun pastdagi tugmani bosing.`;

/**
 * Everything about money, which is the same for both bots. Returns undefined if the update is about something else, or else
 * like handleUpdate()
 */
export async function handlePayment(update: Update): Promise<object | null | undefined> {
  const checkout = update.pre_checkout_query;
  if (checkout) {
    const gift = readGift(checkout.invoice_payload);
    if (gift) {
      const error = await checkGiftPayment(gift, toUserId(checkout.from.id), checkout.total_amount);
      return { method: "answerPreCheckoutQuery", pre_checkout_query_id: checkout.id, ok: !error, ...(error && { error_message: error }) };
    }
    // An invoice link can be forwarded, but it must be paid by the account that gets Premium
    const ok = checkout.invoice_payload === `${PAYLOAD_PREFIX}tg-${checkout.from.id}`;
    return {
      method: "answerPreCheckoutQuery",
      pre_checkout_query_id: checkout.id,
      ok,
      ...(!ok && { error_message: "Bu to'lov boshqa hisob uchun yaratilgan. Premiumni o'z ilovangizdan oling." }),
    };
  }

  if (update.subscription?.invoice_payload.startsWith(PAYLOAD_PREFIX)) {
    await onSubscription(update.subscription.invoice_payload.slice(PAYLOAD_PREFIX.length), update.subscription.state);
    return null;
  }

  const message = update.message;
  if (!message) return undefined;
  const payment = message.successful_payment;
  const gift = payment && readGift(payment.invoice_payload);
  if (gift) {
    await onGiftPaid(gift, payment.telegram_payment_charge_id, payment.total_amount);
    return null;
  }
  if (payment?.invoice_payload.startsWith(PAYLOAD_PREFIX)) {
    const expires = payment.subscription_expiration_date ?? message.date + PREMIUM_PERIOD_SECONDS;
    // Premium is celebrated when it was bought, and not when Telegram renews it
    const isNew = !payment.is_recurring || !!payment.is_first_recurring;
    const userId = payment.invoice_payload.slice(PAYLOAD_PREFIX.length);
    const [until, paidAt] = [expires, message.date].map((seconds) => new Date(seconds * 1000).toISOString());
    // Telegram repeats an update until it is answered, so saving it twice must be harmless
    await d1().batch([
      // Gifts come after what was paid for. When a subscription goes on, they move with it, or else they would be lost
      d1()
        .prepare(
          `UPDATE premium_gifts SET expiresAt = ${toIsoSql("julianday(expiresAt) + max(0, julianday(?2) - julianday(paid.until))")}
           FROM (SELECT max(coalesce(max(expiresAt), ''), ?3) AS until FROM star_payments WHERE userId = ?1 AND refunded = 0) AS paid
           WHERE userId = ?1 AND endedAt IS NULL AND expiresAt > paid.until`
        )
        .bind(userId, until, paidAt),
      d1()
        .prepare(
          `INSERT INTO star_payments (chargeId, userId, stars, expiresAt, createdAt, isNew) VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(chargeId) DO UPDATE SET expiresAt = max(expiresAt, excluded.expiresAt), renews = 1`
        )
        .bind(payment.telegram_payment_charge_id, userId, payment.total_amount, until, paidAt, isNew ? 1 : 0),
    ]);
    return null;
  }

  if (message.refunded_payment) {
    const chargeId = message.refunded_payment.telegram_payment_charge_id;
    await d1().prepare("UPDATE star_payments SET refunded = 1 WHERE chargeId = ?").bind(chargeId).run();
    await onGiftRefunded(chargeId);
    return null;
  }
  return undefined;
}

/** Handles one update. The returned object is a Bot API call that Telegram runs for us. */
export async function handleUpdate(update: Update): Promise<object | null> {
  const paid = await handlePayment(update);
  if (paid !== undefined) return paid;
  if (update.callback_query) return onButtonTap(update.callback_query);
  if (update.widget_query) return onWidgetQuery(update.widget_query);
  if (update.my_chat_member) {
    const { chat, new_chat_member } = update.my_chat_member;
    await onMembership(update.my_chat_member);
    await onOwnMembership(chat.username, new_chat_member.status);
    return null;
  }
  if (update.chat_member) {
    await onChannelMember(update.chat_member);
    return null;
  }

  const message = update.message;
  if (!message) return null;
  if (message.chat.type !== "private") return null;
  await setReachable(toUserId(message.chat.id)); // somebody who writes has not blocked the bot
  if (message.story) return onStory({ ...message, story: message.story });
  const reply = (text: string, extra: object = {}) => ({
    method: "sendMessage",
    chat_id: message.chat.id,
    text,
    ...extra,
  });
  if (message.chat_shared) {
    const answer = await connectChannel(toUserId(message.chat.id), message.chat_shared);
    return answer ? reply(answer, { reply_markup: { remove_keyboard: true } }) : null;
  }
  switch (message.text?.split(/[\s@]/)[0]) {
    case "/start": {
      const param = message.text!.split(/\s+/)[1];
      const sender = await meetByLink(toUserId(message.chat.id), param);
      // Behind a link there is the same button "Start", but then nobody has asked for the reminders
      if (!param) await resumeReminders(message.chat.id);
      await welcome(message.chat.id);
      const isProfile = sender && param.startsWith(PROFILE_PARAM);
      const isDuel = sender && param.startsWith(DUEL_PARAM);
      const writeText = isDuel ? DUEL_TEXT : isProfile ? PROFILE_TEXT : INVITED_TEXT;
      return reply(!sender || sender.isMe ? HELLO_TEXT : writeText(sender.name, sender.isNew), {
        reply_markup: isDuel
          ? appButton("⚔️ Duelni ochish", { start: param })
          : isProfile
            ? appButton("👤 Profilni ochish", { start: param })
            : appButton("🚀 Ilovani ochish"),
      });
    }
    case "/stop":
      await switchReminders(message.chat.id, false);
      return reply(STOP_TEXT);
    case "/wordle":
      await openWordle(message.chat.id);
      return null;
    case "/paysupport":
      return reply(SUPPORT_TEXT);
    case "/terms":
      return reply(TERMS_TEXT);
    default: {
      const answer = await guessWord(message.chat.id, message.text);
      // Pictures and stickers get no answer
      return answer ?? (message.text ? reply(HELP_TEXT, { reply_markup: HELP_BUTTON }) : null);
    }
  }
}
