// The bot of the IELTS app. It connects itself as soon as its token is there, see "IELTS ilovasi" in README.md

import { getRequestContext } from "@cloudflare/next-on-pages";
import { BotApiError, callBotApi, ensureWebhook, getBotToken, SITE_URL, toChat, toUserId } from "../botApi";
import { handlePayment, SUPPORT_TEXT, TERMS_TEXT, type Update } from "../payments";
import { INVITE_PARAM } from "../referrals";
import { getInviteLink, meetByLink } from "../referralStore";

const APP_URL = `${SITE_URL}/ielts`;

function d1() {
  return getRequestContext().env.DB;
}

/** The pages of the app that a button can open */
export type IeltsPage = "mock" | "premium";

const openButton = (text: string, page?: IeltsPage) => ({
  inline_keyboard: [[{ text, web_app: { url: page ? `${APP_URL}?page=${page}` : APP_URL } }]],
});

// ─── Connecting ───

export const hasIeltsBot = () => !!getRequestContext().env.IELTS_BOT_TOKEN;

interface Connected {
  id: string;
  username: string;
  at: number;
}
/** In `meta` */
const KEY = "ieltsBot";
/** The timer looks after the connection once a day, in case somebody has changed it at @BotFather */
const FRESH_MS = 24 * 60 * 60_000;

const DESCRIPTION = "IELTS'ga tayyorgarlik: to'liq mock exam, Writing va Speaking uchun AI baho, Listening va Reading mashqlari.\n\nRasmiy IELTS emas.";
const SHORT_DESCRIPTION = "IELTS mock exam, Writing va Speaking uchun AI baho.";
const COMMANDS = [
  { command: "start", description: "Ilovani ochish" },
  { command: "terms", description: "Premium shartlari" },
  { command: "paysupport", description: "To'lov bo'yicha yordam" },
];

const readConnected = async () => {
  const row = await d1().prepare("SELECT value FROM meta WHERE key = ?").bind(KEY).first<{ value: string }>();
  return row && (JSON.parse(row.value) as Connected);
};

/** Tells Telegram where the app and the server of the bot are. What has been written at @BotFather stays */
async function connect(): Promise<Connected> {
  const call = <T>(method: string, params?: object) => callBotApi<T>(method, params, "ielts");
  const { id, username } = await call<{ id: number; username: string }>("getMe");
  await ensureWebhook("ielts");
  await call("setChatMenuButton", { menu_button: { type: "web_app", text: "Ochish", web_app: { url: APP_URL } } });
  await call("setMyCommands", { commands: COMMANDS });
  const [long, short] = await Promise.all([
    call<{ description: string }>("getMyDescription"),
    call<{ short_description: string }>("getMyShortDescription"),
  ]);
  if (!long.description) await call("setMyDescription", { description: DESCRIPTION });
  if (!short.short_description) await call("setMyShortDescription", { short_description: SHORT_DESCRIPTION });

  const connected = { id: String(id), username, at: Date.now() };
  await d1()
    .prepare("INSERT INTO meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2")
    .bind(KEY, JSON.stringify(connected))
    .run();
  return connected;
}

/** The name of the bot. Connects it if this is its first time, or another one than before. Null if there is no token */
async function findBot(): Promise<Connected | null> {
  if (!hasIeltsBot()) return null;
  const known = await readConnected();
  return known?.id === getBotToken("ielts").split(":")[0] ? known : connect();
}

/** For the timer */
export async function lookAfterIeltsBot(): Promise<void> {
  if (!hasIeltsBot()) return;
  const bot = await findBot();
  if (bot && Date.now() - bot.at > FRESH_MS) await connect();
}

/** What a student sends to friends. They count in both apps */
export async function getIeltsLink(userId: string): Promise<string | null> {
  const bot = await findBot().catch((error) => {
    console.error("IELTS bot error:", error);
    return null;
  });
  if (!bot) return getInviteLink(userId).catch(() => null);
  const user = await d1().prepare("SELECT publicId FROM users WHERE id = ?").bind(userId).first<{ publicId: string }>();
  return `https://t.me/${bot.username}?start=${INVITE_PARAM}${user!.publicId}`;
}

// ─── Messages ───

/** Whether the bot has an open chat with somebody. It does not have to be a student yet, then nothing is remembered */
export async function setIeltsChat(userId: string, isOpen: boolean) {
  await d1().prepare("UPDATE ielts_students SET hasChat = ?1 WHERE userId = ?2 AND hasChat <> ?1").bind(+isOpen, userId).run();
}

/** Writes to a student of the IELTS app. Returns false if that bot can't reach this person */
export async function tellIeltsStudent(userId: string, { text, button, page }: { text: string; button: string; page?: IeltsPage }, isQuiet: boolean): Promise<boolean> {
  if (!hasIeltsBot()) return false;
  const student = await d1().prepare("SELECT 1 FROM ielts_students WHERE userId = ? AND hasChat = 1").bind(userId).first();
  if (!student) return false;
  try {
    await callBotApi("sendMessage", { chat_id: toChat(userId), text, reply_markup: openButton(button, page), disable_notification: isQuiet }, "ielts");
    return true;
  } catch (error) {
    if (!(error instanceof BotApiError) || (error.code !== 403 && error.code !== 400)) throw error;
    await setIeltsChat(userId, false);
    return false;
  }
}

const HELLO = "To'liq mock exam. Writing va Speaking uchun AI baho. Listening va Reading mashqlari.";
const TERMS = `${TERMS_TEXT.replace("Qooduq Premium shartlari", "Premium shartlari")}\n• Bitta obuna shu yerda ham, Qooduqda ham ishlaydi.`;

/** Like handleUpdate() of payments.ts, but for this bot */
export async function handleIeltsUpdate(update: Update): Promise<object | null> {
  const paid = await handlePayment(update);
  if (paid !== undefined) return paid;

  const member = update.my_chat_member;
  if (member) {
    if (member.chat.type === "private") await setIeltsChat(toUserId(member.chat.id), member.new_chat_member.status !== "kicked");
    return null;
  }
  const message = update.message;
  if (message?.chat.type !== "private") return null;
  const userId = toUserId(message.chat.id);
  await setIeltsChat(userId, true);
  const reply = (text: string, reply_markup?: object) => ({ method: "sendMessage", chat_id: message.chat.id, text, ...(reply_markup && { reply_markup }) });
  switch (message.text?.split(/[\s@]/)[0]) {
    case "/start": {
      const sender = await meetByLink(userId, message.text!.split(/\s+/)[1]);
      const invited = sender && !sender.isMe ? `${sender.name || "Do'stingiz"} sizni IELTS'ga birga tayyorlanishga chaqirdi.\n\n` : "";
      return reply(invited + HELLO, openButton("Ochish"));
    }
    case "/paysupport":
      return reply(SUPPORT_TEXT);
    case "/terms":
      return reply(TERMS);
    default:
      return null;
  }
}
