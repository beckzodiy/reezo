import { useMemo, useRef, useState } from "react";
import type { GameState } from "@/lib/game";
import { getStage } from "@/lib/garden";
import type { GardenAction, GardenReply } from "@/lib/gardenStore";
import type { Hearts } from "@/lib/hearts";
import type { HeartState } from "./types";
import { newRequestId, type Send } from "./useApi";

type GardenChange = GardenReply & { coins: number };

/** Keeps the progress of the student as the server knows it, and sends everything that changes it. */
export function useGame(send: Send) {
  const [game, setGame] = useState<GameState | null>(null);
  const lostHearts = useRef(0);
  /** Goes up with every change of the garden, so that an older answer cannot undo it */
  const gardenChanges = useRef(0);

  const change = (getChanges: (old: GameState) => Partial<GameState>) =>
    setGame((old) => old && { ...old, ...getChanges(old) });

  const load = async (path: string, method?: string, body?: object) => {
    const state = await send<GameState>(path, method, body);
    setGame(state);
    return state;
  };

  const setGarden = ({ garden, coins }: GardenChange) =>
    change((old) => ({
      garden,
      coins,
      results: { ...old.results, stage: getStage(garden), harvests: garden.harvests },
    }));

  // Counted from now, because the clock of a phone can be wrong
  const fromServer = game?.hearts;
  const hearts: HeartState | undefined = useMemo(
    () => fromServer && { ...fromServer, nextAt: fromServer.nextIn && Date.now() + fromServer.nextIn },
    [fromServer]
  );

  return {
    game,
    hearts,
    setGame,
    refresh: () => load("/api/game"),
    claimBonus: () => load("/api/game", "POST"),
    buyShield: (requestId: string) => load("/api/game", "POST", { action: "shield", requestId }),
    /** Also saves an exercise or the exam. The score is in percent, if something was right or wrong. */
    finishLesson: (lessonId: string, score?: number, mistakes?: string[]) =>
      load("/api/course", "POST", { lessonId, score, mistakes }),
    finishMistakes: (solved: string[]) => load("/api/mistakes", "POST", { solved }),

    /** Something was bought in the market. `coins` is what is left. */
    addPurchase: (coins: number) =>
      change(({ results }) => ({ coins, results: { ...results, purchases: results.purchases + 1 } })),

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

    /** Shows the loss at once, and what the server says a moment later. */
    loseHeart: async () => {
      if (!game || game.hearts.unlimited) return;
      const number = ++lostHearts.current;
      change(({ hearts: old }) => ({ hearts: { ...old, left: Math.max(0, old.left - 1) } }));
      // Without a connection the lesson goes on with the hearts that are left here
      const saved = await send<Hearts>("/api/hearts", "POST").catch(() => null);
      if (saved && number === lostHearts.current) change(() => ({ hearts: saved }));
    },

    /** Time also changes the garden, so it is loaded again now and then. */
    refreshGarden: async () => {
      const number = gardenChanges.current;
      const reply = await send<GardenChange>("/api/garden");
      if (number === gardenChanges.current) setGarden(reply);
    },

    /** Does something in the garden. Throws with a message for the student if it is not possible. */
    actInGarden: async (command: GardenAction): Promise<GardenReply> => {
      gardenChanges.current++;
      const reply = await send<GardenChange>("/api/garden", "POST", { ...command, requestId: newRequestId() });
      gardenChanges.current++;
      setGarden(reply);
      return reply;
    },
  };
}
