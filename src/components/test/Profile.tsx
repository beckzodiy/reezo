"use client";

// The profile of the test copy: ProfileView.tsx without the wallet, the tree and the things from the market.

import { LEVELS } from "@/lib/course";
import { useDeviceSettings } from "@/lib/deviceSettings";
import { isUnlocked, listRewards } from "@/lib/rewards";
import { useSwipeLock } from "@/lib/telegramWebApp";
import { getRegion, readProgress } from "@/components/tg/map/places";
import { useProfileApp } from "@/components/tg/profile/context";
import Page from "@/components/tg/profile/Page";
import { Group, Icon, LinkRow, Row } from "@/components/tg/profile/parts";
import ProfileHeader from "@/components/tg/profile/ProfileHeader";
import { P } from "@/components/tg/profile/texts";
import { formatXp } from "@/components/tg/progress";
import { Art } from "@/components/tg/ui";

/** Rewards for the tree and for things from the market */
const GONE = ["sprout", "harvest", "bag"];

export default function Profile({ onMap, onReset }: { onMap: () => void; onReset: () => void }) {
  const { me, game, open, askLevel } = useProfileApp();
  const { theme } = useDeviceSettings();
  useSwipeLock();
  const L = P.learned;
  const rewards = listRewards(game.results).filter(({ id }) => !GONE.includes(id));
  return (
    <main className="pf pf-page">
      <Page title={me.name} isTitleLate left={<span className="w-11" />}>
        <ProfileHeader name={me.name} photoUrl={null} look={null}>
          {me.course}
        </ProfileHeader>
        <Group title={L.title}>
          <dl className="pf-numbers">
            {[
              { picture: "flame", value: game.streak, label: L.streak },
              { picture: "xp", value: formatXp(game.xp), label: L.xp },
              { picture: "missions", value: game.courseDone.length, label: L.missions },
            ].map(({ picture, value, label }) => (
              <div key={picture}>
                <dt>{label}</dt>
                <dd>{value}</dd>
                <Art name={picture} className="h-10 w-10" />
              </div>
            ))}
          </dl>
          <LinkRow icon="flag" label={getRegion(readProgress(game).place).name} sub={L.place} onClick={onMap} />
        </Group>
        <Group title={P.premium.learning}>
          <LinkRow icon="graduation-cap" label={P.level} value={LEVELS[game.level ?? 0].name} onClick={askLevel} />
          <LinkRow icon="target" color="red" label={P.goal.title} value={`${me.goal} XP`} onClick={() => open({ name: "goal" })} />
        </Group>
        <Group title={P.awards.title}>
          {rewards.map((reward) => (
            <Row
              key={reward.id}
              lead={<Art name={reward.id} className={`-my-1 h-12 w-12 flex-shrink-0 ${isUnlocked(reward) ? "" : "opacity-45 grayscale"}`} />}
              label={reward.name}
              sub={reward.goal}
            >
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
        <Group title={P.actions.settings}>
          <LinkRow icon="speaker" color="grey" label={P.sound.title} onClick={() => open({ name: "sound" })} />
          <LinkRow icon="circle-half" color="grey" label={P.theme.title} value={P.theme[theme]} onClick={() => open({ name: "theme" })} />
        </Group>
        <Group note="Bu test nusxa. Hisob, reyting va XP o'ylab topilgan, natijalar faqat shu telefonda turadi.">
          <Row label="Testni boshidan boshlash" onClick={onReset} className="text-[var(--pf-red)]" />
        </Group>
        {/* Room for the tab bar */}
        <div className="h-[4.5rem] flex-shrink-0" />
      </Page>
    </main>
  );
}
