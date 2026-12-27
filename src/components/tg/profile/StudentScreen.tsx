"use client";

import { useState, type ReactNode } from "react";
import { getItem, type PublicCollectible } from "@/lib/collectibles";
import { see } from "@/lib/garden";
import { toTelegramLink, type PublicProfile } from "@/lib/profile";
import { isUnlocked, listRewards, REWARDS } from "@/lib/rewards";
import { openTelegramLink } from "@/lib/telegramWebApp";
import { OwnedCard } from "../collection/Card";
import type { Shown } from "../collection/ItemPanel";
import Shelf from "../collection/Shelf";
import CallRow from "../duel/CallRow";
import { RewardPicture } from "../ui";
import { useLoaded, useProfileApp } from "./context";
import { Givers, GiftPremium } from "./GiftPremium";
import Page from "./Page";
import { Badge, Group, HeadButton, Icon, Row, SwitchRow, Waiting } from "./parts";
import ProfileHeader from "./ProfileHeader";
import Question from "./Question";
import { formatNames, formatPhone, P } from "./texts";
import TreeCard from "./TreeCard";

/** The own profile. Others see the same, but without the phone number and only with the first name. */
export function MineScreen() {
  const { me, isPremium, game, collection, open } = useProfileApp();
  const rewards = me.showAwards ? listRewards(game.results).filter(isUnlocked) : [];
  // Without `hidden` they have no marks for the owner
  const things = (me.showThings && collection.items?.filter((c) => c.onProfile && !c.hidden)) || [];
  return (
    <ProfilePage
      profile={{
        name: me.name,
        usernames: me.usernames,
        telegram: me.showTelegram ? me.telegram : null,
        photoUrl: me.photoUrl,
        bio: me.bio,
        look: isPremium ? me : null,
        tree: me.showTree ? see(game.garden, game.garden.species) : null,
        awards: rewards.map((r) => r.id),
        items: things.map(({ hidden, ...thing }) => thing),
        givers: me.givers,
        takesGifts: false,
      }}
      line={formatPhone(me.phone) || me.course}
      phone={formatPhone(me.phone)}
      toShown={(thing) => ({ from: "mine", thing: things.find((c) => c.id === thing.id)! })}
      right={<HeadButton icon="pencil" aria-label={P.edit} onClick={() => open({ name: "edit" })} />}
      switches={<ForOthers />}
    >
      <Group note={P.mine.note} />
    </ProfilePage>
  );
}

/** Whether others can open the profile in Telegram */
function ForOthers() {
  const { me, change, say } = useProfileApp();
  const [asks, setAsks] = useState(false);
  const M = P.mine;
  const turnTelegram = (isOn: boolean) => {
    if (!isOn) void change({ showTelegram: false });
    else if (me.telegram) setAsks(true);
    else say(M.openTelegram, true);
  };
  return (
    <>
      <Group title={M.others}>
        <SwitchRow
          label={M.showTelegram}
          sub={me.telegram ? `@${me.telegram}` : M.noTelegram}
          isOn={me.showTelegram && me.telegram !== null}
          onChange={turnTelegram}
        />
      </Group>
      {asks && (
        <Question
          title={M.telegramAsk}
          text={M.telegramText}
          yes={M.telegramYes}
          onYes={() => {
            setAsks(false);
            void change({ showTelegram: true });
          }}
          onClose={() => setAsks(false)}
        />
      )}
    </>
  );
}

/** The profile of another student. The server sends only what that student shows to others. */
export function StudentScreen({ publicId }: { publicId: string }) {
  const { load, me } = useProfileApp();
  /** After a gift */
  const [changed, setChanged] = useState<PublicProfile | null>(null);
  const { data, failed, retry } = useLoaded(() => load<{ profile: PublicProfile }>(`/api/students/${publicId}`));
  if (!data)
    return (
      <Page>
        <Waiting failed={failed && P.student.failed} onRetry={retry} />
      </Page>
    );
  const profile = changed ?? data.profile;
  const isEmpty = !profile.bio && !profile.tree && !profile.telegram && profile.usernames.length + profile.awards.length + profile.items.length + profile.givers.length === 0;
  return (
    <ProfilePage
      profile={profile}
      publicId={publicId}
      line={P.student.title}
      toShown={(thing) => ({ from: "student", thing, owner: profile.name })}
      gift={
        publicId !== me.publicId && (
          <>
            <CallRow publicId={publicId} name={profile.name} />
            {profile.takesGifts && <GiftPremium publicId={publicId} name={profile.name} givers={profile.givers} onGiven={setChanged} />}
          </>
        )
      }
    >
      {isEmpty && <p className="px-10 py-6 text-center text-[var(--pf-soft)]">{P.student.nothing(profile.name)}</p>}
    </ProfilePage>
  );
}

function ProfilePage({
  profile: { name, usernames, telegram, photoUrl, bio, look, tree, awards, items, givers },
  publicId,
  line,
  phone,
  toShown,
  right,
  switches,
  gift,
  children,
}: {
  profile: PublicProfile;
  /** Only of another student */
  publicId?: string;
  /** Under the name */
  line: string;
  phone?: string;
  toShown: (thing: PublicCollectible) => Shown;
  right?: ReactNode;
  /** Only of the own profile */
  switches?: ReactNode;
  /** What can be done with another student: a duel, and a gift for one of the best */
  gift?: ReactNode;
  children?: ReactNode;
}) {
  const { openThing, say } = useProfileApp();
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
      {(usernames.length > 0 || telegram || phone || bio) && (
        <Group>
          {usernames.length > 0 && <Detail label={P.mine.username}>{formatNames(usernames)}</Detail>}
          {telegram && (
            <Detail label={P.mine.telegram} onClick={() => openTelegramLink(toTelegramLink(telegram))}>
              {`@${telegram}`}
            </Detail>
          )}
          {phone && <Detail label={P.mine.phone}>{phone}</Detail>}
          {bio && <Detail label={P.mine.bio}>{bio}</Detail>}
        </Group>
      )}
      {switches}
      {givers.length > 0 && <Givers givers={givers} />}
      {gift}
      {tree && <TreeCard owner={publicId} tree={tree} />}
      {rewards.length > 0 && (
        <section className="pf-section">
          <h2 className="pf-heading">{`${P.mine.awards} · ${rewards.length}`}</h2>
          <ul className="grid grid-cols-3 gap-x-2.5 gap-y-3">
            {rewards.map((reward) => (
              <li key={reward.id} className="min-w-0">
                <button type="button" onClick={() => say(reward.done)} className="w-full">
                  <RewardPicture id={reward.id} unlocked />
                  <span className="mt-1.5 block text-[0.8125rem] font-semibold leading-tight">{reward.name}</span>
                  <span className="sr-only">{reward.done}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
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

/** With `onClick` it leads out of the app */
const Detail = ({ label, children, onClick }: { label: string; children: string; onClick?: () => void }) => (
  <Row
    label={
      <>
        <span className="pf-sub !mt-0">{label}</span>
        <span className={onClick && "text-[var(--pf-blue)]"}>{children}</span>
      </>
    }
    onClick={onClick}
  >
    {onClick && (
      <span className="text-[var(--pf-blue)]">
        <Icon name="plane" size={22} />
      </span>
    )}
  </Row>
);
