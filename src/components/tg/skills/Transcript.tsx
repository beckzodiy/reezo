"use client";

import type { Conversation, VoiceKind } from "@/lib/skills/listening";
import type { Recording } from "./useRecording";

export const FACES: Record<VoiceKind, string> = { woman: "👩", man: "👨", girl: "👧", boy: "👦" };

/** What is said in a conversation, with its meaning. A tap on a line plays it. */
export default function Transcript({
  conversation: { lines, voices },
  clip,
}: {
  conversation: Conversation;
  clip: Recording;
}) {
  return (
    <ol className="space-y-1">
      {lines.map(([name, en, uz], i) => (
        <li key={i}>
          <button
            type="button"
            onClick={() => void clip.playFrom(clip.starts[i])}
            className={`flex w-full gap-3 rounded-2xl p-2 text-left transition-colors ${clip.part === i ? "bg-tg-blue-tint" : ""}`}
          >
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-tg-soft text-2xl">
              <span role="img" aria-label={name}>
                {FACES[voices[name]]}
              </span>
            </span>
            <span className="min-w-0 leading-snug">
              <b lang="en">{en}</b>
              <span className="tg-hint block text-sm">{uz}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}
