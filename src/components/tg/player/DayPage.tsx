import { useEffect, useState, type ReactNode } from "react";
import { getBonusXp } from "@/lib/premium";
import { playEffect } from "@/lib/sound";
import { askOnceForMessages } from "@/lib/telegramWebApp";
import Bota from "../bota/Bota";
import { Calendar } from "../home/DayCard";
import { S } from "../home/texts";
import type { GameState } from "../types";
import { Art } from "../ui";
import { Confetti } from "./parts";

const T = S.tomorrow;

/** After the first lesson of a day: the streak, and why it is worth coming back tomorrow */
export default function DayPage({ game, isFirst }: { game: GameState; isFirst: boolean }) {
  const { streak, premiumUntil } = game;
  /** The bot may write to the student */
  const [canRemind, setCanRemind] = useState(false);
  useEffect(() => playEffect("streak"), []);
  useEffect(() => {
    void askOnceForMessages().then(setCanRemind);
  }, []);

  return (
    <div className="mx-auto flex min-h-full max-w-sm flex-col justify-center text-center">
      <Confetti />
      <Bota move="streak" className="mx-auto w-[clamp(4rem,34vh_-_8rem,10rem)]" />
      <h1 className="mt-3 font-heading text-2xl font-bold">{streak > 1 ? S.title(streak) : S.begun}</h1>
      {!isFirst && <p className="tg-hint mt-1 text-sm">{S.today}</p>}
      <div className="mt-3">
        <Calendar game={game} />
      </div>
      <h2 className="mt-4 font-heading font-bold">{T.title}</h2>
      <ul className="mt-2 flex gap-2.5">
        <Present picture="gift" title={T.bonus(getBonusXp(streak + 1, premiumUntil !== null))} text={T.bonusText} />
        <Present picture="flame" title={T.streak(streak + 1)} text={T.streakText} />
        <Present picture="tree" title={T.tree} text={T.treeText} />
      </ul>
      {/* Whoever has just come has not switched the reminders off yet */}
      {isFirst && canRemind && <p className="tg-hint mt-3 text-sm">{T.reminds}</p>}
    </div>
  );
}

const Present = ({ picture, title, text }: { picture: string; title: ReactNode; text: string }) => (
  <li className="tg-card flex min-w-0 flex-1 flex-col items-center rounded-2xl px-1 py-2.5">
    <Art name={picture} className="h-9 w-9" />
    <span className="mt-1 font-heading font-bold leading-tight">{title}</span>
    <span className="tg-hint text-xs">{text}</span>
  </li>
);
