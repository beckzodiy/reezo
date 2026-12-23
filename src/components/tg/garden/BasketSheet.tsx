"use client";

import { getCondition, HARVEST, isBasketFull, RULES, type GardenState } from "@/lib/garden";
import Sheet from "../Sheet";
import { Bar, Dots } from "../ui";
import { SPECIES_TEXTS, T } from "./texts";
import ThingView from "./ThingView";

/** What lies in the basket, and the button that sells it */
export default function BasketSheet({ garden, busy, onSell, onClose }: { garden: GardenState; busy: boolean; onSell: () => void; onClose: () => void }) {
  const { species, basket } = garden;
  const { fruits, price } = HARVEST[species];
  const { name, fruit } = SPECIES_TEXTS[species];
  const isFull = isBasketFull(garden);
  const condition = getCondition(garden);
  const waits = condition === "severe" || condition === "dormant";

  return (
    <Sheet label={T.basket.title(name)} onClose={onClose}>
      <h2 className="font-heading text-xl font-bold">{T.basket.title(name)}</h2>
      <ThingView thing={{ fruit: species }} picture={`/garden/tree-${species}.webp`} className="mx-auto mt-2 h-44 w-full" />
      <dl className="tg-card mt-2 divide-y-2 divide-tg-line rounded-2xl px-4 text-sm">
        <Row label={T.basket.quantity}>{T.basket.count(Math.floor(basket * fruits), fruits, fruit)}</Row>
        <Row label={T.basket.price}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/tg/qcoin.webp" alt="" className="h-5 w-5" /> {price} QCOIN
        </Row>
      </dl>
      {!isFull && (
        <div className="mt-4">
          <Bar value={basket} max={1} />
          <p className="tg-hint mt-2 text-sm">
            {waits ? T.basket.waits : T.basket.filling(Math.ceil((1 - basket) * RULES.basketHours))}
          </p>
        </div>
      )}
      <button
        type="button"
        disabled={!isFull || busy}
        onClick={onSell}
        className="tg-button mt-4 w-full rounded-full py-3.5 font-heading font-bold"
      >
        {busy ? <Dots /> : T.basket.sell(price)}
      </button>
      <p className="tg-hint mt-3 text-xs">{T.basket.rule}</p>
      <button type="button" onClick={onClose} className="mt-1 w-full rounded-full py-3 font-heading font-bold">
        {T.close}
      </button>
    </Sheet>
  );
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between py-3">
    <dt className="tg-hint">{label}</dt>
    <dd className="flex items-center gap-1.5 font-bold">{children}</dd>
  </div>
);
