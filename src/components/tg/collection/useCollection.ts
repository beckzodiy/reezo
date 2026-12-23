"use client";

import { useCallback, useEffect, useState } from "react";
import type { CatalogItem, Collectible } from "@/lib/collectibles";
import type { CollectibleChanges } from "@/lib/collectionStore";
import { C } from "./texts";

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

export function useCollection(token: string | null, onCoins: (coins: number) => void): Collection {
  const [items, setItems] = useState<Collectible[] | null>(null);
  const [sold, setSold] = useState<Record<string, number>>({});
  const [failed, setFailed] = useState(false);

  const send = useCallback(
    async (path: string, method: "GET" | "POST" | "PATCH", body?: object) => {
      const res = await fetch(`/api/collection${path}`, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: body && JSON.stringify(body),
        cache: "no-store",
      }).catch(() => null);
      const reply = await res?.json().catch(() => null);
      if (!res?.ok || !reply) throw new Error(reply?.error ?? C.failed);
      return reply;
    },
    [token]
  );

  const reload = useCallback(() => {
    setFailed(false);
    send("", "GET").then(
      (reply) => {
        setItems(reply.items);
        setSold(reply.sold);
      },
      () => setFailed(true)
    );
  }, [send]);

  useEffect(() => {
    if (token) reload();
  }, [token, reload]);

  const buy = async (item: CatalogItem, variant: string, requestId: string) => {
    const reply = await send("", "POST", { item: item.id, variant, price: item.price, requestId });
    const bought: Collectible = reply.collectible;
    // One more piece of a gift changes the entry that is already there
    setItems((all) => {
      const old = all ?? [];
      return old.some((c) => c.id === bought.id) ? old.map((c) => (c.id === bought.id ? bought : c)) : [bought, ...old];
    });
    setSold(reply.sold);
    onCoins(reply.coins);
    return bought;
  };

  const change = async (id: string, changes: CollectibleChanges) => {
    const { collectible } = await send(`/${id}`, "PATCH", changes);
    setItems((old) => old && old.map((c) => (c.id === id ? collectible : c)));
  };

  return { items, sold, failed, reload, buy, change };
}
