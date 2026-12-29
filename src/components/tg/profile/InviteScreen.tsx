"use client";

import Avatar from "@/components/Avatar";
import { SHARED_STREAK, type Card } from "@/lib/cards";
import { LEVELS } from "@/lib/course";
import { EARLY_GIFT, FRIEND_XP_PART, FRIENDS_PER_GIFT, type Referrals } from "@/lib/referrals";
import { openTelegramLink } from "@/lib/telegramWebApp";
import Bota from "../bota/Bota";
import { K } from "../share/texts";
import { useLoaded, useProfileApp } from "./context";
import Page from "./Page";
import { Chevron, Group, Icon, Row, Tile, Waiting } from "./parts";
import { P } from "./texts";

const T = P.invite;

/** The invitation to send to friends, what they bring, and how far it is to the next gift */
export default function InviteScreen() {
  const { game, load, open, say, refreshGame } = useProfileApp();
  const { data, failed, retry } = useLoaded(async () => {
    const referrals = await load<Referrals>("/api/referrals");
    if (referrals.hasNews) refreshGame().catch(() => {}); // then the gift opens
    return referrals;
  });
  const share = () =>
    openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(data!.link)}&text=${encodeURIComponent(T.message)}`);
  const copy = () =>
    navigator.clipboard.writeText(data!.link).then(
      () => say(T.copied),
      () => say(T.notCopied, true)
    );
  const { level, results, xp, streak } = game;
  const cards: Card[] = [
    ...(level === null ? [] : [{ kind: "level" as const, level: LEVELS[level].name, lessons: results.lessons, xp }]),
    ...(streak < SHARED_STREAK ? [] : [{ kind: "streak" as const, days: streak, xp }]),
  ];
  const count = data?.count ?? 0;
  const gifts = Math.floor(count / FRIENDS_PER_GIFT);
  const have = count % FRIENDS_PER_GIFT;
  const isGiftPlace = (place: number) => place === FRIENDS_PER_GIFT || (gifts === 0 && (place === 1 || place === EARLY_GIFT.friends));
  const steps = [
    { icon: "shield-star", ...T.shield, left: 1 - count },
    { icon: "crown", ...T.early, left: EARLY_GIFT.friends - count },
    { icon: "crown", ...T.week, left: FRIENDS_PER_GIFT - have },
  ];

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
        <h2 className="mt-3 text-[1.5rem] font-semibold leading-[1.8125rem] tracking-[-0.02em]">{T.heading}</h2>
        <p className="mt-1.5 text-[var(--pf-soft)]">{T.text}</p>
      </div>
      {!data ? (
        <Waiting failed={failed && T.failed} onRetry={retry} />
      ) : (
        <>
          <Group title={T.way} note={T.rule}>
            <div className="px-4 pb-3 pt-3.5">
              {gifts > 0 && (
                <p className="mb-3 flex items-baseline justify-between gap-3">
                  <span>
                    {T.next}
                    <span className="pf-sub">{T.got(gifts)}</span>
                  </span>
                  <span className="pf-value">{T.count(have, FRIENDS_PER_GIFT)}</span>
                </p>
              )}
              <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${FRIENDS_PER_GIFT}, minmax(0, 1fr))` }}>
                {Array.from({ length: FRIENDS_PER_GIFT }, (_, i) => {
                  // The newest ones are the first in the list
                  const friend = i < have ? data.friends[have - 1 - i] : undefined;
                  return (
                    <li key={i} className="pf-friend" data-has-gift={isGiftPlace(i + 1) || undefined}>
                      {friend ? (
                        <>
                          <Avatar name={friend.name} photoUrl={friend.photoUrl} className="absolute inset-0 h-full w-full" />
                          <span className="sr-only">{friend.name}</span>
                        </>
                      ) : (
                        <>
                          {isGiftPlace(i + 1) ? <Icon name="gift" size={20} /> : <span aria-hidden>{i + 1}</span>}
                          <span className="sr-only">{T.place(i + 1)}</span>
                        </>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
            {steps.map(({ icon, title, text, left }) => (
              <Row key={title} lead={<Tile icon={icon} color="gold" />} label={title} sub={text}>
                {left > 0 ? (
                  <span className="pf-value">{T.more(left)}</span>
                ) : (
                  <span className="flex flex-shrink-0 items-center gap-1 text-sm font-semibold text-tg-green-text">
                    <Icon name="bold-check" size={16} /> {T.done}
                  </span>
                )}
              </Row>
            ))}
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
            {cards.length > 0 && (
              <Row lead={<Tile icon="image" color="blue" />} label={K.mine} sub={K.mineText} onClick={() => open({ name: "card", cards })}>
                <Chevron />
              </Row>
            )}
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
