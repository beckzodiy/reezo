"use client";

import { isUnlocked, listRewards } from "@/lib/rewards";
import { useProfileApp } from "./context";
import Page from "./Page";
import { Group, Icon, Row, SwitchRow, Tile, type TileColor } from "./parts";
import { P } from "./texts";

/** The symbol of each reward, see lib/rewards.ts */
export const REWARD_ICONS: Record<string, { icon: string; color: TileColor }> = {
  roses: { icon: "flower", color: "pink" },
  target: { icon: "target", color: "red" },
  sprout: { icon: "leaf", color: "green" },
  flag: { icon: "flag", color: "teal" },
  compass: { icon: "compass", color: "blue" },
  gem: { icon: "diamond", color: "sky" },
  crown: { icon: "crown", color: "orange" },
  harvest: { icon: "basket", color: "green" },
  bag: { icon: "shop", color: "pink" },
  diploma: { icon: "graduation-cap", color: "red" },
  car: { icon: "car", color: "blue" },
  flame: { icon: "flame", color: "orange" },
  trophy: { icon: "trophy", color: "blue" },
};

export default function AwardsScreen() {
  const { me, game, isPremium, change } = useProfileApp();
  return (
    <Page title={P.awards.title}>
      {isPremium && (
        <Group>
          <SwitchRow label={P.onProfile} isOn={me.showAwards} onChange={(showAwards) => change({ showAwards })} />
        </Group>
      )}
      <Group>
        {listRewards(game.results).map((reward) => (
          <Row key={reward.id} lead={<Tile {...REWARD_ICONS[reward.id]} {...(!isUnlocked(reward) && { color: "grey" })} />} label={reward.name} sub={reward.goal}>
            {isUnlocked(reward) ? (
              <span className="text-[var(--pf-blue)]">
                <Icon name="check-circle" size={24} />
                <span className="sr-only">{P.awards.got}</span>
              </span>
            ) : (
              <span className="pf-value">
                {reward.current} / {reward.target}
              </span>
            )}
          </Row>
        ))}
      </Group>
    </Page>
  );
}
