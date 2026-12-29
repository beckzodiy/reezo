"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { vibrate } from "@/lib/haptics";
import Bota from "../bota/Bota";
import Caption, { type CaptionId } from "../bota/Caption";
import type { Move } from "../bota/moves";
import { preloadMoves } from "../bota/sheets";
import { Flame } from "../home/DayCard";
import { H } from "../home/texts";
import { isNewcomer } from "../progress";
import type { GameState } from "../types";
import { Art, Bar, Dots } from "../ui";
import DayPage from "./DayPage";
import { BOTA, BUTTON, Confetti, Message, Player, QUIET_BUTTON, Screen } from "./parts";

/**
 * The end of a lesson or an exercise: saves it, shows what it has brought, and once a day the streak with what waits tomorrow.
 */
export default function Finish({
  title,
  caption,
  move = "dance",
  accuracy,
  isWon = true,
  before,
  game,
  goal,
  givesHeart = false,
  onSave,
  onNext,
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
  /** This can bring a heart back, and then it says so */
  givesHeart?: boolean;
  /** Throws if that did not work */
  onSave: () => Promise<unknown>;
  /** Opens the next lesson of the course */
  onNext?: () => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  const [saving, setSaving] = useState<"yes" | "no" | "failed">("yes");
  const [page, setPage] = useState<"result" | "day">("result");
  /** The first thing that was learned today */
  const isNewDay = before.todayXp === 0 && game.todayXp > 0;
  const hasMore = page === "result" && isNewDay;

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
    if (before.todayXp === 0) void preloadMoves(["streak"]); // for the page after this one
    if (isWon) vibrate("medium");
  });

  const canGoOn = !hasMore && onNext;
  const buttons = (
    <div className="flex gap-2.5">
      {canGoOn && (
        <button type="button" onClick={onClose} className="tg-button-plain flex-shrink-0 rounded-full px-6 font-heading font-bold">
          Yopish
        </button>
      )}
      <button type="button" onClick={hasMore ? () => setPage("day") : onNext || onClose} className={BUTTON}>
        {canGoOn ? "Keyingi dars" : "Davom etish"}
      </button>
    </div>
  );
  if (page === "day")
    return (
      <Player progress={null} isFree onClose={onClose}>
        <Screen footer={buttons}>
          <DayPage game={game} isFirst={isNewcomer(before)} />
        </Screen>
      </Player>
    );

  const won = game.xp - before.xp;
  /** The gift for whoever has come through an invitation. It comes with the first thing that was learned */
  const hasWelcome = isNewcomer(before) && game.shields > before.shields;
  const hasHeart = givesHeart && game.hearts.left > before.hearts.left;
  /** What is only known once the lesson has been saved */
  const wait = (value: ReactNode) => (saving === "yes" ? <Dots /> : saving === "failed" ? "–" : value);
  const isReached = game.todayXp >= goal;
  return (
    <Player progress={null} canClose={saving !== "yes"} isFree onClose={onClose}>
      <Screen
        hasOpenTop
        footer={
          saving === "yes" ? (
            <button type="button" disabled className={BUTTON}>
              <Dots />
            </button>
          ) : saving === "no" ? (
            buttons
          ) : (
            <>
              <p role="alert" className="mb-3 text-center text-sm text-tg-red-text">
                Natija saqlanmadi. Internetni tekshirib, qayta urinib ko&apos;ring.
              </p>
              <button type="button" onClick={() => void save()} className={BUTTON}>
                Qayta urinish
              </button>
              <button type="button" onClick={onClose} className={QUIET_BUTTON}>
                Chiqish
              </button>
            </>
          )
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
          {/* The gift comes only once, and the goal of the day stands on the next page too */}
          {hasWelcome ? (
            <p className="tg-pop mt-4 flex w-full max-w-xs items-center gap-3 rounded-2xl bg-tg-gold-tint px-3 py-2 text-left text-sm font-bold text-tg-gold-text">
              <Art name="shield" className="h-10 w-10 flex-shrink-0" /> {H.invite.welcome}
            </p>
          ) : hasHeart ? (
            <p className="tg-pop mt-4 flex w-full max-w-xs items-center gap-3 rounded-2xl bg-tg-gold-tint px-3 py-2 text-left text-sm font-bold text-tg-gold-text">
              <Art name="heart" className="h-10 w-10 flex-shrink-0" /> {H.mistakes.heart.won(game.hearts.left)}
            </p>
          ) : (
            <div className="mt-4 w-full max-w-xs">
              <p className={`mb-1.5 flex justify-between text-sm font-bold ${isReached ? "text-tg-green-text" : "tg-hint"}`}>
                <span>{isReached ? "Bugungi maqsad bajarildi!" : "Kunlik maqsad"}</span>
                <span>
                  {game.todayXp} / {goal} XP
                </span>
              </p>
              <Bar value={game.todayXp} max={goal} />
            </div>
          )}
          {accuracy !== undefined && accuracy < 100 && won > 0 && !hasWelcome && !hasHeart && (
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
