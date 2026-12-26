"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { getGrowthFactor, getLook, getStage, getStageProgress, RIPE_FROM, RULES, type GardenState } from "@/lib/garden";
import { vibrate } from "@/lib/haptics";
import { playEffect } from "@/lib/sound";
import Bota from "../bota/Bota";
import Caption, { type CaptionId } from "../bota/Caption";
import type { Move } from "../bota/moves";
import { preloadMoves } from "../bota/sheets";
import GardenCanvas from "../garden/GardenCanvas";
import { getStageName, T } from "../garden/texts";
import { useTheme } from "../garden/useTheme";
import { Flame } from "../home/DayCard";
import type { GameState } from "../types";
import { Art, Bar, Dots } from "../ui";
import { BOTA, BUTTON, Confetti, Message, Player, QUIET_BUTTON, Screen } from "./parts";

const NO_PAD = { top: 0, bottom: 0 };

/** The end of a lesson or an exercise: saves it, shows what it has brought, and how the tree has grown. */
export default function Finish({
  title,
  caption,
  move = "dance",
  accuracy,
  isWon = true,
  before,
  game,
  goal,
  onSave,
  onClose,
  children,
}: {
  title: string;
  caption: CaptionId;
  /** What Bo'ta does */
  move?: Move;
  /** In percent. Missing where nothing is right or wrong */
  accuracy?: number;
  /** False for an exam that was not passed, which is nothing to celebrate */
  isWon?: boolean;
  /** How things were at the start */
  before: GameState;
  /** How they are now, after the lesson has been saved */
  game: GameState;
  /** XP for one day */
  goal: number;
  /** Throws if that did not work */
  onSave: () => Promise<unknown>;
  onClose: () => void;
  children?: ReactNode;
}) {
  const [saving, setSaving] = useState<"yes" | "no" | "failed">("yes");
  const [showsTree, setShowsTree] = useState(false);
  const { garden } = game;
  // A chest comes next if the lesson has brought one, so then only a new stage is worth another screen
  const hasGrown =
    getStage(garden) > getStage(before.garden) ||
    (garden.growth > before.garden.growth && garden.chests <= before.garden.chests);

  const save = async () => {
    setSaving("yes");
    try {
      await onSave();
      setSaving("no");
    } catch {
      setSaving("failed");
    }
  };
  // Only once, although React runs effects twice while the app is being developed
  const hasStarted = useRef(false);
  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    void save();
    void preloadMoves(["idle", "happy"]); // for the tree
    if (isWon) vibrate("medium");
  });

  // Bo'ta is heard first, so the flame waits until it is silent
  const hasNewDay = saving === "no" && game.streak > before.streak;
  useEffect(() => {
    if (!hasNewDay || showsTree) return;
    const timer = setTimeout(() => playEffect("streak"), 2300);
    return () => clearTimeout(timer);
  }, [hasNewDay, showsTree]);

  if (showsTree)
    return (
      <Player progress={null} isFree onClose={onClose}>
        <Screen
          footer={
            <button type="button" onClick={onClose} className={BUTTON}>
              Davom etish
            </button>
          }
        >
          <Growth before={before.garden} after={garden} />
        </Screen>
      </Player>
    );

  const won = game.xp - before.xp;
  /** What is only known once the lesson has been saved */
  const wait = (value: ReactNode) => (saving === "yes" ? <Dots /> : saving === "failed" ? "–" : value);
  const isReached = game.todayXp >= goal;
  return (
    <Player progress={null} canClose={saving !== "yes"} isFree onClose={onClose}>
      <Screen
        hasOpenTop
        footer={
          <>
            {saving === "failed" && (
              <p role="alert" className="mb-3 text-center text-sm text-tg-red-text">
                Natija saqlanmadi. Internetni tekshirib, qayta urinib ko&apos;ring.
              </p>
            )}
            <button
              type="button"
              disabled={saving === "yes"}
              onClick={() => {
                if (saving === "failed") void save();
                else if (hasGrown) setShowsTree(true);
                else onClose();
              }}
              className={BUTTON}
            >
              {saving === "yes" ? <Dots /> : saving === "failed" ? "Qayta urinish" : "Davom etish"}
            </button>
            {saving === "failed" && (
              <button type="button" onClick={onClose} className={QUIET_BUTTON}>
                Chiqish
              </button>
            )}
          </>
        }
      >
        {isWon && <Confetti />}
        <Message
          picture={<Bota move={move} isLoud className={BOTA} />}
          title={title}
          text={<Caption id={caption} />}
        >
          <dl className="mt-6 flex w-full max-w-xs gap-2.5">
            {accuracy !== undefined && (
              <Stat icon={<Art name="target" className="h-5 w-5" />} label="Aniqlik">
                {accuracy}%
              </Stat>
            )}
            {(saving !== "no" || won > 0) && (
              <Stat icon={<Art name="xp" className="h-5 w-5" />} label="XP">
                {wait(`+${won}`)}
              </Stat>
            )}
            <Stat icon={<Flame isLit={game.isTodayDone} className="h-5 w-5" />} label="Seriya">
              {wait(`${game.streak} kun`)}
            </Stat>
          </dl>
          <div className="mt-4 w-full max-w-xs">
            <p className={`mb-1.5 flex justify-between text-sm font-bold ${isReached ? "text-tg-green-text" : "tg-hint"}`}>
              <span>{isReached ? "Bugungi maqsad bajarildi!" : "Kunlik maqsad"}</span>
              <span>
                {game.todayXp} / {goal} XP
              </span>
            </p>
            <Bar value={game.todayXp} max={goal} />
          </div>
          {accuracy !== undefined && accuracy < 100 && won > 0 && (
            <p className="tg-hint mt-3 max-w-xs text-sm">XP aniqlikka qarab beriladi: 100% bo&apos;lsa, hammasi sizniki!</p>
          )}
          {children}
        </Message>
      </Screen>
    </Player>
  );
}

