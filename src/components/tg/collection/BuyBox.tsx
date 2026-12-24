"use client";

import { useRef, useState } from "react";
import { isOnSale, type CatalogItem, type Collectible } from "@/lib/collectibles";
import { vibrate } from "@/lib/telegramWebApp";
import { Dots } from "../ui";
import { newRequestId, toMessage } from "../useApi";
import { Coin } from "./Card";
import { C, ITEM_TEXTS } from "./texts";
import type { Collection } from "./useCollection";

const B = C.buy;

/** The price at the bottom of the panel, the question before a purchase, or why it is not possible */
export default function BuyBox({
  item,
  variant,
  coins,
  isPremium,
  sold,
  isAgain,
  onBuy,
  onBought,
  onNavigate,
}: {
  item: CatalogItem;
  variant: string;
  coins: number;
  isPremium: boolean;
  sold: number;
  /** One more of a gift that the student has already */
  isAgain: boolean;
  onBuy: Collection["buy"];
  onBought: (collectible: Collectible) => void;
  onNavigate: (view: "coins" | "premium") => void;
}) {
  const { access, price } = item;
  const [isAsking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  /** Belongs to one purchase, also if it has to be sent again. That is why it is paid only once. */
  const requestId = useRef("");

  const ask = () => {
    requestId.current ||= newRequestId();
    setAsking(true);
  };

  const buy = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      onBought(await onBuy(item, variant, requestId.current));
    } catch (problem) {
      setError(toMessage(problem));
      vibrate("error");
      setBusy(false);
    }
  };

  const left = access.type === "limited" ? Math.max(0, access.total - sold) : null;
  const missing = price - coins;
  const wide = "w-full rounded-full py-3.5 font-heading font-bold";

  let content: React.ReactNode;
  if (left === 0 || !isOnSale(item))
    content = (
      <button type="button" disabled className={`tg-button ${wide}`}>
        {left === 0 ? B.soldOut : B.ended}
      </button>
    );
  else if (access.type === "premium" && !isPremium)
    content = (
      <>
        <p className="mb-3 text-center text-sm font-semibold">{B.premium}</p>
        <button type="button" onClick={() => onNavigate("premium")} className={`tg-button-gold ${wide}`}>
          {B.toPremium}
        </button>
      </>
    );
  else if (missing > 0)
    content = (
      <>
        <p className="mb-3 flex items-center justify-center gap-1.5 text-sm font-semibold">
          <Coin className="h-5 w-5" /> {C.shop.price(price)} · {B.poor(missing)}
        </p>
        <button type="button" onClick={() => onNavigate("coins")} className={`tg-button ${wide}`}>
          {B.howTo}
        </button>
      </>
    );
  else if (!isAsking)
    content = (
      <button type="button" onClick={ask} data-vibrate="press" className={`tg-button flex items-center justify-center gap-1.5 ${wide}`}>
        {isAgain ? B.again(price) : B.button(price)} <Coin className="h-5 w-5" />
      </button>
    );
  else
    content = (
      <div role="group" aria-label={B.ask(ITEM_TEXTS[item.id].name)}>
        <p className="mb-2 text-center font-heading font-bold">{B.ask(ITEM_TEXTS[item.id].name)}</p>
        <dl className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
          {[
            [B.price, price],
            [B.balance, coins],
            [B.left, coins - price],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-tg-soft px-1 py-2">
              <dt className="tg-hint">{label}</dt>
              <dd className="mt-0.5 flex items-center justify-center gap-1 font-heading text-base font-bold">
                <Coin /> {value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={busy} onClick={() => setAsking(false)} className={`tg-card ${wide} !py-3`}>
            {B.no}
          </button>
          <button type="button" disabled={busy} onClick={buy} data-vibrate="press" className={`tg-button ${wide}`}>
            {busy ? <Dots /> : B.yes}
          </button>
        </div>
      </div>
    );

  return (
    <div className="tg-panel-footer sticky bottom-0 border-t-2 border-tg-line bg-tg-page px-4 pt-3">
      {left !== null && left > 0 && access.type === "limited" && (
        <p className="tg-hint mb-2 text-center text-xs font-semibold">{B.stock(left, access.total)}</p>
      )}
      {access.type === "event" && isOnSale(item) && (
        <p className="tg-hint mb-2 text-center text-xs font-semibold">{B.event(new Date(access.until).toLocaleDateString("ru-RU"))}</p>
      )}
      {error && (
        <p role="alert" className="mb-2 text-center text-sm font-semibold text-tg-red-text">
          {error}
        </p>
      )}
      {content}
    </div>
  );
}
