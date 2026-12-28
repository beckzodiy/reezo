import type { Metadata, Viewport } from "next";
import TelegramLayout from "../tg/layout";

export const metadata: Metadata = {
  title: "Qooduq (test)",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default TelegramLayout;
