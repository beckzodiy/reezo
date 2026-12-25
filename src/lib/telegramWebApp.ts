// Typed subset of https://core.telegram.org/bots/webapps used by the Mini App.

import { useEffect, useRef } from "react";
import { getDeviceSettings } from "./deviceSettings";

export type InvoiceStatus = "paid" | "cancelled" | "failed" | "pending";

export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: { start_param?: string; user?: { allows_write_to_pm?: boolean } };
  platform: string;
  colorScheme: "light" | "dark";
  isFullscreen?: boolean;
  ready(): void;
  expand(): void;
  requestFullscreen(): void;
  openInvoice(url: string, callback: (status: InvoiceStatus) => void): void;
  onEvent(type: "themeChanged", callback: () => void): void;
  isVersionAtLeast(version: string): boolean;
  setHeaderColor(color: string): void;
  setBackgroundColor(color: string): void;
  setBottomBarColor(color: string): void;
  openTelegramLink(url: string): void;
  /** `event.response` is signed by Telegram. It is missing if the answer took too long */
  requestContact(callback: (shared: boolean, event: { response?: string }) => void): void;
  requestWriteAccess(callback: (isAllowed: boolean) => void): void;
  disableVerticalSwipes(): void;
  enableVerticalSwipes(): void;
  BackButton: {
    show(): void;
    hide(): void;
    onClick(cb: () => void): void;
    offClick(cb: () => void): void;
  };
  HapticFeedback: {
    impactOccurred(style: "light" | "medium" | "heavy"): void;
    notificationOccurred(type: "success" | "warning" | "error"): void;
    selectionChanged(): void;
  };
}

/** The SDK object, or null when the page is open in an ordinary browser. */
export function getWebApp(): TelegramWebApp | null {
  if (typeof window === "undefined") return null;
  const app = (window as unknown as { Telegram?: { WebApp?: TelegramWebApp } }).Telegram?.WebApp;
  return app?.initData ? app : null;
}

/** Methods newer than the user's Telegram version must not be called. */
export function supports(version: string): TelegramWebApp | null {
  const app = getWebApp();
  return app?.isVersionAtLeast(version) ? app : null;
}

/** Asks whether the bot may write to the student, if it may not yet. Resolves to the answer. */
export function allowMessages(): Promise<boolean> {
  const app = supports("6.9");
  if (!app || app.initDataUnsafe.user?.allows_write_to_pm) return Promise.resolve(true);
  return new Promise((resolve) => {
    try {
      app.requestWriteAccess(resolve);
    } catch {
      resolve(false); // Telegram is asking already
    }
  });
}

/** "tap" for buttons, "press" for the important ones, "heavy" for big moments, "select" for one of several choices, and what came out of it */
export type Vibration = "tap" | "press" | "heavy" | "select" | "success" | "warning" | "error";

/** Counts them, so that a tap adds nothing to something stronger */
let vibrations = 0;

/** Lets the phone vibrate shortly, unless the student has switched that off. */
export function vibrate(kind: Vibration) {
  vibrations++;
  const haptics = getDeviceSettings().vibration && supports("6.1")?.HapticFeedback;
  if (!haptics) return;
  try {
    if (kind === "tap") haptics.impactOccurred("light");
    else if (kind === "press") haptics.impactOccurred("medium");
    else if (kind === "heavy") haptics.impactOccurred("heavy");
    else if (kind === "select") haptics.selectionChanged();
    else haptics.notificationOccurred(kind);
  } catch {
    // Everything also works without it
  }
}

/** Every button answers with a light vibration, or with the one in its attribute data-vibrate. A choice ticks. */
export function useTapVibration() {
  useEffect(() => {
    const onClick = ({ target }: MouseEvent) => {
      const button = target instanceof Element && target.closest<HTMLElement>("button, a");
      if (!button) return;
      const isChoice = button.matches("[aria-pressed], [role=radio]");
      const kind = (button.dataset.vibrate ?? (isChoice ? "select" : "tap")) as Vibration;
      const before = vibrations;
      // After the click itself, which may have caused another vibration
      setTimeout(() => {
        if (vibrations === before) vibrate(kind);
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
}

let swipeLocks = 0;

/** Otherwise a swipe down closes the whole app, where something else than the page itself is scrolled or dragged. */
export function useSwipeLock() {
  useEffect(() => {
    if (++swipeLocks === 1) supports("7.7")?.disableVerticalSwipes();
    return () => {
      if (--swipeLocks === 0) supports("7.7")?.enableVerticalSwipes();
    };
  }, []);
}

/** What can be closed at the moment. The button closes the last one, which is on top. */
const openThings: (() => void)[] = [];
const closeLast = () => openThings[openThings.length - 1]?.();

/** Shows Telegram's own back button while there is somewhere to go back to. */
export function useBackButton(onBack: (() => void) | null) {
  const latest = useRef(onBack);
  useEffect(() => {
    latest.current = onBack;
  });
  const isActive = onBack !== null;
  useEffect(() => {
    const back = supports("6.1")?.BackButton;
    if (!back || !isActive) return;
    const close = () => latest.current?.();
    if (openThings.push(close) === 1) {
      back.onClick(closeLast);
      back.show();
    }
    return () => {
      openThings.splice(openThings.indexOf(close), 1);
      if (openThings.length > 0) return;
      back.offClick(closeLast);
      back.hide();
    };
  }, [isActive]);
}

/**
 * Whether glass can bend what is behind it. Only Chrome's engine can, although Safari's
 * CSS.supports() says yes too. Skipped on phones that Telegram for Android rates as LOW.
 */
export function canRefract(): boolean {
  const { userAgent } = navigator;
  return /\bChrome\/\d/.test(userAgent) && !/Telegram-Android.*\bLOW\)/.test(userAgent);
}

export function openTelegramLink(url: string) {
  const app = getWebApp();
  if (app) app.openTelegramLink(url);
  else window.open(url, "_blank", "noopener,noreferrer");
}
