// Widgets of Telegram (Bot API 10.4): small pages that are drawn inside a message of the bot. They are in wordQuizWidget.ts
// and wordleWidget.ts. Older apps show only the words below a widget, so there is always a way with plain messages too.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { BotApiError, callBotApi } from "./botApi";
import { addDays, tashkentDay } from "./time";

/** So long somebody whose app could not show a widget gets plain messages. Then the bot tries it again, the app may be newer */
const PLAIN_DAYS = 30;

function d1() {
  return getRequestContext().env.DB;
}

// ─── Who can see them ───

/** What is known about the app of a student, `v` in SQL_VIEW */
export interface WidgetView {
  /** Whether a widget has asked the bot something. Null if there is no row yet */
  isSeen: number | null;
  /** YYYY-MM-DD in Tashkent */
  plainUntil: string | null;
}

export const VIEW_COLUMNS = "v.userId IS NOT NULL AS isSeen, v.plainUntil";
export const VIEW_JOIN = "LEFT JOIN widget_views v ON v.userId = u.id";

export const wantsPlain = ({ plainUntil }: WidgetView) => plainUntil !== null && plainUntil >= tashkentDay();
/** Whoever has used a widget before needs no words about what to do if there is none */
export const knowsWidgets = ({ isSeen, plainUntil }: WidgetView) => isSeen === 1 && plainUntil === null;

export async function getView(userId: string): Promise<WidgetView> {
  const view = await d1().prepare("SELECT 1 AS isSeen, plainUntil FROM widget_views WHERE userId = ?").bind(userId).first<WidgetView>();
  return view ?? { isSeen: 0, plainUntil: null };
}

/** A widget of the student has asked the bot something, so the app can show them. Returns whether that is news */
export async function setWidgetsWork(userId: string): Promise<boolean> {
  const { meta } = await d1()
    .prepare("INSERT INTO widget_views (userId) VALUES (?) ON CONFLICT(userId) DO UPDATE SET plainUntil = NULL WHERE plainUntil IS NOT NULL")
    .bind(userId)
    .run();
  return meta.changes === 1;
}

export async function setPlain(userId: string) {
  await d1()
    .prepare("INSERT INTO widget_views (userId, plainUntil) VALUES (?, ?) ON CONFLICT(userId) DO UPDATE SET plainUntil = excluded.plainUntil")
    .bind(userId, addDays(tashkentDay(), PLAIN_DAYS))
    .run();
}

// ─── Sending ───

export interface Widget {
  html: string;
  /** What the widget knows from the beginning */
  facts: object;
  /** And what has happened since then. Only the bot changes it */
  state: object | null;
  /** In Telegram's HTML. Stands below the widget, in the list of chats and in the notification, and is all that an older app shows */
  caption: string;
  keyboard?: object;
  isQuiet?: boolean;
}

/** Returns the number of the message, or null if Telegram does not take the widget. Then a plain message has to go out in its place */
export async function sendWidget(chat: string | number, { html, facts, state, caption, keyboard, isQuiet }: Widget): Promise<number | null> {
  try {
    const { message_id } = await callBotApi<{ message_id: number }>("sendWidget", {
      chat_id: chat,
      html,
      public_data: JSON.stringify(facts),
      ...(state && { chat_data: JSON.stringify(state) }),
      caption,
      parse_mode: "HTML",
      allow_queries: true,
      disable_notification: isQuiet,
      reply_markup: keyboard,
    });
    return message_id;
  } catch (error) {
    const isRefused = error instanceof BotApiError && (error.code === 404 || (error.code === 400 && !error.message.includes("chat not found")));
    if (!isRefused) throw error;
    console.error("Widget error:", error);
    return null;
  }
}

/** For changes that may have been made already: Telegram calls that an error */
async function change(method: string, params: object) {
  try {
    await callBotApi(method, params);
  } catch (error) {
    if (!(error instanceof BotApiError && error.message.includes("not modified"))) throw error;
  }
}

/** Changes a widget that has been sent. The student hears nothing of it */
export async function updateWidget(chat: number, message: number, { state, keyboard }: { state: object; keyboard?: object }) {
  await change("editMessageWidgetData", { chat_id: chat, message_id: message, chat_data: JSON.stringify(state) });
  if (keyboard) await changeButtons(chat, message, keyboard);
}

export const changeButtons = (chat: number, message: number, keyboard: object) =>
  change("editMessageReplyMarkup", { chat_id: chat, message_id: message, reply_markup: keyboard });

/** What can wait until the student has the answer. The widget shows that by itself, so an error here changes nothing for now */
export const afterwards = (work: Promise<unknown>) =>
  getRequestContext().ctx.waitUntil(work.catch((error) => console.error("Widget error:", error)));
