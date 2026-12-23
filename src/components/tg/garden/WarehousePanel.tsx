"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isUseful, SUPPLIES, type GardenState, type Supply } from "@/lib/garden";
import { Dots } from "../ui";
import { PanelHeader } from "./GardenMenu";
import { SUPPLY_TEXTS, T } from "./texts";
import ThingView from "./ThingView";

const VALUES = { water: "hydration", food: "nutrition", medicine: "health" } as const;

export default function WarehousePanel({
  garden,
  item,
  busy,
  onOpenItem,
  onUse,
  onStudy,
  onClose,
}: {
  garden: GardenState;
  /** The product that is looked at */
  item: Supply | null;
  busy: boolean;
  onOpenItem: (item: Supply | null) => void;
  onUse: (item: Supply) => void;
  onStudy: () => void;
  onClose: () => void;
}) {
  if (item) return <Product key={item} garden={garden} item={item} busy={busy} onBack={() => onOpenItem(null)} onUse={onUse} onStudy={onStudy} onClose={onClose} />;
  return (
    <>
      <PanelHeader title={T.warehouse.title} onClose={onClose} />
      <ul className="space-y-2 px-3">
        {SUPPLIES.map((supply) => {
          const { brand, name, about } = SUPPLY_TEXTS[supply];
          const amount = garden.supplies[supply];
          return (
            <li key={supply}>
              <button
                type="button"
                onClick={() => onOpenItem(supply)}
                className="tg-card tg-press flex w-full items-center gap-3 rounded-2xl py-2 pl-2 pr-3 text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/garden/supply-${supply}.webp`}
                  alt=""
                  className={`h-16 w-14 flex-shrink-0 object-contain ${amount ? "" : "opacity-50 grayscale"}`}
                />
                <span className="min-w-0 flex-1">
                  <span className="tg-hint block text-[10px] font-bold tracking-wide">{brand}</span>
                  <span className="block font-heading font-bold leading-tight">{name}</span>
                  <span className="tg-hint block text-xs leading-snug">{about}</span>
                </span>
                <span
                  className={`flex-shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                    amount ? "bg-tg-green-tint text-tg-green-text" : "tg-hint bg-tg-soft"
                  }`}
                >
                  {T.warehouse.amount(amount)}
                </span>
                <ChevronRight className="tg-hint -ml-1 h-4 w-4 flex-shrink-0" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="tg-hint px-4 pb-4 pt-3 text-center text-xs">{T.warehouse.from}</p>
    </>
  );
}

function Product({
  garden,
  item,
  busy,
  onBack,
  onUse,
  onStudy,
  onClose,
}: {
  garden: GardenState;
  item: Supply;
  busy: boolean;
  onBack: () => void;
  onUse: (item: Supply) => void;
  onStudy: () => void;
  onClose: () => void;
}) {
  const [asks, setAsks] = useState(false);
  const texts = SUPPLY_TEXTS[item];
  const amount = garden.supplies[item];
  const helps = isUseful(garden, item);
  const button = "flex-1 rounded-full py-3 font-heading font-bold";

  return (
    <>
      <PanelHeader title={texts.brand} onClose={onClose}>
        <button type="button" onClick={onBack} aria-label={T.back} className="-ml-3 flex h-11 w-11 items-center justify-center rounded-full">
          <ChevronLeft className="h-5 w-5" />
        </button>
      </PanelHeader>
      <ThingView thing={{ supply: item }} picture={`/garden/supply-${item}.webp`} className="mx-4 h-[clamp(6rem,50vh_-_10rem,15rem)] rounded-2xl bg-tg-soft" />
      <div className="px-4 pb-4 pt-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-heading text-lg font-bold">{texts.name}</h3>
          <p className="text-sm font-bold text-tg-green-text">{T.warehouse.inStock(amount)}</p>
        </div>
        <p className="tg-hint mt-0.5 text-sm leading-snug">{texts.about}</p>
        <p className="mt-2 flex justify-between text-sm">
          <span className="tg-hint">
            {texts.value}: <b className="text-tg-text">{Math.round(garden[VALUES[item]])}%</b>
          </span>
          <b className="text-tg-green-text">{texts.effect}</b>
        </p>
        <div aria-live="polite" className="mt-3">
          {amount === 0 ? (
            <>
              <p className="tg-hint mb-3 text-center text-sm">{T.warehouse.empty}</p>
              <button type="button" onClick={onStudy} className={`tg-button w-full ${button}`}>
                {T.study}
              </button>
            </>
          ) : asks ? (
            <>
              <p className="mb-3 text-center text-sm font-semibold">{texts.ask}</p>
              <div className="flex gap-2">
                <button type="button" disabled={busy} onClick={() => setAsks(false)} className={`border-2 border-tg-line ${button}`}>
                  {T.warehouse.no}
                </button>
                <button type="button" disabled={busy} onClick={() => onUse(item)} className={`tg-button ${button}`}>
                  {busy ? <Dots /> : T.warehouse.yes}
                </button>
              </div>
            </>
          ) : (
            <button type="button" disabled={!helps} onClick={() => setAsks(true)} className={`tg-button w-full ${button}`}>
              {helps ? texts.use : texts.useless}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
