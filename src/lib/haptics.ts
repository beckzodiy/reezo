// What the hand feels. A phone can only knock: Telegram offers a faint tick, five strengths of a knock and three signals
// of the system. Everything richer is put together from them, like music: a score says which knock comes when.
// The times are those of the notes in scripts/sfx.py, so that a hand feels what the ear hears. docs/design/haptics.md

import { useEffect } from "react";
import { getDeviceSettings } from "./deviceSettings";
import { supports } from "./telegramWebApp";

/** From the faintest to the strongest */
const KNOCKS = ["tick", "soft", "light", "rigid", "medium", "heavy", "warning", "success", "error"] as const;
type Knock = (typeof KNOCKS)[number];
/** Milliseconds after the start, and what is felt then */
export type Score = Readonly<Record<number, Knock>>;

const SCORES = {
  // ─── The finger on the glass ───
  tap: { 0: "light" },
  /** An important button goes down, and comes up again */
  press: { 0: "medium" },
  release: { 0: "light" },
  /** One of several choices */
  select: { 0: "tick" },
  /** A word flies into the sentence and lands there */
  land: { 100: "tick" },

  // ─── Signals ───
  heavy: { 0: "heavy" },
  success: { 0: "success" },
  warning: { 0: "warning" },
  error: { 0: "error" },

  // ─── Answers ───
  right: { 0: "light", 85: "medium" },
  /** The third in a row, and the fifth */
  better: { 0: "medium", 85: "heavy" },
  best: { 0: "medium", 85: "heavy", 165: "light", 235: "tick", 305: "tick" },
  wrong: { 0: "error" },
  /** A heart is lost: it beats once */
  heart: { 0: "medium", 140: "soft" },
  match: { 0: "medium", 75: "tick" },
  mismatch: { 0: "rigid", 75: "rigid" },

  // ─── The chest: it shakes until the server has answered, and then opens in three parts ───
  rattle: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [i * 92, i % 2 ? "tick" : "soft"] as const)),
  unlock: { 0: "rigid", 120: "light", 200: "rigid" },
  lid: { 60: "tick", 150: "tick", 230: "tick", 305: "tick", 375: "tick", 440: "tick", 505: "tick", 570: "tick", 660: "heavy" },
  reveal: { 80: "tick", 150: "tick", 220: "light", 290: "light", 360: "medium", 440: "heavy", 560: "light", 650: "tick", 740: "tick", 850: "tick" },

  // ─── The garden ───
  /** The stream gurgles, and three drops fall after it */
  water: {
    40: "soft", 150: "tick", 250: "soft", 380: "tick", 470: "soft", 590: "tick", 690: "soft", 820: "tick", 910: "soft",
    1040: "tick", 1130: "soft", 1260: "tick", 1350: "soft", 1480: "tick", 1590: "soft", 1780: "light", 1980: "light", 2200: "soft",
  },
  /** The bag is torn open, and grains fall */
  feed: {
    0: "rigid", 60: "tick", 120: "tick", 180: "tick", 240: "tick", 300: "rigid", 560: "tick", 630: "light", 690: "tick", 760: "tick",
    820: "light", 890: "tick", 950: "light", 1010: "tick", 1080: "tick", 1150: "light", 1230: "tick", 1320: "tick", 1430: "tick",
  },
  /** Three puffs of a spray */
  cure: { 0: "rigid", 70: "soft", 340: "rigid", 410: "soft", 680: "rigid", 750: "soft", 900: "light", 1000: "medium" },
  grow: { 0: "soft", 100: "soft", 200: "light", 300: "medium", 400: "heavy", 500: "tick", 580: "tick" },

  // ─── What is won ───
  reward: { 0: "soft", 80: "light", 200: "heavy", 320: "light", 420: "tick", 500: "tick" },
  xp: { 0: "tick", 55: "tick", 110: "light", 165: "light", 220: "medium", 290: "rigid" },
  coins: { 0: "rigid", 75: "light", 150: "rigid", 225: "light", 340: "heavy" },
  /** A flame catches */
  streak: { 120: "tick", 180: "tick", 240: "soft", 300: "light", 420: "medium", 540: "heavy", 640: "tick", 700: "tick", 790: "tick", 900: "tick" },
  mission: { 0: "heavy", 100: "light", 200: "medium", 300: "medium", 400: "heavy", 500: "light", 600: "tick" },
  flip: { 0: "tick", 100: "light" },
  /** A present falls out of the sky, and wants to be opened */
  drop: { 0: "heavy", 90: "soft" },
  shake: { 0: "light", 75: "light", 150: "medium" },
} satisfies Record<string, Score>;

