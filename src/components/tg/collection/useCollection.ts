"use client";

import { useCallback, useEffect, useState } from "react";
import type { Collectible } from "@/lib/collectibles";
import type { CollectibleChanges } from "@/lib/collectionStore";
import type { Send } from "../useApi";

/** What a student owns, and what can be done with it */
export interface Collection {
  /** Null while it is loading, and for everybody who owns nothing */
  items: Collectible[] | null;
  failed: boolean;
  reload: () => void;
  change: (id: string, changes: CollectibleChanges) => Promise<void>;
}

/** It is only loaded for those who own something: the market was closed on 29 December 2026 */
export function useCollection(send: Send, hasThings: boolean): Collection {
  const [items, setItems] = useState<Collectible[] | null>(null);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(() => {
    setFailed(false);
    send<{ items: Collectible[] }>("/api/collection").then(
      ({ items }) => setItems(items),
      () => setFailed(true)
    );
  }, [send]);

  useEffect(() => {
    if (hasThings) reload();
  }, [hasThings, reload]);

  const change = async (id: string, changes: CollectibleChanges) => {
    const { collectible } = await send<{ collectible: Collectible }>(`/api/collection/${id}`, "PATCH", changes);
    setItems((old) => old && old.map((c) => (c.id === id ? collectible : c)));
  };

  return { items, failed, reload, change };
}
