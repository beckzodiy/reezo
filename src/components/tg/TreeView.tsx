"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import Mascot from "./Mascot";
import { getLevel } from "./progress";
import { Art, Bar, Dots, Header } from "./ui";
import type { GameState } from "./types";

// The level at which each picture starts: sprout, sapling, young tree, big tree, blossom, fruit
const STAGES = [1, 2, 3, 5, 7, 9];

// Where the fireflies hover, in percent from the left and the top
const FIREFLIES = [[10, 26], [85, 16], [92, 50], [5, 54], [24, 70], [75, 71]];

export default function TreeView({
  game,
  onClaimBonus,
}: {
  game: GameState;
  onClaimBonus: () => Promise<void>;
}) {
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState(false);
  const { level, current, needed } = getLevel(game.xp);
  const stage = STAGES.filter((firstLevel) => level >= firstLevel).length;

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
      <p className="tg-hint text-center text-sm">
        Ko&apos;proq o&apos;qisangiz,
        <br />
        daraxt tezroq o&apos;sadi!
      </p>

      <div className="relative mx-auto aspect-square w-80 max-w-full">
        <Art name="island" className="absolute inset-0 w-full" />
        <div className="tg-sway absolute inset-0">
          <Art key={stage} name={`tree${stage}`} className="w-full" />
        </div>
        {FIREFLIES.map(([left, top], i) => (
          <span
            key={i}
            aria-hidden
            className="tg-firefly"
            style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${i * -1.3}s` }}
          />
        ))}
      </div>

      <section className="tg-card mt-3 rounded-2xl p-4 text-center">
        <p className="font-heading text-lg font-bold">{level}-bosqich</p>
        <p className="tg-hint mb-3 text-xs">
          {current} / {needed} XP
        </p>
        <Bar value={current} max={needed} />
      </section>

      <button
        type="button"
        onClick={claim}
        disabled={claiming || game.bonusClaimed}
        className="tg-card mt-4 flex w-full items-center gap-4 rounded-full px-5 py-3 text-left"
      >
        <Art name="gift" className="h-11 w-11" />
        <span className="flex-1">
          <span className="block text-xs">Bugungi bonus</span>
          <span className="font-heading text-lg font-bold text-lime-200">+{game.bonusXp} XP</span>
        </span>
        {game.bonusClaimed ? (
          <span aria-label="Olindi" className="flex h-9 w-9 items-center justify-center rounded-full bg-green-500">
            <Check className="h-5 w-5" />
          </span>
        ) : (
          <span className="tg-button rounded-full px-5 py-2 text-sm font-bold">{claiming ? <Dots /> : "Olish"}</span>
        )}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-center text-sm text-red-300">
          Bonusni olib bo&apos;lmadi. Qayta urinib ko&apos;ring.
        </p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <Mascot mood={game.bonusClaimed ? "happy" : "hello"} className="w-24 flex-shrink-0" />
        <p className="tg-card flex-1 rounded-2xl p-4 text-sm font-semibold">
          {game.bonusClaimed
            ? "Ajoyib! Daraxtimiz gullayapti! 🌱"
            : "Har kuni bonus oling va dars ko'ring: har bir dars +50 XP!"}
        </p>
      </div>
    </>
  );
}
