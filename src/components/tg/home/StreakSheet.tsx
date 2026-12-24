"use client";

import { useRef, useState } from "react";
import type { GameState } from "@/lib/game";
import { MAX_SHIELDS, SHIELD_PRICE } from "@/lib/streak";
import { playEffect } from "@/lib/sound";
import { vibrate } from "@/lib/telegramWebApp";
import Mascot from "../Mascot";
import Sheet from "../Sheet";
import { Art, Dots } from "../ui";
import { newRequestId, toMessage } from "../useApi";
import { Calendar, Shields } from "./DayCard";
import { S } from "./texts";

/** The streak with the days of this week, and the shields that protect it */
export default function StreakSheet({
  game,
  onBuyShield,
  onCoins,
  onClose,
}: {
  game: GameState;
  /** Throws with a message for the student. The same id never buys two. */
  onBuyShield: (requestId: string) => Promise<unknown>;
  onCoins: () => void;
  onClose: () => void;
}) {
  const { streak, isTodayDone, results, shields, coins } = game;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError?: boolean } | null>(null);
  /** Belongs to one purchase, also if it has to be sent again */
  const requestId = useRef("");
  const missing = SHIELD_PRICE - coins;

  const buy = async () => {
    setBusy(true);
    setMessage(null);
    requestId.current ||= newRequestId();
    try {
      await onBuyShield(requestId.current);
      requestId.current = "";
      setMessage({ text: S.bought });
      playEffect("grow");
      vibrate("success");
    } catch (error) {
      setMessage({ text: toMessage(error), isError: true });
      vibrate("error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet label={S.title(streak)} onClose={onClose}>
      <Mascot mood={isTodayDone ? "cheer" : streak ? "sleepy" : "hello"} className="mx-auto mt-2 w-[min(7.5rem,15vh)]" />
      <h2 className="mt-3 font-heading text-2xl font-bold">{S.title(streak)}</h2>
      <p className="tg-hint mt-1 text-sm">{isTodayDone ? S.today : streak ? S.waits : S.start}</p>
      <div className="mt-4">
        <Calendar game={game} />
      </div>
      {results.bestStreak > streak && <p className="tg-hint mt-3 text-sm font-semibold">{S.best(results.bestStreak)}</p>}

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
        {shields >= MAX_SHIELDS ? (
          <p className="mt-3 text-center text-sm font-bold text-tg-green-text">✓ {S.full}</p>
        ) : missing > 0 ? (
          <button type="button" onClick={onCoins} className="mt-3 w-full rounded-full border-2 border-tg-line py-2.5 text-sm font-bold">
            {S.poor(missing)}. <span className="text-tg-blue-text">{S.howTo}</span>
          </button>
        ) : (
          <button type="button" disabled={busy} onClick={buy} data-vibrate="press" className="tg-button mt-3 w-full rounded-full py-3 font-heading font-bold">
            {busy ? <Dots /> : S.buy(SHIELD_PRICE)}
          </button>
        )}
      </section>
      {message && (
        <p role={message.isError ? "alert" : "status"} className={`mt-3 text-sm font-bold ${message.isError ? "text-tg-red-text" : "text-tg-green-text"}`}>
          {message.text}
        </p>
      )}
      <button type="button" onClick={onClose} className="mt-2 w-full rounded-full py-3 font-heading font-bold">
        {S.close}
      </button>
    </Sheet>
  );
}
