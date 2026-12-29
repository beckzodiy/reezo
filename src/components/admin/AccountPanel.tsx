"use client";

import { useState } from "react";
import Avatar from "@/components/Avatar";
import type { AccountDetails } from "@/lib/admin";
import { GIFT_DAYS, GIFT_MESSAGE_LENGTH, GIVER_LENGTH } from "@/lib/premium";
import { useLoaded, type Say } from "../tg/profile/context";
import { ActionRow, Badge, Group, Row, SwitchRow, Waiting } from "../tg/profile/parts";
import Question from "../tg/profile/Question";
import { formatDate, formatMoment, formatNames, formatPhone } from "../tg/profile/texts";
import { Dots } from "../tg/ui";
import { newRequestId, toMessage, type Send } from "../tg/useApi";
import { FieldRow, Numbers, RemoveButton } from "./parts";
import TalkerGroup from "./TalkerGroup";
import { A } from "./texts";

const T = A.account;
type Asked = { title: string; text?: string; yes: string; isRisky?: boolean; run: () => Promise<void> };

/** Everything about one account, and what an admin can do with it. Used by the Mini App and by the page /admin. */
export default function AccountPanel({ id, giver, send, say }: { id: string; /** Who gives Premium, unless the admin writes something else */ giver: string; send: Send; say: Say }) {
  const path = `/api/admin/users/${encodeURIComponent(id)}`;
  // Every change loads it again, so what is shown is always what the server has
  const [details, setDetails] = useState<AccountDetails | null>(null);
  const reload = async () => setDetails(await send<AccountDetails>(path));
  const { failed, retry } = useLoaded(reload);
  const [asked, setAsked] = useState<Asked | null>(null);
  const [isBusy, setBusy] = useState(false);
  const [isGiving, setGiving] = useState(false);
  if (!details) return <Waiting failed={failed && T.failed} onRetry={retry} />;

  /** Sends a change, shows the new state and says that it is done */
  const change = async (request: () => Promise<unknown>, done?: string) => {
    setBusy(true);
    try {
      await request();
      await reload();
      if (done) say(done);
      return true;
    } catch (error) {
      say(toMessage(error), true);
      return false;
    } finally {
      setBusy(false);
      setAsked(null);
    }
  };

  const { account, numbers, premium, level, friends, inviter, mockBan, talker, canManage, canAppoint, canAppointSpeaker } = details;
  const name = account.name.replace(/\u00a0/g, " ");
  const until = premium && formatDate(premium.until);
  const handle = account.notes.match(/^Telegram: (@\w+)$/)?.[1];

  const switchPremium = () => {
    if (!premium) return setGiving(!isGiving);
    if (!premium.giver) return say(A.premium.staysPaid);
    setAsked({
      title: A.premium.endAsk,
      text: premium.isPaid ? A.premium.staysPaid : A.premium.endText,
      yes: A.premium.endYes,
      isRisky: true,
      run: async () => void (await change(() => send(`${path}/premium`, "DELETE"), A.premium.ended)),
    });
  };

  return (
    <>
      <header className="flex flex-col items-center px-6 pb-6 pt-1 text-center">
        <Avatar name={name} photoUrl={account.photoUrl} className="h-20 w-20 text-3xl" />
        <h2 className="mt-2 flex max-w-full items-center gap-1.5 text-2xl font-semibold leading-8">
          <span className="truncate">{name}</span>
          {premium && <Badge id="seal-check" size={24} />}
        </h2>
        <p className="text-[var(--pf-soft)] [overflow-wrap:anywhere]">
          {[formatNames(account.usernames.map((u) => u.name)), account.isOwner ? A.owner : A.roles[account.role], account.status === "blocked" && A.blocked]
            .filter(Boolean)
            .join(" · ") || account.course}
        </p>
      </header>

      <Group title={A.premium.title}>
        <SwitchRow
          label={A.premium.title}
          sub={
            !premium
              ? isGiving
                ? A.premium.fill
                : A.premium.off
              : premium.giver
                ? (premium.isPaid ? A.premium.both : A.premium.given)(premium.giver, until!)
                : A.premium.paid(until!)
          }
          isOn={premium !== null || isGiving}
          onChange={switchPremium}
        />
        {premium && !isGiving && <ActionRow icon="seal-check" label={A.premium.more} onClick={() => setGiving(true)} />}
      </Group>
      {isGiving && (
        <GiftForm
          giver={giver}
          isBusy={isBusy}
          onGive={async (gift) => {
            if (await change(() => send(`${path}/premium`, "POST", gift), A.premium.done)) setGiving(false);
          }}
        />
      )}

      {mockBan && (
        <Group title={T.mock.title}>
          <Row label={mockBan.until > Date.now() ? T.mock.banned(formatDate(new Date(mockBan.until).toISOString())) : T.mock.over} sub={T.mock.leaves(mockBan.leaves)} />
          <ActionRow
            icon="trash"
            label={T.mock.forgive}
            onClick={() =>
              setAsked({
                title: T.mock.ask,
                text: T.mock.askText,
                yes: T.mock.yes,
                run: async () => void (await change(() => send(`${path}/mock`, "DELETE"), T.mock.done)),
              })
            }
          />
        </Group>
      )}

      <Group title={T.numbers}>
        <Numbers
          numbers={[
            [T.xp, numbers.xp],
            [T.weekXp, numbers.weekXp],
            [T.streak, numbers.streak],
            [T.lessons, numbers.lessons],
            [T.exercises, numbers.exercises],
            [T.practice, numbers.practice],
            [T.shields, numbers.shields],
          ]}
        />
      </Group>

      <Group title={T.details}>
        <Fact label={T.lastSeen}>{account.lastSeen ? formatMoment(account.lastSeen) : account.lastLogin ? formatDate(account.lastLogin) : A.never}</Fact>
        <Fact label={T.createdAt}>{formatDate(account.createdAt)}</Fact>
        <Fact label={T.best}>{T.days(numbers.bestStreak)}</Fact>
        {level && <Fact label={T.level}>{level}</Fact>}
        {friends > 0 && <Fact label={T.friends}>{String(friends)}</Fact>}
        {inviter && <Fact label={T.inviter}>{inviter.replace(/\u00a0/g, " ")}</Fact>}
        {account.phone && <Fact label={T.phone}>{formatPhone(account.phone)}</Fact>}
        {handle && <Fact label={T.telegram}>{handle}</Fact>}
        {!account.id.startsWith("tg-") && <Fact label={T.login}>{account.username}</Fact>}
        <Fact label={T.course}>{account.course}</Fact>
        {account.bio && <Row label={T.bio} sub={account.bio} />}
      </Group>

      {account.usernames.length > 0 && (
        <Group title={T.usernames}>
          {account.usernames.map(({ name: username, kind, isMain }) => (
            <Row key={username} label={`@${username}`} sub={`${T.kinds[kind]}${isMain && account.usernames.length > 1 ? `, ${T.main}` : ""}`}>
              {canManage && (
                <RemoveButton
                  label={A.names.remove(username)}
                  onClick={() =>
                    setAsked({
                      title: T.removeName(username),
                      yes: T.removeYes,
                      isRisky: true,
                      run: async () => void (await change(() => send(`/api/admin/usernames/${username}`, "DELETE"), T.removedName)),
                    })
                  }
                />
              )}
            </Row>
          ))}
        </Group>
      )}

      <TalkerGroup
        talker={talker}
        canManage={canManage}
        canAppoint={canAppointSpeaker}
        isBusy={isBusy}
        onSave={(next, done) => change(() => send(`${path}/talker`, "PUT", next), done)}
        onDismiss={() =>
          setAsked({
            title: A.talks.dismissAsk(name),
            text: A.talks.dismissText,
            yes: T.dismissYes,
            isRisky: true,
            run: async () => void (await change(() => send(`${path}/talker`, "PUT", { ...talker, isSpeaker: false }), A.talks.dismissed)),
          })
        }
      />

      {canManage || canAppoint ? (
        <Group title={T.manage}>
          {canManage && (
            <SwitchRow
              label={T.access}
              sub={T.accessText}
              isOn={account.status === "active"}
              onChange={(isOn) => change(() => send(path, "PUT", { status: isOn ? "active" : "blocked" }))}
            />
          )}
          {canAppoint && (
            <SwitchRow
              label={T.isAdmin}
              sub={T.isAdminText}
              isOn={account.role === "admin"}
              onChange={(isOn) =>
                setAsked({
                  title: (isOn ? T.appointAsk : T.dismissAsk)(name),
                  text: isOn ? T.appointText : undefined,
                  yes: isOn ? T.appointYes : T.dismissYes,
                  isRisky: true,
                  run: async () => void (await change(() => send(path, "PUT", { role: isOn ? "admin" : "student" }), isOn ? T.appointed : T.dismissed)),
                })
              }
            />
          )}
          {/* An admin can make tests anyway */}
          {canAppoint && account.role !== "admin" && (
            <SwitchRow
              label={T.teacher.label}
              sub={T.teacher.text}
              isOn={account.role === "teacher"}
              onChange={(isOn) =>
                setAsked({
                  title: (isOn ? T.teacher.ask : T.teacher.endAsk)(name),
                  text: isOn ? T.teacher.askText : T.teacher.endText,
                  yes: isOn ? T.teacher.yes : T.dismissYes,
                  run: async () =>
                    void (await change(() => send(path, "PUT", { role: isOn ? "teacher" : "student" }), isOn ? T.teacher.done : T.dismissed)),
                })
              }
            />
          )}
          {(account.hasOwnPhoto || account.bio) && (
            <ActionRow
              icon="trash"
              label={T.clear}
              className="!text-[var(--pf-red)]"
              onClick={() =>
                setAsked({ title: T.clearAsk, yes: T.clearYes, isRisky: true, run: async () => void (await change(() => send(`${path}/profile`, "DELETE"), T.cleared)) })
              }
            />
          )}
        </Group>
      ) : (
        <Group note={T.adminNote} />
      )}

      {asked && <Question {...asked} isBusy={isBusy} onYes={asked.run} onClose={() => setAsked(null)} />}
    </>
  );
}

