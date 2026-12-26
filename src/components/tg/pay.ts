import { supports, type InvoiceStatus } from "@/lib/telegramWebApp";

/** Lets the student pay an invoice with Telegram Stars. Resolves to false if the student doesn't want to, and throws if it fails. */
export async function pay(getInvoice: () => Promise<{ invoiceUrl: string }>): Promise<boolean> {
  const app = supports("6.1");
  if (!app) throw new Error("Telegram ilovangizni yangilang");
  const { invoiceUrl } = await getInvoice();
  const status = await new Promise<InvoiceStatus>((resolve) => app.openInvoice(invoiceUrl, resolve));
  if (status === "failed") throw new Error("To'lov amalga oshmadi");
  return status !== "cancelled";
}

/** Telegram confirms the payment to the server separately, usually within seconds. Resolves to false if it takes longer. */
export async function waitForPayment(hasArrived: () => Promise<boolean>): Promise<boolean> {
  for (let attempt = 0; attempt < 8; attempt++) {
    if (await hasArrived().catch(() => false)) return true;
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  return false;
}
