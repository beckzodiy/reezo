// Typed subset of https://core.telegram.org/bots/webapps used by the Mini App.

export type InvoiceStatus = "paid" | "cancelled" | "failed" | "pending";

export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: { start_param?: string };
  platform: string;
  isFullscreen?: boolean;
  ready(): void;
  expand(): void;
  requestFullscreen(): void;
  openInvoice(url: string, callback: (status: InvoiceStatus) => void): void;
  isVersionAtLeast(version: string): boolean;
  setHeaderColor(color: string): void;
  setBackgroundColor(color: string): void;
  setBottomBarColor(color: string): void;
  openTelegramLink(url: string): void;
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
