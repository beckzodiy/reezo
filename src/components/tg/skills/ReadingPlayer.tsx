"use client";

import { useState } from "react";
import { buildQuestions } from "@/lib/exercises";
import { READING } from "@/lib/skills/reading";
import { useBackButton } from "@/lib/telegramWebApp";
import ExercisePlayer, { type Outcome, type PlayerApp } from "../player/ExercisePlayer";
import ClipBar from "./ClipBar";
import { ShowText, TextSheet, TopicTitle } from "./parts";
import ReadingText from "./ReadingText";
import { K } from "./texts";
import { useRecording } from "./useRecording";

/** A text, and questions about it. The text can be opened again at every question. */
export default function ReadingPlayer({
  number,
  ...app
}: PlayerApp & { number: number; onFinish: (outcome: Outcome) => Promise<unknown> }) {
  const topic = READING[number - 1];
  const [isOpen, setOpen] = useState(false);
  useBackButton(isOpen ? () => setOpen(false) : null);
  return (
    <>
      <ExercisePlayer
        build={() => buildQuestions(topic.questions)}
        costsHearts={false}
        startLabel={K.toQuestions}
        startLine="youCan"
        intro={
          <>
            <TopicTitle topic={topic} />
            <ReadAloud name={`reading-${number}`} text={topic.text} />
          </>
        }
        help={<ShowText onClick={() => setOpen(true)} />}
        thing="mashq"
        title={K.reading.finished}
        {...app}
      />
      {isOpen && (
        <TextSheet title={topic.title} onClose={() => setOpen(false)}>
          <h2 className="mb-3 font-heading text-xl font-bold">{topic.title}</h2>
          <ReadingText text={topic.text} />
        </TextSheet>
      )}
    </>
  );
}

function ReadAloud({ name, text }: { name: string; text: string[] }) {
  const clip = useRecording(name);
  return (
    <>
      <ClipBar clip={clip} />
      <p className="tg-hint my-4 text-center text-sm font-semibold">{K.reading.hint}</p>
      <ReadingText text={text} active={clip.part} />
    </>
  );
}
