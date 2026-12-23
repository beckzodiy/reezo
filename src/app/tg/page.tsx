"use client";

import { useCallback, useEffect, useState } from "react";
import Script from "next/script";
import { Gift, Home, Star, TreePine, User } from "lucide-react";
import { getWebApp, supports, type InvoiceStatus } from "@/lib/telegramWebApp";
import CollectionView from "@/components/tg/CollectionView";
import HomeView from "@/components/tg/HomeView";
import LessonsView from "@/components/tg/LessonsView";
import LessonView from "@/components/tg/LessonView";
import PremiumView from "@/components/tg/PremiumView";
import ProfileView from "@/components/tg/ProfileView";
import RatingView from "@/components/tg/RatingView";
import TreeView from "@/components/tg/TreeView";
import { ErrorState, Spinner } from "@/components/tg/ui";
import type { GameState, Tab, TgLesson, TgUser, View } from "@/components/tg/types";

const BACKGROUND = "#0a1040"; // same as .tg-app in globals.css

const TABS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Bosh sahifa", icon: Home },
  { id: "rating", label: "Reyting", icon: Star },
  { id: "tree", label: "Hayot daraxti", icon: TreePine },
  { id: "collection", label: "Kolleksiya", icon: Gift },
  { id: "profile", label: "Profil", icon: User },
];

