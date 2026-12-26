// What admins send to all students. Shared by the server and the panel, so keep it free of server imports.

/** Telegram allows 4096 */
export const TEXT_LENGTH = 4000;
export const BUTTON_LENGTH = 40;

export interface Broadcast {
  text: string;
  /** The words on the button under it, or null without one */
  button: string | null;
  /** What the button opens. Null for the Mini App */
  link: string | null;
}

/** An address as somebody types it, or null if it is none */
export function toLink(typed: string): string | null {
  const text = typed.trim();
  const full = text.startsWith("@") ? `https://t.me/${text.slice(1)}` : /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const { protocol, hostname, href } = new URL(full);
    return /^https?:$/.test(protocol) && /^[^.]+(\.[^.]+)+$/.test(hostname) ? href : null;
  } catch {
    return null;
  }
}

/** Whom the bot can write to */
export interface Reach {
  /** Get the next message */
  receivers: number;
  blocked: number;
  /** Have no chat with the bot */
  closed: number;
  /** Have written /stop, or switched the reminders off in the app */
  silent: number;
}

/** A message that was sent, and how many students it has reached */
export interface SentBroadcast extends Broadcast {
  id: string;
  admin: string;
  createdAt: number;
  isFinished: boolean;
  /** Why Telegram did not take it */
  problem: string | null;
  /** Have not had their turn yet */
  waiting: number;
  sent: number;
  blocked: number;
  closed: number;
  missed: number;
}
