import { useEffect, useRef, useState } from "react";
import { MEMORY, type Answer, type Line, type Topic } from "@/lib/botaAi";
import { playVoice, stopTalking } from "@/lib/sound";
import { toBase64 } from "../mock/microphone";
import { toMessage, type Send } from "../useApi";

export type BotaLine =
  /** `voice` is the address of the recording */
  | { who: "bota"; text: string; uz: string; voice: string | null }
  | { who: "student"; text: string; fix: string; why: string };

/** What the student has just said or written, until Bo'ta AI has answered it */
export interface Sent {
  recording?: Blob;
  text: string;
  isFailed: boolean;
}

const toUrl = (voice: string) => URL.createObjectURL(new Blob([Uint8Array.from(atob(voice), (letter) => letter.charCodeAt(0))], { type: "audio/mpeg" }));

/** The talk with Bo'ta AI. It is only on this page, and gone when the page is closed */
export function useBotaTalk(load: Send, level: number, onError: (text: string) => void) {
  const [topic, setTopic] = useState<Topic | null>(null);
  const [lines, setLines] = useState<BotaLine[]>([]);
  const [sent, setSent] = useState<Sent | null>(null);
  /** Answers that are left today, or null as long as that is not known */
  const [left, setLeft] = useState<number | null>(null);
  /** Whether it answers aloud. Its first line is a recording that everybody hears */
  const [hasVoice, setHasVoice] = useState(true);
  const isGone = useRef(false);
  const voices = useRef<string[]>([]);

  const count = useRef(() => 
    load<{ left: number; hasVoice: boolean }>("/api/bota").then(
      ({ left, hasVoice }) => {
        setLeft(left);
        setHasVoice(hasVoice);
      },
      () => {}
    )
  );
  useEffect(() => {
    isGone.current = false;
    void count.current();
    return () => {
      isGone.current = true;
      stopTalking();
      voices.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const begin = (next: Topic) => {
    const voice = `/bota-ai/${next.id}.mp3`;
    setTopic(next);
    setLines([{ who: "bota", text: next.say, uz: next.uz, voice }]);
    void playVoice(voice);
  };

  const tell = async ({ recording, text }: Omit<Sent, "isFailed">) => {
    stopTalking();
    setSent({ recording, text, isFailed: false });
    try {
      const answer = await load<Answer>("/api/bota", "POST", {
        topic: topic!.id,
        level,
        lines: lines.slice(-MEMORY).map(({ who, text }): Line => ({ who, text })),
        ...(recording ? { recording: await toBase64(recording) } : { text }),
      });
      if (isGone.current) return;
      const voice = answer.voice && toUrl(answer.voice);
      if (voice) voices.current.push(voice);
      setLines((old) => [...old, { who: "student", text: answer.heard, fix: answer.fix, why: answer.why }, { who: "bota", text: answer.say, uz: answer.uz, voice }]);
      setLeft(answer.left);
      setSent(null);
      if (voice) void playVoice(voice);
    } catch (error) {
      if (isGone.current) return;
      onError(toMessage(error));
      setSent({ recording, text, isFailed: true });
      void count.current(); // maybe none is left
    }
  };

  return { topic, lines, sent, left, hasVoice, begin, tell };
}
