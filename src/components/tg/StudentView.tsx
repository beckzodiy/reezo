"use client";

import { useCallback, useEffect, useState } from "react";
import Avatar from "@/components/Avatar";
import { getItem, type PublicProfile } from "@/lib/collectibles";
import { OwnedCard } from "./collection/Card";
import type { Shown } from "./collection/ItemPanel";
import Shelf from "./collection/Shelf";
import { C } from "./collection/texts";
import { Dots, Header } from "./ui";

const P = C.profile;

/** The profile of another student. The server sends only what that student shows to others. */
export default function StudentView({
  load,
  onOpen,
  onBack,
}: {
  load: () => Promise<PublicProfile>;
  onOpen: (shown: Shown) => void;
  onBack: () => void;
}) {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [failed, setFailed] = useState(false);

  const start = useCallback(() => {
    setFailed(false);
    load().then(setProfile, () => setFailed(true));
    // Once for each visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(start, [start]);

  return (
    <>
      <Header title={P.student} onBack={onBack} />
      {profile ? (
        <>
          <section className="mb-5 flex flex-col items-center text-center">
            <Avatar name={profile.name} photoUrl={profile.photoUrl} isPremium={profile.isPremium} className="h-24 w-24 text-4xl" />
            <h2 className="mt-3 max-w-full truncate font-heading text-xl font-bold">{profile.name}</h2>
            <p className="tg-hint mt-0.5 text-sm">{P.count(profile.items.reduce((sum, c) => sum + c.quantity, 0))}</p>
          </section>
          {profile.items.length > 0 ? (
            <Shelf things={profile.items} getCategory={(c) => getItem(c.item)!.category} getKey={(c) => c.id}>
              {(thing) => <OwnedCard thing={thing} onOpen={() => onOpen({ from: "student", thing, owner: profile.name })} />}
            </Shelf>
          ) : (
            <p className="tg-hint py-10 text-center text-sm">{P.nothing(profile.name)}</p>
          )}
        </>
      ) : (
        <div className="tg-hint py-16 text-center text-sm">
          {failed ? (
            <>
              <p role="alert">{P.loadFailed}</p>
              <button type="button" onClick={start} className="tg-button mt-4 rounded-full px-8 py-3 font-bold">
                {C.retry}
              </button>
            </>
          ) : (
            <Dots />
          )}
        </div>
      )}
    </>
  );
}
