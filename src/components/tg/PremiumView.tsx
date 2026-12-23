"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { BONUS_XP, PREMIUM_BONUS_XP, PREMIUM_STARS } from "@/lib/premium";
import { Art, Dots, Header } from "./ui";
import type { GameState } from "./types";

const PERKS = [
  `Kunlik bonus 2 barobar: ${BONUS_XP} o'rniga ${PREMIUM_BONUS_XP} XP`,
  "Profil rasmingiz oltin hoshiyada, toj bilan",
  "Reytingda ismingiz yonida 👑 belgisi",
  "Kolleksiyada maxsus Premium kubok",
];

export default function PremiumView({
  game,
  onBuy,
  onBack,
}: {
  game: GameState;
  /** Resolves to a message for the user, or null if there is nothing to say. */
  onBuy: () => Promise<string | null>;
  onBack: () => void;
}) {
  const [buying, setBuying] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const buy = async () => {
    setBuying(true);
    setMessage(null);
    setMessage(await onBuy());
    setBuying(false);
  };

  return (
    <>
      <Header title="" onBack={onBack} />
      <div className="-mt-10 mb-6 flex flex-col items-center text-center">
        <Art name="crown" className="w-24 drop-shadow-[0_0_25px_rgba(255,190,60,0.7)]" />
        <h1 className="mt-3 bg-gradient-to-b from-amber-100 to-amber-400 bg-clip-text font-heading text-4xl font-extrabold text-transparent">
          Premium
        </h1>
        <p className="mt-2 text-sm">
          To&apos;liq imkoniyatlar
          <br />
          sari bir qadam yaqinroq!
        </p>
      </div>

      <section className="tg-card rounded-3xl p-5 ring-1 ring-amber-300/50">
        <ul className="space-y-4">
          {PERKS.map((perk) => (
            <li key={perk} className="flex items-center gap-3 text-sm font-semibold">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-amber-400 text-[#2b1600]">
                <Check className="h-4 w-4" strokeWidth={3} />
              </span>
              {perk}
            </li>
          ))}
        </ul>
      </section>

      {game.premiumUntil ? (
        <p className="tg-card mt-5 rounded-3xl p-5 text-center font-heading font-bold text-amber-200">
          Sizda Premium bor 👑
          <span className="tg-hint mt-1 block font-sans text-xs font-normal">
            {new Date(game.premiumUntil).toLocaleDateString("ru-RU")} gacha to&apos;langan. Obunani Telegram
            sozlamalaridagi &quot;Stars&quot; bo&apos;limida boshqarasiz.
          </span>
        </p>
      ) : (
        <>
          <button
            type="button"
            onClick={buy}
            disabled={buying}
            className="tg-button-gold mt-6 w-full rounded-full py-4 font-heading font-bold disabled:opacity-60"
          >
            {buying ? <>Kuting <Dots /></> : `Premium olish: ${PREMIUM_STARS} ⭐ / oy`}
          </button>
          <p className="tg-hint mt-3 text-center text-xs">
            Obuna har 30 kunda avtomatik yangilanadi. Istalgan vaqtda Telegram sozlamalarida bekor
            qilasiz. 18 yoshga to&apos;lmagan bo&apos;lsangiz, ota-onangizdan ruxsat oling.
          </p>
        </>
      )}
      {message && (
        <p role="status" className="mt-4 text-center text-sm font-semibold">
          {message}
        </p>
      )}
    </>
  );
}
