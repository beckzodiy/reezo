// Shared by the server and the Mini App, so keep it free of server imports.

export const MAX_HEARTS = 5;
/** All hearts are back 4 hours after the first one was lost. One comes back earlier for a session with old mistakes, see learning.ts */
export const REGROW_MS = 4 * 60 * 60 * 1000;

export interface Hearts {
  left: number;
  /** Milliseconds until all hearts are back, 0 if none is missing */
  nextIn: number;
  /** With Premium no heart is ever lost */
  unlimited: boolean;
}

/** What the database keeps: how many hearts there were, and when the first of the missing ones was lost. */
export interface HeartCount {
  count: number;
  since: number;
}

export const FULL_HEARTS: HeartCount = { count: MAX_HEARTS, since: 0 };

/** Fills them up if it is time. With all hearts the time starts anew, because the next one that is lost is the first one again. */
export const regrow = (stored: HeartCount, now: number): HeartCount =>
  stored.count >= MAX_HEARTS || now - stored.since >= REGROW_MS ? { count: MAX_HEARTS, since: now } : stored;

export function toHearts(stored: HeartCount, now: number, unlimited: boolean): Hearts {
  const { count, since } = regrow(stored, now);
  if (unlimited || count === MAX_HEARTS) return { left: MAX_HEARTS, nextIn: 0, unlimited };
  return { left: count, nextIn: since + REGROW_MS - now, unlimited };
}
