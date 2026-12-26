// The private channel with video lessons, for students with Premium. Shared by the server and the Mini App.

/** How it stands with the channel that the bot watches over, for the admins */
export interface ChannelReport {
  title: string;
  /** Everybody who is in it, or null if Telegram does not say it */
  count: number | null;
  /** How many of them the bot knows. It never sees who came before it and has not opened the app */
  known: number;
  /** The bot is an administrator there and may take people out */
  isReady: boolean;
  /** It is still asking who is in there */
  isLooking: boolean;
}

/** What the admins see and set */
export interface VideoSettings {
  /** The link that students with Premium get */
  link: string | null;
  channel: ChannelReport | null;
}
