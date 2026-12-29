"use client";

import { useEffect, useState } from "react";
import { Infinity as InfinityIcon } from "lucide-react";
import { MAX_HEARTS } from "@/lib/hearts";
import { PREMIUM_PRICE, PREMIUM_STARS } from "@/lib/premium";
import Bota from "./bota/Bota";
import { Art, Dots } from "./ui";
import type { BuyPremium, HeartState } from "./types";

/** A heart with the number that is left, or ∞ with Premium */
export function HeartCount({ hearts }: { hearts: HeartState }) {
  return (
    <span
      aria-label={hearts.unlimited ? "Cheksiz yurak" : `${hearts.left} ta yurak`}
      className="flex items-center gap-1.5 font-heading font-bold text-tg-red-text"
    >
      <Art key={hearts.left} name="heart" className="h-6 w-6" />
      {hearts.unlimited ? <InfinityIcon className="h-6 w-6" strokeWidth={2.75} /> : hearts.left}
    </span>
  );
}

/** Counts down to a moment: 3:59:07 */
function Countdown({ until }: { until: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span role="timer" className="font-heading font-bold tabular-nums">
      {Math.floor(seconds / 3600)}:{pad(Math.floor(seconds / 60) % 60)}:{pad(seconds % 60)}
    </span>
  );
}

/** How many hearts there are, and when all of them are back. */
export function HeartsPanel({
  hearts: { left, nextAt, unlimited },
  isLoud = false,
}: {
  hearts: HeartState;
  /** Bo'ta can also be heard */
  isLoud?: boolean;
}) {
  const isFull = left === MAX_HEARTS;
  return (
    <>
      <Bota
        move={isFull || unlimited ? "love" : left ? "please" : "cry"}
        isLoud={isLoud}
        className="mx-auto mt-2 w-[min(7rem,12vh)] low:mt-0 [@media(max-height:700px)]:w-[9vh] [@media(max-height:600px)]:hidden"
      />
      <h2 className="mt-3 font-heading text-2xl font-bold">
        {unlimited
          ? "Cheksiz yuraklar 👑"
          : isFull
            ? "Yuraklar to'la!"
            : left
              ? `${left} ta yurak qoldi`
              : "Yuraklar tugadi"}
      </h2>
      <div aria-hidden className="my-3 flex justify-center gap-1.5 low:my-2">
        {Array.from({ length: MAX_HEARTS }, (_, i) => (
          <Art key={i} name="heart" className={`h-9 w-9 ${i < left ? "" : "opacity-30 grayscale"}`} />
        ))}
      </div>
      {unlimited ? (
        <p>Premium bilan yuraklar tugamaydi. Bemalol o&apos;rganing!</p>
      ) : (
        <>
          {!isFull && (
            <p className="text-lg">
              Hammasi to&apos;lishiga: <Countdown until={nextAt} />
            </p>
          )}
          <p className="tg-hint mt-1 text-sm">
            {isFull
              ? "Yangi darsda har bir xato bitta yurak oladi. Birinchisi ketganidan 4 soat o'tgach, hammasi qaytadi."
              : "Mashq va takrorlashda yurak ketmaydi."}
          </p>
        </>
      )}
    </>
  );
}

/** Opens a session with old mistakes, which brings one heart back at once */
export const FixButton = ({ onFix }: { onFix: () => void }) => (
  <button type="button" onClick={onFix} className="tg-button mb-3 w-full low:mb-2.5 low:py-3 rounded-full px-4 py-3.5 font-heading font-bold">
    Xatolarni tuzatish: +1 yurak
  </button>
);

/** Buys Premium, with everything that must be known before that. */
export function BuyPremiumButton({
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
