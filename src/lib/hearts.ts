// Shared by the server and the Mini App, so keep it free of server imports.

export const MAX_HEARTS = 5;
/** One lost heart comes back every 4 hours, so all five are back after 20. */
const REGROW_MS = 4 * 60 * 60 * 1000;

export interface Hearts {
  left: number;
  /** Milliseconds until the next heart is back, 0 if none is missing */
  nextIn: number;
  /** With Premium no heart is ever lost */
  unlimited: boolean;
}

/** What the database keeps: the hearts at one moment, from which the next one started to grow. */
export interface HeartCount {
  count: number;
  since: number;
}

export const FULL_HEARTS: HeartCount = { count: MAX_HEARTS, since: 0 };

/** Adds the hearts that have come back since then. */
export function regrow({ count, since }: HeartCount, now: number): HeartCount {
  const back = Math.floor((now - since) / REGROW_MS);
  return count + back >= MAX_HEARTS
    ? { count: MAX_HEARTS, since: now }
    : { count: count + back, since: since + back * REGROW_MS };
}

export function toHearts(stored: HeartCount, now: number, unlimited: boolean): Hearts {
  const { count, since } = regrow(stored, now);
  if (unlimited || count === MAX_HEARTS) return { left: MAX_HEARTS, nextIn: 0, unlimited };
  return { left: count, nextIn: since + REGROW_MS - now, unlimited };
}
