// Typed subset of https://core.telegram.org/bots/webapps used by the Mini App.

import { useEffect, useRef } from "react";

export type InvoiceStatus = "paid" | "cancelled" | "failed" | "pending";

export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: { start_param?: string };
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
  disableVerticalSwipes(): void;
  enableVerticalSwipes(): void;
  BackButton: {
    show(): void;
    hide(): void;
    onClick(cb: () => void): void;
    offClick(cb: () => void): void;
  };
  HapticFeedback: {
    notificationOccurred(type: "success" | "error"): void;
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
