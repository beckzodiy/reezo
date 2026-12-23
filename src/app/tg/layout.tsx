import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Qooduq — Telegram Mini App",
  robots: { index: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function TelegramLayout({ children }: { children: React.ReactNode }) {
  return <div className="tg-app">{children}</div>;
}
