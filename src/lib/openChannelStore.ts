// The daily task to be in the open channel. As an administrator there, the bot can ask Telegram about one person at a time.
// It does so every day when the student collects the XP, so whoever has left gets nothing. The task is only shown as long as
// the bot is an administrator.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { BotApiError, callBotApi, toChat } from "./botApi";
import { award } from "./learning";
import { CHANNEL_XP, OPEN_CHANNEL, type ChannelTask } from "./openChannel";
import { tellAdmins } from "./reach";
import { tashkentDay } from "./time";

/** In `meta` as long as the bot is an administrator of the channel */
const READY = "openChannel";

const d1 = () => getRequestContext().env.DB;

const isTelegram = (userId: string) => userId.startsWith("tg-");

async function isReady(): Promise<boolean> {
  return (await d1().prepare("SELECT 1 FROM meta WHERE key = ?").bind(READY).first()) !== null;
}

async function setReady(ready: boolean) {
  if (!ready) return void (await d1().prepare("DELETE FROM meta WHERE key = ?").bind(READY).run());
  const { meta } = await d1().prepare("INSERT OR IGNORE INTO meta (key, value) VALUES (?, '1')").bind(READY).run();
  if (meta.changes === 0) return;
  tellAdmins({
    sticker: "ok",
    text: `${OPEN_CHANNEL} ulandi ✅\n\nEndi ilovada kunlik topshiriq bor: kanal a'zolari har kuni +${CHANNEL_XP} XP oladi. Har safar kanalda ekanini o'zim tekshiraman.`,
    button: "Ilovani ochish",
  });
}

/** Today's task, or null if there is none for this student */
export async function getChannelTask(userId: string): Promise<ChannelTask | null> {
  if (!isTelegram(userId) || !(await isReady())) return null;
  const done = await d1()
    .prepare("SELECT 1 FROM xp_events WHERE userId = ? AND kind = 'channel' AND ref = ?")
    .bind(userId, tashkentDay())
    .first();
  return done ? "done" : "open";
}

/** Gives the XP of today to somebody who is in the channel. Returns "out" if they are not, and null if the bot can't tell. */
export async function collectChannelXp(userId: string): Promise<"in" | "out" | null> {
  if (!isTelegram(userId)) return null;
  try {
    const member = await callBotApi<{ status: string; is_member?: boolean }>("getChatMember", {
      chat_id: OPEN_CHANNEL,
      user_id: Number(toChat(userId)),
    });
    if (!["creator", "administrator", "member"].includes(member.status) && !member.is_member) return "out";
  } catch (error) {
    // Telegram has never seen this account near the channel
    if (error instanceof BotApiError && /user not found|participant_id_invalid/i.test(error.description)) return "out";
    console.error("Open channel error:", error);
    // It says so if the bot is no administrator any more. Anything else may be better in a moment
    if (error instanceof BotApiError && (error.code === 400 || error.code === 403)) await setReady(false);
    return null;
  }
  await award(userId, "channel", tashkentDay(), CHANNEL_XP).run();
  return "in";
}

/** Telegram tells it when the bot becomes an administrator of a channel, or is one no longer */
export async function onOwnMembership(username: string | undefined, status: string) {
  if (username && `@${username.toLowerCase()}` === OPEN_CHANNEL) await setReady(status === "administrator");
}

/** For the timer: the bot may have become an administrator before it knew of this task */
export async function findOpenChannel() {
  if (await isReady()) return;
  try {
    const bot = await callBotApi<{ id: number }>("getMe");
    const { status } = await callBotApi<{ status: string }>("getChatMember", { chat_id: OPEN_CHANNEL, user_id: bot.id });
    if (status === "administrator") await setReady(true);
  } catch {
    // It is not in the channel yet
  }
}
