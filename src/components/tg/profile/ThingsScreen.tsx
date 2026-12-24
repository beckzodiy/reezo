"use client";

import { getItem } from "@/lib/collectibles";
import { OwnedCard } from "../collection/Card";
import Shelf from "../collection/Shelf";
import { C } from "../collection/texts";
import { useProfileApp } from "./context";
import Page from "./Page";
import { Group, SwitchRow, Waiting } from "./parts";
import { P } from "./texts";

export default function ThingsScreen() {
  const { me, collection, change, openThing, navigate } = useProfileApp();
  const { items } = collection;
  return (
    <Page title={P.things.title}>
      <Group>
        <SwitchRow label={P.onProfile} isOn={me.showThings} onChange={(showThings) => change({ showThings })} />
      </Group>
      {!items ? (
        <Waiting failed={collection.failed && C.loadFailed} onRetry={collection.reload} />
      ) : items.length === 0 ? (
        <div className="px-10 py-10 text-center">
          <p className="font-semibold">{C.mine.empty}</p>
          <p className="mt-1 text-[var(--pf-soft)]">{C.mine.emptyText}</p>
          <button type="button" onClick={() => navigate("collection")} className="pf-main mx-auto mt-5 max-w-[14rem]">
            {C.mine.toShop}
          </button>
        </div>
      ) : (
        <div className="px-4">
          <p className="mb-4 text-center text-sm text-[var(--pf-soft)]">
            {C.mine.count(items.length, me.showThings ? items.filter((c) => c.onProfile && !c.hidden).length : 0)}
          </p>
          <Shelf things={items} getCategory={(c) => getItem(c.item)!.category} getKey={(c) => c.id}>
            {(thing) => <OwnedCard thing={thing} onOpen={() => openThing({ from: "mine", thing })} />}
          </Shelf>
        </div>
      )}
    </Page>
  );
}
