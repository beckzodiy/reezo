"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LINES, type Line, type LineId } from "@/lib/soniya";
import { speak } from "@/lib/sound";
import { supports } from "@/lib/telegramWebApp";
import Mascot, { type Mood } from "./Mascot";

const ACTS: { mood: Mood; line: LineId }[] = [
  { mood: "cheer", line: "hello" },
  { mood: "dance", line: "tickTock" },
  { mood: "star", line: "youCan" },
];

/** What Soniya says aloud, with its meaning */
export function Caption({ line }: { line: Line }) {
  return (
    <>
      <b className="block text-tg-blue-text">{line.en}</b>
      {line.uz}
    </>
  );
}

/** Soniya with a speech bubble. When she is tapped, she moves and says something aloud. */
export default function Soniya({
  mood,
  line,
  children,
}: {
  mood: Mood;
  /** What she says first, before her other lines */
  line?: LineId;
  children: ReactNode;
}) {
  const taps = useRef(0);
  const [act, setAct] = useState<{ mood: Mood; line: LineId } | null>(null);

  useEffect(() => {
    if (!act) return;
    const timer = setTimeout(() => setAct(null), 4000);
    return () => clearTimeout(timer);
  }, [act]);

  const perform = () => {
    const acts = line ? [{ mood: mood === "hello" ? "cheer" : mood, line }, ...ACTS] : ACTS;
    const next = acts[taps.current++ % acts.length];
    supports("6.1")?.HapticFeedback.selectionChanged();
    setAct({ ...next });
    void speak(next.line);
  };

  return (
    <div className="flex items-center gap-4">
      <button type="button" onClick={perform} aria-label="Soniya bilan gaplashish" className="flex-shrink-0">
        <Mascot key={act?.line} mood={act?.mood ?? mood} className="w-24" />
      </button>
      <div aria-live="polite" className="tg-bubble min-w-0 flex-1 rounded-2xl px-4 py-3 text-sm">
        {act ? <Caption line={LINES[act.line]} /> : children}
      </div>
    </div>
  );
}
