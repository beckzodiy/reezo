"use client";

// The small screens with settings

import { useState, type ReactNode } from "react";
import { changeDeviceSettings, useDeviceSettings, type DeviceSettings } from "@/lib/deviceSettings";
import { vibrate } from "@/lib/haptics";
import type { Session } from "@/lib/sessions";
import { playEffect } from "@/lib/sound";
import { allowMessages } from "@/lib/telegramWebApp";
import { GOALS, XP } from "@/lib/xp";
import Bota from "../bota/Bota";
import { toMessage } from "../useApi";
import { useLoaded, useProfileApp } from "./context";
import Page from "./Page";
import { Chevron, Group, Icon, Row, SwitchRow, Tile, Waiting } from "./parts";
import { formatMoment, P } from "./texts";

export function SessionsScreen() {
  const { sessions, loadSessions, endOtherSessions } = useProfileApp();
  const { failed, retry } = useLoaded(loadSessions);
  const [current, ...others] = sessions ?? [];
  const S = P.sessions;
  return (
    <Page title={S.title}>
      {!current ? (
        <Waiting failed={failed && P.failed} onRetry={retry} />
      ) : (
        <>
          <Group title={S.current} note={others.length > 0 ? S.endNote : undefined}>
            <Device session={current} />
            {others.length > 0 && (
              <Row
                lead={
                  <span className="pf-lead">
                    <Icon name="line-sign-out" size={24} />
                  </span>
                }
                label={S.endOthers}
                onClick={endOtherSessions}
                className="text-[var(--pf-red)]"
              />
            )}
          </Group>
          {others.length > 0 && (
            <Group title={S.others}>
              {others.map((session, i) => (
                <Device key={i} session={session} />
              ))}
            </Group>
          )}
        </>
      )}
    </Page>
  );
}

const Device = ({ session: { device, inTelegram, lastSeen, isCurrent } }: { session: Session }) => (
  <Row
    lead={/Windows|Mac|Linux/.test(device) ? <Tile icon="desktop" color="blue" /> : <Tile icon="mobile" color="green" />}
    label={device}
    sub={`${inTelegram ? P.sessions.inTelegram : P.sessions.onWeb}, ${isCurrent ? P.sessions.online : formatMoment(lastSeen).toLowerCase()}`}
  />
);

export function GoalScreen() {
  const { me, change } = useProfileApp();
  const G = P.goal;
  /** What brings about that much XP */
  const describe = (goal: number) => {
    const missions = Math.max(1, Math.floor(goal / XP.course));
    return G.tasks(missions, Math.max(0, Math.ceil((goal - missions * XP.course) / XP.listening)));
  };
  return (
    <Page title={G.title}>
      <Group note={G.note}>
        <div role="radiogroup" aria-label={G.title}>
          {GOALS.map((goal) => (
            <Row
              key={goal}
              role="radio"
              aria-checked={me.goal === goal}
              label={G.names[goal]}
              sub={describe(goal)}
              onClick={() => change({ goal })}
            >
              <span className="pf-value">{goal} XP</span>
              <span className="h-6 w-6 text-[var(--pf-blue)]">{me.goal === goal && <Icon name="check-circle" size={24} />}</span>
            </Row>
          ))}
        </div>
      </Group>
    </Page>
  );
}

export function RemindersScreen() {
  const { me, change, load, say } = useProfileApp();
  const R = P.reminders;
  const [samples, setSamples] = useState(0);
  const [isSending, setSending] = useState(false);

  const turn = async (isOn: boolean) => {
    if (isOn && !(await allowMessages())) return say(R.refused, true);
    await change({ reminders: isOn });
  };
  const sendSample = async () => {
    setSending(true);
    try {
      await load("/api/admin/reminders", "POST", { number: samples });
      setSamples(samples + 1);
      say(R.sent);
    } catch (error) {
      say(toMessage(error), true);
    }
    setSending(false);
  };
  return (
    <Page title={R.title}>
      <Bota move={me.reminders ? "hello" : "sleep"} className="mx-auto mt-10 w-28" />
      <Group note={R.note}>
        <SwitchRow label={R.label} sub={R.sub} isOn={me.reminders} onChange={turn} />
      </Group>
      {me.isAdmin && (
        <Group title={R.samples} note={R.sampleNote}>
          <Row
            lead={
              <span className="pf-lead text-[var(--pf-blue)]">
                <Icon name="plane" size={24} />
              </span>
            }
            label={R.sample}
            disabled={isSending}
            onClick={sendSample}
            className="text-[var(--pf-blue)]"
          />
        </Group>
      )}
    </Page>
  );
}

