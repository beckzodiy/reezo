"use client";

import { useCallback, useEffect, useState } from "react";
import Script from "next/script";
import { BookOpen, Tag, User } from "lucide-react";
import { getWebApp, supports } from "@/lib/telegramWebApp";
import LessonsView from "@/components/tg/LessonsView";
import LessonView from "@/components/tg/LessonView";
import PlansView from "@/components/tg/PlansView";
import ProfileView from "@/components/tg/ProfileView";
import { ErrorState, Spinner } from "@/components/tg/ui";
import type { TgLesson, TgUser } from "@/components/tg/types";

type Tab = "lessons" | "plans" | "profile";

const TABS: { id: Tab; label: string; icon: typeof BookOpen }[] = [
  { id: "lessons", label: "Darslar", icon: BookOpen },
  { id: "plans", label: "Tariflar", icon: Tag },
  { id: "profile", label: "Profil", icon: User },
];

export default function TelegramMiniApp() {
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [error, setError] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<TgUser | null>(null);
  const [lessons, setLessons] = useState<TgLesson[]>([]);
  const [tab, setTab] = useState<Tab>("lessons");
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
      const [meRes, lessonsRes] = await Promise.all([
        fetch("/api/auth/me", init),
        fetch("/api/lessons", init),
      ]);
      if (!meRes.ok || !lessonsRes.ok) throw new Error("Session request failed");
      setUser((await meRes.json()).user);
      setLessons((await lessonsRes.json()).lessons || []);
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
    supports("6.1")?.setHeaderColor("secondary_bg_color");
    supports("6.1")?.setBackgroundColor("secondary_bg_color");
    // t.me/<bot>?startapp=<lesson id> opens that lesson directly
    if (app.initDataUnsafe.start_param) setLessonId(app.initDataUnsafe.start_param);
    void login(app.initData);
  }, [login]);

  const lessonIndex = lessons.findIndex((l) => l.id === lessonId);
  const lesson = user && tab === "lessons" ? lessons[lessonIndex] : undefined;
  const lessonOpen = !!lesson;

  // Telegram's own back button closes the open lesson.
  useEffect(() => {
    const back = supports("6.1")?.BackButton;
    if (!back || !lessonOpen) return;
    const close = () => setLessonId(null);
    back.onClick(close);
    back.show();
    return () => {
      back.offClick(close);
      back.hide();
    };
  }, [lessonOpen]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [tab, lessonId]);

  const setCompleted = async (id: string, completed: boolean) => {
    const res = await fetch("/api/lessons/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ lessonId: id, completed }),
    });
    if (!res.ok) throw new Error("Could not save progress");
    setLessons((all) => all.map((l) => (l.id === id ? { ...l, isCompleted: completed } : l)));
    if (completed) supports("6.1")?.HapticFeedback.notificationOccurred("success");
  };

  let content: React.ReactNode;
  if (status === "error")
    content = <ErrorState message={error} onRetry={() => login(getWebApp()?.initData ?? "")} />;
  else if (status === "loading" || !user) content = <Spinner />;
  else if (tab === "plans") content = <PlansView />;
  else if (tab === "profile")
    content = <ProfileView user={user} lessons={lessons} />;
  else if (lesson)
    content = (
      <LessonView
        key={lesson.id}
        lesson={lesson}
        number={lessonIndex + 1}
        prev={lessons[lessonIndex - 1]}
        next={lessons[lessonIndex + 1]}
        onOpen={setLessonId}
        onClose={() => setLessonId(null)}
        onComplete={setCompleted}
      />
    );
  else content = <LessonsView user={user} lessons={lessons} onOpen={setLessonId} />;

  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onReady={start}
        onError={start}
      />
      <main className="mx-auto max-w-xl px-4 pb-28 pt-4">{content}</main>

      <nav className="tg-card fixed inset-x-0 bottom-0 z-40 border-t border-gray-500/20 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-xl grid-cols-3">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={tab === id ? "page" : undefined}
              onClick={() => {
                setTab(id);
                setLessonId(null);
              }}
              className={`flex flex-col items-center gap-1 py-2.5 text-xs font-semibold ${
                tab === id ? "tg-link" : "tg-hint"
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