export type Vibration = keyof typeof SCORES;

/** Two knocks that are closer than this melt into one. Then only the stronger one is felt */
const CLOSE_MS = 35;
/** A knock that comes later than this does not belong to what is seen any more. A strong one would be missed, so it may take longer */
const getPatience = (kind: Knock) => (KNOCKS.indexOf(kind) < KNOCKS.indexOf("medium") ? 90 : 300);
let last = { at: 0, strength: -1 };
/** Counts what is felt at once, so that a button adds nothing to it */
let count = 0;

function knock(kind: Knock) {
  const now = performance.now();
  const strength = KNOCKS.indexOf(kind);
  if (now - last.at < CLOSE_MS && strength <= last.strength) return;
  last = { at: now, strength };
  const haptics = supports("6.1")?.HapticFeedback;
  try {
    if (kind === "tick") haptics?.selectionChanged();
    else if (kind === "success" || kind === "warning" || kind === "error") haptics?.notificationOccurred(kind);
    else haptics?.impactOccurred(kind);
  } catch {
    // Everything also works without it
  }
}

/** Plays a score in the hand, unless the student has switched that off, now or after some seconds. Returns how to stop it */
export function vibrate(what: Vibration | Score, { delay = 0 } = {}): () => void {
  const score: Score = typeof what === "string" ? SCORES[what] : what;
  if (!delay && 0 in score) count++;
  if (!getDeviceSettings().vibration) return () => {};
  const start = performance.now() + delay * 1000;
  const timers = Object.entries(score).map(([ms, kind]) => {
    const due = start + Number(ms);
    const wait = due - performance.now();
    if (wait < 1) return void knock(kind);
    return window.setTimeout(() => performance.now() - due < getPatience(kind) && knock(kind), wait);
  });
  return () => timers.forEach((timer) => clearTimeout(timer));
}

/** Whether a finger that comes down there may also want to scroll */
function canScroll(from: Element): boolean {
  for (let it: Element | null = from; it && it !== document.body; it = it.parentElement) {
    const { overflowX, overflowY, position, touchAction } = getComputedStyle(it);
    if (touchAction === "none") return false;
    if (/auto|scroll/.test(overflowY) && it.scrollHeight > it.clientHeight + 1) return true;
    if (/auto|scroll/.test(overflowX) && it.scrollWidth > it.clientWidth + 1) return true;
    if (position === "fixed") return false;
  }
  return document.documentElement.scrollHeight > window.innerHeight + 1;
}

const findButton = ({ target }: Event) => (target instanceof Element ? target.closest<HTMLElement>("button, a") : null);

/** What a button says with its attribute data-vibrate, or what goes with its look */
function kindOf(button: HTMLElement): Vibration {
  if (button.dataset.vibrate) return button.dataset.vibrate as Vibration;
  if (button.matches(".tg-button, .tg-button-gold, .tg-button-plain, .tg-button-play, .pf-main")) return "press";
  return button.matches("[aria-pressed]:not(.tg-option), [role=radio]:not(.tg-option)") ? "select" : "tap";
}

/**
 * Every button is felt, and at once when the finger comes down, like a real one. An important button is also felt when it
 * comes up again. Where the finger may want to scroll, a button waits until it is clear that it was meant.
 */
export function useTapVibration() {
  useEffect(() => {
    /** Has been felt when the finger came down */
    let felt: HTMLElement | null = null;
    const onDown = (event: PointerEvent) => {
      const button = findButton(event);
      felt = null;
      if (!button || !event.isPrimary || event.button || button.matches(":disabled") || canScroll(button)) return;
      felt = button;
      vibrate(kindOf(button));
    };
    const onClick = (event: MouseEvent) => {
      const button = findButton(event);
      if (!button) return;
      const kind = kindOf(button);
      const wasFelt = felt === button;
      felt = null;
      if (wasFelt && kind !== "press") return;
      const before = count;
      // After the click itself, which may be felt in another way
      setTimeout(() => {
        if (count === before) vibrate(wasFelt ? "release" : kind);
      });
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
}
