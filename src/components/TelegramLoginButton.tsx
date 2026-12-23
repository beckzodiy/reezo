"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";

interface LoginResult {
  id_token?: string;
  error?: string;
}

interface TelegramLoginLibrary {
  auth(
    options: { client_id: number; scope: string[]; lang: string },
    callback: (result: LoginResult) => void
  ): void;
}

function getLibrary() {
  return (window as unknown as { Telegram?: { Login?: TelegramLoginLibrary } }).Telegram?.Login;
}

/** https://core.telegram.org/bots/telegram-login. Hidden until the bot is configured. */
export default function TelegramLoginButton({ onError }: { onError: (message: string) => void }) {
  const router = useRouter();
  const [clientId, setClientId] = useState<number | null>(null);
  const [libraryReady, setLibraryReady] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/telegram")
      .then((res) => res.json())
      .then((data) => setClientId(data.clientId))
      .catch(() => setClientId(null));
  }, []);

  if (!clientId) return null;

  const finish = async (result: LoginResult) => {
    if (!result.id_token) {
      if (result.error !== "popup_closed") onError("Telegram orqali kirib bo'lmadi");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: result.id_token }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(data.redirectTo);
        router.refresh();
        return;
      }
      onError(data.error);
    } catch {
      onError("Server bilan bog'lanishda xatolik yuz berdi");
    }
    setLoading(false);
  };

  return (
    <div className="mt-6">
      <Script
        src="https://oauth.telegram.org/js/telegram-login.js"
        onReady={() => setLibraryReady(true)}
      />
      <p className="mb-4 text-center text-xs text-gray-500">yoki</p>
      <button
        type="button"
        disabled={!libraryReady || loading}
        onClick={() => {
          onError("");
          getLibrary()?.auth({ client_id: clientId, scope: ["profile"], lang: "uz" }, finish);
        }}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1c86d1] px-6 py-4 text-base font-bold text-white transition hover:bg-[#1976b8] disabled:opacity-50"
      >
        <Send className="h-5 w-5" /> Telegram orqali kirish
      </button>
    </div>
  );
}
