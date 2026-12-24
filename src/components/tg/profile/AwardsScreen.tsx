"use client";

import { isUnlocked } from "@/lib/rewards";
import { getRewards } from "../progress";
import { useProfileApp } from "./context";
import Page from "./Page";
import { Group, Icon, Row, SwitchRow, Tile, type TileColor } from "./parts";
import { P } from "./texts";

/** The symbol of each reward, see lib/rewards.ts */
export const REWARD_ICONS: Record<string, { icon: string; color: TileColor }> = {
  roses: { icon: "flower", color: "pink" },
  gem: { icon: "diamond", color: "sky" },
  crown: { icon: "crown", color: "orange" },
  car: { icon: "car", color: "green" },
  trophy: { icon: "trophy", color: "blue" },
};

export default function AwardsScreen() {
  const { me, game, lessons, isPremium, change } = useProfileApp();
  return (
    <Page title={P.awards.title}>
      {isPremium && (
        <Group>
          <SwitchRow label={P.onProfile} isOn={me.showAwards} onChange={(showAwards) => change({ showAwards })} />
        </Group>
      )}
      <Group>
        {getRewards(game, lessons).map((reward) => (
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