export function PrivacyScreen() {
  const { me, game, change, open } = useProfileApp();
  const V = P.privacy;
  const rows = [
    { key: "showPhoto", label: V.photo },
    { key: "showAwards", label: V.awards },
    ...(game.hasThings ? [{ key: "showThings", label: V.things } as const] : []),
  ] as const;
  return (
    <Page title={V.title}>
      <Group title={V.whoSees} note={V.seeNote}>
        {rows.map(({ key, label }) => (
          <Row key={key} label={label} onClick={() => change({ [key]: !me[key] })}>
            <span className="text-[var(--pf-blue)]">{me[key] ? V.everybody : V.nobody}</span>
          </Row>
        ))}
        <Row label={V.telegram} onClick={() => open({ name: "mine" })}>
          <span className="text-[var(--pf-blue)]">{me.showTelegram && me.telegram ? V.everybody : V.nobody}</span>
          <Chevron />
        </Row>
        <Row label={V.phone}>
          <span className="pf-value">{V.onlyMe}</span>
        </Row>
      </Group>
      <Group title={V.security} note={V.securityNote} />
    </Page>
  );
}

export function SoundScreen() {
  const { sound, vibration } = useDeviceSettings();
  const S = P.sound;
  return (
    <Page title={S.title}>
      <Group note={S.note}>
        <SwitchRow
          label={S.sound}
          sub={S.soundText}
          isOn={sound}
          onChange={(isOn) => {
            changeDeviceSettings({ sound: isOn });
            playEffect("right"); // so that it is heard what was switched on
          }}
        />
        <SwitchRow
          label={S.vibration}
          sub={S.vibrationText}
          isOn={vibration}
          onChange={(isOn) => {
            changeDeviceSettings({ vibration: isOn });
            vibrate("light"); // so that it is felt what was switched on
          }}
        />
      </Group>
    </Page>
  );
}

// The same as in globals.css, because both have to be seen at once
const LIGHT = { page: "#f3f7f6", card: "#d3e0df", name: "#16323a", photo: "#0b7a80" };
const DARK = { page: "#0d1b22", card: "#29424c", name: "#eef6f7", photo: "#2fb3b3" };
type Colors = typeof LIGHT;
const half = (key: keyof Colors) => `linear-gradient(90deg, ${LIGHT[key]} 50%, ${DARK[key]} 50%)`;

const THEMES: Record<DeviceSettings["theme"], Colors> = {
  auto: { page: half("page"), card: half("card"), name: half("name"), photo: "#1f9a9b" },
  light: LIGHT,
  dark: DARK,
};

export function ThemeScreen() {
  const { theme } = useDeviceSettings();
  return (
    <Page title={P.theme.title}>
      <Group note={P.theme.note}>
        <div role="radiogroup" aria-label={P.theme.title} className="grid grid-cols-3 px-2 pb-2.5 pt-5">
          {(["light", "dark", "auto"] as const).map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={theme === id}
              onClick={() => changeDeviceSettings({ theme: id })}
              className="grid justify-items-center gap-2.5 rounded-2xl pb-2 text-[0.9375rem]"
            >
              <SmallPhone colors={THEMES[id]} />
              {P.theme[id]}
              <span className="grid h-6 w-6 place-items-center text-[var(--pf-blue)]">{theme === id && <Icon name="check-circle" size={24} />}</span>
            </button>
          ))}
        </div>
      </Group>
    </Page>
  );
}

/** A tiny drawing of the profile in the colors of a theme */
function SmallPhone({ colors }: { colors: Colors }) {
  const part = (className: string, background: string): ReactNode => <span className={className} style={{ background }} />;
  return (
    <span
      aria-hidden
      className="grid h-[8.125rem] w-[4.625rem] content-start justify-items-center gap-[5px] rounded-2xl px-2 pt-4 shadow-[0_0_0_1px_var(--pf-line)]"
      style={{ background: colors.page }}
    >
      {part("h-6 w-6 rounded-full", colors.photo)}
      {part("mb-1 h-[5px] w-[1.875rem] rounded-full", colors.name)}
      {part("h-6 w-full rounded-lg", colors.card)}
      {part("h-6 w-full rounded-lg", colors.card)}
    </span>
  );
}
