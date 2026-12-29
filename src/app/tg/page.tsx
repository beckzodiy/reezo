"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { COURSE_LESSONS, type CourseLesson } from "@/lib/course";
import { findPlace } from "@/lib/coursePlace";
import { useDeviceSettings } from "@/lib/deviceSettings";
import type { Intro } from "@/lib/gifts";
import type { MockState } from "@/lib/mock";
import { readClassParam } from "@/lib/classes";
import { DUEL_PARAM } from "@/lib/duels";
import { useTapVibration, vibrate } from "@/lib/haptics";
import { PROFILE_PARAM, type MyProfile } from "@/lib/profile";
import { EXAM, SKILL_NAMES } from "@/lib/skills";
import { playEffect } from "@/lib/sound";
import { SUPPORT_LINK } from "@/lib/support";
import type { StartPage } from "@/lib/botApi";
import { TEST_PARAM } from "@/lib/tests";
import { getStartParam, getWebApp, openTelegramLink, supports, useBackButton } from "@/lib/telegramWebApp";
import CollectionView from "@/components/tg/CollectionView";
import ItemPanel, { type Shown } from "@/components/tg/collection/ItemPanel";
import { useCollection } from "@/components/tg/collection/useCollection";
import CoursePlayer from "@/components/tg/CoursePlayer";
import ChestOverlay from "@/components/tg/garden/ChestOverlay";
import { preloadGarden } from "@/components/tg/garden/GardenCanvas";
import { BuyPremiumButton, HeartsPanel } from "@/components/tg/Hearts";
import HomeView from "@/components/tg/HomeView";
import Apology from "@/components/tg/intro/Apology";
import Introduction from "@/components/tg/intro/Introduction";
import LevelQuestion from "@/components/tg/intro/LevelQuestion";
import { savesData } from "@/components/tg/intro/tries";
import StorySheet from "@/components/tg/home/StorySheet";
import StreakSheet from "@/components/tg/home/StreakSheet";
import { H } from "@/components/tg/home/texts";
import LessonsView from "@/components/tg/LessonsView";
import LessonView from "@/components/tg/LessonView";
import MissionMap from "@/components/tg/map/MissionMap";
import { preloadTiles } from "@/components/tg/map/places";
import MistakesPlayer from "@/components/tg/MistakesPlayer";
import NewYear from "@/components/tg/newyear/NewYear";
import { NewYearProvider } from "@/components/tg/newyear/useNewYear";
import { hasOpenMock } from "@/components/tg/mock/kept";
import type { MockGoal } from "@/components/tg/mock/MockPlayer";
import { pay, waitForPayment } from "@/components/tg/pay";
import type { PlayerApp } from "@/components/tg/player/ExercisePlayer";
import { ProfileProvider, type PanelKind, type ProfileApp, type Say, type Screen } from "@/components/tg/profile/context";
import { SYMBOLS } from "@/components/tg/profile/parts";
import PhotoSheet from "@/components/tg/profile/PhotoSheet";
import ProfileView from "@/components/tg/profile/ProfileView";
import Screens, { type OpenScreen } from "@/components/tg/profile/Screens";
import Toast from "@/components/tg/profile/Toast";
import { useProfile } from "@/components/tg/profile/useProfile";
import { getNewRewards, getNextLesson, isNewcomer } from "@/components/tg/progress";
import RatingView from "@/components/tg/RatingView";
import RewardOverlay from "@/components/tg/RewardOverlay";
import Sheet from "@/components/tg/Sheet";
import { LaterMockPage, LaterMockPlayer, LaterPage, LaterPlayer, preloadSkills } from "@/components/tg/skills/Later";
import TabBar from "@/components/tg/TabBar";
import TreeView from "@/components/tg/TreeView";
import { ErrorState, Loader } from "@/components/tg/ui";
import { request, toMessage, useApi } from "@/components/tg/useApi";
import { useGame } from "@/components/tg/useGame";
import type { GameState, Overlay, Tab, TgLesson, View } from "@/components/tg/types";
import "@/components/tg/profile/profile.css";
import "@/components/tg/mock/mock.css";

const PAGE_COLORS = { light: "#f3f7f6", dark: "#0d1b22" }; // --tg-page in globals.css
/** How long a screen takes to slide away */
const LEAVE_MS = 300;