const Fact = ({ label, children }: { label: string; children: string }) => (
  <Row label={label}>
    <span className="pf-value !whitespace-normal text-right [overflow-wrap:anywhere]">{children}</span>
  </Row>
);

/** Who gives Premium, for how long, and a few words to the student */
function GiftForm({ giver: usual, isBusy, onGive }: { giver: string; isBusy: boolean; onGive: (gift: object) => Promise<void> }) {
  const G = A.premium;
  const [giver, setGiver] = useState(usual);
  const [message, setMessage] = useState("");
  const [days, setDays] = useState<(typeof GIFT_DAYS)[number]>(30);
  // Trying again after an error does not give it twice
  const [requestId] = useState(newRequestId);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onGive({ giver, message, days, requestId });
      }}
    >
      <Group title={G.form} note={G.note}>
        <FieldRow label={G.giver}>
          <input type="text" value={giver} onChange={(event) => setGiver(event.target.value)} maxLength={GIVER_LENGTH} autoComplete="off" required className="w-full bg-transparent py-1 outline-none" />
        </FieldRow>
        <FieldRow label={`${G.message}, ${GIFT_MESSAGE_LENGTH - message.length}`}>
          <textarea
            value={message}
            rows={2}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={GIFT_MESSAGE_LENGTH}
            className="w-full resize-none bg-transparent py-1 outline-none"
          />
        </FieldRow>
        <div role="radiogroup" aria-label={G.period} className="grid grid-cols-4 gap-1.5 p-3">
          {GIFT_DAYS.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={days === option}
              onClick={() => setDays(option)}
              className={`min-h-[2.75rem] rounded-xl px-1 text-[0.9375rem] font-medium leading-tight ${days === option ? "bg-[var(--pf-fill)] text-[color:var(--pf-ink)]" : "bg-[var(--pf-press)]"}`}
            >
              {G.periods[option]}
            </button>
          ))}
        </div>
      </Group>
      <div className="mx-4 -mt-2 mb-7">
        <button type="submit" disabled={isBusy || !giver.trim()} className="pf-main">
          {isBusy ? <Dots /> : G.give}
        </button>
      </div>
    </form>
  );
}