export default function TelegramMiniApp() {
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [error, setError] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<TgUser | null>(null);
  const [lessons, setLessons] = useState<TgLesson[]>([]);
  const [game, setGame] = useState<GameState | null>(null);
  const [tab, setTab] = useState<Tab>("home");
  // A screen opened on top of the tab
  const [overlay, setOverlay] = useState<"lessons" | "premium" | null>(null);
  const [lessonId, setLessonId] = useState<string | null>(null);

  // Logs in with the data Telegram signed for this user, then loads the lessons.
  const login = useCallback(async (initData: string) => {
    setStatus("loading");
    setError("");
    try {
      const loginRes = await fetch("/api/auth/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData }),
      });
      const session = await loginRes.json();
      if (!loginRes.ok) {
        setError(session.error);
        setStatus("error");
        return;
      }
      const init: RequestInit = {
        headers: { Authorization: `Bearer ${session.token}` },
        cache: "no-store",
      };
      const [meRes, lessonsRes, gameRes] = await Promise.all([
        fetch("/api/auth/me", init),
        fetch("/api/lessons", init),
        fetch("/api/game", init),
      ]);
      if (!meRes.ok || !lessonsRes.ok || !gameRes.ok) throw new Error("Session request failed");
      setUser((await meRes.json()).user);
      setLessons((await lessonsRes.json()).lessons || []);
      setGame(await gameRes.json());
      setToken(session.token);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  // Runs once the Telegram SDK has loaded, or failed to load.
  const start = useCallback(() => {
    const app = getWebApp();
    if (!app) {
      // Not opened from Telegram: the normal website has its own login
      window.location.replace("/dashboard");
      return;
    }
    app.ready();
    app.expand();
    // Phones only: on a computer it would cover the whole monitor
    const isPhone = app.platform === "ios" || app.platform === "android";
    if (isPhone && !app.isFullscreen) supports("8.0")?.requestFullscreen();
    supports("6.9")?.setHeaderColor(BACKGROUND);
    supports("6.1")?.setBackgroundColor(BACKGROUND);
    supports("7.10")?.setBottomBarColor(BACKGROUND);
    // t.me/<bot>?startapp=<lesson id> opens that lesson directly
    if (app.initDataUnsafe.start_param) setLessonId(app.initDataUnsafe.start_param);
    void login(app.initData);
  }, [login]);

  const lessonIndex = lessons.findIndex((l) => l.id === lessonId);
  const lesson = lessons[lessonIndex];
  const lessonOpen = !!lesson;

  // Closes the lesson first, then the screen under it.
  const goBack = useCallback(() => {
    if (lessonOpen) setLessonId(null);
    else setOverlay(null);
  }, [lessonOpen]);
  const canGoBack = lessonOpen || overlay !== null;

  // Telegram's own back button
  useEffect(() => {
    const back = supports("6.1")?.BackButton;
    if (!back || !canGoBack) return;
    back.onClick(goBack);
    back.show();
    return () => {
      back.offClick(goBack);
      back.hide();
    };
  }, [canGoBack, goBack]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [tab, overlay, lessonId]);

  const navigate = (view: View) => {
    setLessonId(null);
    if (view === "lessons" || view === "premium") {
      setOverlay(view);
    } else {
      setOverlay(null);
      setTab(view);
    }
  };

  const refreshGame = async (method: "GET" | "POST") => {
    const res = await fetch("/api/game", {
      method,
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Could not load XP");
    const state: GameState = await res.json();
    setGame(state);
    return state;
  };

  const buyPremium = async (): Promise<string | null> => {
    const app = supports("6.1");
    if (!app) return "Telegram ilovangizni yangilang";
    try {
      const res = await fetch("/api/premium", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return data.error;

      const status = await new Promise<InvoiceStatus>((resolve) =>
        app.openInvoice(data.invoiceUrl, resolve)
      );
      if (status === "cancelled") return null;
      if (status === "failed") return "To'lov amalga oshmadi";

      // Telegram confirms the payment to the server separately, usually within seconds
      for (let attempt = 0; attempt < 8; attempt++) {
        const state = await refreshGame("GET").catch(() => null);
        if (state?.premiumUntil) {
          app.HapticFeedback.notificationOccurred("success");
          return "Tabriklaymiz! Premium yoqildi 🎉";
        }
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
      return "To'lov tekshirilmoqda. Ilovani birozdan so'ng qayta oching.";
    } catch {
      return "Server bilan bog'lanib bo'lmadi. Qayta urinib ko'ring.";
    }
  };

  const claimBonus = async () => {
    await refreshGame("POST");
    supports("6.1")?.HapticFeedback.notificationOccurred("success");
  };

  const setCompleted = async (id: string, completed: boolean) => {
    const res = await fetch("/api/lessons/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ lessonId: id, completed }),
    });
    if (!res.ok) throw new Error("Could not save progress");
    setLessons((all) => all.map((l) => (l.id === id ? { ...l, isCompleted: completed } : l)));
    if (completed) {
      supports("6.1")?.HapticFeedback.notificationOccurred("success");
      refreshGame("GET").catch(() => {}); // the progress is saved, XP will show next time
    }
  };

  let content: React.ReactNode;
  if (status === "error")
    content = <ErrorState message={error} onRetry={() => login(getWebApp()?.initData ?? "")} />;
  else if (status === "loading" || !user || !game) content = <Spinner />;
  else if (lesson)
    content = (
      <LessonView
        key={lesson.id}
        lesson={lesson}
        number={lessonIndex + 1}
        prev={lessons[lessonIndex - 1]}
        next={lessons[lessonIndex + 1]}
        onOpen={setLessonId}
        onClose={goBack}
        onComplete={setCompleted}
      />
    );
  else if (overlay === "lessons")
    content = <LessonsView lessons={lessons} onOpen={setLessonId} onBack={goBack} />;
  else if (overlay === "premium") content = <PremiumView game={game} onBuy={buyPremium} onBack={goBack} />;
  else if (tab === "rating") content = <RatingView game={game} />;
  else if (tab === "tree") content = <TreeView game={game} onClaimBonus={claimBonus} />;
  else if (tab === "collection") content = <CollectionView game={game} lessons={lessons} />;
  else if (tab === "profile")
    content = <ProfileView user={user} game={game} lessons={lessons} onNavigate={navigate} />;
  else
    content = (
      <HomeView
        user={user}
        game={game}
        lessons={lessons}
        onOpenLesson={setLessonId}
        onNavigate={navigate}
      />
    );

  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onReady={start}
        onError={start}
      />
      <main className="tg-main mx-auto max-w-xl px-4 pb-28">{content}</main>

      {/* Keeps scrolled content from showing under Telegram's buttons in full screen */}
      <div aria-hidden className="tg-top fixed inset-x-0 top-0 z-40" />

      <nav className="tg-nav fixed inset-x-0 bottom-0 z-40">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={tab === id ? "page" : undefined}
              onClick={() => navigate(id)}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold ${
                tab === id ? "text-[#b79bff]" : "tg-hint"
              }`}
            >
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
