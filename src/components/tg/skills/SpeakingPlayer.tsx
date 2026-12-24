"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Mic, Play, Square, Volume2 } from "lucide-react";
import { SPEAKING } from "@/lib/skills/speaking";
import { playEffect, playVoice, preload, preloadLine, say, speak, stopTalking } from "@/lib/sound";
import { vibrate } from "@/lib/telegramWebApp";
import type { PlayerApp } from "../player/ExercisePlayer";
import Finish from "../player/Finish";
import { BUTTON, Player, QUIET_BUTTON, Screen, SPRING } from "../player/parts";
import { Marked } from "../ui";
import { TopicTitle } from "./parts";
import { K } from "./texts";
import { useRecorder } from "./useRecorder";

/** Sentences to hear, to say aloud, and to compare with the recording of one's own voice */
export default function SpeakingPlayer({
  number,
  game,
  goal,
  onFinish,
  onClose,
}: PlayerApp & { number: number; onFinish: () => Promise<unknown> }) {
  const topic = SPEAKING[number - 1];
  const { sentences } = topic;
  /** -1 while it is explained how to say it */
  const [position, setPosition] = useState(-1);
  const [before] = useState(game);
  useEffect(() => {
    sentences.forEach(([en]) => void preload(en));
    void preloadLine("speaking");
    void preloadLine("done");
  }, [sentences]);

  if (position === sentences.length)
    return (
      <Finish title={K.speaking.finished} line="done" before={before} game={game} goal={goal} onSave={onFinish} onClose={onClose} />
    );

  const next = () => {
    stopTalking();
    vibrate("success");
    if (position + 1 < sentences.length) playEffect("right", 2 ** (position / 12));
    setPosition(position + 1);
  };
  return (
    <Player
      progress={position < 0 ? null : { value: position, max: sentences.length }}
      isFree={position < 0}
      thing="mashq"
      onClose={onClose}
    >
      {position < 0 ? (
        <Screen
          footer={
            <button
              type="button"
              data-vibrate="press"
              onClick={() => {
                setPosition(0);
                void speak("speaking");
              }}
              className={BUTTON}
            >
              {K.speaking.start}
            </button>
          }
        >
          <TopicTitle topic={topic} />
          <h2 className="mb-2 font-heading font-bold">{K.speaking.tip}</h2>
          <p className="tg-card rounded-2xl p-4 leading-relaxed">
            <Marked text={topic.tip} />
          </p>
          <ul className="mt-5 space-y-2">
            {sentences.map(([en, uz]) => (
              <li key={en} className="leading-snug">
                <b lang="en">{en}</b>
                <span className="tg-hint block text-sm">{uz}</span>
              </li>
            ))}
          </ul>
          <p className="tg-hint mt-5 text-sm">🔒 {K.speaking.private}</p>
        </Screen>
      ) : (
        <Sentence key={position} text={sentences[position]} isFirst={position === 0} onDone={next} />
      )}
    </Player>
  );
}

function Sentence({ text: [en, uz], isFirst, onDone }: { text: [string, string]; isFirst: boolean; onDone: () => void }) {
  const { status, problem, voice, start, stop } = useRecorder();
  const isRecording = status === "recording";
  useEffect(() => {
    // Soniya speaks before the first one
    void say(en, { delay: isFirst ? 1800 : 500 });
  }, [en, isFirst]);
  const isReady = !!voice && !isRecording;

  return (
    <Screen
      footer={
        isReady ? (
          <button type="button" data-vibrate="press" onClick={onDone} className={BUTTON}>
            {K.next}
          </button>
        ) : (
          <>
            {problem && status === "ready" && (
              <p role="alert" className="mx-auto max-w-xs text-center text-sm text-tg-red-text">
                {K.speaking[problem]}
              </p>
            )}
            <button type="button" onClick={onDone} disabled={isRecording} className={`${QUIET_BUTTON} disabled:invisible`}>
              {K.speaking.skip}
            </button>
          </>
        )
      }
    >
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={SPRING}
        className="flex min-h-full flex-col text-center"
      >
        <h1 className="font-heading font-bold">{K.speaking.say}</h1>
        <p lang="en" className="mt-5 font-heading text-2xl font-bold leading-snug">
          {en}
        </p>
        <p className="tg-hint mt-1">{uz}</p>
        <div className="mt-5 flex justify-center gap-2">
          {isReady && (
            <Pill onClick={() => void playVoice(voice)}>
              <Play className="h-5 w-5 text-tg-green-text" fill="currentColor" /> {K.speaking.mine}
            </Pill>
          )}
          <Pill disabled={isRecording} onClick={() => void say(en)}>
            <Volume2 className="h-5 w-5 text-tg-blue-text" /> {isReady ? K.speaking.model : K.clip.play}
          </Pill>
          <Pill disabled={isRecording} onClick={() => void say(en, { speed: 0.7 })}>
            <span aria-hidden className="text-xl leading-none">🐢</span>
            <span className={isReady ? "sr-only" : ""}>{K.clip.slow}</span>
          </Pill>
        </div>

        <div className="my-auto py-4">
          <button
            type="button"
            data-vibrate="press"
            disabled={status === "asking"}
            onClick={isRecording ? stop : () => void start()}
            className="tg-mic"
            data-recording={isRecording || undefined}
          >
            <span>{isRecording ? <Square className="h-8 w-8" fill="currentColor" /> : <Mic className="h-10 w-10" />}</span>
            <span className="sr-only">{isRecording ? K.speaking.recording : voice ? K.speaking.again : K.speaking.record}</span>
          </button>
          <p aria-hidden className="mt-3 text-sm font-bold">
            {status === "asking"
              ? K.speaking.asking
              : isRecording
                ? K.speaking.recording
                : voice
                  ? K.speaking.again
                  : K.speaking.record}
          </p>
        </div>
      </motion.div>
    </Screen>
  );
}

const Pill = ({ children, ...button }: { onClick: () => void; disabled?: boolean; children: ReactNode }) => (
  <button
    type="button"
    {...button}
    className="tg-option tg-press flex h-12 items-center gap-2 !rounded-full px-4 text-sm disabled:opacity-45"
  >
    {children}
  </button>
);
