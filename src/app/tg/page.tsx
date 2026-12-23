"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Script from "next/script";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { COURSE_LESSONS } from "@/lib/course";
import type { CoinEvent } from "@/lib/coins";
import type { PublicProfile } from "@/lib/collectibles";
import type { GardenAction, GardenReply } from "@/lib/gardenStore";
import type { Hearts } from "@/lib/hearts";
import { getWebApp, supports, useBackButton, type InvoiceStatus } from "@/lib/telegramWebApp";
import CoinsView from "@/components/tg/CoinsView";
import CollectionView from "@/components/tg/CollectionView";
import ItemPanel, { type Shown } from "@/components/tg/collection/ItemPanel";
import { useCollection } from "@/components/tg/collection/useCollection";
import CoursePlayer from "@/components/tg/CoursePlayer";
import CourseView from "@/components/tg/CourseView";
import ChestOverlay from "@/components/tg/garden/ChestOverlay";
import { preloadGarden } from "@/components/tg/garden/GardenCanvas";
import { T } from "@/components/tg/garden/texts";
import { BuyPremiumButton, HeartsPanel } from "@/components/tg/Hearts";
import HomeView from "@/components/tg/HomeView";
import LessonsView from "@/components/tg/LessonsView";
import LessonView from "@/components/tg/LessonView";
import PremiumView from "@/components/tg/PremiumView";
import ProfileView from "@/components/tg/ProfileView";
import { getNextLesson } from "@/components/tg/progress";
import RatingView from "@/components/tg/RatingView";
import Sheet from "@/components/tg/Sheet";
import StudentView from "@/components/tg/StudentView";
import TabBar from "@/components/tg/TabBar";
import TreeView from "@/components/tg/TreeView";
import { ErrorState, Loader } from "@/components/tg/ui";
import type { GameState, HeartState, Overlay, ShelfName, Tab, TgLesson, TgUser, View } from "@/components/tg/types";

const PAGE_COLORS = { light: "#ffffff", dark: "#131f24" }; // --tg-page in globals.css

/** Light or dark like the rest of Telegram, also around the page. */
function followTheme() {
  const theme = getWebApp()?.colorScheme ?? "light";
  document.querySelector<HTMLElement>(".tg-app")!.dataset.theme = theme;
  supports("6.9")?.setHeaderColor(PAGE_COLORS[theme]);
  supports("6.1")?.setBackgroundColor(PAGE_COLORS[theme]);
  supports("7.10")?.setBottomBarColor(PAGE_COLORS[theme]);
}

