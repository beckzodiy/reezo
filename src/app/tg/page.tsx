"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Script from "next/script";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { COURSE_LESSONS } from "@/lib/course";
import { useDeviceSettings } from "@/lib/deviceSettings";
import type { GardenAction, GardenReply } from "@/lib/gardenStore";
import type { Hearts } from "@/lib/hearts";
import { PROFILE_PARAM, type MyProfile } from "@/lib/profile";
import { getWebApp, supports, useBackButton, vibrate, type InvoiceStatus } from "@/lib/telegramWebApp";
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
import { ProfileProvider, type PanelKind, type ProfileApp, type Say, type Screen } from "@/components/tg/profile/context";
import { SYMBOLS } from "@/components/tg/profile/parts";
import PhotoSheet from "@/components/tg/profile/PhotoSheet";
import ProfileView from "@/components/tg/profile/ProfileView";
import Screens, { type OpenScreen } from "@/components/tg/profile/Screens";
import Toast from "@/components/tg/profile/Toast";
import { useProfile } from "@/components/tg/profile/useProfile";
import { getNextLesson } from "@/components/tg/progress";
import RatingView from "@/components/tg/RatingView";
import Sheet from "@/components/tg/Sheet";
import TabBar from "@/components/tg/TabBar";
import TreeView from "@/components/tg/TreeView";
import { ErrorState, Loader } from "@/components/tg/ui";
import type { GameState, HeartState, Overlay, Tab, TgLesson, View } from "@/components/tg/types";
import "@/components/tg/profile/profile.css";

const PAGE_COLORS = { light: "#ffffff", dark: "#131f24" }; // --tg-page in globals.css
const PROFILE_COLORS = { light: "#ffffff", dark: "#0a0a0c" }; // --pf-page in profile.css
/** How long a screen takes to slide away */
const LEAVE_MS = 300;

