"use client";

// A copy of the Mini App to try out without Telegram and without the server, see components/test/server.ts. Its pages are those
// of the real one in ../tg.

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { COURSE_LESSONS, type CourseLesson } from "@/lib/course";
import { findPlace } from "@/lib/coursePlace";
import { useDeviceSettings } from "@/lib/deviceSettings";
import { useTapVibration, vibrate } from "@/lib/haptics";
import type { Speaker } from "@/lib/native";
import type { MyProfile } from "@/lib/profile";
import { SKILLS, type Skill } from "@/lib/skills";
import { playEffect } from "@/lib/sound";
import Profile from "@/components/test/Profile";
import { NOT_HERE, send, startAgain } from "@/components/test/server";
import Bota from "@/components/tg/bota/Bota";
import { useCollection } from "@/components/tg/collection/useCollection";
import CoursePlayer from "@/components/tg/CoursePlayer";
import ExercisesView from "@/components/tg/ExercisesView";
import { Calendar } from "@/components/tg/home/DayCard";
import { H, S } from "@/components/tg/home/texts";
import LevelQuestion from "@/components/tg/intro/LevelQuestion";
import MissionMap from "@/components/tg/map/MissionMap";
import NativeView from "@/components/tg/native/NativeView";
import ShadowView from "@/components/tg/native/ShadowView";
import { N } from "@/components/tg/native/texts";
import MistakesPlayer from "@/components/tg/MistakesPlayer";
import type { PlayerApp } from "@/components/tg/player/ExercisePlayer";
import { ProfileProvider, type ProfileApp, type Say, type Screen } from "@/components/tg/profile/context";
import Screens, { type OpenScreen } from "@/components/tg/profile/Screens";
import Toast from "@/components/tg/profile/Toast";
import { useProfile } from "@/components/tg/profile/useProfile";
import RatingView from "@/components/tg/RatingView";
import Sheet from "@/components/tg/Sheet";
import { LaterPage, LaterPlayer } from "@/components/tg/skills/Later";
import TabBar from "@/components/tg/TabBar";
import type { GameState, Tab, View } from "@/components/tg/types";
import { Loader } from "@/components/tg/ui";
import { useGame } from "@/components/tg/useGame";
import "@/components/tg/profile/profile.css";
import "@/components/tg/mock/mock.css";

type Playing = { kind: "lesson"; lesson: CourseLesson } | { kind: "mistakes" } | { kind: "exercise"; id: string };

/** The lists of exercises that work without the server */
type List = Skill | "cards" | "film";
const isList = (view: View): view is List => view in SKILLS || view === "cards" || view === "film";

