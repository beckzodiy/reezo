"use client";

import { useEffect, useState } from "react";
import type { CoinEvent } from "@/lib/coins";
import { FREE_SPECIES, HARVEST, type Species } from "@/lib/garden";
import { ITEM_TEXTS } from "./collection/texts";
import { SPECIES_TEXTS, T } from "./garden/texts";
import { Dots, Header } from "./ui";

const W = T.wallet;

/** The QCOIN balance, how to get more, and where every coin came from or went */
export default function CoinsView({
  coins,
  load,
  onTree,
  onBack,
}: {
  coins: number;
  load: () => Promise<CoinEvent[]>;
  onTree: () => void;
  onBack: () => void;
}) {
  const [events, setEvents] = useState<CoinEvent[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    load().then(setEvents, () => setFailed(true));
    // Once for each visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Header title={W.title} onBack={onBack} />
      <section className="mb-5 flex flex-col items-center text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/garden/medal.webp" alt="" className="tg-pop h-24 w-24 rounded-full" />
        <p className="tg-hint mt-3 text-sm">{W.balance}</p>
        <p className="font-heading text-4xl font-extrabold">{coins}</p>
      </section>

      <section className="tg-card mb-5 rounded-3xl p-5">
        <h2 className="mb-3 font-heading text-lg font-bold">{W.how}</h2>
        <ol className="space-y-3">
          {W.steps.map((step, i) => (
            <li key={step} className="flex items-center gap-3 text-sm font-semibold">
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-tg-green font-heading text-tg-green-ink">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <p className="tg-hint mt-3 text-sm">{W.prices(HARVEST[FREE_SPECIES].price, HARVEST.cherry.price)}</p>
        <button type="button" onClick={onTree} className="tg-button mt-4 w-full rounded-full py-3.5 font-heading font-bold">
          {W.toTree}
        </button>
      </section>

      <h2 className="mb-3 font-heading text-lg font-bold">{W.history}</h2>
      {events?.length ? (
        <ul className="tg-card divide-y-2 divide-tg-line rounded-2xl px-4">
          {events.map((event, i) => (
            <li key={i} className="flex items-center gap-3 py-3 text-sm">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{describe(event)}</span>
                <span className="tg-hint text-xs">{new Date(event.createdAt).toLocaleDateString("ru-RU")}</span>
              </span>
              <b className={`font-heading ${event.amount > 0 ? "text-tg-green-text" : ""}`}>
                {event.amount > 0 ? `+${event.amount}` : `−${-event.amount}`}
              </b>
            </li>
          ))}
        </ul>
      ) : (
        <p className="tg-hint py-6 text-center text-sm">{failed ? T.failed : events ? W.noHistory : <Dots />}</p>
      )}
    </>
  );
}

const describe = ({ kind, detail }: CoinEvent) =>
  kind === "harvest" ? W.harvest(SPECIES_TEXTS[detail as Species].name) : W.purchase(ITEM_TEXTS[detail]?.name ?? detail);
