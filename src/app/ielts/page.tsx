"use client";

import { useCallback, useState } from "react";
import Script from "next/script";
import App from "@/components/ielts/App";
import { Mark, Rings } from "@/components/ielts/art";
import { T } from "@/components/ielts/texts";
import { request, toMessage, useApi } from "@/components/tg/useApi";
import type { IeltsState } from "@/lib/ielts";
import { getWebApp, supports } from "@/lib/telegramWebApp";

const PAGE_COLOR = "#fffaf3";

export default function IeltsPage() {
  const [token, setToken] = useState<string | null>(null);
  const [state, setState] = useState<IeltsState | null>(null);
  const [error, setError] = useState("");
  const send = useApi(token);

  const login = useCallback(async (initData: string) => {
    setError("");
    try {
      const session = await request<{ token: string }>(null, "/api/ielts/auth", "POST", { initData });
      const first = await request<IeltsState>(session.token, "/api/ielts");
      setToken(session.token);
      setState(first);
    } catch (problem) {
      setError(toMessage(problem));
    }
  }, []);

  // Runs once the Telegram SDK has loaded, or failed to load
  const start = useCallback(() => {
    const app = getWebApp();
    if (!app) return setError(T.outside);
    app.ready();
    app.expand();
    const isPhone = app.platform === "ios" || app.platform === "android";
    if (isPhone && !app.isFullscreen) supports("8.0")?.requestFullscreen();
    supports("6.9")?.setHeaderColor(PAGE_COLOR);
    supports("6.1")?.setBackgroundColor(PAGE_COLOR);
    supports("7.10")?.setBottomBarColor(PAGE_COLOR);
    void login(app.initData);
  }, [login]);

  if (state) return <App first={state} send={send} />;
  return (
    <>
      <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" onReady={start} onError={() => setError(T.outside)} />
      <div className="el-app">
        <Rings />
        <main className="el-first" aria-busy={!error}>
          <Mark size={104} />
          <h1>ELEVEL</h1>
          {error && (
            <>
              <p role="alert">{error}</p>
              {getWebApp() && (
                <button type="button" className="ie-button el-press" onClick={() => void login(getWebApp()!.initData)}>
                  {T.retry}
                </button>
              )}
            </>
          )}
        </main>
      </div>
    </>
  );
}
