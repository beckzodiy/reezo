"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { stopTalking } from "@/lib/sound";
import type { Side, TalkMessage } from "@/lib/talk";
import { formatDate } from "../profile/texts";
import { Dots } from "../ui";
import type { Send } from "../useApi";
import { TALK } from "./texts";
import "./talk.css";

/** A message that is on its way, or has not arrived */
export interface Sending {
  requestId: string;
  text: string;
  /** The own recording, and how long it is */
  voice?: { blob: Blob; seconds: number };
  isFailed: boolean;
}

/** Nothing to hear. An iPhone only lets a page play what has begun with a tap, and a recording has to be loaded first */
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";

/** Loads recordings and plays one at a time */
function useVoices(load: Send, onLost: () => void) {
  const [playing, setPlaying] = useState<number | null>(null);
  const [loading, setLoading] = useState<number | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  const urls = useRef(new Map<number, string>());
  const wanted = useRef<number | null>(null);
  useEffect(() => {
    const all = urls.current;
    return () => {
      wanted.current = null;
      player.current?.pause();
      all.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const toggle = async (id: number) => {
    const audio = (player.current ??= new Audio());
    audio.pause();
    stopTalking();
    if (playing === id || loading === id) {
      wanted.current = null;
      setPlaying(null);
      return setLoading(null);
    }
    wanted.current = id;
    setPlaying(null);
    try {
      let url = urls.current.get(id);
      if (!url) {
        audio.src = SILENCE;
        audio.play().catch(() => {});
        setLoading(id);
        const { type, data } = await load<{ type: string; data: string }>(`/api/talks/voice/${id}`);
        url = URL.createObjectURL(new Blob([Uint8Array.from(atob(data), (letter) => letter.charCodeAt(0))], { type }));
        urls.current.set(id, url);
      }
      if (wanted.current !== id) return;
      audio.onended = () => setPlaying(null);
      audio.src = url;
      await audio.play();
      setPlaying(id);
    } catch {
      if (wanted.current === id) onLost();
    } finally {
      if (wanted.current === id || wanted.current === null) setLoading(null);
    }
  };
  return { playing, loading, toggle };
}

const pad = (number: number) => String(number).padStart(2, "0");
const toLength = (seconds: number) => `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;
const toTime = (at: number) => `${pad(new Date(at).getHours())}:${pad(new Date(at).getMinutes())}`;
const toDay = (at: number) => new Date(at).toDateString();

/** The messages of a talk, the oldest first. `mine` is on the right */
export default function Messages({
  messages,
  sending = [],
  mine,
  language = mine,
  load,
  onLost,
  onRetry,
}: {
  messages: TalkMessage[];
  sending?: Sending[];
  mine: Side;
  /** Admins read the talk in the language of the students */
  language?: Side;
  load: Send;
  onLost: () => void;
  onRetry?: (message: Sending) => void;
}) {
  const T = TALK[language];
  const { playing, loading, toggle } = useVoices(load, onLost);
  return (
    <ol className="flex flex-col gap-1.5">
      {messages.map(({ id, from, text, seconds, at }, i) => {
        const isMine = from === mine;
        return (
          <li key={id} className="flex flex-col">
            {(i === 0 || toDay(messages[i - 1].at) !== toDay(at)) && <span className="tg-hint my-2 self-center text-xs font-semibold">{formatDate(at)}</span>}
            <div className="tg-say" data-mine={isMine || undefined}>
              {seconds === null ? (
                <span lang="en" className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {text}
                </span>
              ) : (
                <button type="button" onClick={() => void toggle(id)} aria-label={playing === id ? T.stop : T.play} className="flex min-h-11 items-center gap-2.5 font-semibold tabular-nums">
                  <span className="tg-say-play">
                    {loading === id ? <Dots /> : playing === id ? <Square className="h-4 w-4" fill="currentColor" /> : <Play className="ml-0.5 h-5 w-5" fill="currentColor" />}
                  </span>
                  {toLength(seconds)}
                </button>
              )}
              <time className="tg-say-time">{toTime(at)}</time>
            </div>
          </li>
        );
      })}
      {sending.map((message) => (
        <li key={message.requestId} className="flex flex-col">
          <div className="tg-say" data-mine data-waits={!message.isFailed || undefined}>
            {message.voice ? (
              <span className="font-semibold tabular-nums">🎤 {toLength(message.voice.seconds)}</span>
            ) : (
              <span lang="en" className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                {message.text}
              </span>
            )}
          </div>
          {message.isFailed && (
            <button type="button" onClick={() => onRetry?.(message)} className="min-h-9 self-end text-sm font-semibold text-tg-red-text">
              {T.failed}
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}
