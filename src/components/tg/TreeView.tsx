"use client";

import { useState } from "react";
import { Check, Droplet } from "lucide-react";
import { getStage, MAX_WATER, TREE_STAGES } from "@/lib/tree";
import Glass from "./Glass";
import Soniya from "./Soniya";
import { describeTree, TreeScene } from "./TreePicture";
import { Art, Bar, Dots, Header } from "./ui";
import type { GameState } from "./types";

export default function TreeView({
  game,
  onStudy,
  onClaimBonus,
}: {
  game: GameState;
  /** Opens the next lesson */
  onStudy: () => void;
  onClaimBonus: () => Promise<void>;
}) {
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState(false);
  const { tree } = game;
  const stage = TREE_STAGES[getStage(tree)];
  const next = TREE_STAGES[getStage(tree) + 1];
  const { title, text, mood, line } = describeTree(tree);

  const claim = async () => {
    setClaiming(true);
    setError(false);
    try {
      await onClaimBonus();
    } catch {
      setError(true);
    } finally {
      setClaiming(false);
    }
  };

  return (
    <>
      <Header title="Hayot daraxti" />
      <TreeScene tree={tree}>
        <Glass variant="clear" className="tg-float rounded-full px-4 py-2 text-sm font-bold">
          {next ? `Keyingi bosqichga ${next.from - tree.lessons} ta dars` : "Eng katta daraxt! 🏆"}
        </Glass>
      </TreeScene>

      <section className="tg-card mt-4 rounded-3xl p-5">
        <Soniya mood={mood} line={line}>
          <b className="block">{title}</b> {text}
        </Soniya>
        <button type="button" onClick={onStudy} className="tg-button mt-5 w-full rounded-full py-3.5 font-heading font-bold">
          Dars qilish
        </button>
      </section>

      <section className="tg-card mt-4 rounded-2xl p-4">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="font-heading text-lg font-bold">{stage.name}</h2>
          <p className="tg-hint text-sm">{tree.lessons} ta dars</p>
        </div>
        <Bar value={next ? tree.lessons - stage.from : 1} max={next ? next.from - stage.from : 1} />
        <div className="mt-4 flex items-center justify-between">
          <p className="tg-hint text-sm">Suv</p>
          <div role="img" aria-label={`${tree.water} / ${MAX_WATER}`} className="flex gap-1">
            {Array.from({ length: MAX_WATER }, (_, i) => (
              <Droplet
                key={i}
                className={`h-6 w-6 ${i < tree.water ? "text-tg-blue" : "text-tg-line"}`}
                fill="currentColor"
              />
            ))}
          </div>
        </div>
        <p className="tg-hint mt-3 text-xs">
          Har bir dars 2 tomchi suv beradi. Darssiz kun 1 tomchini oladi: suv tugasa, daraxt quriydi.
        </p>
      </section>

      <button
        type="button"
        onClick={claim}
        disabled={claiming || game.bonusClaimed}
        className="tg-card mt-4 flex w-full items-center gap-4 rounded-full px-5 py-3 text-left"
      >
        <Art name="gift" className="h-11 w-11" />
        <span className="flex-1">
          <span className="tg-hint block text-xs">Bugungi bonus</span>
          <span className="font-heading text-lg font-bold text-tg-green-text">+{game.bonusXp} XP</span>
        </span>
        {game.bonusClaimed ? (
          <span aria-label="Olindi" className="flex h-9 w-9 items-center justify-center rounded-full bg-tg-green text-tg-green-ink">
            <Check className="h-5 w-5" strokeWidth={3} />
          </span>
        ) : (
          <span className="rounded-full bg-tg-gold px-5 py-2 text-sm font-bold text-tg-gold-ink">{claiming ? <Dots /> : "Olish"}</span>
        )}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-center text-sm text-tg-red-text">
          Bonusni olib bo&apos;lmadi. Qayta urinib ko&apos;ring.
        </p>
      )}
    </>
  );
}
