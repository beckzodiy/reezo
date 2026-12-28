"use client";

import { useState } from "react";
import Avatar from "@/components/Avatar";
import type { Classmate, ClassState, LinkedClass, RankedClass } from "@/lib/classes";
import { openTelegramLink } from "@/lib/telegramWebApp";
import Bota from "../bota/Bota";
import { useLoaded, useProfileApp } from "../profile/context";
import Page from "../profile/Page";
import { Group, Icon, Row, Tile, Waiting } from "../profile/parts";
import Question from "../profile/Question";
import { P } from "../profile/texts";
import { Dots } from "../ui";
import { toMessage } from "../useApi";
import { C } from "./texts";

const PLAIN = "mt-1 h-12 w-full rounded-full font-semibold text-[var(--pf-blue)]";
/** So many classmates are shown at first */
const FEW = 8;

type Asks = { kind: "leave" } | { kind: "remove"; mate: Classmate } | { kind: "delete"; one: RankedClass };

/** The own class and how it does against the others, or how to found one. `join` is the class of a link that was opened */
export default function ClassScreen({ join }: { join?: string }) {
  const { me, game, load, open, say, setMyClass, study } = useProfileApp();
  const [state, setState] = useState<ClassState | null>(null);
  const [linked, setLinked] = useState<LinkedClass | null>(null);
  const [isGone, setGone] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [asks, setAsks] = useState<Asks | null>(null);
  const [showsAll, setShowsAll] = useState(false);

  const show = (next: ClassState) => {
    setState(next);
    setMyClass(next.mine && { name: next.mine.name, xp: next.mine.xp, members: next.mine.members });
  };
  const { failed, retry } = useLoaded(async () => {
    const reply = await load<ClassState & { linked?: LinkedClass | null }>(`/api/classes${join ? `?join=${encodeURIComponent(join)}` : ""}`);
    show(reply);
    setGone(reply.linked === null);
    if (reply.linked && reply.linked.id !== reply.mine?.id) setLinked(reply.linked);
  });

  const act = async (action: string, body: object, done?: string) => {
    setBusy(action);
    try {
      show(await load<ClassState>("/api/classes", "POST", { action, ...body }));
      if (done) say(done);
      return true;
    } catch (error) {
      say(toMessage(error), true);
      return false;
    } finally {
      setBusy(null);
      setAsks(null);
    }
  };
  const share = async () => {
    setBusy("share");
    try {
      const { link } = await load<{ link: string }>("/api/classes", "POST", { action: "link" });
      openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(C.message(state!.mine!.name))}`);
    } catch (error) {
      say(toMessage(error), true);
    }
    setBusy(null);
  };

  if (!state)
    return (
      <Page title={C.title}>
        <Waiting failed={failed && P.failed} onRetry={retry} />
      </Page>
    );
  const { mine, best, winner, endsIn } = state;

  if (linked)
    return (
      <Page
        key="join"
        title={C.title}
        footer={
          <>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void act("join", { id: linked.id }, C.joined).then((isDone) => isDone && setLinked(null))}
              className="pf-main"
            >
              {busy === "join" ? <Dots /> : C.join}
            </button>
            <button type="button" onClick={() => setLinked(null)} className={PLAIN}>
              {C.later}
            </button>
          </>
        }
      >
        <Head move="hello" title={C.invited(linked.name)} text={C.members(linked.members, linked.xp)} note={mine ? C.leaves(mine.name) : undefined} />
        <Rules />
      </Page>
    );

  const ranking = (
    <Group title={C.best} note={winner ? C.winner(winner.name, winner.xp) : undefined}>
      {best.length === 0 ? (
        <p className="px-4 py-3.5 text-[var(--pf-soft)]">{C.nobody}</p>
      ) : (
        best.map((one) => (
          <Row
            key={one.id}
            lead={<span className="pf-lead text-center font-heading text-lg font-bold tabular-nums">{one.place}</span>}
            label={<span className="[overflow-wrap:anywhere]">{one.name}</span>}
            sub={C.members(one.members, one.xp).split(" · ")[0]}
            className={one.id === mine?.id ? "!bg-tg-gold-tint" : ""}
            // Only admins can do something with the class of somebody else
            onClick={me.isAdmin ? () => setAsks({ kind: "delete", one }) : undefined}
          >
            <span className="flex-shrink-0 font-heading font-bold tabular-nums">{C.xp(one.xp)}</span>
          </Row>
        ))
      )}
    </Group>
  );
  const question = asks && (
    <Question
      {...(asks.kind === "leave"
        ? { title: C.leaveAsk(mine?.name ?? ""), text: C.leaveText, yes: C.leaveYes, onYes: () => void act("leave", {}) }
        : asks.kind === "remove"
          ? { title: C.removeAsk(asks.mate.name), yes: C.removeYes, onYes: () => void act("remove", { publicId: asks.mate.publicId }) }
          : { title: C.deleteAsk(asks.one.name), text: C.deleteText, yes: C.deleteYes, onYes: () => void act("delete", { id: asks.one.id }, C.deleted) })}
      isRisky
      isBusy={busy !== null}
      onClose={() => setAsks(null)}
    />
  );

  if (!mine) {
    const found = () => void act("found", { name }, C.founded).then((isDone) => isDone && setName(""));
    const isFine = name.trim().length >= C.length.min;
    return (
      // With a key of its own each of these pages begins at its top
      <Page key="found" title={C.title}>
        <Head move="strong" title={C.heading} text={isGone ? C.gone : C.text} />
        <Group title={C.name}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (isFine && !busy) found();
            }}
          >
            <label className="pf-row">
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={C.length.max}
                placeholder={C.example}
                aria-label={C.name}
                enterKeyHint="done"
                className="pf-field"
              />
            </label>
            <div className="px-4 pb-4 pt-1">
              <button type="submit" disabled={!isFine || busy !== null} className="pf-main">
                {busy === "found" ? <Dots /> : C.found}
              </button>
            </div>
          </form>
        </Group>
        {ranking}
        <Rules />
        {question}
      </Page>
    );
  }

  const isNew = game.results.lessons === 0;
  const isHead = mine.classmates.some((mate) => mate.isMe && mate.isHead);
  const mates = showsAll ? mine.classmates : mine.classmates.slice(0, FEW);
  const invite = (
    <button type="button" onClick={share} disabled={busy !== null} className={isNew ? PLAIN : "pf-main"}>
      {busy === "share" ? <Dots /> : C.share}
    </button>
  );
  const learn = (
    <button type="button" onClick={study} className={isNew ? "pf-main" : PLAIN}>
      {isNew ? C.first : C.study}
    </button>
  );
  return (
    <Page
      key="mine"
      title={C.title}
      footer={
        <>
          {isNew ? learn : invite}
          {isNew ? invite : learn}
        </>
      }
    >
      <Head move={mine.place === 1 ? "trophy" : "strong"} title={mine.name} text={C.left(endsIn)} />
      <Group>
        <div className="flex items-center gap-3 px-4 py-3.5">
          <Tile icon="flag" color="gold" />
          <span className="min-w-0 flex-1">
            <span className="block font-heading text-xl font-bold leading-tight">{C.xp(mine.xp)}</span>
            <span className="pf-sub">{mine.place === null ? C.missing(mine.learners) : C.members(mine.members, 0).split(" · ")[0]}</span>
          </span>
          {mine.place !== null && <span className="flex-shrink-0 font-heading text-xl font-bold text-tg-gold-text">{C.place(mine.place)}</span>}
        </div>
      </Group>
      <Group title={C.classmates(mine.members)}>
        {mates.map((mate) => (
          <div key={mate.publicId} className="relative">
            <Row
              lead={<Avatar name={mate.name} photoUrl={mate.photoUrl} className="pf-face" />}
              label={mate.isMe ? C.me : mate.name}
              sub={mate.isHead ? C.head : undefined}
              className={isHead ? "!pr-12" : ""}
              onClick={mate.isMe ? undefined : () => open({ name: "student", publicId: mate.publicId })}
            >
              <span className={`flex-shrink-0 font-heading font-bold tabular-nums ${mate.xp > 0 ? "" : "text-[var(--pf-soft)]"}`}>{C.xp(mate.xp)}</span>
            </Row>
            {isHead && !mate.isMe && (
              <button
                type="button"
                aria-label={C.remove(mate.name)}
                onClick={() => setAsks({ kind: "remove", mate })}
                className="absolute inset-y-0 right-0 grid w-12 place-items-center text-[var(--pf-soft)]"
              >
                <Icon name="bold-x" size={16} />
              </button>
            )}
          </div>
        ))}
        {mates.length < mine.classmates.length && (
          <Row label={<span className="font-semibold text-[var(--pf-blue)]">{C.all}</span>} onClick={() => setShowsAll(true)} />
        )}
      </Group>
      {ranking}
      <Rules />
      <Group>
        <Row label={<span className="text-[color:var(--tg-red-text)]">{C.leave}</span>} onClick={() => setAsks({ kind: "leave" })} />
      </Group>
      {question}
    </Page>
  );
}

const Head = ({ move, title, text, note }: { move: Parameters<typeof Bota>[0]["move"]; title: string; text: string; note?: string }) => (
  <div className="flex flex-col items-center px-8 pb-6 text-center">
    <Bota move={move} className="w-[clamp(5rem,16vh,7.5rem)]" />
    <h2 className="mt-3 text-[1.5rem] font-semibold leading-[1.8125rem] tracking-[-0.02em] [overflow-wrap:anywhere]">{title}</h2>
    <p className="mt-1.5 text-[var(--pf-soft)]">{text}</p>
    {note && <p className="mt-2 font-semibold text-tg-clay-text">{note}</p>}
  </div>
);

const Rules = () => (
  <Group title={C.rules}>
    <Row lead={<Tile icon="book-open" color="main" />} label={C.learning} sub={C.learningText} />
    <Row lead={<Tile icon="users" color="blue" />} label={C.start} sub={C.startText} />
    <Row lead={<Tile icon="trophy" color="gold" />} label={C.reward} sub={C.rewardText} />
    <Row lead={<Tile icon="gift" color="clay" />} label={C.friends} sub={C.friendsText} />
    <Row lead={<Tile icon="clock" color="grey" />} label={C.time} />
  </Group>
);
