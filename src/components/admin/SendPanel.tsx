"use client";

import { useEffect, useRef, useState } from "react";
import { BUTTON_LENGTH, TEXT_LENGTH, toLink, type Reach, type SentBroadcast } from "@/lib/broadcast";
import { isNight } from "@/lib/time";
import { useLoaded, type Say } from "../tg/profile/context";
import { ActionRow, Group, Row, Waiting } from "../tg/profile/parts";
import Question from "../tg/profile/Question";
import { formatMoment, P } from "../tg/profile/texts";
import { Bar, Dots } from "../tg/ui";
import { newRequestId, toMessage, type Send } from "../tg/useApi";
import { FieldRow, Numbers } from "./parts";
import { A } from "./texts";

const S = A.send;
const PATH = "/api/admin/broadcasts";
const KINDS = ["none", "link", "app"] as const;
/** Between two tries if Telegram wants a pause or there is no connection */
const PAUSE_MS = 5000;

interface State {
  reach: Reach;
  broadcasts: SentBroadcast[];
}

/** Sends a message to all students who have not blocked the bot, and shows whom the earlier ones have reached */
export default function SendPanel({ send, say }: { send: Send; say: Say }) {
  const [state, setState] = useState<State | null>(null);
  const [text, setText] = useState("");
  const [kind, setKind] = useState<(typeof KINDS)[number]>("none");
  const [labels, setLabels] = useState<{ link: string; app: string }>(S.labels);
  const [link, setLink] = useState("");
  const [asks, setAsks] = useState(false);
  const [busy, setBusy] = useState<"check" | "try" | "send" | null>(null);
  /** The message in the list whose whole text is shown */
  const [opened, setOpened] = useState<string | null>(null);
  /** Belongs to one message, also if it has to be sent to the server again */
  const requestId = useRef("");
  const { failed, retry } = useLoaded(async () => setState(await send<State>(PATH)));

  // Goes on with a message as long as this page is open. After that the timer of the server does it
  const latest = useRef({ send, say });
  useEffect(() => {
    latest.current = { send, say };
  });
  const running = state?.broadcasts.find((b) => !b.isFinished);
  const runningId = running?.id;
  useEffect(() => {
    if (!runningId) return;
    let isGone = false;
    const goOn = async () => {
      while (!isGone) {
        const next = await latest.current.send<State & { isPaused: boolean }>(`${PATH}/${runningId}`, "POST").catch(() => null);
        if (isGone) return;
        if (next) {
          setState(next);
          const it = next.broadcasts.find((b) => b.id === runningId);
          if (!it || it.isFinished) return latest.current.say(it?.problem ? S.refused(it.problem) : S.done(it?.sent ?? 0), !!it?.problem);
        }
        if (!next || next.isPaused) await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
      }
    };
    void goOn();
    return () => {
      isGone = true;
    };
  }, [runningId]);

  if (!state) return <Waiting failed={failed && P.failed} onRetry={retry} />;
  const { reach, broadcasts } = state;

  const run = async (what: NonNullable<typeof busy>, action: () => Promise<unknown>, done?: string) => {
    setBusy(what);
    try {
      await action();
      if (done) say(done);
    } catch (error) {
      say(toMessage(error), true);
    } finally {
      setBusy(null);
      setAsks(false);
    }
  };

  const check = () =>
    run(
      "check",
      async () => {
        for (let after: string | null = ""; after !== null; ) {
          const answer: { next: string | null; reach: Reach } = await send("/api/admin/reach", "POST", { after });
          after = answer.next;
          setState((old) => old && { ...old, reach: answer.reach });
        }
      },
      S.checked
    );

  const message = { text, button: kind === "none" ? null : labels[kind], link: kind === "link" ? link : null };
  const isLinkWrong = kind === "link" && link.trim() !== "" && !toLink(link);
  const isReady = text.trim() !== "" && (kind === "none" || labels[kind].trim() !== "") && (kind !== "link" || !!toLink(link));

  const start = () =>
    run("send", async () => {
      requestId.current ||= newRequestId();
      setState(await send<State>(PATH, "POST", { ...message, requestId: requestId.current }));
      requestId.current = "";
      setText("");
    });

  const all = running && running.waiting + running.sent + running.blocked + running.closed + running.missed;
  return (
    <>
      <Group title={S.reach} note={S.reachNote(reach.silent)}>
        <Numbers
          numbers={[
            [S.receivers, reach.receivers],
            [S.blocked, reach.blocked],
            [S.closed, reach.closed],
          ]}
        />
        <ActionRow icon="prohibit" label={busy === "check" ? S.checking : S.check} disabled={busy !== null} onClick={check} />
      </Group>

      {running && all ? (
        <Group title={S.message} note={S.sendingNote}>
          <div className="px-4 py-5" role="status">
            <p className="mb-3 font-semibold tabular-nums">{S.sending(all - running.waiting, all)}</p>
            <Bar value={all - running.waiting} max={all} />
          </div>
        </Group>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setAsks(true);
          }}
        >
          <Group title={S.message}>
            <FieldRow label={`${S.text}, ${TEXT_LENGTH - text.length}`}>
              <textarea
                value={text}
                rows={5}
                onChange={(event) => setText(event.target.value)}
                maxLength={TEXT_LENGTH}
                className="block w-full resize-none bg-transparent py-1 outline-none"
              />
            </FieldRow>
          </Group>
          <Group title={S.button} note={S.buttonNotes[kind]}>
            <div role="radiogroup" aria-label={S.button} className="grid grid-cols-3 gap-1.5 p-3">
              {KINDS.map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={kind === option}
                  onClick={() => setKind(option)}
                  className={`min-h-[2.75rem] rounded-xl px-1 text-[0.9375rem] font-medium leading-tight ${kind === option ? "bg-[var(--pf-fill)] text-[color:var(--pf-ink)]" : "bg-[var(--pf-press)]"}`}
                >
                  {S.buttons[option]}
                </button>
              ))}
            </div>
            {kind !== "none" && (
              <FieldRow label={S.label}>
                <input
                  type="text"
                  value={labels[kind]}
                  onChange={(event) => setLabels({ ...labels, [kind]: event.target.value })}
                  maxLength={BUTTON_LENGTH}
                  autoComplete="off"
                  className="w-full bg-transparent py-1 outline-none"
                />
              </FieldRow>
            )}
            {kind === "link" && (
              <FieldRow label={S.link}>
                <input
                  type="text"
                  inputMode="url"
                  value={link}
                  onChange={(event) => setLink(event.target.value)}
                  placeholder={S.linkHint}
                  aria-invalid={isLinkWrong}
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full bg-transparent py-1 outline-none"
                />
              </FieldRow>
            )}
          </Group>
          {isLinkWrong && (
            <p role="alert" className="pf-note -mt-5 mb-7 !text-[color:var(--pf-red)]">
              {S.wrongLink}
            </p>
          )}

          {text.trim() && (
            <section className="pf-section">
              <h2 className="pf-heading">{S.preview}</h2>
              <div className="mx-4 max-w-[20rem]">
                <p className="whitespace-pre-wrap rounded-2xl rounded-bl-md bg-[var(--pf-group)] px-3.5 py-2.5 [overflow-wrap:anywhere]">{text.trim()}</p>
                {message.button?.trim() && (
                  <p className="mt-1.5 truncate rounded-xl bg-[var(--pf-group)] px-3.5 py-2.5 text-center font-medium text-[color:var(--pf-blue)]">
                    {message.button}
                  </p>
                )}
              </div>
            </section>
          )}

          <div className="mx-4 -mt-2 mb-7">
            <button type="submit" disabled={!isReady || busy !== null || reach.receivers === 0} className="pf-main">
              {S.send(reach.receivers)}
            </button>
            <button
              type="button"
              disabled={!isReady || busy !== null}
              onClick={() => run("try", () => send(PATH, "POST", { ...message, isTry: true }), S.tried)}
              className="mt-1 h-12 w-full rounded-full font-semibold text-[color:var(--pf-blue)] disabled:opacity-45"
            >
              {busy === "try" ? <Dots /> : S.try}
            </button>
          </div>
        </form>
      )}

      {broadcasts.length > 0 && (
        <Group title={S.history}>
          {broadcasts.map((b) => (
            <Row
              key={b.id}
              aria-expanded={opened === b.id}
              onClick={() => setOpened(opened === b.id ? null : b.id)}
              label={
                <span className={opened === b.id ? "block whitespace-pre-wrap [overflow-wrap:anywhere]" : "line-clamp-2 whitespace-normal [overflow-wrap:anywhere]"}>
                  {b.text}
                </span>
              }
              sub={
                <>
                  <span className="block font-medium text-[color:var(--pf-text)]">
                    {b.problem
                      ? S.refused(b.problem)
                      : [`${S.arrived}: ${b.sent}`, `${S.blocked}: ${b.blocked}`, `${S.closed}: ${b.closed}`, b.missed > 0 && `${S.missed}: ${b.missed}`]
                          .filter(Boolean)
                          .join(" · ")}
                  </span>
                  {[formatMoment(b.createdAt), b.admin.replace(/\u00a0/g, " "), b.button && (b.link ?? S.buttons.app)].filter(Boolean).join(" · ")}
                </>
              }
            />
          ))}
        </Group>
      )}

      {asks && (
        <Question
          title={S.ask(reach.receivers)}
          text={isNight() ? S.askQuiet : S.askText}
          yes={S.yes}
          isBusy={busy === "send"}
          onYes={start}
          onClose={() => setAsks(false)}
        />
      )}
    </>
  );
}
