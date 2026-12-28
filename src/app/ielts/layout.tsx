import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "@/components/tg/mock/mock.css";
import "@/components/ielts/ielts.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-ie", display: "swap" });

// Nothing leads here but the bot
export const metadata: Metadata = {
  title: "IELTS",
  description: "",
  robots: { index: false, follow: false },
  openGraph: null,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before anything is painted, like in app/tg/layout.tsx: Telegram puts its colours into the address
const SET_THEME = `(function (app) {
  var isDark = true;
  try {
    var colors = new URLSearchParams(location.hash.slice(1)).get("tgWebAppThemeParams");
    var rgb = JSON.parse(colors).bg_color.match(/[0-9a-f]{2}/gi).map(function (x) { return parseInt(x, 16); });
    isDark = Math.sqrt(0.299 * rgb[0] * rgb[0] + 0.587 * rgb[1] * rgb[1] + 0.114 * rgb[2] * rgb[2]) < 120;
  } catch (e) {}
  app.dataset.theme = isDark ? "dark" : "light";
})(document.currentScript.parentElement)`;

export default function IeltsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`tg-app ie ${archivo.variable}`} data-theme="dark" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: SET_THEME }} />
      {children}
    </div>
  );
}
