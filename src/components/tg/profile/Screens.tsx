"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { A } from "@/components/admin/texts";
import { useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import { AccountScreen, AdminNamesScreen, AdminNewYearScreen, AdminScreen, AdminSendScreen, AdminStoriesScreen, AdminTalksScreen, AdminVideosScreen } from "./AdminScreens";
import DuelScreen from "../duel/DuelScreen";
import CardScreen from "../share/CardScreen";
import { K } from "../share/texts";
import { D } from "../duel/texts";
import { M } from "../mock/texts";
import BotaScreen from "../native/BotaScreen";
import TalkScreen from "../native/TalkScreen";
import { N } from "../native/texts";
import WorksScreen, { WorkScreen } from "../mock/WorksScreen";
import TakeTestScreen from "../tests/TakeTestScreen";
import TestEditScreen from "../tests/TestEditScreen";
import TestResultsScreen, { TestAnswersScreen } from "../tests/TestResultsScreen";
import TestsScreen from "../tests/TestsScreen";
import { T } from "../tests/texts";
import AwardsScreen from "./AwardsScreen";
import { CloseProvider, TopProvider, type Screen } from "./context";
import CropScreen from "./CropScreen";
import EditScreen from "./EditScreen";
import FindScreen from "./FindScreen";
import InviteScreen from "./InviteScreen";
import LookScreen from "./LookScreen";
import PremiumScreen from "./PremiumScreen";
import QrScreen from "./QrScreen";
import SearchScreen from "./SearchScreen";
import { GoalScreen, PrivacyScreen, RemindersScreen, SessionsScreen, SoundScreen, ThemeScreen } from "./settings";
import { MineScreen, StudentScreen } from "./StudentScreen";
import { P } from "./texts";
import ThingsScreen from "./ThingsScreen";
import UsernameScreen from "./UsernameScreen";
import UsernamesScreen from "./UsernamesScreen";

export type OpenScreen = Screen & { key: number };

/** The screens that lie over the app, the last one on top */
export default function Screens({ screens, onClose }: { screens: OpenScreen[]; onClose: (key: number) => void }) {
  return (
    <AnimatePresence>
      {screens.map((screen, i) => (
        <Layer key={screen.key} label={LABELS[screen.name]} isTop={i === screens.length - 1} onClose={() => onClose(screen.key)}>
          {drawScreen(screen)}
        </Layer>
      ))}
    </AnimatePresence>
  );
}

const LABELS: Record<Screen["name"], string> = {
  mine: P.mine.title,
  edit: P.editing.title,
  look: P.look.title,
  premium: P.premium.title,
  invite: P.invite.title,
  awards: P.awards.title,
  things: P.things.title,
  goal: P.goal.title,
  reminders: P.reminders.title,
  sessions: P.sessions.title,
  privacy: P.privacy.title,
  sound: P.sound.title,
  theme: P.theme.title,
  qr: P.qr.title,
  search: P.search,
  usernames: P.usernames.title,
  username: P.usernames.title,
  find: P.find.title,
  admin: A.title,
  adminNames: A.names.title,
  adminNewYear: A.newYear.title,
  adminSend: A.send.title,
  adminStories: A.story.title,
  adminTalks: A.talks.title,
  adminVideos: A.videos.title,
  tests: T.list.title,
  testEdit: T.edit.title,
  testResults: T.test.title,
  testAnswers: T.answers.title,
  takeTest: T.take.title,
  mockWorks: M.works.title,
  mockWork: M.works.title,
  account: A.account.title,
  student: P.student.title,
  duel: D.title,
  bota: N.bota.title,
  talk: N.talk.title,
  card: K.title,
  crop: P.photo.crop,
};

function drawScreen(screen: Screen): ReactNode {
  switch (screen.name) {
    case "mine":
      return <MineScreen />;
    case "edit":
      return <EditScreen />;
    case "look":
      return <LookScreen />;
    case "premium":
      return <PremiumScreen />;
    case "invite":
      return <InviteScreen />;
    case "awards":
      return <AwardsScreen />;
    case "things":
      return <ThingsScreen />;
    case "goal":
      return <GoalScreen />;
    case "reminders":
      return <RemindersScreen />;
    case "sessions":
      return <SessionsScreen />;
    case "privacy":
      return <PrivacyScreen />;
    case "sound":
      return <SoundScreen />;
    case "theme":
      return <ThemeScreen />;
    case "qr":
      return <QrScreen />;
    case "search":
      return <SearchScreen />;
    case "usernames":
      return <UsernamesScreen />;
    case "username":
      return <UsernameScreen />;
    case "find":
      return <FindScreen />;
    case "admin":
      return <AdminScreen />;
    case "adminNames":
      return <AdminNamesScreen />;
    case "adminNewYear":
      return <AdminNewYearScreen />;
    case "adminSend":
      return <AdminSendScreen />;
    case "adminStories":
      return <AdminStoriesScreen />;
    case "adminTalks":
      return <AdminTalksScreen />;
    case "adminVideos":
      return <AdminVideosScreen />;
    case "tests":
      return <TestsScreen />;
    case "testEdit":
      return <TestEditScreen id={screen.id} draft={screen.draft} isLocked={screen.isLocked} />;
    case "testResults":
      return <TestResultsScreen id={screen.id} />;
    case "testAnswers":
      return <TestAnswersScreen test={screen.test} result={screen.result} />;
    case "takeTest":
      return <TakeTestScreen id={screen.id} />;
    case "mockWorks":
      return <WorksScreen />;
    case "mockWork":
      return <WorkScreen id={screen.id} kind={screen.kind} />;
    case "account":
      return <AccountScreen id={screen.id} />;
    case "student":
      return <StudentScreen publicId={screen.publicId} />;
    case "card":
      return <CardScreen cards={screen.cards} />;
    case "duel":
      return <DuelScreen call={screen.call} />;
    case "bota":
      return <BotaScreen />;
    case "talk":
      return <TalkScreen id={screen.id} partner={screen.partner} side={screen.side} />;
    case "crop":
      return <CropScreen file={screen.file} />;
  }
}

const EASE = [0.22, 0.9, 0.28, 1] as const;

/** Slides in from the right, and moves a little to the left when another one covers it. */
function Layer({ label, isTop, onClose, children }: { label: string; isTop: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const isLeaving = !useIsPresent();
  const isCalm = useReducedMotion();
  useSwipeLock();
  useBackButton(isLeaving ? null : onClose);

  // What had the focus gets it back afterwards
  useEffect(() => {
    const before = document.activeElement;
    const layer = ref.current!;
    if (!layer.contains(before)) layer.focus({ preventScroll: true });
    return () => {
      if (before instanceof HTMLElement) before.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    ref.current!.inert = !isTop || isLeaving;
  }, [isTop, isLeaving]);

  // The whole transform and not only x, because the phone can move that without the help of the page
  const duration = isCalm ? 0 : 0.4;
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal
      aria-label={label}
      tabIndex={-1}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="pf pf-layer"
      initial={{ transform: "translateX(100%)" }}
      animate={
        isTop
          ? { transform: "translateX(0%)", visibility: "visible", transition: { duration, ease: EASE } }
          : { transform: "translateX(-24%)", transition: { duration, ease: EASE }, transitionEnd: { visibility: "hidden" } }
      }
      // The ones under the top just go, because nobody can see them
      exit={isTop ? { transform: "translateX(100%)", transition: { duration: isCalm ? 0 : 0.28, ease: [0.4, 0, 0.7, 0.6] } } : { opacity: 0, transition: { duration: 0 } }}
    >
      <CloseProvider value={onClose}>
        <TopProvider value={isTop}>{children}</TopProvider>
      </CloseProvider>
    </motion.div>
  );
}
