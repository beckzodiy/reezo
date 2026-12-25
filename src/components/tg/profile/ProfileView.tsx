"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { A as ADMIN } from "@/components/admin/texts";
import { useDeviceSettings } from "@/lib/deviceSettings";
import { openTelegramLink, useSwipeLock } from "@/lib/telegramWebApp";
import { useProfileApp, type PanelKind } from "./context";
import Page from "./Page";
import { ActionRow, Badge, GlassButton, Group, LinkRow } from "./parts";
import ProfileHeader from "./ProfileHeader";
import SymbolPanel from "./SymbolPanel";
import { formatPhone, P } from "./texts";

/** The profile tab. Everything on it opens a screen, the floating panel or a sheet. */
export default function ProfileView({ panel, onClosePanel }: { panel: PanelKind | null; onClosePanel: () => void }) {
  const { me, isPremium, game, sessions, change, open, openPanel, choosePhoto, showWelcome, loadSessions } = useProfileApp();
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
          left={<GlassButton icon="qr" aria-label={P.qr.title} onClick={() => open({ name: "qr" })} />}
          right={
            <div className="flex gap-2">
              <GlassButton icon="search" aria-label={P.search} onClick={() => open({ name: "search" })} />
              <GlassButton icon="pencil" aria-label={P.edit} onClick={() => open({ name: "edit" })} />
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
          <Group>
            <ActionRow icon="smiley" label={isPremium && me.emoji ? A.changeEmoji : A.setEmoji} isLocked={!isPremium} onClick={() => openPanel("emoji")} />
            <ActionRow icon="palette" label={A.look} isLocked={!isPremium} onClick={() => open({ name: isPremium ? "look" : "premium" })} />
            <ActionRow icon="camera" label={me.photoUrl ? A.changePhoto : A.setPhoto} onClick={choosePhoto} />
            <ActionRow icon="seal-check" label={A.badge} isLocked={!isPremium} onClick={() => openPanel("badge")} />
          </Group>
          <Group>
            <LinkRow icon="user" color="sky" label={P.mine.title} onClick={() => open({ name: "mine" })} />
            <LinkRow icon="at" label={P.usernames.title} value={me.usernames.length === 0 ? P.usernames.choose : me.usernames.length > 1 ? me.usernames.length : undefined} onClick={() => open({ name: "usernames" })} />
            <LinkRow icon="target" color="green" label={P.goal.title} value={`${me.goal} XP`} onClick={() => open({ name: "goal" })} />
            <LinkRow icon="bell" color="orange" label={P.reminders.title} value={me.reminders ? undefined : P.reminders.off} onClick={() => open({ name: "reminders" })} />
          </Group>
          {me.isAdmin && (
            <Group>
              <LinkRow icon="shield-star" color="dark" label={ADMIN.title} onClick={() => open({ name: "admin" })} />
            </Group>
          )}
          <Group>
            <LinkRow icon="seal-check" label={P.premium.title} onClick={() => open({ name: "premium" })} />
            <LinkRow icon="wallet" color="teal" label={P.wallet.title} value={game.coins.toLocaleString("ru-RU")} onClick={() => open({ name: "coins" })} />
            <LinkRow icon="trophy" color="orange" label={P.awards.title} onClick={() => open({ name: "awards" })} />
            <LinkRow icon="gift" color="pink" label={P.things.title} onClick={() => open({ name: "things" })} />
          </Group>
          <Group>
            <LinkRow icon="devices" color="green" label={P.sessions.title} value={sessions?.length} onClick={() => open({ name: "sessions" })} />
            <LinkRow icon="lock" color="grey" label={P.privacy.title} onClick={() => open({ name: "privacy" })} />
            <LinkRow icon="speaker" color="red" label={P.sound.title} onClick={() => open({ name: "sound" })} />
            <LinkRow icon="circle-half" color="dark" label={P.theme.title} value={P.theme[theme]} onClick={() => open({ name: "theme" })} />
          </Group>
          <Group>
            <LinkRow icon="tree" color="green" label={A.welcome} onClick={showWelcome} />
            <LinkRow icon="plane" color="sky" label={A.channel} onClick={() => openTelegramLink("https://t.me/qooduq")} />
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
