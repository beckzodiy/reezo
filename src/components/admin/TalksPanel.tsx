"use client";

import { useState } from "react";
import type { TalkMessage, TalkReport } from "@/lib/talk";
import type { getTalkReports } from "@/lib/talkStore";
import { useBackButton } from "@/lib/telegramWebApp";
import Messages from "../tg/native/Messages";
import { TALK } from "../tg/native/texts";
import { useLoaded, type Say } from "../tg/profile/context";
import { Chevron, Group, Row, Waiting } from "../tg/profile/parts";
import { formatMoment, P } from "../tg/profile/texts";
import Sheet from "../tg/Sheet";
import { Dots } from "../tg/ui";
import { toMessage, type Send } from "../tg/useApi";
import { A } from "./texts";

const T = A.talks;
const PATH = "/api/admin/talks";
type State = Awaited<ReturnType<typeof getTalkReports>>;

const toState = ({ closedAt, reportedBy }: TalkReport) => (closedAt === null ? null : reportedBy ? T.reported[reportedBy] : T.closed);

/** The native speakers and what they and the students write. Admins read it, because most students are children */
export default function TalksPanel({ send, say }: { send: Send; say: Say }) {
  const [state, setState] = useState<State | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const { failed, retry } = useLoaded(async () => setState(await send<State>(PATH)));
  if (!state) return <Waiting failed={failed && P.failed} onRetry={retry} />;

  const talk = state.talks.find(({ id }) => id === chosen);
  return (
    <>
      <Group title={T.speakers} note={T.speakersNote}>
        {state.speakers.length > 0 &&
          state.speakers.map(({ id, name, voice, about, talks }) => (
            <Row key={id} label={name.replace(/\u00a0/g, " ")} sub={[T.speakerVoices[voice], about].filter(Boolean).join(" · ")}>
              <span className="pf-value">{T.count(talks)}</span>
            </Row>
          ))}
      </Group>
      <Group title={T.last} note={state.talks.length ? undefined : T.none}>
        {state.talks.length > 0 &&
          state.talks.map((one) => (
            <Row
              key={one.id}
              label={`${one.student.replace(/\u00a0/g, " ")} – ${one.speaker.replace(/\u00a0/g, " ")}`}
              sub={
                <>
                  {formatMoment(one.lastAt)}
                  {toState(one) && <span className="text-[var(--pf-red)]"> · {toState(one)}</span>}
                </>
              }
              onClick={() => setChosen(one.id)}
            >
              <Chevron />
            </Row>
          ))}
      </Group>
      {talk && <Reader key={talk.id} talk={talk} send={send} say={say} onChange={setState} onClose={() => setChosen(null)} />}
    </>
  );
}

/** The messages of one talk. The student is on the left */
function Reader({ talk, send, say, onChange, onClose }: { talk: TalkReport; send: Send; say: Say; onChange: (state: State) => void; onClose: () => void }) {
  useBackButton(onClose);
  const [messages, setMessages] = useState<TalkMessage[]>([]);
  const [hasMore, setMore] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const load = async (before?: number) => {
    const page = await send<{ messages: TalkMessage[]; hasMore: boolean }>(`${PATH}?id=${talk.id}${before ? `&before=${before}` : ""}`);
    setMessages((old) => [...page.messages, ...old]);
    setMore(page.hasMore);
    return true;
  };
  const { data, failed, retry } = useLoaded(() => load());
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    await action().catch((error) => say(toMessage(error), true));
    setBusy(false);
  };
  const isClosed = talk.closedAt !== null;
  return (
    <Sheet label={T.read} onClose={onClose}>
      <h2 className="font-heading text-lg font-bold [overflow-wrap:anywhere]">
        {talk.student.replace(/\u00a0/g, " ")} – {talk.speaker.replace(/\u00a0/g, " ")}
      </h2>
      {toState(talk) && <p className="mt-1 text-sm text-[var(--pf-red)]">{toState(talk)}</p>}
      {!data ? (
        <Waiting failed={failed && P.failed} onRetry={retry} />
      ) : (
        // Upside down, so that it begins at the newest message
        <div className="mt-3 flex max-h-[50vh] flex-col-reverse overflow-y-auto overscroll-contain rounded-2xl bg-[var(--tg-page)] p-3 text-left">
          <div>
            {hasMore && (
              <button type="button" disabled={isBusy} onClick={() => void run(async () => void (await load(messages[0].id)))} className="mx-auto block min-h-11 text-sm font-semibold text-[var(--pf-blue)]">
                {TALK.student.earlier}
              </button>
            )}
            <Messages messages={messages} mine="speaker" language="student" load={send} onLost={() => say(TALK.student.lost, true)} />
          </div>
        </div>
      )}
      <button
        type="button"
        disabled={isBusy}
        onClick={() =>
          void run(async () => {
            onChange(await send<State>(PATH, "PUT", { id: talk.id, isClosed: !isClosed }));
            say(isClosed ? T.isOpenAgain : T.isClosedNow);
          })
        }
        className={`pf-main mt-4 ${isClosed ? "" : "!bg-[#c2362e] !text-white !shadow-none"}`}
      >
        {isBusy ? <Dots /> : isClosed ? T.openAgain : T.close}
      </button>
    </Sheet>
  );
}
