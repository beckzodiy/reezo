import { useEffect, useRef, useState } from "react";
import { stopTalking } from "@/lib/sound";
import { LONGEST_VOICE } from "@/lib/talk";
import { openMicrophone, record } from "../mock/microphone";

/** Shorter ones come from a tap by mistake */
const LEAST_SECONDS = 0.7;

/** Records a message of at most so many seconds. The microphone is only on while it is used */
export function useVoiceNote(onDone: (voice: Blob, seconds: number) => void, longest = LONGEST_VOICE) {
  const [status, setStatus] = useState<"ready" | "asking" | "recording">("ready");
  const [seconds, setSeconds] = useState(0);
  const [problem, setProblem] = useState<"refused" | "missing" | null>(null);
  const latest = useRef(onDone);
  useEffect(() => {
    latest.current = onDone;
  });
  /** Ends the recording, and keeps it or not */
  const end = useRef<((keeps: boolean) => void) | null>(null);
  const isGone = useRef(false);
  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
      end.current?.(false);
    };
  }, []);

  const start = async () => {
    stopTalking();
    setProblem(null);
    setStatus("asking");
    let stream: MediaStream;
    try {
      stream = await openMicrophone();
    } catch (error) {
      setStatus("ready");
      return setProblem((error as Error).message === "refused" ? "refused" : "missing");
    }
    const release = () => stream.getTracks().forEach((track) => track.stop());
    if (isGone.current) return release(); // closed while Telegram was asking

    const { stop, done } = record(stream);
    const began = Date.now();
    const count = () => (Date.now() - began) / 1000;
    const timer = setInterval(() => {
      setSeconds(Math.floor(count()));
      if (count() >= longest) end.current?.(true);
    }, 250);
    end.current = async (keeps) => {
      end.current = null;
      clearInterval(timer);
      const length = count();
      stop();
      const voice = await done;
      release();
      if (isGone.current) return;
      setStatus("ready");
      if (!keeps || length < LEAST_SECONDS) return;
      if (voice.size > 0) latest.current(voice, Math.max(1, Math.round(length)));
      else setProblem("missing");
    };
    setSeconds(0);
    setStatus("recording");
  };

  return { status, seconds, problem, start, send: () => end.current?.(true), drop: () => end.current?.(false) };
}
