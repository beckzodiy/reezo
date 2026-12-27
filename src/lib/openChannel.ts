// The daily task to be in the open Telegram channel of Qooduq. Shared by the server and the Mini App, so keep it free of
// server imports. The rules are in openChannelStore.ts

export const OPEN_CHANNEL = "@qooduq";
export const OPEN_CHANNEL_LINK = `https://t.me/${OPEN_CHANNEL.slice(1)}`;

/** What a student who is in the channel can collect every day */
export const CHANNEL_XP = 75;

export type ChannelTask = "open" | "done";
