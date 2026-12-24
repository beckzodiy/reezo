"use client";

import { useState } from "react";
import { CATALOG, getItem, isOnSale } from "@/lib/collectibles";
import { isUnlocked } from "@/lib/rewards";
import { Coin, OwnedCard, ShopCard } from "./collection/Card";
import type { Shown } from "./collection/ItemPanel";
import Shelf from "./collection/Shelf";
import { C } from "./collection/texts";
import type { Collection } from "./collection/useCollection";
import { getRewards } from "./progress";
import { Bar, Dots, Header, RewardPicture } from "./ui";
import type { GameState, TgLesson } from "./types";

const SHELVES = ["shop", "mine", "rewards"] as const;

/** The shop, what the student has bought there, and the rewards for learning */
export default function CollectionView({
  game,
  lessons,
  collection,
  onOpen,
  onCoins,
}: {
  game: GameState;
  lessons: TgLesson[];
  collection: Collection;
  onOpen: (shown: Shown) => void;
  onCoins: () => void;
}) {
  const [shelf, setShelf] = useState<(typeof SHELVES)[number]>("shop");
  return (
    <>
      <Header title={C.title}>
        <button
          type="button"
          onClick={onCoins}
          aria-label={C.coins(game.coins)}
          className="tg-card flex h-11 items-center gap-1.5 rounded-full px-3 font-heading font-bold"
        >
          <Coin className="h-5 w-5" /> {game.coins}
        </button>
      </Header>
      <div className="tg-card mb-5 grid grid-cols-3 rounded-full p-1">
        {SHELVES.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={shelf === name}
            onClick={() => setShelf(name)}
            className={`rounded-full py-2 text-sm font-bold ${shelf === name ? "bg-tg-green text-tg-green-ink" : "tg-hint"}`}
          >
            {C.shelves[name]}
          </button>
        ))}
      </div>
      {shelf === "rewards" ? (
        <Rewards game={game} lessons={lessons} />
      ) : !collection.items ? (
        <div className="tg-hint py-16 text-center text-sm">
          {collection.failed ? (
            <>
              <p role="alert">{C.loadFailed}</p>
              <button type="button" onClick={collection.reload} className="tg-button mt-4 rounded-full px-8 py-3 font-bold">
                {C.retry}
              </button>
            </>
          ) : (
            <Dots />
          )}
        </div>
      ) : shelf === "shop" ? (
        <Shop collection={collection} onOpen={onOpen} />
      ) : (
        <Mine collection={collection} onOpen={onOpen} onShop={() => setShelf("shop")} />
      )}
    </>
  );
}

function Shop({ collection: { items, sold }, onOpen }: { collection: Collection; onOpen: (shown: Shown) => void }) {
  const countOwned = (id: string) => items!.filter((c) => c.item === id).reduce((sum, c) => sum + c.quantity, 0);
  return (
    <Shelf things={CATALOG.filter((item) => isOnSale(item))} getCategory={(item) => item.category} getKey={(item) => item.id}>
      {(item) => (
        <ShopCard
          item={item}
          owned={countOwned(item.id)}
          isSoldOut={item.access.type === "limited" && (sold[item.id] ?? 0) >= item.access.total}
          onOpen={() => onOpen({ from: "shop", item })}
        />
      )}
    </Shelf>
  );
}

function Mine({ collection, onOpen, onShop }: { collection: Collection; onOpen: (shown: Shown) => void; onShop: () => void }) {
  const items = collection.items!;
  if (items.length === 0)
    return (
      <div className="py-12 text-center">
        <p className="font-heading text-lg font-bold">{C.mine.empty}</p>
        <p className="tg-hint mx-auto mt-1 max-w-xs text-sm">{C.mine.emptyText}</p>
        <button type="button" onClick={onShop} className="tg-button mt-5 rounded-full px-8 py-3 font-heading font-bold">
          {C.mine.toShop}
        </button>
      </div>
    );
  return (
    <>
      <p className="tg-hint mb-3 text-center text-sm">
        {C.mine.count(items.length, items.filter((c) => c.onProfile && !c.hidden).length)}
      </p>
      <Shelf things={items} getCategory={(c) => getItem(c.item)!.category} getKey={(c) => c.id}>
        {(thing) => <OwnedCard thing={thing} onOpen={() => onOpen({ from: "mine", thing })} />}
      </Shelf>
    </>
  );
}

function Rewards({ game, lessons }: { game: GameState; lessons: TgLesson[] }) {
  const rewards = getRewards(game, lessons);
  return (
    <>
      <p className="tg-hint mb-5 text-center text-sm">
        {rewards.filter(isUnlocked).length} / {rewards.length} mukofot ochildi
      </p>
      <ul className="grid grid-cols-2 gap-3">
        {rewards.map((r) => (
          <li key={r.id} className="tg-card flex flex-col rounded-3xl p-3">
            <RewardPicture id={r.id} unlocked={isUnlocked(r)} />
            <p className="mt-3 font-heading text-sm font-bold">{r.name}</p>
            <p className="tg-hint mb-3 mt-0.5 flex-1 text-xs">{r.goal}</p>
            {isUnlocked(r) ? (
              <p className="text-xs font-bold text-tg-green-text">Sizniki ✓</p>
            ) : (
              <>
                <Bar value={r.current} max={r.target} />
                <p className="tg-hint mt-1 text-right text-[11px]">
                  {r.current} / {r.target}
                </p>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
