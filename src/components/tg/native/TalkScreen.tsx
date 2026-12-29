"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Flag, Mic, Trash2 } from "lucide-react";
import Avatar from "@/components/Avatar";
import { vibrate } from "@/lib/haptics";
import { TEXT_LENGTH, type Obstacle, type Partner, type Side, type Talk, type TalkMessage } from "@/lib/talk";
import { toBase64 } from "../mock/microphone";
import { useClose, useIsTop, useProfileApp } from "../profile/context";
import { HeadButton, Waiting } from "../profile/parts";
import Question from "../profile/Question";
import { P } from "../profile/texts";
import { Dots } from "../ui";
import { newRequestId, toMessage } from "../useApi";
import { useKeyboard } from "../useKeyboard";
import Messages, { type Sending } from "./Messages";
import { TALK } from "./texts";
import { useVoiceNote } from "./useVoiceNote";

const MINUTE = 60_000;
/** How long to wait before asking for new messages again. The longer nothing was written, the more seldom */
const pauseAfter = (quiet: number) => (quiet < MINUTE ? 4000 : quiet < 5 * MINUTE ? 8000 : 15_000);
/** Lines that the field grows to */
const MOST_HEIGHT = 112;

const join = (old: TalkMessage[], more: TalkMessage[]) =>
  Array.from(new Map([...old, ...more].map((message) => [message.id, message])).values()).sort((a, b) => a.id - b.id);

