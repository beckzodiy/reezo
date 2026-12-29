"use client";

import { getItem } from "@/lib/collectibles";
import { OwnedCard } from "../collection/Card";
import Shelf from "../collection/Shelf";
import { C } from "../collection/texts";
import { useProfileApp } from "./context";
import Page from "./Page";
import { Group, SwitchRow, Waiting } from "./parts";
import { P } from "./texts";

/** What the student once bought in the market, which was closed on 29 December 2026 */
export default function ThingsScreen() {
  const { me, collection, change, openThing } = useProfileApp();
  const { items } = collection;
  return (
    <Page title={P.things.title}>
      <Group>
        <SwitchRow label={P.onProfile} isOn={me.showThings} onChange={(showThings) => change({ showThings })} />
      </Group>
      {!items ? (
        <Waiting failed={collection.failed && C.loadFailed} onRetry={collection.reload} />
      ) : (
        <div className="px-4">
          <p className="mb-4 text-center text-sm text-[var(--pf-soft)]">
            {C.count(items.length, me.showThings ? items.filter((c) => c.onProfile && !c.hidden).length : 0)}
          </p>
          <Shelf things={items} getCategory={(c) => getItem(c.item)!.category} getKey={(c) => c.id}>
            {(thing) => <OwnedCard thing={thing} onOpen={() => openThing({ from: "mine", thing })} />}
          </Shelf>
        </div>
      )}
    </Page>
  );
}
