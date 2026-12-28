"use client";

import Avatar from "@/components/Avatar";
import { FRIEND_XP_PART, FRIENDS_PER_GIFT, type Referrals } from "@/lib/referrals";
import { openTelegramLink } from "@/lib/telegramWebApp";
import Bota from "../bota/Bota";
import { useLoaded, useProfileApp } from "./context";
import Page from "./Page";
import { Chevron, Group, Icon, Row, Tile, Waiting } from "./parts";
import { P } from "./texts";

const T = P.invite;

/** The invitation to send to friends, and how far it is to the next week of Premium */
export default function InviteScreen() {
  const { load, open, say } = useProfileApp();
  const { data, failed, retry } = useLoaded(() => load<Referrals>("/api/referrals"));
  const share = () =>
    openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(data!.link)}&text=${encodeURIComponent(T.message)}`);
  const copy = () =>
    navigator.clipboard.writeText(data!.link).then(
      () => say(T.copied),
      () => say(T.notCopied, true)
    );
  const gifts = data ? Math.floor(data.count / FRIENDS_PER_GIFT) : 0;
  const have = data ? data.count % FRIENDS_PER_GIFT : 0;

  return (
    <Page
      title={T.title}
      footer={
        <button type="button" onClick={share} disabled={!data} className="pf-main">
          {T.share}
        </button>
      }
    >
      <div className="flex flex-col items-center px-8 pb-6 text-center">
        <Bota move="gift" className="w-[clamp(5rem,16vh,7.5rem)]" />
        <h2 className="mt-3 text-[1.5rem] font-semibold leading-[1.8125rem] tracking-[-0.02em]">{T.heading(FRIENDS_PER_GIFT)}</h2>
        <p className="mt-1.5 text-[var(--pf-soft)]">{T.text}</p>
      </div>
      {!data ? (
        <Waiting failed={failed && T.failed} onRetry={retry} />
      ) : (
        <>
          <Group title={T.way} note={T.rule}>
            <div className="px-4 pb-4 pt-3.5">
              <p className="flex items-baseline justify-between gap-3">
                <span>
                  {T.left(FRIENDS_PER_GIFT - have)}
                  {gifts > 0 && <span className="pf-sub">{T.got(gifts)}</span>}
                </span>
                <span className="pf-value">{T.count(have, FRIENDS_PER_GIFT)}</span>
              </p>
              <ol className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${FRIENDS_PER_GIFT}, minmax(0, 1fr))` }}>
                {Array.from({ length: FRIENDS_PER_GIFT }, (_, i) => {
                  // The newest ones are the first in the list
                  const friend = i < have ? data.friends[have - 1 - i] : undefined;
                  return (
                    <li key={i} className="pf-friend" data-is-last={i === FRIENDS_PER_GIFT - 1 || undefined}>
                      {friend ? (
                        <>
                          <Avatar name={friend.name} photoUrl={friend.photoUrl} className="absolute inset-0 h-full w-full" />
                          <span className="sr-only">{friend.name}</span>
                        </>
                      ) : (
                        <>
                          {i === FRIENDS_PER_GIFT - 1 ? <Icon name="gift" size={20} /> : <span aria-hidden>{i + 1}</span>}
                          <span className="sr-only">{T.place(i + 1)}</span>
                        </>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </Group>
          <Group title={T.xp} note={T.xpNote}>
            <div className="flex items-center gap-3 px-4 py-3.5">
              <Tile icon="lightning" color="gold" />
              <span className="min-w-0 flex-1">
                {T.xpRule(FRIEND_XP_PART)}
                <span className="pf-sub">{T.xpPercent}</span>
              </span>
              <span className="font-semibold tabular-nums text-[color:var(--tg-gold-text)]">{T.gotXp(data.xp)}</span>
            </div>
          </Group>
          <Group title={T.link}>
            <Row label={<span className="block truncate">{data.link.replace("https://", "")}</span>} onClick={copy}>
              <span className="font-semibold text-[var(--pf-blue)]">{T.copy}</span>
            </Row>
          </Group>
          {data.count > 0 && (
            <Group title={T.friends(data.count)}>
              {data.friends.map(({ publicId, name, photoUrl }) => (
                <Row
                  key={publicId}
                  lead={<Avatar name={name} photoUrl={photoUrl} className="pf-face" />}
                  label={name}
                  onClick={() => open({ name: "student", publicId })}
                >
                  <Chevron />
                </Row>
              ))}
            </Group>
          )}
        </>
      )}
    </Page>
  );
}
