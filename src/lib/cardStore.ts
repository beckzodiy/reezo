// The pictures that students share. Telegram fetches them by their address, so they lie in the database for a day.

import { getRequestContext } from "@cloudflare/next-on-pages";
import { callBotApi, linkButton, SITE_URL, toChat } from "./botApi";
import { CARD_BUTTON, CARD_HEIGHT, CARD_LENGTH, CARD_TEXT, CARD_WIDTH, type SentCard } from "./cards";
import { getJpegSize } from "./profileStore";
import { getInviteLink } from "./referralStore";

const DAY_MS = 24 * 60 * 60 * 1000;

const d1 = () => getRequestContext().env.DB;

/** Enough of the picture for its size */
const HEAD = 4096;

const toBytes = (base64: string) => Uint8Array.from(atob(base64), (letter) => letter.charCodeAt(0));

function isCard(picture: string): boolean {
  if (picture.length > CARD_LENGTH) return false;
  try {
    const size = getJpegSize(toBytes(picture.slice(0, HEAD)));
    return size?.[0] === CARD_WIDTH && size[1] === CARD_HEIGHT;
  } catch {
    return false; // not Base64
  }
}

/** Keeps a picture and gives it an address. Returns null if it is not one that a Mini App has drawn. */
export async function savePicture(userId: string, picture: string): Promise<{ id: string; url: string } | null> {
  if (!isCard(picture)) return null;
  const now = Date.now();
  const [, saved] = await d1().batch([
    d1().prepare("DELETE FROM cards WHERE createdAt < ?").bind(now - DAY_MS),
    d1()
      .prepare(
        `INSERT INTO cards (id, userId, picture, createdAt) VALUES (?, ?, ?, ?)
         ON CONFLICT(userId) DO UPDATE SET id = iif(picture = excluded.picture, id, excluded.id), picture = excluded.picture,
           createdAt = excluded.createdAt
         RETURNING id`
      )
      .bind(crypto.randomUUID(), userId, picture, now),
  ]);
  // The same picture keeps its address, so that a story and a message can both use it
  const { id } = saved.results[0] as { id: string };
  // With its ending, because Telegram looks at that to tell a picture from a video
  return { id, url: `${SITE_URL}/api/cards/${id}.jpg` };
}

/** Keeps a picture, and lets Telegram prepare a message with it */
export async function sendCard(userId: string, picture: string, isForChat: boolean): Promise<SentCard | null> {
  const saved = await savePicture(userId, picture);
  return saved && { url: saved.url, messageId: isForChat ? await prepareMessage(userId, saved.id, saved.url) : null };
}

/** The student chooses in Telegram's own window who gets it. Without this message the app sends only the invitation */
async function prepareMessage(userId: string, id: string, url: string): Promise<string | null> {
  try {
    const message = await callBotApi<{ id: string }>("savePreparedInlineMessage", {
      user_id: Number(toChat(userId)),
      result: {
        type: "photo",
        id,
        photo_url: url,
        thumbnail_url: url,
        photo_width: CARD_WIDTH,
        photo_height: CARD_HEIGHT,
        caption: CARD_TEXT,
        reply_markup: linkButton(CARD_BUTTON, await getInviteLink(userId)),
      },
      allow_user_chats: true,
      allow_group_chats: true,
      allow_channel_chats: true,
    });
    return message.id;
  } catch (error) {
    console.error("Card message error:", error);
    return null;
  }
}

export async function getCard(id: string): Promise<Uint8Array<ArrayBuffer> | null> {
  const row = await d1()
    .prepare("SELECT picture FROM cards WHERE id = ? AND createdAt > ?")
    .bind(id, Date.now() - DAY_MS)
    .first<{ picture: string }>();
  return row && toBytes(row.picture);
}
