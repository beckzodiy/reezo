"use client";

import { isUnlocked, listRewards } from "@/lib/rewards";
import { Art } from "../ui";
import { useProfileApp } from "./context";
import Page from "./Page";
import { Group, Icon, Row, SwitchRow } from "./parts";
import { P } from "./texts";

export default function AwardsScreen() {
  const { me, game, change } = useProfileApp();
  return (
    <Page title={P.awards.title}>
      <Group>
        <SwitchRow label={P.onProfile} isOn={me.showAwards} onChange={(showAwards) => change({ showAwards })} />
      </Group>
      <Group>
        {listRewards(game.results).map((reward) => (
          <Row key={reward.id} lead={<Art name={reward.id} className={`-my-1 h-12 w-12 flex-shrink-0 ${isUnlocked(reward) ? "" : "opacity-45 grayscale"}`} />} label={reward.name} sub={reward.goal}>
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
