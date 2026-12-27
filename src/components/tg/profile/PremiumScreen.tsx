"use client";

import { getBonusXp, PREMIUM_BONUS_STEP } from "@/lib/premium";
import { FRIENDS_PER_GIFT } from "@/lib/referrals";
import { MOST_TEST_XP } from "@/lib/tests";
import { BuyPremiumButton } from "../Hearts";
import { useProfileApp } from "./context";
import Page from "./Page";
import { Badge, Chevron, Group, LinkRow, Lock, Row, SwitchRow, Tile } from "./parts";
import { formatDate, P } from "./texts";

const T = P.premium;

/** What Premium brings. Without it the student can buy it here, with it the tools for the profile open. */
export default function PremiumScreen() {
  const { me, game, isPremium, change, open, openPanel, buyPremium } = useProfileApp();
  const perks = [
    { icon: "heart", label: T.hearts, sub: T.heartsText },
    { icon: "gift", label: T.bonus, sub: T.bonusText(getBonusXp(1, true), PREMIUM_BONUS_STEP) },
    { icon: "tree", label: T.trees, sub: T.treesText },
    { icon: "book-open", label: T.videos, sub: T.videosText },
    { icon: "graduation-cap", label: T.tests, sub: T.testsText(MOST_TEST_XP) },
    { icon: "trophy", label: T.cup, sub: T.cupText },
  ];
  const tools = [
    { icon: "seal-check", label: T.badge, sub: T.badgeText, onClick: () => openPanel("badge") },
    { icon: "smiley", label: T.emoji, sub: T.emojiText, onClick: () => openPanel("emoji") },
    { icon: "palette", label: T.color, sub: T.colorText, onClick: () => open({ name: "look" }) },
    { icon: "leaf", label: T.pattern, sub: T.patternText, onClick: () => open({ name: "look" }) },
    { icon: "at", label: T.names, sub: T.namesText, onClick: () => open({ name: "usernames" }) },
  ];
  return (
    <Page title={T.title} isTitleLate footer={!isPremium && <BuyPremiumButton label={T.buy} onBuy={buyPremium} className="pf-main" />}>
      <div className="-mt-[2.625rem] flex flex-col items-center px-10 pb-6 text-center">
        <Badge id="seal-check" size={92} />
        <h1 className="mt-2 text-[1.75rem] font-semibold leading-[2.125rem] tracking-[-0.021em]">{T.title}</h1>
        <p className="mt-1 text-[var(--pf-soft)]">{game.premiumUntil ? T.active(formatDate(game.premiumUntil)) : T.inactive}</p>
      </div>
      {!isPremium && (
        <Group>
          <LinkRow icon="users" color="blue" label={T.free} sub={T.freeText(FRIENDS_PER_GIFT)} onClick={() => open({ name: "invite" })} />
        </Group>
      )}
      <Group title={T.learning}>
        {perks.map(({ icon, ...perk }) => (
          <Row key={icon} lead={<Tile icon={icon} />} {...perk} />
        ))}
      </Group>
      <Group title={T.tools}>
        {tools.map(({ icon, onClick, ...tool }) => (
          // Without Premium there is nothing to open, because the button that buys it is on this screen
          <Row key={icon} lead={<Tile icon={icon} />} onClick={isPremium ? onClick : undefined} {...tool}>
            {isPremium ? <Chevron /> : <Lock />}
          </Row>
        ))}
      </Group>
      {isPremium && (
        <Group title={T.onProfile} note={game.premiumGiver ? T.given(game.premiumGiver) : T.manage}>
          <SwitchRow lead={<Tile icon="tree" />} label={T.tree} isOn={me.showTree} onChange={(showTree) => change({ showTree })} />
          <SwitchRow lead={<Tile icon="trophy" />} label={T.awards} isOn={me.showAwards} onChange={(showAwards) => change({ showAwards })} />
          <SwitchRow lead={<Tile icon="gift" />} label={T.things} isOn={me.showThings} onChange={(showThings) => change({ showThings })} />
        </Group>
      )}
    </Page>
  );
}
