import { useEffect, useRef, useState } from "react";
import { playVoice, stopTalking } from "@/lib/sound";

/** Nobody needs longer for one sentence. It also ends a recording that was forgotten */
const LONGEST_MS = 15_000;

/**
 * Records the voice of the student and plays it back. The recording stays on the phone, and the microphone
 * is only on while it is used.
 */
export function useRecorder() {
  const [status, setStatus] = useState<"ready" | "asking" | "recording">("ready");
  /** Why it is not possible: the student has refused it, or there is no microphone */
  const [problem, setProblem] = useState<"refused" | "missing" | null>(null);
  /** Address of the last recording */
  const [voice, setVoice] = useState<string | null>(null);
  /** Ends what is going on, if there is something */
  const end = useRef<(() => void) | null>(null);
  const isGone = useRef(false);

  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
      end.current?.();
    };
  }, []);
  useEffect(() => {
    if (voice) return () => URL.revokeObjectURL(voice);
  }, [voice]);

  const start = async () => {
    stopTalking();
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return setProblem("missing");
    setStatus("asking");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      setStatus("ready");
      const isRefused = error instanceof DOMException && error.name === "NotAllowedError";
      return setProblem(isRefused ? "refused" : "missing");
    }
    const release = () => stream.getTracks().forEach((track) => track.stop());
    if (isGone.current) return release(); // closed while Telegram was asking

    try {
      const recorder = new MediaRecorder(stream);
      const parts: Blob[] = [];
      const timer = setTimeout(() => end.current?.(), LONGEST_MS);
      recorder.ondataavailable = ({ data }) => parts.push(data);
      recorder.onstop = () => {
        clearTimeout(timer);
        release();
        end.current = null;
        if (isGone.current) return;
        setStatus("ready");
        const url = URL.createObjectURL(new Blob(parts, { type: recorder.mimeType }));
        setVoice(url);
        void playVoice(url);
      };
      end.current = () => {
        if (recorder.state !== "inactive") recorder.stop();
      };
      recorder.start();
      setProblem(null);
      setStatus("recording");
    } catch {
      release();
      setStatus("ready");
      setProblem("missing");
    }
  };

  return { status, problem, voice, start, stop: () => end.current?.() };
}
