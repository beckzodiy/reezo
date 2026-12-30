// Calls to Telegram's Bot API

import { requireSecret } from "./auth";
import { hmacSha256, toHex } from "./crypto";

export const SITE_URL = "https://qooduq.beckzodiy.com";
const MINI_APP_URL = `${SITE_URL}/tg`;

/** There are two bots with the same students: the one of Qooduq, and the one of the IELTS app */
export type BotName = "qooduq" | "ielts";
const BOTS = {
  qooduq: { token: "TELEGRAM_BOT_TOKEN", webhook: `${SITE_URL}/api/telegram/webhook`, secret: "telegram-webhook" },
  ielts: { token: "IELTS_BOT_TOKEN", webhook: `${SITE_URL}/api/ielts/webhook`, secret: "ielts-webhook" },
} as const;

export const getBotToken = (bot: BotName) => requireSecret(BOTS[bot].token);

export class BotApiError extends Error {
  constructor(
    method: string,
    /** Like the status of HTTP: 403 if the student has blocked the bot, 429 if it writes too fast */
    readonly code: number | undefined,
    /** What Telegram says, in English */
    readonly description = "no answer"
  ) {
    super(`Telegram ${method} failed: ${description}`);
  }
}

export async function callBotApi<T>(method: string, params: object = {}, bot: BotName = "qooduq"): Promise<T> {
  const res = await fetch(`https://api.telegram.org/bot${getBotToken(bot)}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
    next: { revalidate: 0 }, // not `cache: "no-store"`: Cloudflare throws an error for that option
  });
  const data = (await res.json()) as { ok: boolean; result: T; error_code?: number; description?: string };
  if (!data.ok) throw new BotApiError(method, data.error_code, data.description);
  return data.result;
}

/** Telegram sends this back in a header, which proves that an update is from Telegram. */
export async function getWebhookSecret(bot: BotName = "qooduq"): Promise<string> {
  return toHex(await hmacSha256(requireSecret("AUTH_SECRET"), BOTS[bot].secret));
}

/** From then on the bot hears of commands, buttons under its messages, its widgets (widgets.ts), payments, who blocks it, and who comes into the channel for Premium. */
export async function ensureWebhook(bot: BotName = "qooduq") {
  const { webhook } = BOTS[bot];
  const { url } = await callBotApi<{ url: string }>("getWebhookInfo", {}, bot);
  if (url && url !== webhook) throw new Error("The bot already has a webhook of another service");
  await callBotApi(
    "setWebhook",
    {
      url: webhook,
      secret_token: await getWebhookSecret(bot),
      allowed_updates: ["message", "callback_query", "widget_query", "pre_checkout_query", "my_chat_member", "chat_member", "subscription"],
    },
    bot
  );
}

/** A page of the Mini App that a button can open, see app/tg/page.tsx */
export type StartPage = "premium" | "mock" | "mockWorks" | "duel" | "native" | "talks";

/** What a button tells the Mini App. `start` is the same as behind "startapp=" in a link */
type StartQuery = { page?: StartPage } | { start?: string };

/** A button under a message that opens the Mini App */
export const appButton = (text: string, query: StartQuery = {}) => {
  const [entry] = Object.entries(query).filter(([, value]) => value);
  return { inline_keyboard: [[{ text, web_app: { url: entry ? `${MINI_APP_URL}?${entry.join("=")}` : MINI_APP_URL } }]] };
};
/** And one that opens an address */
export const linkButton = (text: string, url: string) => ({ inline_keyboard: [[{ text, url }]] });

// ─── Bo'ta ───

/** t.me/addstickers/<name> */
const PACK = "botaligim_qudooq";

/** Which stickers the bot sends: the emoji that belongs to it, and its place in the pack, or null if that is not known */
const STICKERS = {
  tea: ["🍵", 0],
  think: ["💡", 2],
  read: ["📖", 7],
  please: ["🥺", 8],
  ok: ["👍", 9],
  love: ["❤", 10],
  hello: ["👋", 12],
  cry: ["😭", 15],
  cheer: ["🎉", null],
} as const;

export type Sticker = keyof typeof STICKERS;
export type Stickers = Partial<Record<Sticker, string>>;

/** The ids under which the bot can send the stickers. They are different for every bot. */
export async function findStickers(): Promise<Stickers> {
  const { stickers } = await callBotApi<{ stickers: { file_id: string; emoji?: string }[] }>("getStickerSet", { name: PACK });
  const find = (emoji: string, place: number | null) => {
    const fitting = stickers.filter((s) => s.emoji?.startsWith(emoji));
    // If the emoji does not tell which one it is, the place does
    return (fitting.length === 1 ? fitting[0] : place === null ? undefined : stickers[place])?.file_id;
  };
  return Object.fromEntries(Object.entries(STICKERS).map(([name, [emoji, place]]) => [name, find(emoji, place)]));
}

/** Bo'ta is happy about something that a student has got right */
export async function cheer(chat: number) {
  try {
    const { cheer, ok } = await findStickers();
    const sticker = cheer ?? ok;
    if (sticker) await callBotApi("sendSticker", { chat_id: chat, sticker, disable_notification: true });
  } catch (error) {
    console.error("Sticker error:", error); // the answer is more important
  }
}

/** What Bo'ta writes to a student */
export interface Message {
  sticker?: Sticker;
  text: string;
  /** On the button that opens the Mini App */
  button: string;
  page?: StartPage;
  /** The button opens this address instead */
  link?: string;
}

/** First the sticker, but only the text rings, and that not either if it is `isQuiet` */
export async function sendMessage(chat: string, { sticker, text, button, page, link }: Message, stickers: Stickers, isQuiet = false) {
  const file = sticker && stickers[sticker];
  if (file) await callBotApi("sendSticker", { chat_id: chat, sticker: file, disable_notification: true });
  const reply_markup = link ? linkButton(button, link) : appButton(button, { page });
  await callBotApi("sendMessage", { chat_id: chat, text, reply_markup, disable_notification: isQuiet });
}

/** The accounts of Telegram have the id of the chat in theirs */
export const toUserId = (chat: number | string) => `tg-${chat}`;
export const toChat = (userId: string) => userId.slice(3);
