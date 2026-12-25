import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";

// For titles and buttons in the Mini App only. The website keeps its own
const gabarito = Gabarito({ subsets: ["latin", "latin-ext"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  title: "Qooduq — Telegram Mini App",
  robots: { index: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before anything is painted, so that nobody sees a white flash at night. Telegram puts its
// colors into the address, and counts a background as dark in the same way. What the student has
// chosen on the profile comes first
const SET_THEME = `(function (app) {
  var isDark = matchMedia("(prefers-color-scheme: dark)").matches;
  try {
    var colors = new URLSearchParams(location.hash.slice(1)).get("tgWebAppThemeParams");
    var rgb = JSON.parse(colors).bg_color.match(/[0-9a-f]{2}/gi).map(function (x) { return parseInt(x, 16); });
    isDark = Math.sqrt(0.299 * rgb[0] * rgb[0] + 0.587 * rgb[1] * rgb[1] + 0.114 * rgb[2] * rgb[2]) < 120;
  } catch (e) {}
  try {
    var theme = JSON.parse(localStorage.getItem("qooduq-settings")).theme;
    if (theme !== "auto") isDark = theme === "dark";
  } catch (e) {}
  app.dataset.theme = isDark ? "dark" : "light";
})(document.currentScript.parentElement)`;

export default function TelegramLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`tg-app ${gabarito.variable}`} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: SET_THEME }} />
      {children}
    </div>
  );
}
