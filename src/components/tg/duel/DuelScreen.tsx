"use client";

import { useEffect, useRef, useState } from "react";
import Avatar from "@/components/Avatar";
import type { Duel, DuelCall, DuelState, LinkedCall } from "@/lib/duels";
import type { MyProfile } from "@/lib/profile";
import { playEffect } from "@/lib/sound";
import { openTelegramLink } from "@/lib/telegramWebApp";
import Bota from "../bota/Bota";
import { Confetti } from "../player/parts";
import { useClose, useLoaded, useProfileApp } from "../profile/context";
import Page from "../profile/Page";
import { ActionRow, Group, Row, Tile, Waiting } from "../profile/parts";
import Question from "../profile/Question";
import { P } from "../profile/texts";
import { Dots } from "../ui";
import { toMessage } from "../useApi";
import Score, { describe } from "./Score";
import { D } from "./texts";

interface Reply {
  duels: DuelState;
  shields: number;
  call?: LinkedCall;
}

const PLAIN = "mt-1 h-12 w-full rounded-full font-semibold text-[var(--pf-blue)]";

/** The duel with a friend: its score, its result, or how to begin one. `call` is the invitation of a link that was opened */
export default function DuelScreen({ call: linked }: { call?: string }) {
  const { me, game, load, open, say, setDuels, study } = useProfileApp();
  const close = useClose();
  const { data, failed, retry } = useLoaded(async () => {
    const reply = await load<Reply>(`/api/duels${linked ? `?call=${encodeURIComponent(linked)}` : ""}`);
    setDuels(reply);
    return reply;
  });
  /** What the student does at the moment */
  const [busy, setBusy] = useState<string | null>(null);
  /** Stays until the screen is closed, although the server already knows that it was seen */
  const [result, setResult] = useState<Duel | null>(null);
  const [isLinkDone, setLinkDone] = useState(false);
  const [asksToLeave, setAsksToLeave] = useState(false);

  const { duel, calls, sent } = game.duels;
  const ended = duel?.endsIn === null ? duel : null;
  const latest = useRef({ load, setDuels });
  useEffect(() => {
    latest.current = { load, setDuels };
  });
  useEffect(() => {
    if (!ended) return;
    setResult(ended);
    if (ended.hasPrize) playEffect("reward");
    const { load, setDuels } = latest.current;
    load<Reply>("/api/duels", "POST", { action: "seen", id: ended.id }).then(setDuels, () => {}); // then it comes again next time
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended?.id]);

  /** Returns whether it has worked */
  const act = async (name: string, body: object, done?: string) => {
    setBusy(name);
    try {
      setDuels(await load<Reply>("/api/duels", "POST", body));
      if (done) say(done);
      return true;
    } catch (error) {
      say(toMessage(error), true);
      return false;
    } finally {
      setBusy(null);
    }
  };
  const share = async () => {
    setBusy("share");
    try {
      const { link } = await load<{ link: string }>("/api/duels", "POST", { action: "link" });
      openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(D.message)}`);
    } catch (error) {
      say(toMessage(error), true);
    }
    setBusy(null);
  };

  if (duel && !ended) {
    const leave = async () => {
      await act("leave", { action: "leave", id: duel.id }, D.hasLeft);
      setAsksToLeave(false);
    };
    return (
      <Page
        key="running" // so that the next page begins at its top
        title={D.title}
        footer={
          <button type="button" onClick={study} className="pf-main">
            {D.study}
          </button>
        }
      >
        <Head move={duel.mine >= duel.theirs ? "strong" : "streak"} title={describe(duel)} text={D.left(duel.endsIn!)} />
        <Scoreboard me={me} duel={duel} />
        <Rules />
        <Group>
          <ActionRow icon="sign-out" label={D.leave} onClick={() => setAsksToLeave(true)} className="!text-[var(--pf-red)]" />
        </Group>
        {asksToLeave && (
          <Question
            title={D.leaveAsk}
            text={D.leaveText(duel.rival.name)}
            yes={D.leaveYes}
            isRisky
            isBusy={busy === "leave"}
            onYes={leave}
            onClose={() => setAsksToLeave(false)}
          />
        )}
      </Page>
    );
  }

  if (result) {
    const { rival, mine, theirs, hasLeft, hasPrize } = result;
    const isWon = hasLeft || mine > theirs;
    const again = async () => {
      if (await act("again", { action: "call", publicId: rival.publicId }, D.isSent(rival.name))) setResult(null);
    };
    return (
      <Page
        title={D.title}
        isTitleLate // the cup is held up there
        footer={
          <>
            {/* Whoever has left does not want another one, so somebody else is invited */}
            <button type="button" onClick={hasLeft ? share : again} disabled={busy !== null} className="pf-main">
              {busy !== null ? <Dots /> : hasLeft ? D.invite : D.again}
            </button>
            <button type="button" onClick={close} className={PLAIN}>
              {D.close}
            </button>
          </>
        }
      >
        {isWon && <Confetti />}
        <Head
          move={isWon ? "trophy" : mine === theirs ? "ok" : "sad"}
          title={hasLeft ? D.wonAlone(rival.name) : isWon ? D.won : mine === theirs ? D.drawn : D.lost(rival.name)}
          text={hasPrize ? D.got : isWon || mine === theirs ? D.noPrize : D.lostText}
        />
        <Scoreboard me={me} duel={result} />
      </Page>
    );
  }

  // Whoever comes through a link has to see that invitation first
  if (linked && !data)
    return (
      <Page title={D.title}>
        <Waiting failed={failed && P.failed} onRetry={retry} />
      </Page>
    );
  const link = isLinkDone ? undefined : data?.call;
  const shown: DuelCall[] = link?.state === "open" ? [link, ...calls.filter(({ id }) => id !== link.id)] : calls;

  return (
    <Page
      title={D.title}
      footer={
        shown.length === 0 && (
          <>
            <button type="button" onClick={share} disabled={busy !== null} className="pf-main">
              {busy === "share" ? <Dots /> : D.invite}
            </button>
            <button type="button" onClick={() => open({ name: "find" })} className={PLAIN}>
              {D.find}
            </button>
          </>
        )
      }
    >
      <Head move={shown.length > 0 ? "hello" : "strong"} title={D.heading} text={link?.state === "gone" ? D.gone(link.rival?.name) : D.text} />
      {shown.length > 0 && (
        <Group title={D.calls}>
          {shown.map(({ id, rival }) => (
            <div key={id} className="px-4 py-3.5">
              <button type="button" onClick={() => open({ name: "student", publicId: rival.publicId })} className="flex w-full items-center gap-3 text-left">
                <Avatar name={rival.name} photoUrl={rival.photoUrl} className="pf-face" />
                <span className="min-w-0 flex-1 font-semibold [overflow-wrap:anywhere]">{D.called(rival.name)}</span>
              </button>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void act(id, { action: "close", id }).then((isDone) => isDone && link?.state === "open" && link.id === id && setLinkDone(true))}
                  className="h-12 flex-1 rounded-full bg-[var(--tg-soft)] font-semibold"
                >
                  {D.decline}
                </button>
                <button type="button" disabled={busy !== null} onClick={() => void act(id, { action: "accept", id }, D.started)} className="pf-main !w-auto flex-[1.4]">
                  {busy === id ? <Dots /> : D.accept}
                </button>
              </div>
            </div>
          ))}
        </Group>
      )}
      {sent && (
        <Group title={D.sent}>
          <Row lead={<Avatar name={sent.rival.name} photoUrl={sent.rival.photoUrl} className="pf-face" />} label={D.waits(sent.rival.name)}>
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void act("back", { action: "close", id: sent.id })}
              className="min-h-11 flex-shrink-0 text-sm font-semibold text-[var(--pf-blue)]"
            >
              {D.takeBack}
            </button>
          </Row>
        </Group>
      )}
      <Rules />
    </Page>
  );
}

const Scoreboard = ({ me, duel }: { me: MyProfile; duel: Duel }) => (
  <Group>
    <div className="tg-duel-big px-4 py-5">
      <Score me={me} duel={duel} />
    </div>
  </Group>
);

const Head = ({ move, title, text }: { move: Parameters<typeof Bota>[0]["move"]; title: string; text: string }) => (
  <div className="flex flex-col items-center px-8 pb-6 text-center">
    <Bota move={move} className="w-[clamp(5rem,16vh,7.5rem)]" />
    <h2 className="mt-3 text-[1.5rem] font-semibold leading-[1.8125rem] tracking-[-0.02em] [overflow-wrap:anywhere]">{title}</h2>
    <p className="mt-1.5 text-[var(--pf-soft)]">{text}</p>
  </div>
);

const Rules = () => (
  <Group title={D.rules}>
    <Row lead={<Tile icon="book-open" color="main" />} label={D.learning} sub={D.learningText} />
    <Row lead={<Tile icon="shield-check" color="gold" />} label={D.reward} sub={D.rewardText} />
    <Row lead={<Tile icon="clock" color="blue" />} label={D.time} sub={D.timeText} />
  </Group>
);
