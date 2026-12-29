"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { A as ADMIN } from "@/components/admin/texts";
import { LEVELS } from "@/lib/course";
import { useDeviceSettings } from "@/lib/deviceSettings";
import { isUnlocked, listRewards } from "@/lib/rewards";
import { SUPPORT, SUPPORT_LINK } from "@/lib/support";
import { openTelegramLink, useSwipeLock } from "@/lib/telegramWebApp";
import { getRegion, readProgress } from "../map/places";
import { formatXp } from "../progress";
import { Art } from "../ui";
import { useProfileApp, type PanelKind } from "./context";
import Page from "./Page";
import { M } from "../mock/texts";
import { T } from "../tests/texts";
import { ActionRow, Badge, Chevron, HeadButton, Group, LinkRow } from "./parts";
import ProfileHeader from "./ProfileHeader";
import SymbolPanel from "./SymbolPanel";
import { formatPhone, P } from "./texts";

/** The profile tab. Everything on it opens a screen, the floating panel or a sheet. */
export default function ProfileView({ panel, onClosePanel }: { panel: PanelKind | null; onClosePanel: () => void }) {
  const { me, isPremium, game, sessions, change, open, openPanel, choosePhoto, showWelcome, askLevel, loadSessions } = useProfileApp();
  const { theme } = useDeviceSettings();
  const page = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  useSwipeLock();

  // Only for the number of devices in the list
  const latest = useRef(loadSessions);
  useEffect(() => void latest.current().catch(() => {}), []);

  // The panel hangs under the name, so that has to be seen. Measured without getBoundingClientRect(),
  // because the page can still be moving back from under a screen
  useLayoutEffect(() => {
    if (!panel) return;
    scroller.current!.scrollTop = 0;
    let x = name.current!.offsetWidth;
    let y = 0;
    for (let element: HTMLElement | null = name.current; element && element !== page.current; element = element.offsetParent as HTMLElement | null) {
      x += element.offsetLeft;
      y += element.offsetTop;
    }
    setAnchor({ x, y });
  }, [panel]);

  const A = P.actions;
  return (
    <>
      <main ref={page} className="pf pf-page">
        <Page
          scroller={scroller}
          title={
            <>
              <span className="truncate">{me.name}</span>
              {isPremium && <Badge id={me.badge} size={18} />}
            </>
          }
          isTitleLate
          left={<HeadButton icon="qr" aria-label={P.qr.title} onClick={() => open({ name: "qr" })} />}
          right={
            <div className="flex gap-2">
              <HeadButton icon="search" aria-label={P.search} onClick={() => open({ name: "search" })} />
              <HeadButton icon="pencil" aria-label={P.edit} onClick={() => open({ name: "edit" })} />
            </div>
          }
        >
          <ProfileHeader
            name={me.name}
            photoUrl={me.photoUrl}
            look={isPremium ? me : null}
            nameRef={name}
            onBadge={() => openPanel("badge")}
          >
            {me.usernames.length > 0 ? `@${me.usernames[0]}` : formatPhone(me.phone) || me.course}
          </ProfileHeader>
          <Progress />
          <Rewards />
          <Group title={A.title}>
            <LinkRow icon="user" label={P.mine.title} onClick={() => open({ name: "mine" })} />
            <LinkRow icon="at" color="blue" label={P.usernames.title} value={me.usernames.length === 0 ? P.usernames.choose : me.usernames.length > 1 ? me.usernames.length : undefined} onClick={() => open({ name: "usernames" })} />
            <ActionRow icon="camera" label={me.photoUrl ? A.changePhoto : A.setPhoto} onClick={choosePhoto} />
            <ActionRow icon="palette" label={A.look} isLocked={!isPremium} onClick={() => open({ name: isPremium ? "look" : "premium" })} />
            <ActionRow icon="smiley" label={isPremium && me.emoji ? A.changeEmoji : A.setEmoji} isLocked={!isPremium} onClick={() => openPanel("emoji")} />
            <ActionRow icon="seal-check" label={A.badge} isLocked={!isPremium} onClick={() => openPanel("badge")} />
          </Group>
          <Group title={P.premium.learning}>
            <LinkRow icon="graduation-cap" label={P.level} value={game.level === null ? P.usernames.choose : LEVELS[game.level].name} onClick={askLevel} />
            <LinkRow icon="target" color="red" label={P.goal.title} value={`${me.goal} XP`} onClick={() => open({ name: "goal" })} />
            <LinkRow icon="bell" color="gold" label={P.reminders.title} value={me.reminders ? undefined : P.reminders.off} onClick={() => open({ name: "reminders" })} />
          </Group>
          <Group title={A.belongings}>
            <LinkRow icon="seal-check" color="gold" label={P.premium.title} onClick={() => open({ name: "premium" })} />
            <LinkRow icon="users" color="blue" label={P.invite.title} onClick={() => open({ name: "invite" })} />
            <LinkRow icon="wallet" color="green" label={P.wallet.title} value={game.coins.toLocaleString("ru-RU")} onClick={() => open({ name: "coins" })} />
            <LinkRow icon="gift" color="clay" label={P.things.title} onClick={() => open({ name: "things" })} />
          </Group>
          {me.canTeach && (
            <Group>
              <LinkRow icon="graduation-cap" color="clay" label={T.list.title} onClick={() => open({ name: "tests" })} />
              <LinkRow icon="pencil" color="blue" label={M.works.title} onClick={() => open({ name: "mockWorks" })} />
            </Group>
          )}
          {me.isAdmin && (
            <Group>
              <LinkRow icon="shield-star" color="blue" label={ADMIN.title} onClick={() => open({ name: "admin" })} />
            </Group>
          )}
          <Group title={A.settings}>
            <LinkRow icon="speaker" color="grey" label={P.sound.title} onClick={() => open({ name: "sound" })} />
            <LinkRow icon="circle-half" color="grey" label={P.theme.title} value={P.theme[theme]} onClick={() => open({ name: "theme" })} />
            <LinkRow icon="lock" color="grey" label={P.privacy.title} onClick={() => open({ name: "privacy" })} />
            <LinkRow icon="devices" color="grey" label={P.sessions.title} value={sessions?.length} onClick={() => open({ name: "sessions" })} />
            <LinkRow icon="tree" color="grey" label={A.welcome} onClick={showWelcome} />
          </Group>
          <Group title={A.help}>
            <LinkRow icon="chat" label={A.support} sub={SUPPORT} onClick={() => openTelegramLink(SUPPORT_LINK)} />
            <LinkRow icon="plane" color="blue" label={A.channel} onClick={() => openTelegramLink("https://t.me/qooduq")} />
          </Group>
          {/* Room for the tab bar */}
          <div className="h-[4.5rem] flex-shrink-0" />
        </Page>
      </main>
      <AnimatePresence>
        {panel && anchor && (
          <SymbolPanel
            key={panel}
            kind={panel}
            anchor={anchor}
            chosen={panel === "badge" ? me.badge : me.emoji}
            onPick={(id) => {
              onClosePanel();
              void change(panel === "emoji" ? { emoji: id } : { badge: id! });
            }}
            onClose={onClosePanel}
          />
        )}
      </AnimatePresence>
    </>
  );
}

