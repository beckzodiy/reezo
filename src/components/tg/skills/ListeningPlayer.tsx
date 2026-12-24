"use client";

import { buildQuestions } from "@/lib/exercises";
import { LISTENING, type Conversation } from "@/lib/skills/listening";
import ExercisePlayer, { type Outcome, type PlayerApp } from "../player/ExercisePlayer";
import ClipBar from "./ClipBar";
import { TopicTitle } from "./parts";
import { K } from "./texts";
import Transcript, { FACES } from "./Transcript";
import { useRecording, type Recording } from "./useRecording";

/** A conversation, questions about it, and then what was said */
export default function ListeningPlayer({
  number,
  ...app
}: PlayerApp & { number: number; onFinish: (outcome: Outcome) => Promise<unknown> }) {
  const topic = LISTENING[number - 1];
  const clip = useRecording(`listening-${number}`);
  return (
    <ExercisePlayer
      build={() => buildQuestions(topic.questions)}
      costsHearts={false}
      startLabel={K.toQuestions}
      startLine="youCan"
      intro={
        <>
          <TopicTitle topic={topic} />
          <p className="mb-4">{K.listening.hint}</p>
          <Speakers conversation={topic} clip={clip} />
          <ClipBar clip={clip} className="mt-4" />
        </>
      }
      help={<ClipBar clip={clip} className="mb-5" />}
      outro={
        <>
          <h1 className="font-heading text-xl font-bold">{K.listening.script}</h1>
          <p className="tg-hint mb-3 text-sm">{K.listening.scriptHint}</p>
          <Transcript conversation={topic} clip={clip} />
        </>
      }
      thing="mashq"
      title={K.listening.finished}
      {...app}
    />
  );
}

/** Everybody in the conversation. The one who speaks at the moment moves. */
export function Speakers({
  conversation: { voices, lines },
  clip,
}: {
  conversation: Conversation;
  clip: Recording;
}) {
  const speaker = lines[clip.part]?.[0];
  return (
    <ul className="flex justify-center gap-8">
      {Object.entries(voices).map(([name, voice]) => (
        <li key={name} className="text-center">
          <span className="tg-speaker" data-speaks={speaker === name || undefined}>
            <span aria-hidden>{FACES[voice]}</span>
          </span>
          <span lang="en" className="mt-2 block font-heading font-bold">
            {name}
          </span>
        </li>
      ))}
    </ul>
  );
}
