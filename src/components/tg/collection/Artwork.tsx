"use client";

import { useState, type CSSProperties } from "react";
import { getVariant, type CatalogItem } from "@/lib/collectibles";
import { getSmallPicture } from "../smallPicture";

/** Where the pictures of an item are. The small one is for cards, and only cars have one with lights. */
const getPicture = (item: CatalogItem, variant: string, kind: "" | "-small" | "-lights" = "") =>
  item.category === "gifts" ? getSmallPicture(item.id) : `/collection/${item.id}-${getVariant(item, variant).id}${kind}.webp`;

/** The picture of an item on the background that belongs to it */
export default function Artwork({
  item,
  variant,
  isLarge = false,
  flashes = 0,
  className = "",
}: {
  item: CatalogItem;
  variant: string;
  isLarge?: boolean;
  /** Goes up by one each time the headlights of a car should flash */
  flashes?: number;
  className?: string;
}) {
  const [loaded, setLoaded] = useState({ small: false, large: false });
  const [from, to] = getVariant(item, variant).background;
  const image = `absolute inset-0 h-full w-full object-contain ${item.category === "gifts" ? "p-[15%]" : ""}`;

  return (
    <span
      aria-hidden
      data-pattern={to ? item.category : undefined}
      className={`tg-art ${loaded.small ? "" : "tg-shimmer"} ${className}`}
      style={{ "--from": to ? from : `${from}26`, "--to": to } as CSSProperties}
    >
      {!loaded.large && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={getPicture(item, variant, "-small")}
          alt=""
          loading={isLarge ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded((old) => ({ ...old, small: true }))}
          className={`${image} transition-opacity duration-300 ${loaded.small ? "" : "opacity-0"}`}
        />
      )}
      {isLarge && (
        // The small picture is seen until this one has arrived
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={getPicture(item, variant)}
          alt=""
          onLoad={() => setLoaded({ small: true, large: true })}
          className={`${image} ${loaded.large ? "" : "opacity-0"}`}
        />
      )}
      {item.category === "cars" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={flashes}
          src={getPicture(item, variant, "-lights")}
          alt=""
          loading={isLarge ? "eager" : "lazy"}
          className={`${image} opacity-0 ${flashes ? "tg-lights" : ""}`}
        />
      )}
    </span>
  );
}
