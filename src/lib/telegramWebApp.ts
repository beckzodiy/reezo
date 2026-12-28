// Typed subset of https://core.telegram.org/bots/webapps used by the Mini App.

import { useEffect, useRef } from "react";

export type InvoiceStatus = "paid" | "cancelled" | "failed" | "pending";

export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: { start_param?: string; user?: { allows_write_to_pm?: boolean; is_premium?: boolean } };
  platform: string;
  colorScheme: "light" | "dark";
  isFullscreen?: boolean;
  /** False while the Mini App is put aside. From version 8.0 on */
  isActive?: boolean;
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
  /** Opens the window for a new story. Nobody is told whether it was posted */
  shareToStory(mediaUrl: string, params?: { text?: string; widget_link?: { url: string; name?: string } }): void;
  /** Lets the student choose who gets a message that the bot has prepared. From version 8.0 on */
  shareMessage?(messageId: string, callback?: (isSent: boolean) => void): void;
  /** `event.response` is signed by Telegram. It is missing if the answer took too long */
  requestContact(callback: (shared: boolean, event: { response?: string }) => void): void;
  requestWriteAccess(callback: (isAllowed: boolean) => void): void;
  disableVerticalSwipes(): void;
  enableVerticalSwipes(): void;
  /** Telegram asks before it closes the Mini App */
  enableClosingConfirmation(): void;
  disableClosingConfirmation(): void;
  lockOrientation(): void;
  unlockOrientation(): void;
  BackButton: {
    show(): void;
    hide(): void;
    onClick(cb: () => void): void;
    offClick(cb: () => void): void;
  };
  HapticFeedback: {
    impactOccurred(style: "soft" | "light" | "rigid" | "medium" | "heavy"): void;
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

let hasSaidYes = false;

/**
 * Like allowMessages(), but a student is asked only once on a phone. Who comes through a link that opens the app at once has never
 * started the bot, so without this the bot could not write to them. Old versions of Telegram may never answer: don't let anything wait.
 * The apps of two bots need two keys, because each bot needs its own permission.
 */
export async function askOnceForMessages(key = "qooduq-asked-messages"): Promise<boolean> {
  if (hasSaidYes || supports("6.9")?.initDataUnsafe.user?.allows_write_to_pm) return true;
  try {
    if (localStorage.getItem(key)) return false;
  } catch {
    // Without a memory it is better not to ask every day
    return false;
  }
  hasSaidYes = await allowMessages();
  try {
    localStorage.setItem(key, "1");
  } catch {}
  return hasSaidYes;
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

/** What stood in the link that has led here: Telegram tells it, or the button under a message of the bot (appButton in botApi.ts) */
export const getStartParam = (): string | undefined =>
  getWebApp()?.initDataUnsafe.start_param ?? new URLSearchParams(window.location.search).get("start") ?? undefined;

export function openTelegramLink(url: string) {
  const app = getWebApp();
  if (app) app.openTelegramLink(url);
  else window.open(url, "_blank", "noopener,noreferrer");
}