/** What is being done. It covers everything, even the tab bar */
type Playing =
  /** The first one of a new student is very short */
  | { kind: "lesson"; lesson: CourseLesson; isRepeat: boolean; isFirst: boolean }
  | { kind: "mistakes" }
  /** An exercise for one of the four skills, a deck of cards, a scene of a film, or an exam for practice */
  | { kind: "exercise"; id: string }
  /** The IELTS mock exam. Nothing at all may disturb it */
  | { kind: "mock"; goal: MockGoal; state: MockState };

const OVERLAYS: readonly string[] = ["course", "lessons", "cards", "film", ...SKILL_NAMES, EXAM, "practice"] satisfies Overlay[];
const isOverlay = (view: View): view is Overlay => OVERLAYS.includes(view);

const toFirstLesson = (game: GameState): Playing => ({
  kind: "lesson",
  lesson: findPlace(game).current ?? COURSE_LESSONS[0],
  isRepeat: false,
  isFirst: true,
});

export default function TelegramMiniApp() {
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [error, setError] = useState("");
  const [token, setToken] = useState<string | null>(null);
  /** Null until the SDK of Telegram is there */
  const [telegramTheme, setTelegramTheme] = useState<"light" | "dark" | null>(null);
  const [videos, setVideos] = useState<TgLesson[]>([]);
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
  /** The video that is open */
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [dialog, setDialog] = useState<"hearts" | "streak" | "chest" | "story" | null>(null);
  /** Chests before the lesson. A new one is shown when the lesson closes */
  const chestsBefore = useRef(0);
  /** Whoever has learned nothing yet gets into the first lesson by itself, unless something else was to be opened */
  const opensFirstLesson = useRef(false);
  /** An introduction that the student wants to see again */
  const [replay, setReplay] = useState<Intro | null>(null);
  /** The question for the level of English: opened from the profile or the map, or put off until the app is opened again */
  const [levelAnswer, setLevelAnswer] = useState<"asked" | "later" | null>(null);

  const send = useApi(token);
  const { game, hearts, intro: newIntro, setGame, ...progress } = useGame(send);
  // Premium is celebrated at once, even in the middle of a lesson. Everything else waits for its end
  const intro = replay ?? (playing && (newIntro?.kind !== "premium" || playing.kind === "mock") ? null : newIntro);
  // Everybody is asked once. A new student has just seen the introduction then
  const asksLevel = !!game && !playing && (levelAnswer === "asked" || (game.level === null && levelAnswer !== "later"));
  const say: Say = useCallback((text, isError) => {
    setToast({ text, isError });
    if (isError) vibrate("error");
  }, []);
  const { me, setProfile, actions } = useProfile(send, say, progress.setCoins);
  const collection = useCollection(send, token !== null, progress.addPurchase);
  useTapVibration();

  const open = useCallback((screen: Screen) => {
    const key = ++screenCount.current;
    setPanel(null);
    // A second tap on the same row does not open it twice, but from one test another one can be opened
    const toId = (one: Screen | undefined) => one && `${one.name} ${"id" in one ? one.id : ""}`;
    setScreens((all) => (toId(all[all.length - 1]) === toId(screen) ? all : [...all, { ...screen, key }]));
  }, []);

  const closeScreen = (key: number) => {
    setToast(null); // what it says belongs to that screen
    setScreens((all) => all.filter((screen) => screen.key !== key));
  };

  // Logs in with the data Telegram signed for this user, then loads the lessons.
  const login = useCallback(async (initData: string) => {
    setStatus("loading");
    try {
      const session = await request<{ token: string }>(null, "/api/auth/telegram", "POST", { initData });
      const [{ profile }, { lessons }, state] = await Promise.all([
        request<{ profile: MyProfile }>(session.token, "/api/profile"),
        request<{ lessons: TgLesson[] }>(session.token, "/api/lessons"),
        request<GameState>(session.token, "/api/game"),
      ]);
      setProfile(profile);
      setVideos(lessons);
      setGame(state);
      setToken(session.token);
      setStatus("ready");
      // The QR code of a student opens the profile
      const param = getStartParam();
      if (param?.startsWith(PROFILE_PARAM)) {
        const publicId = param.slice(PROFILE_PARAM.length);
        open(publicId === profile.publicId ? { name: "mine" } : { name: "student", publicId });
      } else if (param?.startsWith(TEST_PARAM)) {
        open({ name: "takeTest", id: param.slice(TEST_PARAM.length) });
      } else if (param?.startsWith(DUEL_PARAM)) {
        open({ name: "duel", call: param.slice(DUEL_PARAM.length) });
      }
      const linkedClass = readClassParam(param);
      if (linkedClass) open({ name: "class", join: linkedClass.id });
      // A button under a message of the bot, see appButton in botApi.ts
      const asked = new URLSearchParams(window.location.search).get("page") as StartPage | null;
      if (asked === "premium" || asked === "duel" || asked === "class") open({ name: asked });
      if (asked === "mockWorks" && profile.canTeach) open({ name: "mockWorks" });
      // Whoever has closed the app in the middle of the exam has to be back in a minute
      if (asked === "mock" || hasOpenMock()) setOverlay(EXAM);
      const isLed = !!asked || hasOpenMock() || !!param?.startsWith(TEST_PARAM) || !!param?.startsWith(DUEL_PARAM) || !!linkedClass || lessons.some(({ id }) => id === param);
      opensFirstLesson.current = !isLed && !profile.canTeach && isNewcomer(state);
      // Otherwise it comes after the question for the level
      if (opensFirstLesson.current && !state.intro && state.level !== null) setPlaying(toFirstLesson(state));
    } catch (problem) {
      setError(toMessage(problem));
      setStatus("error");
    }
  }, [setProfile, setGame, open]);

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
    setLessonId(getStartParam() ?? null);
    void login(app.initData);
  }, [login]);

  // Light or dark, also for what Telegram draws around the page
  const { theme: chosenTheme } = useDeviceSettings();
  useEffect(() => {
    if (!telegramTheme) return;
    const theme = chosenTheme === "auto" ? telegramTheme : chosenTheme;
    const color = PAGE_COLORS[theme];
    document.querySelector<HTMLElement>(".tg-app")!.dataset.theme = theme;
    supports("6.9")?.setHeaderColor(color);
    supports("6.1")?.setBackgroundColor(color);
    supports("7.10")?.setBottomBarColor(color);
  }, [telegramTheme, chosenTheme]);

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
  // The same for everything under an introduction
  const all = useRef<HTMLDivElement>(null);
  const hasIntro = intro !== null || asksLevel;
  useEffect(() => {
    if (all.current) all.current.inert = hasIntro;
  }, [hasIntro]);

  // The ranking and the profile need these at once, so they are loaded before
  useEffect(() => void fetch(SYMBOLS).catch(() => {}), []);

  // The garden and the exercises are big, so they are loaded before somebody opens them, unless the phone saves data. A new
  // student does not need them yet, and the first lesson must not wait for them
  const species = game?.garden.species;
  const isNew = !game || isNewcomer(game);
  useEffect(() => {
    if (!species || isNew || savesData()) return;
    const timer = setTimeout(() => {
      preloadTiles();
      preloadSkills().catch(() => {});
      preloadGarden(species).catch(() => {});
    }, 2000);
    return () => clearTimeout(timer);
  }, [species, isNew]);

  // Videos are only for students with Premium
  const lessons = game?.premiumUntil ? videos : [];
  const lessonIndex = lessons.findIndex((l) => l.id === lessonId);
  const lesson = lessons[lessonIndex];

  // Closes what is on top first, then the screen under it.
  const goBack = () => {
    if (dialog) setDialog(null);
    else if (lesson) setLessonId(null);
    else setOverlay(overlay === "practice" ? EXAM : null);
  };
  useBackButton(!playing && (dialog || lesson || overlay) ? goBack : null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [tab, overlay, lessonId]);

  const navigate = (view: View) => {
    setShown(null);
    setDialog(null);
    if (view === "premium" || view === "coins" || view === "invite" || view === "duel" || view === "class") return open({ name: view });
    setLessonId(null);
    setScreens([]);
    setPanel(null);
    if (isOverlay(view)) {
      setOverlay(view);
    } else {
      setOverlay(null);
      setTab(view);
    }
  };

  const openPanel = (kind: PanelKind) => {
    if (!game?.premiumUntil) return open({ name: "premium" });
    navigate("profile");
    // After the screens over the profile have gone
    setTimeout(() => setPanel(kind), isCovered ? LEAVE_MS : 0);
  };

  // Asks the server as soon as the next heart is back, and again if there was no connection
  const refreshHearts = useRef(() => {});
  useEffect(() => {
    refreshHearts.current = () => void progress.refresh().catch(() => {});
  });
  useEffect(() => {
    if (!hearts?.nextAt) return;
    const timer = setInterval(() => {
      if (Date.now() >= hearts.nextAt) refreshHearts.current();
    }, 3000);
    return () => clearInterval(timer);
  }, [hearts]);

  // Rewards that are new are celebrated as soon as nothing else is open. In the garden the basket flies away first
  const newRewards = game ? getNewRewards(game) : [];
  const hasNews = newRewards.length > 0 && !hasIntro && !playing && !dialog && !shown && !choosesPhoto && !panel && !isCovered;
  const [celebrates, setCelebrates] = useState(false);
  useEffect(() => {
    if (!hasNews) return setCelebrates(false);
    const timer = setTimeout(() => setCelebrates(true), tab === "tree" ? 3500 : 500);
    return () => clearTimeout(timer);
  }, [hasNews, tab]);

  const buyPremium = async (): Promise<string | null> => {
    try {
      if (!(await pay(() => send("/api/premium", "POST")))) return null;
      // The celebration follows, see `intro`
      const hasArrived = await waitForPayment(async () => !!(await progress.refresh()).premiumUntil);
      return hasArrived ? null : "To'lov tekshirilmoqda. Ilovani birozdan so'ng qayta oching.";
    } catch (problem) {
      return toMessage(problem);
    }
  };

  const closeIntro = (wasSeen = true) => {
    if (replay) setReplay(null);
    else if (intro) void (wasSeen ? progress.closeIntro(intro) : progress.dropIntro(intro));
  };

  const claimBonus = async () => {
    await progress.claimBonus();
    playEffect("xp");
  };

  const claimChannel = async () => {
    const isMember = await progress.claimChannel();
    if (isMember) playEffect("xp");
    return isMember;
  };

  const setCompleted = async (id: string, completed: boolean) => {
    await send("/api/lessons/complete", "POST", { lessonId: id, completed });
    setVideos((all) => all.map((l) => (l.id === id ? { ...l, isCompleted: completed } : l)));
    if (!completed) return;
    vibrate("medium");
    const chests = game?.garden.chests ?? 0;
    progress.refresh().then(
      (state) => state.garden.chests > chests && setDialog("chest"),
      () => {} // the progress is saved, XP will show next time
    );
  };

  const play = (next: Playing) => {
    chestsBefore.current = game?.garden.chests ?? 0;
    setPlaying(next);
  };

  const openLesson = (id: string) => {
    if (!game) return;
    const isRepeat = game.courseDone.includes(id);
    const isFirst = isNewcomer(game) && findPlace(game).current?.id === id;
    // Only a lesson that was really finished is free. One below the chosen level that was skipped costs hearts
    if (!isRepeat && !isFirst && hearts?.left === 0) setDialog("hearts");
    else play({ kind: "lesson", lesson: COURSE_LESSONS.find((l) => l.id === id)!, isRepeat, isFirst });
  };

  const closePlayer = () => {
    setPlaying(null);
    if (game && game.garden.chests > chestsBefore.current) setDialog("chest");
  };

  const nextLesson = game && getNextLesson(game, lessons).inCourse;
  // Opens the next lesson
  const study = () => {
    if (!game) return;
    const { inCourse, video } = getNextLesson(game, lessons);
    if (inCourse) openLesson(inCourse.id);
    else if (video) setLessonId(video.id);
    else navigate("course"); // everything is done, but it can be repeated
  };

  let content: React.ReactNode;
  // These cover the whole screen
  let isGarden = false;
  let isProfile = false;
  let isMap = false;
  if (status === "error")
    content = <ErrorState message={error} onRetry={() => login(getWebApp()?.initData ?? "")} onHelp={() => openTelegramLink(SUPPORT_LINK)} />;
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
  else if (overlay === "course") {
    isMap = true;
    content = (
      <MissionMap
        // Opens at the new place when the student changes the level there
        key={game.startLevel}
        place={game}
        hearts={hearts}
        isCovered={dialog !== null || hasNews}
        onOpen={openLesson}
        onShowHearts={() => setDialog("hearts")}
        onAskLevel={() => setLevelAnswer("asked")}
        onBack={goBack}
      />
    );
  }
  else if (overlay === "lessons")
    content = <LessonsView load={send} lessons={lessons} onOpen={setLessonId} onBack={goBack} />;
  else if (overlay === EXAM)
    content = (
      <LaterMockPage
        send={send}
        isCovered={isCovered}
        onStart={(goal, state) => play({ kind: "mock", goal, state })}
        onPractice={() => setOverlay("practice")}
        onInvite={() => navigate("invite")}
        onPremium={() => navigate("premium")}
        onShare={(card) => open({ name: "card", cards: [card] })}
        onBack={goBack}
      />
    );
  else if (overlay)
    content = <LaterPage skill={overlay} game={game} onOpen={(id) => play({ kind: "exercise", id })} onBack={goBack} />;
  else if (tab === "rating")
    content = (
      <RatingView
        send={send}
        onSearch={() => open({ name: "find" })}
        onOpen={({ isMe, publicId }) => (isMe ? navigate("profile") : publicId && open({ name: "student", publicId }))}
        onStudy={study}
        onShare={(card) => open({ name: "card", cards: [card] })}
      />
    );
  else if (tab === "tree") {
    isGarden = true;
    // There is only one garden, and the introduction needs it
    content = !hasIntro && (
      <TreeView
        game={game}
        isCovered={dialog !== null || celebrates || isCovered}
        onAct={progress.actInGarden}
        onRefresh={() => void progress.refreshGarden().catch(() => {})}
        onStudy={study}
        onClaimBonus={claimBonus}
        onOpenChest={() => setDialog("chest")}
        onNavigate={navigate}
      />
    );
  }
  else if (tab === "collection")
    content = <CollectionView game={game} collection={collection} onOpen={setShown} onCoins={() => navigate("coins")} />;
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
        onPractice={() => play({ kind: "mistakes" })}
        onBonus={() => claimBonus().catch((problem) => say(toMessage(problem), true))}
        onChannel={claimChannel}
        onShowGoal={() => open({ name: "goal" })}
        onShowStreak={() => setDialog("streak")}
        onShowHearts={() => setDialog("hearts")}
        onShowChest={() => setDialog("chest")}
        onShowStory={() => setDialog("story")}
        onNavigate={navigate}
      />
    );

  const profileApp: ProfileApp | null = me &&
    game && {
      ...actions,
      me,
      isPremium: !!game.premiumUntil,
      game,
      collection,
      load: send,
      open,
      refreshGame: progress.refresh,
      setDuels: progress.setDuels,
      setMyClass: progress.setMyClass,
      study,
      openPanel,
      choosePhoto: () => setChoosesPhoto(true),
      openThing: setShown,
      over: hasIntro ? "intro" : shown || choosesPhoto ? "panel" : null,
      navigate,
      buyPremium,
      showWelcome: () => setReplay({ kind: "welcome" }),
      askLevel: () => setLevelAnswer("asked"),
      say,
    };
  const playerApp: PlayerApp | null =
    me && game && hearts
      ? {
          game,
          goal: me.goal,
          hearts,
          onLoseHeart: progress.loseHeart,
          onBuyPremium: buyPremium,
          onClose: closePlayer,
        }
      : null;

  const app = (
    <MotionConfig reducedMotion="user">
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onReady={start}
        onError={start}
      />
      <div ref={all} className="contents">
        {playing && playerApp ? (
          playing.kind === "lesson" ? (
            <CoursePlayer
              key={playing.lesson.id}
              lesson={playing.lesson}
              isRepeat={playing.isRepeat}
              isFirst={playing.isFirst}
              onNext={nextLesson && hearts?.left ? () => openLesson(nextLesson.id) : undefined}
              onFinish={({ score, mistakes }) => progress.finishLesson(playing.lesson.id, score, mistakes)}
              onLeave={progress.saveMistakes}
              {...playerApp}
            />
          ) : playing.kind === "mistakes" ? (
            <MistakesPlayer onFinish={({ solved, score }) => progress.finishMistakes(solved, score)} {...playerApp} />
          ) : playing.kind === "mock" ? (
            <LaterMockPlayer goal={playing.goal} state={playing.state} send={send} onClose={closePlayer} />
          ) : (
            <LaterPlayer id={playing.id} onSave={(score) => progress.finishLesson(playing.id, score)} {...playerApp} />
          )
        ) : (
          <ProfileProvider value={profileApp}>
            <div ref={page} className="pf-under" data-covered={isCovered || undefined}>
              {isGarden || isProfile || isMap ? content : <main className="tg-main mx-auto max-w-xl px-4">{content}</main>}

              {/* Keeps scrolled content from showing under Telegram's buttons in full screen */}
              {!isProfile && <div aria-hidden className="tg-edge tg-edge-top z-40" />}
              {overlay !== EXAM && <TabBar active={tab} onSelect={navigate} />}
              {/* Nothing moves beside a video */}
              {game?.isNewYear && !lesson && <NewYear hasLights={!isGarden && !isProfile && !isMap} />}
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
            {dialog === "chest" && game && (
              <ChestOverlay
                garden={game.garden}
                onOpen={() => progress.actInGarden({ action: "openChest" })}
                onTree={isGarden ? undefined : () => navigate("tree")}
                onClose={() => setDialog(null)}
              />
            )}
            {dialog === "streak" && game && (
              <StreakSheet
                game={game}
                onBuyShield={progress.buyShield}
                onCoins={() => navigate("coins")}
                onShare={() => {
                  setDialog(null);
                  open({ name: "card", cards: [{ kind: "streak", days: game.streak, xp: game.xp }] });
                }}
                onClose={() => setDialog(null)}
              />
            )}
            {dialog === "story" && game?.story && (
              <StorySheet
                task={game.story}
                xp={game.storyXp}
                onStart={() => send<{ link: string }>("/api/story", "POST")}
                onRefresh={progress.refresh}
                onClose={() => setDialog(null)}
              />
            )}
            {dialog === "hearts" && hearts && (
              <Sheet label="Yuraklar" onClose={() => setDialog(null)}>
                <HeartsPanel hearts={hearts} />
                <div className="h-5" />
                {!hearts.unlimited && (
                  <>
                    <BuyPremiumButton label="Cheksiz yurak" onBuy={buyPremium} />
                    <button type="button" onClick={() => navigate("invite")} className="tg-button-plain mt-3 w-full rounded-full px-4 py-3 text-sm font-bold">
                      {H.invite.free}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setDialog(null)}
                  className="mt-2 w-full rounded-full py-3 font-heading font-bold"
                >
                  Yopish
                </button>
              </Sheet>
            )}
            {celebrates && hasNews && (
              <RewardOverlay
                rewards={newRewards}
                onShowAll={() => {
                  progress.markRewards(newRewards.map((r) => r.id));
                  open({ name: "awards" });
                }}
                onClose={() => progress.markRewards(newRewards.map((r) => r.id))}
              />
            )}
            <Toast toast={toast} />
          </ProfileProvider>
        )}
      </div>
      <AnimatePresence>
        {asksLevel && (
          // Lies under an introduction that comes first, so that nothing else is seen between them
          <motion.div
            key="level"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="tg-player bg-tg-page"
          >
            {!intro && (
              <LevelQuestion
                game={game}
                onChoose={async (level, isStart) => {
                  const state = await progress.chooseLevel(level, isStart);
                  setLevelAnswer(null);
                  if (opensFirstLesson.current && isNewcomer(state)) setPlaying(toFirstLesson(state));
                  opensFirstLesson.current = false;
                }}
                onClose={() => setLevelAnswer(levelAnswer === "asked" ? null : "later")}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {intro?.kind === "sorry" && <Apology {...intro} onClose={() => closeIntro()} />}
      {intro && intro.kind !== "sorry" && game && (
        <Introduction
          key={intro.kind === "gift" ? intro.id : intro.kind}
          intro={intro}
          isAgain={replay !== null}
          species={game.garden.species}
          until={game.premiumUntil}
          onClose={closeIntro}
          onFail={() => closeIntro(false)}
        />
      )}
    </MotionConfig>
  );
  return <NewYearProvider value={game?.isNewYear ?? false}>{app}</NewYearProvider>;
}
