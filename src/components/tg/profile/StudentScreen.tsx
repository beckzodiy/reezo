"use client";

import type { ReactNode } from "react";
import { getItem, type PublicCollectible } from "@/lib/collectibles";
import type { PublicProfile } from "@/lib/profile";
import { isUnlocked, listRewards, REWARDS } from "@/lib/rewards";
import { OwnedCard } from "../collection/Card";
import type { Shown } from "../collection/ItemPanel";
import Shelf from "../collection/Shelf";
import { REWARD_ICONS } from "./AwardsScreen";
import { useLoaded, useProfileApp } from "./context";
import Page from "./Page";
import { Badge, GlassButton, Group, Row, Tile, Waiting } from "./parts";
import ProfileHeader from "./ProfileHeader";
import { formatNames, formatPhone, P } from "./texts";

/** The own profile. Others see the same, but without the phone number and only with the first name. */
export function MineScreen() {
  const { me, isPremium, game, collection, open } = useProfileApp();
  const rewards = isPremium && me.showAwards ? listRewards(game.results).filter(isUnlocked) : [];
  // Without `hidden` they have no marks for the owner
  const things = (me.showThings && collection.items?.filter((c) => c.onProfile && !c.hidden)) || [];
  return (
    <ProfilePage
      profile={{ name: me.name, usernames: me.usernames, photoUrl: me.photoUrl, bio: me.bio, look: isPremium ? me : null, awards: rewards.map((r) => r.id), items: things.map(({ hidden, ...thing }) => thing) }}
      line={formatPhone(me.phone) || me.course}
      phone={formatPhone(me.phone)}
      toShown={(thing) => ({ from: "mine", thing: things.find((c) => c.id === thing.id)! })}
      right={<GlassButton icon="pencil" aria-label={P.edit} onClick={() => open({ name: "edit" })} />}
    >
      <Group note={P.mine.note} />
    </ProfilePage>
  );
}

/** The profile of another student. The server sends only what that student shows to others. */
export function StudentScreen({ publicId }: { publicId: string }) {
  const { load } = useProfileApp();
  const { data, failed, retry } = useLoaded(() => load<{ profile: PublicProfile }>(`/api/students/${publicId}`));
  if (!data)
    return (
      <Page>
        <Waiting failed={failed && P.student.failed} onRetry={retry} />
      </Page>
    );
  const { profile } = data;
  const isEmpty = !profile.bio && profile.usernames.length + profile.awards.length + profile.items.length === 0;
  return (
    <ProfilePage profile={profile} line={P.student.title} toShown={(thing) => ({ from: "student", thing, owner: profile.name })}>
      {isEmpty && <p className="px-10 py-6 text-center text-[var(--pf-soft)]">{P.student.nothing(profile.name)}</p>}
    </ProfilePage>
  );
}

function ProfilePage({
  profile: { name, usernames, photoUrl, bio, look, awards, items },
  line,
  phone,
  toShown,
  right,
  children,
}: {
  profile: PublicProfile;
  /** Under the name */
  line: string;
  phone?: string;
  toShown: (thing: PublicCollectible) => Shown;
  right?: ReactNode;
  children?: ReactNode;
}) {
  const { openThing } = useProfileApp();
  const rewards = REWARDS.filter((r) => awards.includes(r.id));
  return (
    <Page
      title={
        <>
          <span className="truncate">{name}</span>
          {look && <Badge id={look.badge} size={18} />}
        </>
      }
      isTitleLate
      right={right}
    >
      <ProfileHeader name={name} photoUrl={photoUrl} look={look}>
        {line}
      </ProfileHeader>
      {(usernames.length > 0 || phone || bio) && (
        <Group>
          {usernames.length > 0 && <Detail label={P.mine.username}>{formatNames(usernames)}</Detail>}
          {phone && <Detail label={P.mine.phone}>{phone}</Detail>}
          {bio && <Detail label={P.mine.bio}>{bio}</Detail>}
        </Group>
      )}
      {rewards.length > 0 && (
        <Group title={P.mine.awards}>
          {rewards.map((reward) => (
            <Row key={reward.id} lead={<Tile {...REWARD_ICONS[reward.id]} />} label={reward.name} sub={reward.done} />
          ))}
        </Group>
      )}
      {items.length > 0 && (
        <section className="px-4 pb-6">
          <h2 className="pf-heading">{P.mine.things}</h2>
          <Shelf things={items} getCategory={(c) => getItem(c.item)!.category} getKey={(c) => c.id}>
            {(thing) => <OwnedCard thing={thing} onOpen={() => openThing(toShown(thing))} />}
          </Shelf>
        </section>
      )}
      {children}
    </Page>
  );
}

const Detail = ({ label, children }: { label: string; children: string }) => (
  <Row
    label={
      <>
        <span className="pf-sub !mt-0">{label}</span>
        {children}
      </>
    }
  />
);