const Stat = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <div className="tg-card tg-pop min-w-0 flex-1 rounded-2xl py-3">
    <dt className="tg-hint flex h-4 items-center justify-center gap-1 text-xs font-semibold">
      {icon} {label}
    </dt>
    <dd className="mt-1 font-heading text-xl font-bold">{children}</dd>
  </div>
);

/** The tree as it was, and a moment later what the lesson has done for it. */
function Growth({ before, after }: { before: GardenState; after: GardenState }) {
  const theme = useTheme();
  const [isReady, setReady] = useState(false);
  const [garden, setGarden] = useState(before);
  const stage = getStage(after);
  const isNewStage = stage > getStage(before);
  const factor = getGrowthFactor(after);

  useEffect(() => {
    if (!isReady) return;
    const timer = setTimeout(() => {
      setGarden(after);
      playEffect("grow");
    }, 700);
    return () => clearTimeout(timer);
  }, [after, isReady]);

  return (
    <>
      {isNewStage && garden === after && <Confetti />}
      <Message
        picture={
          <div className="relative">
            <div className="relative h-[clamp(9rem,60vh_-_13rem,20rem)] w-[min(20rem,86vw)] overflow-hidden rounded-3xl">
              <GardenCanvas
                look={getLook(garden, garden.species)}
                stage={getStage(garden)}
                theme={theme}
                pad={NO_PAD}
                paused={false}
                onReady={() => setReady(true)}
              />
            </div>
            <Bota move={garden === after ? "happy" : "idle"} className="absolute -bottom-3 -right-1 w-16" />
          </div>
        }
        title={isNewStage ? `Yangi bosqich: ${getStageName(after.species, stage)}!` : "Daraxtingiz o'sdi!"}
        text={<Caption id="treeGrows" />}
      >
        <div className="mt-4 w-full max-w-xs">
          <Bar value={getStageProgress(garden)} max={1} />
          <p className="tg-hint mt-2 text-sm font-semibold">
            {after.growth >= RIPE_FROM
              ? T.basket.rule
              : factor > 0 && T.toNextStage(Math.ceil((RULES.growth.stages[stage + 1] - after.growth) / factor))}
          </p>
        </div>
      </Message>
    </>
  );
}
