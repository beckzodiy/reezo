"use client";

import type { CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import { Dots } from "../ui";
import { K } from "./texts";
import type { Recording } from "./useRecording";

const toClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** The buttons of a recording: start and stop, slower, and any place in it */
export default function ClipBar({
  clip,
  canSlow = true,
  className = "",
}: {
  clip: Recording;
  canSlow?: boolean;
  className?: string;
}) {
  const { time, length, isPlaying, isSlow, status } = clip;
  return (
    <div className={`tg-card rounded-2xl p-3 ${className}`}>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={clip.toggle}
          aria-label={isPlaying ? K.clip.pause : K.clip.play}
          className="tg-press flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-tg-blue text-tg-blue-ink"
        >
          {status === "loading" ? <Dots /> : isPlaying ? <Pause fill="currentColor" /> : <Play fill="currentColor" className="ml-0.5" />}
        </button>
        <div className="min-w-0 flex-1">
          <input
            type="range"
            min={0}
            max={length}
            step={0.1}
            value={Math.min(time, length)}
            onChange={(event) => void clip.playFrom(Number(event.target.value))}
            aria-label={K.clip.place}
            aria-valuetext={toClock(time)}
            className="tg-range"
            style={{ "--played": `${Math.min(100, (time / length) * 100)}%` } as CSSProperties}
          />
          <p className="tg-hint flex justify-between text-xs font-semibold tabular-nums">
            <span>{toClock(time)}</span>
            <span>{toClock(length)}</span>
          </p>
        </div>
        {canSlow && (
          <button
            type="button"
            aria-pressed={isSlow}
            aria-label={K.clip.slow}
            data-state={isSlow ? "picked" : "idle"}
            onClick={clip.toggleSpeed}
            className="tg-option flex h-12 w-12 flex-shrink-0 items-center justify-center text-xl"
          >
            <span aria-hidden>🐢</span>
          </button>
        )}
      </div>
      {status === "failed" && (
        <p role="alert" className="mt-2 text-sm text-tg-red-text">
          {K.clip.failed}
        </p>
      )}
    </div>
  );
}
