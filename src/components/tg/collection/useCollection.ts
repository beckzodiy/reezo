"use client";

import { useCallback, useEffect, useState } from "react";
import type { CatalogItem, Collectible } from "@/lib/collectibles";
import type { CollectibleChanges } from "@/lib/collectionStore";
import type { Send } from "../useApi";

/** What a student owns, and what can be done with it */
export interface Collection {
  /** Null while it is loading */
  items: Collectible[] | null;
  /** How many of each item all students together have bought */
  sold: Record<string, number>;
  failed: boolean;
  reload: () => void;
  /** Buys one piece. The same `requestId` never buys twice. Throws with a message for the student. */
  buy: (item: CatalogItem, variant: string, requestId: string) => Promise<Collectible>;
  change: (id: string, changes: CollectibleChanges) => Promise<void>;
}

interface Stock {
  items: Collectible[];
  sold: Record<string, number>;
}

/** `onBought` gets the balance after every purchase. */
export function useCollection(send: Send, isLoggedIn: boolean, onBought: (coins: number) => void): Collection {
  const [items, setItems] = useState<Collectible[] | null>(null);
  const [sold, setSold] = useState<Record<string, number>>({});
  const [failed, setFailed] = useState(false);

  const reload = useCallback(() => {
    setFailed(false);
    send<Stock>("/api/collection").then(
      ({ items, sold }) => {
        setItems(items);
        setSold(sold);
      },
      () => setFailed(true)
    );
  }, [send]);

  useEffect(() => {
    if (isLoggedIn) reload();
  }, [isLoggedIn, reload]);

  const buy = async (item: CatalogItem, variant: string, requestId: string) => {
    const { collectible: bought, coins, sold } = await send<{ collectible: Collectible; coins: number } & Pick<Stock, "sold">>(
      "/api/collection",
      "POST",
      { item: item.id, variant, price: item.price, requestId }
    );
    // One more piece of a gift changes the entry that is already there
    setItems((all) => {
      const old = all ?? [];
      return old.some((c) => c.id === bought.id) ? old.map((c) => (c.id === bought.id ? bought : c)) : [bought, ...old];
    });
    setSold(sold);
    onBought(coins);
    return bought;
  };

  const change = async (id: string, changes: CollectibleChanges) => {
    const { collectible } = await send<{ collectible: Collectible }>(`/api/collection/${id}`, "PATCH", changes);
    setItems((old) => old && old.map((c) => (c.id === id ? collectible : c)));
  };

  return { items, sold, failed, reload, buy, change };
}