export default function TelegramMiniApp() {
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [error, setError] = useState("");
  const [token, setToken] = useState<string | null>(null);
  /** Null until the SDK of Telegram is there */
  const [telegramTheme, setTelegramTheme] = useState<"light" | "dark" | null>(null);
  const [lessons, setLessons] = useState<TgLesson[]>([]);
  const [game, setGame] = useState<GameState | null>(null);
  const [tab, setTab] = useState<Tab>("home");
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  /** What has slid in over all that, the last one on top */
  const [screens, setScreens] = useState<OpenScreen[]>([]);
  const screenCount = useRef(0);
  /** The floating panel on the profile */
  const [panel, setPanel] = useState<PanelKind | null>(null);
  const [choosesPhoto, setChoosesPhoto] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);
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

  const say: Say = useCallback((text, isError) => setToast({ text, isError }), []);
  const { me, setProfile, load, actions } = useProfile(token, say);

  const open = useCallback((screen: Screen) => {
    const key = ++screenCount.current;
    setPanel(null);
    // A second tap on the same row does not open it twice
    setScreens((all) => (all[all.length - 1]?.name === screen.name ? all : [...all, { ...screen, key }]));
  }, []);

  const closeScreen = (key: number) => {
    setToast(null); // what it says belongs to that screen
    setScreens((all) => all.filter((screen) => screen.key !== key));
  };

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
      const [profileRes, lessonsRes, gameRes] = await Promise.all([
        fetch("/api/profile", init),
        fetch("/api/lessons", init),
        fetch("/api/game", init),
      ]);
      if (!profileRes.ok || !lessonsRes.ok || !gameRes.ok) throw new Error("Session request failed");
      const { profile }: { profile: MyProfile } = await profileRes.json();
      setProfile(profile);
      setLessons((await lessonsRes.json()).lessons || []);
      setGame(await gameRes.json());
      setToken(session.token);
      setStatus("ready");
      // The QR code of a student opens the profile
      const param = getWebApp()?.initDataUnsafe.start_param;
      if (param?.startsWith(PROFILE_PARAM)) {
        const publicId = param.slice(PROFILE_PARAM.length);
        open(publicId === profile.publicId ? { name: "mine" } : { name: "student", publicId });
      }
    } catch {
      setStatus("error");
    }
  }, [setProfile, open]);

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
    const followTelegram = () => setTelegramTheme(app.colorScheme);
    followTelegram();
    app.onEvent("themeChanged", followTelegram);
    // t.me/<bot>?startapp=<lesson id> opens that lesson directly
    if (app.initDataUnsafe.start_param) setLessonId(app.initDataUnsafe.start_param);
    void login(app.initData);
  }, [login]);

  // Light or dark, also for what Telegram draws around the page
  const { theme: chosenTheme } = useDeviceSettings();
  const isOnProfile = tab === "profile" || screens.length > 0;
  useEffect(() => {
    if (!telegramTheme) return;
    const theme = chosenTheme === "auto" ? telegramTheme : chosenTheme;
    const color = (isOnProfile ? PROFILE_COLORS : PAGE_COLORS)[theme];
    document.querySelector<HTMLElement>(".tg-app")!.dataset.theme = theme;
    supports("6.9")?.setHeaderColor(color);
    supports("6.1")?.setBackgroundColor(color);
    supports("7.10")?.setBottomBarColor(color);
  }, [telegramTheme, chosenTheme, isOnProfile]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), Math.max(2600, toast.text.length * 60));
    return () => clearTimeout(timer);
  }, [toast]);

  // Nobody can press or read what lies under a screen
  const page = useRef<HTMLDivElement>(null);
  const isCovered = screens.length > 0;
  useEffect(() => {
    if (page.current) page.current.inert = isCovered;
  }, [isCovered]);

  // The ranking and the profile need these at once, so they are loaded before
  useEffect(() => void fetch(SYMBOLS).catch(() => {}), []);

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
    else setOverlay(null);
  };
  useBackButton(!courseLesson && (showsHearts || showsChest || lessonOpen || overlay) ? goBack : null);

  // Counted from now, because the clock of a phone can be wrong
  const fromServer = game?.hearts;
  const hearts: HeartState | undefined = useMemo(
    () => fromServer && { ...fromServer, nextAt: fromServer.nextIn && Date.now() + fromServer.nextIn },
    [fromServer]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [tab, overlay, lessonId]);

  const navigate = (view: View) => {
    setShown(null);
    setShowsChest(false);
    if (view === "premium" || view === "coins") return open({ name: view });
    setLessonId(null);
    setScreens([]);
    setPanel(null);
    if (view === "course" || view === "lessons") {
      setOverlay(view);
    } else {
      setOverlay(null);
      setTab(view);
    }
  };

  const selectTab = (next: Tab) => {
    if (next !== tab) vibrate("tap");
    navigate(next);
  };

  const openPanel = (kind: PanelKind) => {
    if (!game?.premiumUntil) return open({ name: "premium" });
    navigate("profile");
    // After the screens over the profile have gone
    setTimeout(() => setPanel(kind), isCovered ? LEAVE_MS : 0);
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
          vibrate("success");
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
    vibrate("success");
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
      vibrate("success");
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
  // These two cover the whole screen and scroll by themselves
  let isGarden = false;
  let isProfile = false;
  if (status === "error")
    content = <ErrorState message={error} onRetry={() => login(getWebApp()?.initData ?? "")} />;
  else if (status === "loading" || !me || !game || !hearts) content = <Loader />;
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
  else if (tab === "rating")
    content = (
      <RatingView
        game={game}
        onOpen={({ isMe, publicId }) => (isMe ? navigate("profile") : publicId && open({ name: "student", publicId }))}
      />
    );
  else if (tab === "tree") {
    isGarden = true;
    content = (
      <TreeView
        game={game}
        isCovered={showsChest || showsHearts || isCovered}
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
        onOpen={setShown}
        onCoins={() => navigate("coins")}
      />
    );
  else if (tab === "profile") {
    isProfile = true;
    content = <ProfileView panel={panel} onClosePanel={() => setPanel(null)} />;
  } else
    content = (
      <HomeView
        me={me}
        game={game}
        hearts={hearts}
        lessons={lessons}
        onStudy={study}
        onShowHearts={() => setShowsHearts(true)}
        onNavigate={navigate}
      />
    );

  const profileApp: ProfileApp | null = me &&
    game && {
      ...actions,
      me,
      isPremium: !!game.premiumUntil,
      game,
      lessons,
      collection,
      load,
      open,
      openPanel,
      choosePhoto: () => setChoosesPhoto(true),
      openThing: setShown,
      navigate,
      buyPremium,
      say,
    };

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
        <ProfileProvider value={profileApp}>
          <div ref={page} className="pf-under" data-covered={isCovered || undefined}>
            {isGarden || isProfile ? content : <main className="tg-main mx-auto max-w-xl px-4">{content}</main>}

            {/* Keeps scrolled content from showing under Telegram's buttons in full screen */}
            {!isProfile && <div aria-hidden className="tg-edge tg-edge-top z-40" />}
            <TabBar active={tab} onSelect={selectTab} />
          </div>
          {profileApp && <Screens screens={screens} onClose={closeScreen} />}
          <AnimatePresence>
            {choosesPhoto && profileApp && <PhotoSheet onClose={() => setChoosesPhoto(false)} />}
          </AnimatePresence>
          <AnimatePresence>
            {shown && me && game && (
              <ItemPanel
                key="item"
                shown={shown}
                coins={game.coins}
                isPremium={!!game.premiumUntil}
                me={me}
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
          <Toast toast={toast} />
        </ProfileProvider>
      )}
    </MotionConfig>
  );
}
