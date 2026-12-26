// What the hand feels. It is little, so that it means something: a faint tick when the finger chooses something, one light
// knock when it was right, a stronger one when something is won. Everything else is quiet. docs/design/haptics.md

import { useEffect } from "react";
import { getDeviceSettings } from "./deviceSettings";
import { supports, type TelegramWebApp } from "./telegramWebApp";

type Haptics = TelegramWebApp["HapticFeedback"];

/** From the faintest to the strongest */
const FEELINGS = {
  /** The finger has chosen or started something */
  tick: (it) => it.selectionChanged(),
  /** Wrong: two soft ones, so that it is not mixed up with right */
  wrong: (it) => {
    it.impactOccurred("soft");
    setTimeout(() => it.impactOccurred("soft"), 110);
  },
  /** Right, or something small is won */
  light: (it) => it.impactOccurred("light"),
  /** Something that does not happen often: a chest opens, a mission is done, a new reward */
  medium: (it) => it.impactOccurred("medium"),
  /** The time is nearly over */
  warning: (it) => it.notificationOccurred("warning"),
  /** Something did not work */
  error: (it) => it.notificationOccurred("error"),
} satisfies Record<string, (haptics: Haptics) => void>;

export type Vibration = keyof typeof FEELINGS;
const ORDER = Object.keys(FEELINGS);

/** Of two that are closer than this only the stronger one is felt */
const CLOSE_MS = 150;
let last = { at: -CLOSE_MS, strength: -1 };

/** Lets the hand feel something, unless the student has switched that off, now or after some seconds */
export function vibrate(what: Vibration, { delay = 0 } = {}) {
  if (delay) return void setTimeout(vibrate, delay * 1000, what);
  const strength = ORDER.indexOf(what);
  const now = performance.now();
  if (now - last.at < CLOSE_MS && strength <= last.strength) return;
  last = { at: now, strength };
  const haptics = supports("6.1")?.HapticFeedback;
  if (!haptics || !getDeviceSettings().vibration) return;
  try {
    FEELINGS[what](haptics);
  } catch {
    // Everything also works without it
  }
}

/**
 * What chooses or starts something. Whatever only opens, closes or leads somewhere is not felt, and a main button that is
 * pressed again and again says so with data-quiet
 */
const FELT =
  "button:is(.tg-button, .tg-button-gold, .pf-main, .tg-tile, .tg-option, .tg-mic, [aria-pressed], [role=radio], [role=switch]):not([data-quiet])";

/** Buttons that choose or start something tick, but not if what they do is felt in another way */
export function useTapVibration() {
  useEffect(() => {
    const onClick = ({ target }: MouseEvent) => {
      if (!(target instanceof Element) || !target.closest(FELT)) return;
      const before = last.at;
      // After the click itself
      setTimeout(() => last.at === before && vibrate("tick"));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
}
