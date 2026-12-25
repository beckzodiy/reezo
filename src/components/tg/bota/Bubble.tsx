"use client";

import { useEffect, useState, type ReactNode } from "react";
import Bota from "./Bota";
import type { Move } from "./moves";
import { preloadMoves } from "./sheets";

/** What Bo'ta does when it is tapped, one after another */
const TRICKS: Move[] = ["laugh", "love", "ok", "dance", "shock", "tea", "star"];

/** Bo'ta with a speech bubble. When it is tapped, it does something funny. */
export default function Bubble({ move, children }: { move: Move; children: ReactNode }) {
  const [taps, setTaps] = useState(0);
  const [isPlaying, setPlaying] = useState(false);
  const tricks = TRICKS.filter((trick) => trick !== move);
  const upcoming = tricks[taps % tricks.length];
  const last = tricks[(taps - 1 + tricks.length) % tricks.length];

  useEffect(() => {
    void preloadMoves([move]).then(() => preloadMoves([upcoming], true));
  }, [move, upcoming]);

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => {
          setTaps(taps + 1);
          setPlaying(true);
        }}
        aria-label="Bo'ta bilan o'ynash"
        className="flex-shrink-0"
      >
        <Bota move={isPlaying ? last : move} isLoud={isPlaying} onEnd={() => setPlaying(false)} className="w-20" />
      </button>
      <div className="tg-bubble min-w-0 flex-1 rounded-2xl px-4 py-3 text-sm">{children}</div>
    </div>
  );
}
