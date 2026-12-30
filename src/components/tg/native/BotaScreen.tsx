"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, Languages, Lock, Mic, Square, Trash2, Volume2, X } from "lucide-react";
import { LINE_LENGTH, LONGEST_LINE, TOPICS } from "@/lib/botaAi";
import { playVoice, useIsTalking } from "@/lib/sound";
import Bota from "../bota/Bota";
import { useClose, useProfileApp } from "../profile/context";
import { HeadButton } from "../profile/parts";
import { P } from "../profile/texts";
import { Dots } from "../ui";
import { useKeyboard } from "../useKeyboard";
import { N, TALK } from "./texts";
import { useBotaTalk, type BotaLine } from "./useBotaTalk";
import { useVoiceNote } from "./useVoiceNote";

const T = N.bota;
const SLOW = 0.75;

/** Speaking English with Bo'ta AI, which explains mistakes in Uzbek. It answers in writing, and with full Premium also aloud */
export default function BotaScreen() {
  const { load, say, game } = useProfileApp();
  const close = useClose();
  const keyboard = useKeyboard();
  const { topic, lines, sent, left, hasVoice, begin, tell } = useBotaTalk(load, game.level ?? 0, (text) => say(text, true));
  const isTalking = useIsTalking();
  const isThinking = sent !== null && !sent.isFailed;
  /** What the student writes in Uzbek, or null if nothing is written */
  const [text, setText] = useState<string | null>(null);

  const note = useVoiceNote((recording) => void tell({ recording, text: "" }), LONGEST_LINE);
  const { status, problem } = note;
  const isRecording = status === "recording";
  useEffect(() => {
    if (problem) say(TALK.student[problem], true);
  }, [problem, say]);

  const write = () => {
    const words = text?.trim();
    if (!words) return;
    setText(null);
    void tell({ text: words });
  };

  return (
    <div className="tg-talk" style={{ bottom: keyboard }}>
      <header className="tg-talk-head">
        <HeadButton icon="left" aria-label={P.back} onClick={close} />
        <div className="min-w-0 flex-1 leading-tight">
          <h1 className="truncate font-semibold">{T.title}</h1>
          <p className="truncate text-sm text-[var(--pf-soft)]">{topic ? topic.name : T.what}</p>
        </div>
        {left !== null && left > 0 && <p className="flex-shrink-0 rounded-full bg-tg-soft px-3 py-1.5 text-xs font-bold tabular-nums">{T.left(left)}</p>}
      </header>

      {!topic ? (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(max(0.25rem,var(--tg-bottom))+1rem)]">
          <Bota move="hello" className="mx-auto w-24" />
          <h2 className="mt-2 text-center font-heading text-xl font-bold">{left === 0 ? T.used : T.ask}</h2>
          {left !== 0 && (
            <ul className="mt-4 grid grid-cols-2 gap-2.5">
              {TOPICS.map((one) => (
                <li key={one.id}>
                  <button type="button" onClick={() => begin(one)} className="tg-option flex h-14 w-full items-center gap-2 px-3 text-left text-[15px] leading-tight">
                    <span aria-hidden className="text-xl leading-none">{one.emoji}</span> {one.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-center text-[13px] leading-snug text-[var(--pf-soft)]">{T.rules}</p>
        </div>
      ) : (
        <>
          {/* Gives its place to the keyboard */}
          {!keyboard && <Bota move={isRecording ? "listen" : isThinking ? "think" : isTalking ? "speak" : "idle"} className="mx-auto w-20 flex-shrink-0" />}

          {/* Upside down, so that it stays at the newest line by itself */}
          <div className="tg-talk-scroll">
            <div className="flex flex-col gap-2 px-4 pb-3 pt-3" aria-live="polite">
              {lines.map((line, i) => (line.who === "bota" ? <Said key={i} line={line} onLocked={hasVoice ? undefined : () => say(T.voiceLocked, true)} /> : <Mine key={i} line={line} />))}
              {sent && (
                <>
                  <p className="tg-say" data-mine data-waits>
                    {sent.text || TALK.student.recording}
                  </p>
                  {sent.isFailed && (
                    <button type="button" onClick={() => void tell(sent)} className="min-h-11 self-end text-sm font-semibold text-[var(--pf-red)]">
                      {TALK.student.failed}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="tg-talk-foot" data-typing={keyboard > 0 || undefined}>
            {left === 0 && !isThinking ? (
              <p className="py-4 text-center font-semibold">{T.used}</p>
            ) : text !== null ? (
              <Writing text={text} onChange={setText} onSend={write} onClose={() => setText(null)} />
            ) : (
              <>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center">
                  {isRecording ? (
                    <Side icon={<Trash2 className="h-6 w-6" />} label={TALK.student.drop} onClick={note.drop} />
                  ) : (
                    <Side icon={<Languages className="h-6 w-6" />} label={T.uzbek} isDisabled={isThinking || status === "asking"} onClick={() => setText("")} />
                  )}
                  <button
                    type="button"
                    disabled={isThinking || status === "asking"}
                    aria-label={isRecording ? T.stop : T.speak}
                    onClick={isRecording ? note.send : () => void note.start()}
                    className="tg-mic disabled:opacity-45"
                    data-small
                    data-recording={isRecording || undefined}
                  >
                    <span>{isRecording ? <Square className="h-7 w-7" fill="currentColor" /> : <Mic className="h-9 w-9" />}</span>
                  </button>
                </div>
                <p className="mt-2 text-center text-sm font-semibold">
                  {isRecording ? (
                    <>
                      {T.stop} <span className="tabular-nums text-[var(--pf-soft)]">0:{String(note.seconds).padStart(2, "0")}</span>
                    </>
                  ) : isThinking ? (
                    <>
                      {T.thinks} <Dots />
                    </>
                  ) : (
                    T.speak
                  )}
                </p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** What Bo'ta AI has said, in both languages, to hear again. `onLocked` is there if the voice takes full Premium */
function Said({ line: { text, uz, voice }, onLocked }: { line: Extract<BotaLine, { who: "bota" }>; onLocked?: () => void }) {
  return (
    <div className="tg-say flex-col !items-stretch">
      <p lang="en" className="font-semibold">{text}</p>
      <p className="text-sm text-[var(--pf-soft)]">{uz}</p>
      {voice && (
        <div className="-mx-1 -mb-1 mt-1 flex gap-1">
          <button type="button" aria-label={T.again} onClick={() => void playVoice(voice)} className="tg-say-hear">
            <Volume2 className="h-5 w-5" />
          </button>
          <button type="button" aria-label={T.slowly} onClick={() => void playVoice(voice, { speed: SLOW })} className="tg-say-hear">
            <span aria-hidden className="text-xl leading-none">🐢</span>
          </button>
        </div>
      )}
      {!voice && onLocked && (
        <button type="button" aria-disabled aria-label={T.voiceLocked} onClick={onLocked} className="tg-say-hear -mb-1 -ml-1 mt-1" data-locked>
          <Volume2 className="h-5 w-5" />
          <Lock className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}

/** What the student has said, and how it is right */
function Mine({ line: { text, fix, why } }: { line: Extract<BotaLine, { who: "student" }> }) {
  return (
    <>
      <p className="tg-say" data-mine>
        {text}
      </p>
      {fix ? (
        <div className="max-w-[84%] self-end rounded-2xl bg-tg-gold-tint px-3 py-2 text-tg-gold-text">
          <p className="text-xs font-bold">{T.better}</p>
          <p lang="en" className="font-semibold leading-snug">{fix}</p>
          {why && <p className="mt-0.5 text-[13px] leading-snug">{why}</p>}
        </div>
      ) : (
        <p className="flex items-center gap-1 self-end text-xs font-bold text-tg-green-text">
          <Check aria-hidden className="h-4 w-4" strokeWidth={3} /> {T.right}
        </p>
      )}
    </>
  );
}

const Side = ({ icon, label, isDisabled, onClick }: { icon: React.ReactNode; label: string; isDisabled?: boolean; onClick: () => void }) => (
  <button type="button" disabled={isDisabled} onClick={onClick} className="mx-auto flex min-h-14 min-w-16 flex-col items-center justify-center gap-1 text-xs font-semibold disabled:opacity-45">
    {icon}
    {label}
  </button>
);

/** A line in Uzbek. It is written, because the AI that listens is made for English here */
function Writing({ text, onChange, onSend, onClose }: { text: string; onChange: (text: string) => void; onSend: () => void; onClose: () => void }) {
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => field.current?.focus(), []);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSend();
      }}
    >
      <p className="mb-2 text-center text-[13px] text-[var(--pf-soft)]">{T.uzbekHint}</p>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={T.closeWriting} onClick={onClose} className="tg-talk-button">
          <X className="h-6 w-6" />
        </button>
        <input ref={field} value={text} maxLength={LINE_LENGTH} enterKeyHint="send" placeholder={T.uzbekPlace} aria-label={T.uzbekPlace} onChange={(event) => onChange(event.target.value)} className="tg-talk-field" />
        <button type="submit" disabled={!text.trim()} aria-label={TALK.student.send} className="tg-talk-button tg-talk-send disabled:opacity-45">
          <ArrowUp className="h-6 w-6" strokeWidth={2.75} />
        </button>
      </div>
    </form>
  );
}
