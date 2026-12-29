"use client";

import { SHARED_STREAK } from "@/lib/cards";
import type { GameState } from "@/lib/game";
import Bota from "../bota/Bota";
import { K } from "../share/texts";
import Sheet from "../Sheet";
import { Art } from "../ui";
import { Calendar, Shields } from "./DayCard";
import { S } from "./texts";

/** The streak with the days of this week, and the shields that protect it */
export default function StreakSheet({
  game,
  onInvite,
  onDuel,
  onShare,
  onClose,
}: {
  game: GameState;
  /** These two are the ways to a shield */
  onInvite: () => void;
  onDuel: () => void;
  /** Opens a picture with the streak */
  onShare: () => void;
  onClose: () => void;
}) {
  const { streak, isTodayDone, results, shields } = game;
  return (
    <Sheet label={S.title(streak)} onClose={onClose}>
      <Bota move={isTodayDone ? "streak" : streak ? "please" : "hello"} className="mx-auto mt-2 w-[min(6.5rem,11vh)]" />
      <h2 className="mt-3 font-heading text-2xl font-bold">{S.title(streak)}</h2>
      <p className="tg-hint mt-1 text-sm">{isTodayDone ? S.today : streak ? S.waits : S.start}</p>
      <div className="mt-4">
        <Calendar game={game} />
      </div>
      <p className="tg-hint mt-2.5 text-xs font-semibold">{S.bonus}</p>
      {results.bestStreak > streak && <p className="tg-hint mt-1 text-sm font-semibold">{S.best(results.bestStreak)}</p>}

      <section className="tg-card mt-4 rounded-2xl p-3 text-left">
        <div className="flex items-center gap-3">
          <Art name="shield" className="h-14 w-14 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center justify-between font-heading font-bold">
              {S.shield} <Shields held={shields} className="h-6 w-6" />
            </h3>
            <p className="tg-hint mt-0.5 text-xs leading-snug">{S.shieldText}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {[
            { label: S.invite, onClick: onInvite },
            { label: S.duel, onClick: onDuel },
          ].map(({ label, onClick }) => (
            <button key={label} type="button" onClick={onClick} className="tg-button-plain rounded-full px-2 py-2.5 text-sm font-bold">
              {label}
            </button>
          ))}
        </div>
      </section>
      {streak >= SHARED_STREAK && (
        <button type="button" onClick={onShare} className="tg-button-plain mt-3 w-full rounded-full py-3 font-heading font-bold">
          {K.share}
        </button>
      )}
      <button type="button" onClick={onClose} className="mt-2 w-full rounded-full py-3 font-heading font-bold">
        {S.close}
      </button>
    </Sheet>
  );
}
