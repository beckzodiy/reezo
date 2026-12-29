import { useMemo, useRef, useState } from "react";
import type { DuelState } from "@/lib/duels";
import type { GameState } from "@/lib/game";
import type { Intro } from "@/lib/gifts";
import type { Hearts } from "@/lib/hearts";
import type { HeartState } from "./types";
import type { Send } from "./useApi";

/** Seconds before each try to tell the server that an introduction was seen */
const TRIES = [0, 3, 12];
const keyOf = (intro: Intro) => (intro.kind === "gift" ? intro.id : intro.kind);

/** Keeps the progress of the student as the server knows it, and sends everything that changes it. */
export function useGame(send: Send) {
  const [game, setGame] = useState<GameState | null>(null);
  const lostHearts = useRef(0);
  /** Introductions that were seen since the app was opened, also if the server does not know it yet */
  const [seenIntros, setSeenIntros] = useState<string[]>([]);

  const change = (getChanges: (old: GameState) => Partial<GameState>) =>
    setGame((old) => old && { ...old, ...getChanges(old) });

  const load = async (path: string, method?: string, body?: object) => {
    const state = await send<GameState>(path, method, body);
    setGame(state);
    return state;
  };

  // Counted from now, because the clock of a phone can be wrong
  const fromServer = game?.hearts;
  const hearts: HeartState | undefined = useMemo(
    () => fromServer && { ...fromServer, nextAt: fromServer.nextIn && Date.now() + fromServer.nextIn },
    [fromServer]
  );

  const intro = game?.intro && !seenIntros.includes(keyOf(game.intro)) ? game.intro : null;

  return {
    game,
    hearts,
    /** What the student has not seen yet, see components/tg/intro */
    intro,
    setGame,
    refresh: () => load("/api/game"),
    claimBonus: () => load("/api/game", "POST"),
    /** Collects the XP for being in the open channel. Returns false if the student is not in it */
    claimChannel: async () => {
      const { isMember, game: state } = await send<{ isMember: boolean; game: GameState }>("/api/channel", "POST");
      setGame(state);
      return isMember;
    },
    /** Also saves an exercise or the exam. The score is in percent, if something was right or wrong. */
    finishLesson: (lessonId: string, score?: number, mistakes?: string[]) =>
      load("/api/course", "POST", { lessonId, score, mistakes }),
    /** Saves how much English the student knows. With `isStart` the course goes on from the beginning of that level. */
    chooseLevel: (level: number, isStart: boolean) => load("/api/game", "POST", { action: "level", level, isStart }),
    finishMistakes: (solved: string[], score: number) => load("/api/mistakes", "POST", { solved, score }),

    /** What the server says about the duels. A won one brings a shield. */
    setDuels: ({ duels, shields }: { duels: DuelState; shields: number }) => change(() => ({ duels, shields })),

    /** Remembers the mistakes of a lesson that was left. Nobody waits for it. */
    saveMistakes: (mistakes: string[]) => {
      if (mistakes.length === 0) return;
      change((old) => ({ mistakes: Array.from(new Set(old.mistakes.concat(mistakes))) }));
      send("/api/mistakes", "PUT", { mistakes }).catch(() => {});
    },

    /** The student has been congratulated on these rewards. */
    markRewards: (rewards: string[]) => {
      change((old) => ({ seenRewards: old.seenRewards.concat(rewards) }));
      send("/api/game", "POST", { action: "seen", rewards }).catch(() => {});
    },

    /** An introduction was seen or skipped. The answer tells whether there is another one. */
    closeIntro: async (closed: Intro) => {
      setSeenIntros((all) => all.concat(keyOf(closed)));
      for (const seconds of TRIES) {
        await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
        const body = { action: "intro", kind: closed.kind, id: closed.kind === "gift" ? closed.id : undefined };
        const state = await send<GameState>("/api/game", "POST", body).catch(() => null);
        if (state) return change(() => ({ intro: state.intro }));
      }
    },

    /** Shows the loss at once, and what the server says a moment later. */
    loseHeart: async () => {
      if (!game || game.hearts.unlimited) return;
      const number = ++lostHearts.current;
      change(({ hearts: old }) => ({ hearts: { ...old, left: Math.max(0, old.left - 1) } }));
      // Without a connection the lesson goes on with the hearts that are left here
      const saved = await send<Hearts>("/api/hearts", "POST").catch(() => null);
      if (saved && number === lostHearts.current) change(() => ({ hearts: saved }));
    },
  };
}