/** How far the student is */
function Progress() {
  const { game, navigate } = useProfileApp();
  const { place } = readProgress(game);
  const L = P.learned;
  return (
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
            <Art name={picture} className={`h-10 w-10 ${picture === "flame" && !game.isTodayDone ? "opacity-60 grayscale" : ""}`} />
          </div>
        ))}
      </dl>
      <LinkRow
        icon="flag"
        label={getRegion(place).name}
        sub={L.place}
        onClick={() => navigate("course")}
      />
    </Group>
  );
}

/** A few of the rewards that were won, and the way to all of them */
function Rewards() {
  const { game, open } = useProfileApp();
  const all = listRewards(game.results);
  const won = all.filter(isUnlocked);
  return (
    <Group title={P.awards.title}>
      <button
        type="button"
        onClick={() => open({ name: "awards" })}
        aria-label={`${P.awards.title}: ${won.length} / ${all.length}`}
        className="pf-row !min-h-[5.25rem]"
      >
        <span className="flex min-w-0 flex-1 items-center gap-1">
          {won.length ? (
            won.slice(-4).map(({ id }) => <Art key={id} name={id} className="h-14 w-14 min-w-0 flex-shrink object-contain" />)
          ) : (
            <>
              <Art name={all[0].id} className="h-14 w-14 flex-shrink-0 opacity-45 grayscale" />
              <span className="pf-sub">{P.awards.none}</span>
            </>
          )}
        </span>
        <span className="pf-value">
          {won.length} / {all.length}
        </span>
        <Chevron />
      </button>
    </Group>
  );
}