export default function TelegramMiniApp() {
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [error, setError] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<TgUser | null>(null);
  const [lessons, setLessons] = useState<TgLesson[]>([]);
  const [game, setGame] = useState<GameState | null>(null);
  const [tab, setTab] = useState<Tab>("home");
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  /** Public id of the student whose profile is open */
  const [studentId, setStudentId] = useState<string | null>(null);
  const [shelf, setShelf] = useState<ShelfName>("shop");
  /** The thing of a collection that is open in the big panel */
  const [shown, setShown] = useState<Shown | null>(null);
  const [lessonId, setLessonId] = useState<string | null>(null);
  // The lesson of the course that is being done. It covers everything, even the tab bar
  const [courseLessonId, setCourseLessonId] = useState<string | null>(null);
  const [showsHearts, setShowsHearts] = useState(false);
  const lostHearts = useRef(0);
  const [showsChest, setShowsChest] = useState(false);
  /** The finished lesson has brought a chest, which is shown when the lesson closes */
  const hasNewChest = useRef(false);
  /** Goes up with every change of the garden, so that an older answer cannot undo it */
  const gardenChanges = useRef(0);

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
    followTheme();
    app.onEvent("themeChanged", followTheme);
    // t.me/<bot>?startapp=<lesson id> opens that lesson directly
    if (app.initDataUnsafe.start_param) setLessonId(app.initDataUnsafe.start_param);
    void login(app.initData);
  }, [login]);

  // The garden is big, so it is loaded before somebody opens it, unless the phone saves data
  const species = game?.garden.species;
  useEffect(() => {
    const { connection } = navigator as { connection?: { saveData?: boolean } };
    if (!species || connection?.saveData) return;
    const timer = setTimeout(() => preloadGarden(species).catch(() => {}), 2000);
    return () => clearTimeout(timer);
  }, [species]);

  const setCoins = useCallback((coins: number) => setGame((state) => state && { ...state, coins }), []);
  const collection = useCollection(token, setCoins);

  const lessonIndex = lessons.findIndex((l) => l.id === lessonId);
  const lesson = lessons[lessonIndex];
  const lessonOpen = !!lesson;
  const courseLesson = COURSE_LESSONS.find((l) => l.id === courseLessonId);

  // Closes what is on top first, then the screen under it.
  const goBack = () => {
    if (showsHearts) setShowsHearts(false);
    else if (showsChest) setShowsChest(false);
    else if (lessonOpen) setLessonId(null);
    else if (studentId) setStudentId(null);
    else setOverlay(null);
  };
  useBackButton(!courseLesson && (showsHearts || showsChest || lessonOpen || studentId || overlay) ? goBack : null);

  // Counted from now, because the clock of a phone can be wrong
  const fromServer = game?.hearts;
  const hearts: HeartState | undefined = useMemo(
    () => fromServer && { ...fromServer, nextAt: fromServer.nextIn && Date.now() + fromServer.nextIn },
    [fromServer]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [tab, overlay, lessonId, studentId]);

  const navigate = (view: View) => {
    setLessonId(null);
    setStudentId(null);
    setShown(null);
    setShowsChest(false);
    if (view === "course" || view === "lessons" || view === "premium" || view === "coins") {
      setOverlay(view);
    } else {
      setOverlay(null);
      setTab(view);
    }
  };

  const selectTab = (next: Tab) => {
    if (next !== tab) supports("6.1")?.HapticFeedback.selectionChanged();
    navigate(next);
  };

  const openShelf = (name: ShelfName) => {
    setShelf(name);
    navigate("collection");
  };

  const loadStudent = async (): Promise<PublicProfile> => {
    const res = await fetch(`/api/profile/${studentId}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!res.ok) throw new Error("Could not load the profile");
    return (await res.json()).profile;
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

  /** Time also changes the garden, so it is loaded again now and then. */
  const refreshGarden = async () => {
    const changes = gardenChanges.current;
    const res = await fetch("/api/garden", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!res.ok || changes !== gardenChanges.current) return;
    const { garden, coins }: GardenReply & { coins: number } = await res.json();
    if (changes === gardenChanges.current) setGame((state) => state && { ...state, garden, coins });
  };

  /** Does something in the garden. Throws with a message for the student if it is not possible. */
  const actInGarden = async (command: GardenAction): Promise<GardenReply> => {
    const send = () =>
      fetch("/api/garden", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body,
      });
    // With the same id the server does it only once, even if just its answer got lost
    const body = JSON.stringify({ ...command, requestId: `${Date.now()}-${Math.random().toString(36).slice(2)}` });
    gardenChanges.current++;
    const res = await send()
      .catch(send)
      .catch(() => null);
    const reply = await res?.json().catch(() => null);
    if (!res?.ok || !reply) throw new Error(reply?.error ?? T.failed);
    const { garden, coins } = reply;
    gardenChanges.current++;
    setGame((state) => state && { ...state, garden, coins });
    return reply;
  };

  const loadCoinEvents = async (): Promise<CoinEvent[]> => {
    const res = await fetch("/api/coins", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!res.ok) throw new Error("Could not load the QCOIN history");
    return (await res.json()).events;
  };

  // Asks the server as soon as the next heart is back, and again if there was no connection
  const refreshHearts = useRef(() => {});
  useEffect(() => {
    refreshHearts.current = () => void refreshGame("GET").catch(() => {});
  });
  useEffect(() => {
    if (!hearts?.nextAt) return;
    const timer = setInterval(() => {
      if (Date.now() >= hearts.nextAt) refreshHearts.current();
    }, 3000);
    return () => clearInterval(timer);
  }, [hearts]);

  // Shows the loss at once, and what the server says a moment later
  const loseHeart = async () => {
    if (!game || game.hearts.unlimited) return;
    const setHearts = (change: (old: Hearts) => Hearts) =>
      setGame((state) => state && { ...state, hearts: change(state.hearts) });
    const request = ++lostHearts.current;
    setHearts((old) => ({ ...old, left: Math.max(0, old.left - 1) }));
    try {
      const res = await fetch("/api/hearts", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      const saved: Hearts = await res.json();
      if (res.ok && request === lostHearts.current) setHearts(() => saved);
    } catch {
      // No connection: the lesson goes on with the hearts that are left here
    }
  };

  const openCourseLesson = (id: string) => {
    const isNew = !game?.courseDone.includes(id);
    if (isNew && hearts?.left === 0) setShowsHearts(true);
    else setCourseLessonId(id);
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
          return null; // the screen shows it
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
      const chests = game?.garden.chests ?? 0;
      refreshGame("GET").then(
        (state) => setShowsChest(state.garden.chests > chests),
        () => {} // the progress is saved, XP will show next time
      );
    }
  };

  const finishCourseLesson = async (id: string) => {
    const res = await fetch("/api/course", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ lessonId: id }),
    });
    if (!res.ok) throw new Error("Could not save the lesson");
    const state: GameState = await res.json();
    hasNewChest.current = state.garden.chests > (game?.garden.chests ?? 0);
    setGame(state);
  };

  // Opens the next lesson
  const study = () => {
    if (!game) return;
    const { inCourse, video } = getNextLesson(game, lessons);
    if (inCourse) openCourseLesson(inCourse.id);
    else if (video) setLessonId(video.id);
    else navigate("course"); // everything is done, but it can be repeated
  };

  // The next lesson is on the path, so that is where every lesson ends
  const closeCourseLesson = () => {
    setCourseLessonId(null);
    setOverlay("course");
    setShowsChest(hasNewChest.current);
    hasNewChest.current = false;
  };

  let content: React.ReactNode;
  let isGarden = false; // it covers the whole screen, and has no margins
  if (status === "error")
    content = <ErrorState message={error} onRetry={() => login(getWebApp()?.initData ?? "")} />;
  else if (status === "loading" || !user || !game || !hearts) content = <Loader />;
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
  else if (studentId)
    content = <StudentView key={studentId} load={loadStudent} onOpen={setShown} onBack={goBack} />;
  else if (overlay === "course")
    content = (
      <CourseView
        done={game.courseDone}
        hearts={hearts}
        onOpen={openCourseLesson}
        onShowHearts={() => setShowsHearts(true)}
        onBack={goBack}
      />
    );
  else if (overlay === "lessons")
    content = <LessonsView lessons={lessons} onOpen={setLessonId} onBack={goBack} />;
  else if (overlay === "premium") content = <PremiumView game={game} onBuy={buyPremium} onBack={goBack} />;
  else if (overlay === "coins")
    content = <CoinsView coins={game.coins} load={loadCoinEvents} onTree={() => navigate("tree")} onBack={goBack} />;
  else if (tab === "rating")
    content = (
      <RatingView
        game={game}
        onOpen={({ isMe, publicId }) => (isMe ? navigate("profile") : setStudentId(publicId))}
      />
    );
  else if (tab === "tree") {
    isGarden = true;
    content = (
      <TreeView
        game={game}
        isCovered={showsChest || showsHearts}
        onAct={actInGarden}
        onRefresh={() => void refreshGarden().catch(() => {})}
        onStudy={study}
        onClaimBonus={claimBonus}
        onOpenChest={() => setShowsChest(true)}
        onNavigate={navigate}
      />
    );
  }
  else if (tab === "collection")
    content = (
      <CollectionView
        game={game}
        lessons={lessons}
        collection={collection}
        shelf={shelf}
        onShelf={setShelf}
        onOpen={setShown}
        onCoins={() => navigate("coins")}
      />
    );
  else if (tab === "profile")
    content = (
      <ProfileView
        user={user}
        game={game}
        lessons={lessons}
        collection={collection}
        onNavigate={navigate}
        onShelf={openShelf}
        onOpen={setShown}
      />
    );
  else
    content = (
      <HomeView
        user={user}
        game={game}
        hearts={hearts}
        lessons={lessons}
        onStudy={study}
        onShowHearts={() => setShowsHearts(true)}
        onNavigate={navigate}
      />
    );

  return (
    <MotionConfig reducedMotion="user">
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onReady={start}
        onError={start}
      />
      {courseLesson && game && hearts ? (
        <CoursePlayer
          key={courseLesson.id}
          lesson={courseLesson}
          isRepeat={game.courseDone.includes(courseLesson.id)}
          hearts={hearts}
          garden={game.garden}
          onLoseHeart={loseHeart}
          onBuyPremium={buyPremium}
          onFinish={finishCourseLesson}
          onClose={closeCourseLesson}
        />
      ) : (
        <>
          {isGarden ? content : <main className="tg-main mx-auto max-w-xl px-4">{content}</main>}

          {/* Keeps scrolled content from showing under Telegram's buttons in full screen */}
          <div aria-hidden className="tg-edge tg-edge-top z-40" />
          <TabBar active={tab} onSelect={selectTab} />
          <AnimatePresence>
            {shown && user && game && (
              <ItemPanel
                key="item"
                shown={shown}
                coins={game.coins}
                isPremium={!!game.premiumUntil}
                me={user.name.split(" ")[0]}
                collection={collection}
                onShow={setShown}
                onClose={() => setShown(null)}
                onNavigate={navigate}
              />
            )}
          </AnimatePresence>
          {showsChest && game && (
            <ChestOverlay
              garden={game.garden}
              onOpen={() => actInGarden({ action: "openChest" })}
              onTree={isGarden ? undefined : () => navigate("tree")}
              onClose={() => setShowsChest(false)}
            />
          )}
          {showsHearts && hearts && (
            <Sheet label="Yuraklar" onClose={() => setShowsHearts(false)}>
              <HeartsPanel hearts={hearts} />
              <div className="h-5" />
              {!hearts.unlimited && <BuyPremiumButton label="Cheksiz yurak" onBuy={buyPremium} />}
              <button
                type="button"
                onClick={() => setShowsHearts(false)}
                className="mt-2 w-full rounded-full py-3 font-heading font-bold"
              >
                Yopish
              </button>
            </Sheet>
          )}
        </>
      )}
    </MotionConfig>
  );
}
