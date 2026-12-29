import type { ReactNode } from "react";
import { BookOpen, Mic, Square } from "lucide-react";
import type { Topic } from "@/lib/skills/types";
import Sheet from "../Sheet";
import { K } from "./texts";
import type { useRecorder } from "./useRecorder";

/** The name of an exercise at its start */
export function TopicTitle({ topic }: { topic: Topic }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span aria-hidden className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-tg-soft text-3xl">
        {topic.emoji}
      </span>
      <div className="min-w-0">
        <h1 lang="en" className="font-heading text-xl font-bold leading-tight">
          {topic.title}
        </h1>
        <p className="tg-hint text-sm font-semibold">{topic.uz}</p>
      </div>
    </div>
  );
}

/** Stands above a question about a text, and opens the text again */
export const ShowText = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="tg-card mb-5 flex w-full items-center justify-center gap-2 rounded-full py-2.5 font-heading text-sm font-bold"
  >
    <BookOpen className="h-5 w-5 text-tg-blue-text" /> {K.reading.show}
  </button>
);

/** The text over a question. The button that leads back stays in sight while a long text scrolls. */
export const TextSheet = ({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) => (
  <Sheet label={title} onClose={onClose}>
    {children}
    <div className="sticky -bottom-5 z-10 -mx-5 -mb-5 bg-gradient-to-t from-tg-card from-60% to-transparent px-5 pb-5 pt-8">
      <button type="button" onClick={onClose} className="tg-card w-full rounded-full py-3 font-heading font-bold">
        {K.reading.close}
      </button>
    </div>
  </Sheet>
);

/** One of the small buttons beside a recording. With `isOn` it can be switched on */
export const Pill = ({ children, isOn, ...button }: { onClick: () => void; disabled?: boolean; isOn?: boolean; children: ReactNode }) => (
  <button
    type="button"
    {...button}
    aria-pressed={isOn}
    data-state={isOn ? "picked" : undefined}
    className="tg-option tg-press flex h-12 items-center gap-2 !rounded-full px-4 text-sm disabled:opacity-45"
  >
    {children}
  </button>
);

/** Records the voice of the student, see useRecorder.ts */
export function RecordButton({
  recorder: { status, voice, start, stop },
  onStart = () => void start(),
  isSmall,
}: {
  recorder: ReturnType<typeof useRecorder>;
  /** Does something before it begins */
  onStart?: () => void;
  isSmall?: boolean;
}) {
  const isRecording = status === "recording";
  const label = isRecording ? K.speaking.recording : voice ? K.speaking.again : K.speaking.record;
  return (
    <>
      <button type="button" disabled={status === "asking"} onClick={isRecording ? stop : onStart} className="tg-mic" data-small={isSmall} data-recording={isRecording || undefined}>
        <span>{isRecording ? <Square className="h-8 w-8" fill="currentColor" /> : <Mic className="h-10 w-10" />}</span>
        <span className="sr-only">{label}</span>
      </button>
      <p aria-hidden className={`text-sm font-bold ${isSmall ? "mt-1.5" : "mt-3"}`}>
        {status === "asking" ? K.speaking.asking : label}
      </p>
    </>
  );
}

/** The time that is left, in minutes and seconds */
export const Clock = ({ left, isLate }: { left: number; isLate: boolean }) => (
  <span
    role="timer"
    aria-label={K.exam.time}
    className={`font-heading font-bold tabular-nums ${isLate ? "text-tg-red-text" : ""}`}
  >
    {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
  </span>
);
