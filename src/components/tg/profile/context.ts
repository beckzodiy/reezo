import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Card } from "@/lib/cards";
import type { MyClass } from "@/lib/classes";
import type { DuelState } from "@/lib/duels";
import type { MyProfile, ProfileChanges } from "@/lib/profile";
import type { Session } from "@/lib/sessions";
import type { TestDetails, TestDraft, TestResult } from "@/lib/tests";
import type { UsernameOffer, UsernameShop } from "@/lib/usernames";
import type { Shown } from "../collection/ItemPanel";
import type { Collection } from "../collection/useCollection";
import type { BuyPremium, GameState, View } from "../types";
import type { Send } from "../useApi";

/** A screen that slides in over the tabs */
export type Screen =
  | {
      name:
        | "mine"
        | "edit"
        | "look"
        | "premium"
        | "coins"
        | "invite"
        | "awards"
        | "things"
        | "goal"
        | "reminders"
        | "sessions"
        | "privacy"
        | "sound"
        | "theme"
        | "qr"
        | "search"
        | "usernames"
        | "find"
        | "admin"
        | "adminNames"
        | "adminNewYear"
        | "adminSend"
        | "adminStories"
        | "adminVideos"
        | "tests"
        | "mockWorks";
    }
  /** Takes or changes the free username, or buys another one: any, or a special one that is offered */
  | { name: "username"; for: "free" | "extra" | UsernameOffer }
  /** An account as admins see it */
  | { name: "account"; id: string }
  /** The duel with a friend. `call` is the id of an invitation whose link was opened */
  | { name: "duel"; call?: string }
  /** The own class. `join` is the id of another one whose link was opened */
  | { name: "class"; join?: string }
  /** A picture with a result, to share */
  | { name: "card"; cards: Card[] }
  /** Another student */
  | { name: "student"; publicId: string }
  /** A private test: writes or changes it, shows its results or the answers of one student to its teacher, or lets a student take it */
  | { name: "testEdit"; id: string | null; draft?: TestDraft; isLocked?: boolean }
  | { name: "testResults"; id: string }
  | { name: "testAnswers"; test: TestDetails; result: TestResult }
  | { name: "takeTest"; id: string }
  /** A mock exam that an examiner marks */
  | { name: "mockWork"; id: string; kind: "writing" | "speaking" }
  /** A new profile picture, before it is uploaded */
  | { name: "crop"; file: Blob };

export type PanelKind = "badge" | "emoji";

/** Shows a short message at the bottom */
export type Say = (text: string, isError?: boolean) => void;

/** What can be done with the own profile. The student is told right away if something fails. */
export interface ProfileActions {
  /** Shown at once, and taken back if the server refuses it. Resolves to whether it is saved. */
  change: (changes: ProfileChanges) => Promise<boolean>;
  setPhoto: (photo: Blob | null) => Promise<boolean>;
  addPhone: () => Promise<void>;
  removePhone: () => Promise<void>;
  /** Null until they are loaded */
  sessions: Session[] | null;
  loadSessions: () => Promise<void>;
  endOtherSessions: () => Promise<void>;
  /** The own usernames and what can be bought. Null until it is loaded */
  shop: UsernameShop | null;
  loadShop: () => Promise<void>;
  /** Sends what /api/usernames can do. Resolves to whether it is done. */
  changeUsernames: (body: { action: "take" | "main" | "drop" | "buy"; name?: string; price?: number; requestId?: string }) => Promise<boolean>;
}

/** What the profile and its screens share */
export interface ProfileApp extends ProfileActions {
  me: MyProfile;
  isPremium: boolean;
  game: GameState;
  collection: Collection;
  /** Loads something as this student. Throws if that is not possible. */
  load: Send;
  open: (screen: Screen) => void;
  /** Fetches the XP and everything else about the own progress again */
  refreshGame: () => Promise<unknown>;
  setDuels: (reply: { duels: DuelState; coins: number }) => void;
  setMyClass: (myClass: MyClass | null) => void;
  /** Opens the next lesson */
  study: () => void;
  /** Goes to the profile and opens the floating panel there. Without Premium it opens the screen of Premium. */
  openPanel: (kind: PanelKind) => void;
  /** Asks where a new profile picture should come from */
  choosePhoto: () => void;
  openThing: (shown: Shown) => void;
  /** What lies over all screens. An introduction needs the only 3D garden for itself */
  over: "intro" | "panel" | null;
  /** Opens the introduction to the app again */
  showWelcome: () => void;
  /** Opens the question how much English the student knows */
  askLevel: () => void;
  navigate: (view: View) => void;
  buyPremium: BuyPremium;
  say: Say;
}

const Context = createContext<ProfileApp | null>(null);
export const ProfileProvider = Context.Provider;

export function useProfileApp(): ProfileApp {
  const app = useContext(Context);
  if (!app) throw new Error("The profile is not loaded yet");
  return app;
}

const CloseContext = createContext<() => void>(() => {});
export const CloseProvider = CloseContext.Provider;

/** Closes the screen that asks. Does nothing if the student has closed it already, for example while it was saving. */
export const useClose = () => useContext(CloseContext);

const TopContext = createContext(true);
export const TopProvider = TopContext.Provider;

/** Whether no other screen lies over this one */
export const useIsTop = () => useContext(TopContext);

/** Runs something each time the student comes back to this screen from one that was over it. */
export function useReturn(run: () => void) {
  const isTop = useIsTop();
  const wasTop = useRef(isTop);
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    if (isTop && !wasTop.current) latest.current();
    wasTop.current = isTop;
  }, [isTop]);
}

/** Loads something once for every visit of a screen. */
export function useLoaded<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(load);
  useEffect(() => {
    latest.current = load;
  });
  const start = useCallback(() => {
    setFailed(false);
    latest.current().then(setData, () => setFailed(true));
  }, []);
  useEffect(start, [start]);
  return { data, failed, retry: start };
}
