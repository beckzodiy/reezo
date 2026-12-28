import type { Metadata, Viewport } from "next";
import "@/components/tg/mock/mock.css";
import "@/components/ielts/ielts.css";
import "@/components/ielts/elevel.css";

// Nothing leads here but the bot
export const metadata: Metadata = {
  title: "ELEVEL",
  description: "",
  robots: { index: false, follow: false },
  openGraph: null,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
};

/** It is always light and warm, also when Telegram is dark */
export default function IeltsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tg-app ie" data-theme="light">
      {children}
    </div>
  );
}