/** A talk between a student and a native speaker, with text and voice */
export default function TalkScreen({ id, partner, side }: { id: string; partner: Partner; side: Side }) {
  const T = TALK[side];
  const { load, say, open } = useProfileApp();
  const close = useClose();
  const isTop = useIsTop();
  const keyboard = useKeyboard();
  const path = `/api/talks/${id}`;

  const [messages, setMessages] = useState<TalkMessage[] | null>(null);
  const [isFailed, setFailed] = useState(false);
  const [hasMore, setMore] = useState(false);
  const [isLoadingMore, setLoadingMore] = useState(false);
  const [obstacle, setObstacle] = useState<Obstacle | null>(null);
  const [sending, setSending] = useState<Sending[]>([]);
  const [text, setText] = useState("");
  const [asks, setAsks] = useState(false);
  const [isReporting, setReporting] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);

  /** The last message that the server has told of when asked. Own ones don't count, because another one may have come just before */
  const known = useRef<number | null>(null);
  const lastNews = useRef(Date.now());
  const refresh = useCallback(async () => {
    const isFirst = known.current === null;
    const talk = await load<Talk>(isFirst ? path : `${path}?after=${known.current}`);
    known.current = Math.max(known.current ?? 0, ...talk.messages.map((message) => message.id));
    if (talk.messages.length > 0) lastNews.current = Date.now();
    if (isFirst) setMore(talk.hasMore);
    setObstacle(talk.obstacle);
    setMessages((old) => (old && talk.messages.length === 0 ? old : join(old ?? [], talk.messages)));
    if (!isFirst && talk.messages.some((message) => message.from !== side)) vibrate("tick");
  }, [load, path, side]);

  const begin = useCallback(() => {
    setFailed(false);
    refresh().catch(() => setFailed(true));
  }, [refresh]);
  useEffect(begin, [begin]);

  // Asks for new messages as long as somebody looks at them
  const isOpen = messages !== null && isTop;
  useEffect(() => {
    if (!isOpen) return;
    let timer: ReturnType<typeof setTimeout>;
    const wait = () => (timer = setTimeout(ask, pauseAfter(Date.now() - lastNews.current)));
    const ask = async () => {
      if (document.hidden) return;
      await refresh().catch(() => {});
      clearTimeout(timer);
      wait();
    };
    const wake = () => {
      clearTimeout(timer);
      if (!document.hidden) void ask();
    };
    wait();
    document.addEventListener("visibilitychange", wake);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [isOpen, refresh]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const older = await load<Talk>(`${path}?before=${messages![0].id}`);
      setMessages((old) => join(old ?? [], older.messages));
      setMore(older.hasMore);
    } catch (error) {
      say(toMessage(error), true);
    }
    setLoadingMore(false);
  };

  /** Sends a recording. If that fails it stays there, to be sent again */
  const deliver = async (message: Sending) => {
    const { requestId, voice } = message;
    if (!voice) return;
    setSending((all) => [...all.filter((one) => one.requestId !== requestId), { ...message, isFailed: false }]);
    try {
      const recording = { type: voice.blob.type.replace(/\s/g, "") || "audio/webm", data: await toBase64(voice.blob), seconds: voice.seconds };
      const { message: saved } = await load<{ message: TalkMessage }>(path, "POST", { requestId, voice: recording });
      lastNews.current = Date.now();
      setMessages((old) => join(old ?? [], [saved]));
      setSending((all) => all.filter((one) => one.requestId !== requestId));
    } catch (error) {
      say(toMessage(error), true);
      setSending((all) => all.map((one) => (one.requestId === requestId ? { ...one, isFailed: true } : one)));
      refresh().catch(() => {}); // the talk may have been closed
    }
  };

  const write = async () => {
    const words = text.trim();
    if (!words) return;
    setText("");
    field.current?.focus();
    const requestId = newRequestId();
    setSending((all) => [...all, { requestId, text: words, isFailed: false }]);
    try {
      const { message: saved } = await load<{ message: TalkMessage }>(path, "POST", { requestId, text: words });
      lastNews.current = Date.now();
      setMessages((old) => join(old ?? [], [saved]));
    } catch (error) {
      // Back into the field, because it may have to be changed
      say(toMessage(error), true);
      setText((now) => now || words);
      refresh().catch(() => {});
    }
    setSending((all) => all.filter((one) => one.requestId !== requestId));
  };

  const note = useVoiceNote((blob, seconds) => void deliver({ requestId: newRequestId(), text: "", voice: { blob, seconds }, isFailed: false }));
  const { problem } = note;
  useEffect(() => {
    if (problem) say(T[problem], true);
  }, [problem, say, T]);

  // The field grows with what is written
  useEffect(() => {
    const area = field.current;
    if (!area) return;
    area.style.height = "auto";
    area.style.height = `${Math.min(MOST_HEIGHT, area.scrollHeight)}px`;
  }, [text]);

  const report = async () => {
    setReporting(true);
    try {
      await load(path, "POST", { action: "report" });
      setObstacle("closed");
      say(T.reported);
    } catch (error) {
      say(toMessage(error), true);
    }
    setReporting(false);
    setAsks(false);
  };

  const isEmpty = messages?.length === 0 && sending.length === 0;
  return (
    <div className="tg-talk" style={{ bottom: keyboard }}>
      <header className="tg-talk-head">
        <HeadButton icon="left" aria-label={P.back} onClick={close} />
        <Avatar name={partner.name} photoUrl={partner.photoUrl} className="h-10 w-10 text-lg" />
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="truncate font-semibold">{partner.name}</h1>
          {partner.about && <p className="truncate text-sm text-[var(--pf-soft)]">{partner.about}</p>}
        </div>
        {obstacle !== "closed" && (
          <button type="button" aria-label={T.report} onClick={() => setAsks(true)} className="pf-button pf-solid">
            <Flag className="h-5 w-5" />
          </button>
        )}
      </header>

      {/* Upside down, so that it stays at the newest message by itself */}
      <div className="tg-talk-scroll">
        {messages === null ? (
          <div className="my-auto">
            <Waiting failed={isFailed && T.loadFailed} onRetry={begin} />
          </div>
        ) : (
          <div className="px-4 pb-3 pt-2">
            {hasMore && (
              <button type="button" disabled={isLoadingMore} onClick={() => void loadMore()} className="mx-auto block min-h-11 text-sm font-semibold text-[var(--pf-blue)]">
                {isLoadingMore ? <Dots /> : T.earlier}
              </button>
            )}
            {!hasMore && <p className="mx-auto mb-3 max-w-[20rem] rounded-2xl bg-tg-gold-tint px-3.5 py-2.5 text-center text-[13px] leading-snug text-tg-gold-text">{T.rules}</p>}
            <Messages messages={messages} sending={sending} mine={side} load={load} onLost={() => say(T.lost, true)} onRetry={(message) => void deliver(message)} />
          </div>
        )}
      </div>

      {messages !== null && (
        <div className="tg-talk-foot" data-typing={keyboard > 0 || undefined}>
          {obstacle ? (
            <>
              <p className="py-2 text-center text-[15px] text-[var(--pf-soft)]">{T.obstacles[obstacle]}</p>
              {obstacle === "premium" && side === "student" && (
                <button type="button" onClick={() => open({ name: "premium" })} className="pf-main">
                  {T.premium}
                </button>
              )}
            </>
          ) : note.status === "recording" ? (
            <div className="flex items-center gap-2">
              <button type="button" aria-label={T.drop} onClick={note.drop} className="tg-talk-button text-[var(--pf-red)]">
                <Trash2 className="h-6 w-6" />
              </button>
              <p role="timer" className="flex flex-1 items-center justify-center gap-2 font-semibold tabular-nums">
                <span aria-hidden className="tg-talk-dot" /> 0:{String(note.seconds).padStart(2, "0")}
              </p>
              <button type="button" aria-label={T.send} onClick={note.send} className="tg-talk-button tg-talk-send">
                <ArrowUp className="h-6 w-6" strokeWidth={2.75} />
              </button>
            </div>
          ) : (
            <>
              {isEmpty && !text && T.ideas.length > 0 && (
                <div className="-mx-3 mb-2 flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none]">
                  {T.ideas.map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      lang="en"
                      onClick={() => {
                        setText(idea);
                        field.current?.focus();
                      }}
                      className="tg-option h-11 flex-shrink-0 !rounded-full px-4 text-sm"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              )}
              <form
                className="flex items-end gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void write();
                }}
              >
                <textarea
                  ref={field}
                  rows={1}
                  lang="en"
                  value={text}
                  maxLength={TEXT_LENGTH}
                  placeholder={T.write}
                  aria-label={T.write}
                  onChange={(event) => setText(event.target.value)}
                  onKeyDown={(event) => {
                    // On a phone the key makes a new line, because its keyboard has no other one for that
                    if (event.key !== "Enter" || event.shiftKey || !window.matchMedia("(hover: hover)").matches) return;
                    event.preventDefault();
                    void write();
                  }}
                  className="tg-talk-field"
                />
                {text.trim() ? (
                  // The field keeps the focus, so that the keyboard stays
                  <button type="submit" aria-label={T.send} onPointerDown={(event) => event.preventDefault()} className="tg-talk-button tg-talk-send">
                    <ArrowUp className="h-6 w-6" strokeWidth={2.75} />
                  </button>
                ) : (
                  <button type="button" aria-label={T.record} disabled={note.status === "asking"} onClick={() => void note.start()} className="tg-talk-button tg-talk-mic">
                    <Mic className="h-6 w-6" />
                  </button>
                )}
              </form>
            </>
          )}
        </div>
      )}

      {asks && (
        <Question title={T.reportAsk} text={T.reportText} yes={T.reportYes} no={T.cancel} isRisky isBusy={isReporting} onYes={() => void report()} onClose={() => setAsks(false)} />
      )}
    </div>
  );
}