export default function TestCopy() {
  const [tab, setTab] = useState<Tab>("map");
  /** A list of exercises, over the tab that leads to it */
  const [list, setList] = useState<List | null>(null);
  /** The video of a native speaker */
  const [speaker, setSpeaker] = useState<Speaker | null>(null);
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [dialog, setDialog] = useState<"streak" | null>(null);
  const [asksLevel, setAsksLevel] = useState(false);
  const [screens, setScreens] = useState<OpenScreen[]>([]);
  const screenCount = useRef(0);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);
  const { game, setGame, ...progress } = useGame(send);
  const say: Say = useCallback((text, isError) => {
    setToast({ text, isError });
    if (isError) vibrate("error");
  }, []);
  const { me, setProfile, actions } = useProfile(send, say);
  const collection = useCollection(send, false);
  useTapVibration();

  const load = useCallback(async () => {
    const [{ profile }, state] = await Promise.all([send<{ profile: MyProfile }>("/api/profile"), send<GameState>("/api/game")]);
    setProfile(profile);
    setGame(state);
  }, [setProfile, setGame]);
  useEffect(() => void load(), [load]);

  const { theme } = useDeviceSettings();
  useEffect(() => {
    const dark = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => {
      document.querySelector<HTMLElement>(".tg-app")!.dataset.theme = theme === "auto" ? (dark.matches ? "dark" : "light") : theme;
    };
    follow();
    dark.addEventListener("change", follow);
    return () => dark.removeEventListener("change", follow);
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Nobody can press or read what lies under a screen
  const page = useRef<HTMLDivElement>(null);
  const isCovered = screens.length > 0 || asksLevel;
  useEffect(() => {
    if (page.current) page.current.inert = isCovered;
  }, [isCovered]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [tab, list, speaker]);

  const open = (screen: Screen) => setScreens((all) => [...all, { ...screen, key: ++screenCount.current }]);
  const refuse = () => say(NOT_HERE, true);
  const goTo = (next: Tab) => {
    setDialog(null);
    setList(null);
    setSpeaker(null);
    setTab(next);
  };
  const navigate = (view: View) => {
    if (isList(view)) setList(view);
    else if (view === "rating" || view === "profile" || view === "map") goTo(view);
    else refuse();
  };
  const takeBonus = async () => {
    await progress.claimBonus();
    playEffect("xp");
  };
  const openLesson = (id: string) => setPlaying({ kind: "lesson", lesson: COURSE_LESSONS.find((one) => one.id === id)! });
  const closePlayer = () => setPlaying(null);

  if (!me || !game)
    return (
      <main className="tg-main mx-auto max-w-xl px-4">
        <Loader />
      </main>
    );

  const next = findPlace(game).current;
  let content: React.ReactNode;
  if (list)
    content = <LaterPage skill={list} game={game} onOpen={(id) => setPlaying({ kind: "exercise", id })} onBack={() => setList(null)} />;
  else if (tab === "map")
    content = (
      <MissionMap
        key={game.startLevel}
        game={game}
        isCovered={dialog !== null}
        onOpen={openLesson}
        onShowStreak={() => setDialog("streak")}
        onBonus={async () => {
          await takeBonus();
          say(H.bonus.taken(game.bonusXp, game.bonusXp));
        }}
        onAskLevel={() => setAsksLevel(true)}
      />
    );
  else if (tab === "exercises")
    content = (
      <ExercisesView
        me={me}
        game={game}
        lessons={[]}
        onStudy={() => next && openLesson(next.id)}
        onPractice={() => setPlaying({ kind: "mistakes" })}
        onBonus={takeBonus}
        onChannel={async () => false}
        onShowGoal={() => open({ name: "goal" })}
        onShowStreak={() => setDialog("streak")}
        onShowStory={refuse}
        onNavigate={navigate}
      />
    );
  else if (tab === "rating")
    content = <RatingView send={send} onSearch={refuse} onOpen={({ isMe }) => (isMe ? goTo("profile") : refuse())} onStudy={() => goTo("map")} onShare={refuse} />;
  else if (tab === "native")
    content = speaker ? (
      <ShadowView speaker={speaker} onSaid={progress.countSentence} onBack={() => setSpeaker(null)} />
    ) : (
      <NativeView
        game={game}
        isCovered={isCovered}
        load={send}
        onPractice={navigate}
        onOpen={setSpeaker}
        onBota={refuse}
        onLocked={() => say(N.locked, true)}
        onTalk={refuse}
        onNews={progress.setTalkNews}
        onError={refuse}
      />
    );
  else
    content = (
      <Profile
        onMap={() => goTo("map")}
        onReset={() => {
          startAgain();
          void load();
          goTo("map");
        }}
      />
    );
  const isWide = !list && (tab === "map" || tab === "profile");

  const profileApp: ProfileApp = {
    ...actions,
    me,
    isPremium: false,
    game,
    collection,
    load: send,
    open,
    refreshGame: progress.refresh,
    setDuels: progress.setDuels,
    study: () => goTo("map"),
    openPanel: refuse,
    choosePhoto: refuse,
    openThing: refuse,
    navigate,
    buyPremium: async () => NOT_HERE,
    showWelcome: refuse,
    askLevel: () => setAsksLevel(true),
    say,
  };
  const playerApp: PlayerApp = {
    game,
    goal: me.goal,
    onClose: closePlayer,
  };
  const sheetButton = (
    <button type="button" onClick={() => setDialog(null)} className="mt-3 w-full rounded-full py-3 font-heading font-bold">
      {S.close}
    </button>
  );

  return (
    <MotionConfig reducedMotion="user">
      {playing ? (
        playing.kind === "lesson" ? (
          <CoursePlayer
            key={playing.lesson.id}
            lesson={playing.lesson}
            isRepeat={false}
            isFirst={false}
            onNext={next ? () => openLesson(next.id) : undefined}
            onFinish={({ score, mistakes }) => progress.finishLesson(playing.lesson.id, score, mistakes)}
            onLeave={progress.saveMistakes}
            {...playerApp}
          />
        ) : playing.kind === "mistakes" ? (
          <MistakesPlayer onFinish={({ solved, score }) => progress.finishMistakes(solved, score)} {...playerApp} />
        ) : (
          <LaterPlayer id={playing.id} onSave={(score) => progress.finishLesson(playing.id, score)} {...playerApp} />
        )
      ) : (
        <ProfileProvider value={profileApp}>
          <div ref={page} className="pf-under" data-covered={screens.length > 0 || undefined}>
            {isWide ? content : <main className="tg-main mx-auto max-w-xl px-4">{content}</main>}
            <TabBar active={tab} onSelect={goTo} />
          </div>
          <Screens screens={screens} onClose={(key) => setScreens((all) => all.filter((screen) => screen.key !== key))} />
          {dialog === "streak" && (
            <Sheet label={S.title(game.streak)} onClose={() => setDialog(null)}>
              <Bota move="streak" className="mx-auto mt-2 w-[min(6.5rem,13vh)]" />
              <h2 className="mt-3 font-heading text-2xl font-bold">{S.title(game.streak)}</h2>
              <p className="tg-hint mt-1 text-sm">{S.today}</p>
              <div className="mt-4">
                <Calendar game={game} />
              </div>
              <p className="tg-hint mt-2.5 text-xs font-semibold">{S.bonus}</p>
              {sheetButton}
            </Sheet>
          )}
          <Toast toast={toast} />
        </ProfileProvider>
      )}
      <AnimatePresence>
        {asksLevel && (
          <motion.div
            key="level"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="tg-player bg-tg-page"
          >
            <LevelQuestion
              game={game}
              onChoose={async (level, isStart) => {
                await progress.chooseLevel(level, isStart);
                setAsksLevel(false);
              }}
              onClose={() => setAsksLevel(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
