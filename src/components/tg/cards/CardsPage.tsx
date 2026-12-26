"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { COURSE, LEVELS } from "@/lib/course";
import { DECKS_PER_DAY, XP } from "@/lib/xp";
import Bubble from "../bota/Bubble";
import { readProgress } from "../map/places";
import type { GameState } from "../types";
import { Bar, Header, Segmented } from "../ui";
import { countKnown, DECKS } from "./memory";
import { C } from "./texts";
import "./cards.css";

/** All decks. Each has the words of one unit, and every one is open from the start. */
export default function CardsPage({
  game,
  onOpen,
  onBack,
}: {
  game: GameState;
  onOpen: (id: string) => void;
  onBack: () => void;
}) {
  // Begins where the student is in the course
  const [level, setLevel] = useState(() => readProgress(game).level);
  const total = countKnown();
  const left = DECKS_PER_DAY - game.decksToday.length;
  return (
    <>
      <Header title={C.title} onBack={onBack} />
      <Bubble move="read">{C.about}</Bubble>
      <div className="mb-5 mt-5">
        <p className="mb-1.5 text-sm font-bold">{C.known(total.done, total.all)}</p>
        <Bar value={total.done} max={total.all} />
        <p className="mt-2.5 text-sm font-semibold text-tg-green-text">{left > 0 ? C.xp(XP.cards, left) : C.enough(DECKS_PER_DAY)}</p>
      </div>
      <Segmented options={LEVELS.map(({ name }, id) => ({ id, label: name }))} value={level} onChange={setLevel} />
      <h2 className="mb-3 mt-5 font-heading text-lg font-bold">
        {LEVELS[level].name} · {LEVELS[level].title}
      </h2>
      <ul className="grid grid-cols-2 gap-3">
        {LEVELS[level].units.map((unit) => {
          const index = COURSE.indexOf(unit);
          const { done: known, all } = countKnown(DECKS[index]);
          return (
            <li key={unit.title}>
              <button type="button" onClick={() => onOpen(`cards-${index + 1}`)} className="tg-deck tg-press">
                <span className="flex items-start justify-between">
                  <span aria-hidden className="text-3xl leading-none">
                    {unit.emoji}
                  </span>
                  {known === all && <CheckCircle2 aria-label={C.allKnown} className="h-6 w-6 text-tg-green-text" />}
                </span>
                <span className="mt-auto block font-heading font-bold leading-tight">{unit.title}</span>
                <span className="tg-hint mt-0.5 block text-xs">{C.unit(index + 1, all)}</span>
                <span className="mt-2 block" aria-label={C.known(known, all)}>
                  <Bar value={known} max={all} isThin />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
