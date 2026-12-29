"use client";

import { useState } from "react";
import { PREMIUM_PRICE, PREMIUM_STARS } from "@/lib/premium";
import { Dots } from "./ui";
import type { BuyPremium } from "./types";

/** Buys Premium, with everything that must be known before that. */
export default function BuyPremiumButton({
  label,
  onBuy,
  className = "tg-button-gold w-full rounded-full px-4 py-3.5 font-heading font-bold",
}: {
  label: string;
  onBuy: BuyPremium;
  className?: string;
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
      <button
        type="button"
        onClick={buy}
        disabled={buying}
        className={className}
      >
        {buying ? (
          <>
            Kuting <Dots />
          </>
        ) : (
          <span className="block leading-tight">
            {`${label}: ${PREMIUM_STARS} ⭐ / oy`}
            <span className="block text-xs font-semibold">≈ {PREMIUM_PRICE}</span>
          </span>
        )}
      </button>
      {message && (
        <p role="status" className="mt-3 text-center text-sm font-semibold">
          {message}
        </p>
      )}
      <p className="tg-hint mt-3 text-center text-xs">
        Premium obuna har 30 kunda avtomatik yangilanadi. Istalgan vaqtda Telegram sozlamalarida bekor
        qilasiz. 18 yoshga to&apos;lmagan bo&apos;lsangiz, ota-onangizdan ruxsat oling.
      </p>
    </>
  );
}
