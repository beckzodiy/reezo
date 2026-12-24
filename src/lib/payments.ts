import { getRequestContext } from "@cloudflare/next-on-pages";
import { requireSecret } from "./auth";
import { hmacSha256, toHex } from "./crypto";
import { PREMIUM_PERIOD_SECONDS, PREMIUM_STARS } from "./premium";

const SITE_URL = "https://qooduq.beckzodiy.com";
const WEBHOOK_URL = `${SITE_URL}/api/telegram/webhook`;
export const MINI_APP_URL = `${SITE_URL}/tg`;

const PAYLOAD_PREFIX = "premium:";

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

/** Everybody who has Premium, by the ids of the users */
export async function listPremium(): Promise<Map<string, PremiumStatus>> {
  const { results } = await d1().prepare(`${PREMIUM} GROUP BY userId`).bind(new Date().toISOString()).all<PremiumRow>();
  return new Map(results.map((row) => [row.userId, toStatus(row)]));
}

// ─── Bot API ───

async function callBotApi<T>(method: string, params: object = {}): Promise<T> {
  const token = requireSecret("TELEGRAM_BOT_TOKEN");
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
    next: { revalidate: 0 }, // not `cache: "no-store"`: Cloudflare throws an error for that option
  });
  const data = (await res.json()) as { ok: boolean; result: T; description?: string };
  if (!data.ok) throw new Error(`Telegram ${method} failed: ${data.description}`);
  return data.result;
}

/** A link that opens the Mini App in Telegram and gives it a parameter */
export async function getMiniAppLink(param: string): Promise<string> {
  const { username } = await callBotApi<{ username: string }>("getMe");
  return `https://t.me/${username}?startapp=${param}`;
}

/** Telegram sends this back in a header, which proves that an update is from Telegram. */
export async function getWebhookSecret(): Promise<string> {
  return toHex(await hmacSha256(requireSecret("AUTH_SECRET"), "telegram-webhook"));
}

/** Payments cannot be confirmed without the webhook, so this runs before every invoice. */
async function ensureWebhook() {
  const { url } = await callBotApi<{ url: string }>("getWebhookInfo");
  if (url && url !== WEBHOOK_URL) throw new Error("The bot already has a webhook of another service");
  await callBotApi("setWebhook", {
    url: WEBHOOK_URL,
    secret_token: await getWebhookSecret(),
    allowed_updates: ["message", "pre_checkout_query"],
  });
}

export async function createPremiumInvoice(userId: string): Promise<string> {
  await ensureWebhook();
  return callBotApi<string>("createInvoiceLink", {
    title: "Qooduq Premium",
    description: "30 kunlik Premium obuna. Har 30 kunda avtomatik yangilanadi.",
    payload: PAYLOAD_PREFIX + userId,
    provider_token: "", // empty for Telegram Stars
    currency: "XTR",
    prices: [{ label: "Premium, 30 kun", amount: PREMIUM_STARS }],
    subscription_period: PREMIUM_PERIOD_SECONDS,
  });
}

// ─── Webhook updates ───

interface Update {
  pre_checkout_query?: { id: string; from: { id: number }; invoice_payload: string };
  message?: {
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
    refunded_payment?: { telegram_payment_charge_id: string };
  };
}

const SUPPORT_TEXT =
  "To'lov bo'yicha yordam: info@qooduq.uz yoki +998 77 028 0039.\n\nXabaringizda to'lov sanasi va kvitansiyadagi tranzaksiya raqamini yozing.";

const TERMS_TEXT = `Qooduq Premium shartlari

• Narxi: ${PREMIUM_STARS} Telegram Stars, 30 kunga.
• Obuna har 30 kunda avtomatik yangilanadi.
• Uni istalgan vaqtda Telegram sozlamalarida, "Stars" bo'limida bekor qilish mumkin. Premium to'langan muddat oxirigacha ishlaydi.
• 18 yoshga to'lmagan bo'lsangiz, to'lovdan oldin ota-onangizdan ruxsat oling.
• Savollar va pulni qaytarish: /paysupport`;

/** Handles one update. The returned object is a Bot API call that Telegram runs for us. */
export async function handleUpdate(update: Update): Promise<object | null> {
  const checkout = update.pre_checkout_query;
  if (checkout) {
    // An invoice link can be forwarded, but it must be paid by the account that gets Premium
    const ok = checkout.invoice_payload === `${PAYLOAD_PREFIX}tg-${checkout.from.id}`;
    return {
      method: "answerPreCheckoutQuery",
      pre_checkout_query_id: checkout.id,
      ok,
      ...(!ok && { error_message: "Bu to'lov boshqa hisob uchun yaratilgan. Premiumni o'z ilovangizdan oling." }),
    };
  }

  const message = update.message;
  if (!message) return null;

  const payment = message.successful_payment;
  if (payment?.invoice_payload.startsWith(PAYLOAD_PREFIX)) {
    const expires = payment.subscription_expiration_date ?? message.date + PREMIUM_PERIOD_SECONDS;
    // Premium is celebrated when it was bought, and not when Telegram renews it
    const isNew = !payment.is_recurring || !!payment.is_first_recurring;
    // Telegram repeats an update until it is answered, so saving it twice must be harmless
    await d1()
      .prepare(
        `INSERT INTO star_payments (chargeId, userId, stars, expiresAt, createdAt, isNew) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(chargeId) DO UPDATE SET expiresAt = max(expiresAt, excluded.expiresAt)`
      )
      .bind(
        payment.telegram_payment_charge_id,
        payment.invoice_payload.slice(PAYLOAD_PREFIX.length),
        payment.total_amount,
        new Date(expires * 1000).toISOString(),
        new Date(message.date * 1000).toISOString(),
        isNew ? 1 : 0
      )
      .run();
    return null;
  }

  if (message.refunded_payment) {
    await d1()
      .prepare("UPDATE star_payments SET refunded = 1 WHERE chargeId = ?")
      .bind(message.refunded_payment.telegram_payment_charge_id)
      .run();
    return null;
  }

  if (message.chat.type !== "private") return null;
  const reply = (text: string, extra: object = {}) => ({
    method: "sendMessage",
    chat_id: message.chat.id,
    text,
    ...extra,
  });
  switch (message.text?.split(/[\s@]/)[0]) {
    case "/start":
      return reply("Qooduqqa xush kelibsiz! 👋\n\nIngliz tilini o'rganishni boshlash uchun ilovani oching.", {
        reply_markup: {
          inline_keyboard: [[{ text: "🚀 Ilovani ochish", web_app: { url: MINI_APP_URL } }]],
        },
      });
    case "/paysupport":
      return reply(SUPPORT_TEXT);
    case "/terms":
      return reply(TERMS_TEXT);
    default:
      return null;
  }
}
