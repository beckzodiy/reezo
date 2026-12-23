"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { getLevel } from "./progress";
import { Art, Bar, Header } from "./ui";
import type { GameState } from "./types";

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
  // Grows from a small tree at level 1 to full size at level 10
  const scale = Math.min(1, 0.45 + (level - 1) * 0.06);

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

      <div className="relative mx-auto flex h-64 max-w-sm items-end justify-center">
        <div className="absolute bottom-0 h-16 w-72 rounded-[50%] border-2 border-[#7d8cff]/60 bg-[#4a5cff]/25 shadow-[0_0_40px_rgba(110,125,255,0.6)]" />
        <div
          className="relative mb-5 w-56 origin-bottom transition-transform duration-1000"
          style={{ transform: `scale(${scale})` }}
        >
          <Art name="tree" className="w-full" />
        </div>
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
        <span className="text-3xl">🎁</span>
        <span className="flex-1">
          <span className="block text-xs">Bugungi bonus</span>
          <span className="font-heading text-lg font-bold text-lime-200">+{game.bonusXp} XP</span>
        </span>
        {game.bonusClaimed ? (
          <span aria-label="Olindi" className="flex h-9 w-9 items-center justify-center rounded-full bg-green-500">
            <Check className="h-5 w-5" />
          </span>
        ) : (
          <span className="tg-button rounded-full px-5 py-2 text-sm font-bold">{claiming ? "..." : "Olish"}</span>
        )}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-center text-sm text-red-300">
          Bonusni olib bo&apos;lmadi. Qayta urinib ko&apos;ring.
        </p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <Art name="mascot" className="w-20 flex-shrink-0" />
        <p className="tg-card flex-1 rounded-2xl p-4 text-sm font-semibold">
          {game.bonusClaimed
            ? "Ajoyib! Daraxtimiz gullayapti! 🌱"
            : "Har kuni bonus oling va dars ko'ring: har bir dars +50 XP!"}
        </p>
      </div>
    </>
  );
}
