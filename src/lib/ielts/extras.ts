// What is bought once with Telegram Stars: a single mock exam, or a freeze for the streak. There is no balance of Stars in
// the app. Everything is paid for directly, with an invoice of the bot. Premium is in ../payments.ts

import { getRequestContext } from "@cloudflare/next-on-pages";
import { callBotApi, ensureWebhook, toUserId } from "../botApi";
import type { Update } from "../payments";
import { tashkentDay } from "../time";
import { EXTRAS, type ExtraKind } from ".";
import { refuseExtra } from "./shop";

const PREFIX = "elevel";

function d1() {
  return getRequestContext().env.DB;
}

export const isExtraKind = (kind: unknown): kind is ExtraKind => typeof kind === "string" && Object.keys(EXTRAS).includes(kind);

const INVOICES: Record<ExtraKind, { title: string; description: string }> = {
  mock: { title: "ELEVEL: 1 ta mock exam", description: "Listening, Reading, Writing va Speaking, band va ELEVEL sertifikati. Chiqib ketilgan imtihon qaytarilmaydi." },
  freeze: { title: "ELEVEL: seriyani asrash", description: "1 kun mashq qilmasangiz ham seriya saqlanadi." },
};

export async function createExtraInvoice(userId: string, kind: ExtraKind): Promise<string> {
  await ensureWebhook("ielts"); // without it payments can't be confirmed
  return callBotApi<string>(
    "createInvoiceLink",
    {
      ...INVOICES[kind],
      payload: [PREFIX, kind, userId].join(":"),
      provider_token: "", // empty for Telegram Stars
      currency: "XTR",
      prices: [{ label: INVOICES[kind].title, amount: EXTRAS[kind].stars }],
    },
    "ielts"
  );
}

/** What a payment is for, or null if it is for something else */
function read(payload: string): { kind: ExtraKind; userId: string } | null {
  const [prefix, kind, userId] = payload.split(":");
  return prefix === PREFIX && isExtraKind(kind) && userId ? { kind, userId } : null;
}

const REFUSED = {
  payer: "Bu to'lov boshqa hisob uchun yaratilgan. Uni o'z ilovangizdan qiling.",
  price: "Narx o'zgardi. Ilovada qaytadan tanlang.",
};

/** Like handlePayment() of payments.ts. Returns undefined if the update is about something else */
export async function handleExtraPayment(update: Update): Promise<object | null | undefined> {
  const checkout = update.pre_checkout_query;
  const wanted = checkout && read(checkout.invoice_payload);
  if (checkout && wanted) {
    // Old invoices stay valid and can be sent on, so everything is asked again right before the payment
    const error =
      wanted.userId !== toUserId(checkout.from.id)
        ? REFUSED.payer
        : checkout.total_amount !== EXTRAS[wanted.kind].stars
          ? REFUSED.price
          : await refuseExtra(wanted.userId, wanted.kind);
    return { method: "answerPreCheckoutQuery", pre_checkout_query_id: checkout.id, ok: !error, ...(error && { error_message: error }) };
  }

  const payment = update.message?.successful_payment;
  const paid = payment && read(payment.invoice_payload);
  if (payment && paid) {
    // Telegram repeats an update until it is answered
    await d1()
      .prepare("INSERT OR IGNORE INTO ielts_extras (id, userId, kind, day, stars, createdAt) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(payment.telegram_payment_charge_id, paid.userId, paid.kind, tashkentDay(), payment.total_amount, Date.now())
      .run();
    return null;
  }

  const refund = update.message?.refunded_payment;
  if (refund) {
    const { meta } = await d1().prepare("UPDATE ielts_extras SET isRefunded = 1 WHERE id = ?").bind(refund.telegram_payment_charge_id).run();
    if (meta.changes > 0) return null;
  }
  return undefined;
}

const TICKET = "userId = ?1 AND kind = 'mock' AND usedFor IS NULL AND isRefunded = 0";

/** Mock exams that are paid for and not taken yet */
export async function countTickets(userId: string): Promise<number> {
  const row = await d1().prepare(`SELECT count(*) AS n FROM ielts_extras WHERE ${TICKET}`).bind(userId).first<{ n: number }>();
  return row!.n;
}

/** One of them is for this attempt now */
export async function useTicket(userId: string, attemptId: string): Promise<void> {
  await d1()
    .prepare(`UPDATE ielts_extras SET usedFor = ?2 WHERE id = (SELECT id FROM ielts_extras WHERE ${TICKET} ORDER BY createdAt LIMIT 1)`)
    .bind(userId, attemptId)
    .run();
}
