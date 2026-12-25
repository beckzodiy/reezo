import type { ReactNode } from "react";
import { BookOpen } from "lucide-react";
import type { Topic } from "@/lib/skills/types";
import Sheet from "../Sheet";
import { K } from "./texts";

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
