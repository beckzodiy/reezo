import { useState } from "react";
import type { DuelState } from "@/lib/duels";
import type { GameState } from "@/lib/game";
import type { Intro } from "@/lib/gifts";
import { SHADOWING } from "@/lib/native";
import type { Send } from "./useApi";

/** Seconds before each try to tell the server that an introduction was seen */
const TRIES = [0, 3, 12];
const keyOf = (intro: Intro) => (intro.kind === "gift" ? intro.id : intro.kind);

/** Keeps the progress of the student as the server knows it, and sends everything that changes it. */
export function useGame(send: Send) {
  const [game, setGame] = useState<GameState | null>(null);
  /** Introductions that were seen since the app was opened, also if the server does not know it yet */
  const [seenIntros, setSeenIntros] = useState<string[]>([]);

  const change = (getChanges: (old: GameState) => Partial<GameState>) =>
    setGame((old) => old && { ...old, ...getChanges(old) });

  const load = async (path: string, method?: string, body?: object) => {
    const state = await send<GameState>(path, method, body);
    setGame(state);
    return state;
  };

  const next: Intro | null = game?.intro ?? (game?.hasNews ? { kind: "news" } : null);
  const intro = next && !seenIntros.includes(keyOf(next)) ? next : null;

  return {
    game,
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

    setTalkNews: (hasTalkNews: boolean) => change((old) => (old.hasTalkNews === hasTalkNews ? {} : { hasTalkNews })),

    /** The student has said a sentence after a native speaker. Nobody waits for it. */
    countSentence: () => {
      if ((game?.scores[SHADOWING] ?? 0) >= 100) return;
      send<{ score: number }>("/api/shadowing", "POST")
        .then(({ score }) => change((old) => ({ scores: { ...old.scores, [SHADOWING]: score } })))
        .catch(() => {});
    },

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
        if (state) return change(() => ({ intro: state.intro, hasNews: state.hasNews }));
      }
    },
  };
}
