// The bot of ELEVEL, the IELTS app. It connects itself as soon as its token is there, see "IELTS ilovasi" in README.md

import { getRequestContext } from "@cloudflare/next-on-pages";
import { BotApiError, callBotApi, ensureWebhook, getBotToken, SITE_URL, toChat, toUserId } from "../botApi";
import { handlePayment, SUPPORT_TEXT, TERMS_TEXT, type Update } from "../payments";
import { INVITE_PARAM } from "../referrals";
import { getInviteLink, meetByLink } from "../referralStore";
import { EXTRAS, type IeltsPage } from ".";
import { handleExtraPayment } from "./extras";

const APP_URL = `${SITE_URL}/ielts`;

function d1() {
  return getRequestContext().env.DB;
}

const openButton = (text: string, page?: IeltsPage) => ({
  inline_keyboard: [[{ text, web_app: { url: page ? `${APP_URL}?page=${page}` : APP_URL } }]],
});

// ─── Connecting ───

export const hasIeltsBot = () => !!getRequestContext().env.IELTS_BOT_TOKEN;

interface Connected {
  id: string;
  username: string;
  at: number;
  /** Of what connect() sets */
  version?: number;
  /** It has got its name once. After that it can have another one at @BotFather */
  isNamed?: boolean;
}
/** In `meta` */
const KEY = "ieltsBot";
/** The timer looks after the connection once a day, in case somebody has changed it at @BotFather */
const FRESH_MS = 24 * 60 * 60_000;

/** Goes up when something below changes, so that the bot gets it at once */
const VERSION = 2;
const NAME = "ELEVEL";
const DESCRIPTION = "ELEVEL: IELTS mashqlari, to'liq mock exam, AI baho, haftalik ligalar.\n\nRasmiy IELTS emas.";
const SHORT_DESCRIPTION = "IELTS mashqlari, mock exam, AI baho va ligalar.";
/** What this code has written there before */
const OLD_TEXTS = [
  "IELTS'ga tayyorgarlik: to'liq mock exam, Writing va Speaking uchun AI baho, Listening va Reading mashqlari.\n\nRasmiy IELTS emas.",
  "IELTS mock exam, Writing va Speaking uchun AI baho.",
];
const isOurs = (text: string) => !text || OLD_TEXTS.includes(text);
const COMMANDS = [
  { command: "start", description: "Ilovani ochish" },
  { command: "stop", description: "Eslatmalarni o'chirish" },
  { command: "terms", description: "Narxlar va shartlar" },
  { command: "paysupport", description: "To'lov bo'yicha yordam" },
];

const readConnected = async () => {
  const row = await d1().prepare("SELECT value FROM meta WHERE key = ?").bind(KEY).first<{ value: string }>();
  return row && (JSON.parse(row.value) as Connected);
};

/** Tells Telegram where the app and the server of the bot are. What has been written at @BotFather stays */
async function connect(known: Connected | null): Promise<Connected> {
  const call = <T>(method: string, params?: object) => callBotApi<T>(method, params, "ielts");
  const { id, username } = await call<{ id: number; username: string }>("getMe");
  await ensureWebhook("ielts");
  await call("setChatMenuButton", { menu_button: { type: "web_app", text: "Ochish", web_app: { url: APP_URL } } });
  await call("setMyCommands", { commands: COMMANDS });
  const [long, short] = await Promise.all([
    call<{ description: string }>("getMyDescription"),
    call<{ short_description: string }>("getMyShortDescription"),
  ]);
  if (long.description !== DESCRIPTION && isOurs(long.description)) await call("setMyDescription", { description: DESCRIPTION });
  if (short.short_description !== SHORT_DESCRIPTION && isOurs(short.short_description)) await call("setMyShortDescription", { short_description: SHORT_DESCRIPTION });

  // Telegram allows this only a few times a day. If it fails, it is tried again tomorrow
  const isNamed =
    (known?.id === String(id) && known.isNamed) ||
    (await call("setMyName", { name: NAME }).then(
      () => true,
      (error) => console.error("IELTS bot name error:", error)
    )) === true;

  const connected = { id: String(id), username, at: Date.now(), version: VERSION, isNamed };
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
  return known?.id === getBotToken("ielts").split(":")[0] && known.version === VERSION ? known : connect(known);
}

/** For the timer */
export async function lookAfterIeltsBot(): Promise<void> {
  if (!hasIeltsBot()) return;
  const bot = await findBot();
  if (bot && Date.now() - bot.at > FRESH_MS) await connect(bot);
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

/** Whether the bot may remind of the streak */
export async function saveReminds(userId: string, reminds: boolean) {
  await d1().prepare("UPDATE ielts_students SET reminds = ?1 WHERE userId = ?2 AND reminds <> ?1").bind(+reminds, userId).run();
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

const HELLO = "ELEVEL. IELTS mashqlari, to'liq mock exam, AI baho va haftalik ligalar.";
const TERMS = `${TERMS_TEXT.replace("Qooduq Premium shartlari", "ELEVEL Premium shartlari")}
• Bitta obuna shu yerda ham, Qooduqda ham ishlaydi.

Bir martalik to'lovlar

• 1 ta mock exam: ${EXTRAS.mock.stars} Stars. Boshlangan imtihondan chiqib ketsangiz, u qaytarilmaydi.
• Seriyani asrash: ${EXTRAS.freeze.stars} Stars, o'tkazib yuborilgan 1 kun uchun.

ELEVEL natijasi rasmiy IELTS natijasi emas.`;
const STOPPED = "Eslatmalar o'chirildi. Qayta yoqish: /start";

/** Like handleUpdate() of payments.ts, but for this bot */
export async function handleIeltsUpdate(update: Update): Promise<object | null> {
  const paid = await handleExtraPayment(update);
  if (paid !== undefined) return paid;
  const other = await handlePayment(update);
  if (other !== undefined) return other;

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
      await saveReminds(userId, true);
      const sender = await meetByLink(userId, message.text!.split(/\s+/)[1]);
      const invited = sender && !sender.isMe ? `${sender.name || "Do'stingiz"} sizni ELEVEL'da IELTS'ga birga tayyorlanishga chaqirdi.\n\n` : "";
      return reply(invited + HELLO, openButton("Ochish"));
    }
    case "/stop":
      await saveReminds(userId, false);
      return reply(STOPPED);
    case "/paysupport":
      return reply(SUPPORT_TEXT);
    case "/terms":
      return reply(TERMS);
    default:
      return null;
  }
}
