"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { CalendarClock, Check, Crown, EyeOff, Hourglass, UserRound } from "lucide-react";
import { getItem, type Access, type CatalogItem, type Collectible, type PublicCollectible } from "@/lib/collectibles";
import Artwork from "./Artwork";
import { C, ITEM_TEXTS } from "./texts";

/** How long the lights of a car are seen before it opens, see tg-lights in globals.css */
const LIGHTS_MS = 480;

const ACCESS_ICONS: Record<Access["type"], { icon: typeof Crown; label: string } | null> = {
  free: null,
  premium: { icon: Crown, label: C.shop.premium },
  limited: { icon: Hourglass, label: C.shop.limited },
  event: { icon: CalendarClock, label: C.shop.event },
};

/** Something that a student owns. Only the owner sees where it is shown. */
export function OwnedCard({ thing, onOpen }: { thing: Collectible | PublicCollectible; onOpen: () => void }) {
  const item = getItem(thing.item)!;
  const isMine = "hidden" in thing;
  const state = isMine && (thing.hidden ? "hidden" : thing.onProfile ? "profile" : null);
  return (
    <CardButton
      item={item}
      variant={thing.variant}
      label={`${ITEM_TEXTS[item.id].name}, ${C.item.number(thing.number)}${state ? `. ${C.state[state]}` : ""}`}
      isDimmed={state === "hidden"}
      onOpen={onOpen}
    >
      <Tag className="right-1.5 top-1.5">{C.item.number(thing.number)}</Tag>
      {thing.quantity > 1 && <Tag className="bottom-1.5 right-1.5">×{thing.quantity}</Tag>}
      {state && (
        <Tag className="bottom-1.5 left-1.5">
          {state === "hidden" ? <EyeOff className="h-3.5 w-3.5" /> : <UserRound className="h-3.5 w-3.5" />}
        </Tag>
      )}
    </CardButton>
  );
}

/** Something that can be bought, with its name and price under it */
export function ShopCard({ item, owned, isSoldOut, onOpen }: { item: CatalogItem; owned: number; isSoldOut: boolean; onOpen: () => void }) {
  const access = ACCESS_ICONS[item.access.type];
  const { name } = ITEM_TEXTS[item.id];
  return (
    <div className="min-w-0">
      <CardButton
        item={item}
        variant={item.variants[0].id}
        label={[name, C.shop.price(item.price), access?.label, owned > 0 && C.shop.owned(owned)].filter(Boolean).join(", ")}
        onOpen={onOpen}
      >
        {access && (
          <Tag className="left-1.5 top-1.5">
            <access.icon className="h-3.5 w-3.5" />
          </Tag>
        )}
        {owned > 0 && (
          <Tag className="right-1.5 top-1.5">
            <Check className="h-3.5 w-3.5" />
            {owned > 1 && owned}
          </Tag>
        )}
        {isSoldOut && <Tag className="bottom-1.5 left-1.5">{C.shop.soldOut}</Tag>}
      </CardButton>
      <div aria-hidden className="mt-1.5 px-1 text-center">
        <p className="truncate text-xs font-semibold">{name}</p>
        <p className="mt-0.5 flex items-center justify-center gap-1 font-heading text-sm font-bold">
          <Coin /> {item.price}
        </p>
      </div>
    </div>
  );
}

/** A square with the picture. A car first flashes its headlights twice. */
function CardButton({
  item,
  variant,
  label,
  isDimmed,
  onOpen,
  children,
}: {
  item: CatalogItem;
  variant: string;
  label: string;
  isDimmed?: boolean;
  onOpen: () => void;
  children: React.ReactNode;
}) {
  const [flashes, setFlashes] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const isCalm = useReducedMotion();
  useEffect(() => () => clearTimeout(timer.current), []);

  const open = () => {
    if (item.category !== "cars" || isCalm) return onOpen();
    if (timer.current) return; // it is opening already
    setFlashes((n) => n + 1);
    timer.current = setTimeout(() => {
      timer.current = undefined;
      onOpen();
    }, LIGHTS_MS);
  };

  return (
    <button type="button" aria-label={label} onClick={open} className="tg-press relative block aspect-square w-full overflow-hidden rounded-2xl">
      <Artwork item={item} variant={variant} flashes={flashes} className={`h-full w-full ${isDimmed ? "opacity-45" : ""}`} />
      {children}
    </button>
  );
}

const Tag = ({ className, children }: { className: string; children: React.ReactNode }) => (
  <span className={`tg-tag absolute flex h-5 min-w-5 items-center justify-center gap-0.5 rounded-full px-1.5 text-[11px] font-bold ${className}`}>
    {children}
  </span>
);

// eslint-disable-next-line @next/next/no-img-element
export const Coin = ({ className = "h-4 w-4" }: { className?: string }) => <img src="/tg/qcoin.webp" alt="" className={className} />;
