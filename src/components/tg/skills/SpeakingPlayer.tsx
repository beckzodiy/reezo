"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Play, Volume2 } from "lucide-react";
import { SPEAKING } from "@/lib/skills/speaking";
import { playEffect, playVoice, preload, say, stopTalking } from "@/lib/sound";
import { preloadMoves } from "../bota/sheets";
import type { PlayerApp } from "../player/ExercisePlayer";
import Finish from "../player/Finish";
import { BUTTON, Player, QUIET_BUTTON, Screen, SPRING } from "../player/parts";
import { Marked } from "../ui";
import { Pill, RecordButton, TopicTitle } from "./parts";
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
    void preloadMoves(["dance"], true);
  }, [sentences]);

  if (position === sentences.length)
    return (
      <Finish title={K.speaking.finished} caption="done" before={before} game={game} goal={goal} onSave={onFinish} onClose={onClose} />
    );

  const next = () => {
    stopTalking();
    if (position + 1 < sentences.length) playEffect("right", { pitch: 2 ** (position / 12) });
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
              onClick={() => setPosition(0)}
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
        <Sentence key={position} text={sentences[position]} onDone={next} />
      )}
    </Player>
  );
}

function Sentence({ text: [en, uz], onDone }: { text: [string, string]; onDone: () => void }) {
  const recorder = useRecorder();
  const { status, problem, voice } = recorder;
  const isRecording = status === "recording";
  useEffect(() => void say(en, { delay: 500 }), [en]);
  const isReady = !!voice && !isRecording;

  return (
    <Screen
      footer={
        isReady ? (
          <button type="button" onClick={onDone} className={BUTTON}>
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
          <RecordButton recorder={recorder} />
        </div>
      </motion.div>
    </Screen>
  );
}
