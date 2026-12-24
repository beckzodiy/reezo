"use client";

import { EXAM } from "@/lib/skills";
import { EXAM_LISTENING, EXAM_MINUTES, EXAM_READING, EXAM_WRITING } from "@/lib/skills/exam";
import { XP } from "@/lib/xp";
import Soniya from "../Soniya";
import type { GameState } from "../types";
import { Art, Header } from "../ui";
import { K, SKILL_TEXTS } from "./texts";

/** What the exam is like, before it starts */
export default function ExamPage({ game, onOpen, onBack }: { game: GameState; onOpen: (id: string) => void; onBack: () => void }) {
  const best: number | undefined = game.scores[EXAM];
  const parts = {
    reading: K.exam.parts.reading(EXAM_READING.questions.length),
    listening: K.exam.parts.listening(EXAM_LISTENING.questions.length),
    writing: K.exam.parts.writing(EXAM_WRITING.least),
  };
  return (
    <>
      <Header title={SKILL_TEXTS.exam.title} onBack={onBack} />
      <Soniya mood="hello" line="exam">
        {SKILL_TEXTS.exam.about}
      </Soniya>
      <ul className="tg-card mt-5 divide-y-2 divide-tg-line rounded-2xl px-4">
        {(Object.keys(parts) as (keyof typeof parts)[]).map((part) => (
          <li key={part} className="flex items-center gap-3 py-3">
            <Art name={part} className="h-11 w-11 flex-shrink-0" />
            <span className="leading-tight">
              <span lang="en" className="block font-heading font-bold">
                {SKILL_TEXTS[part].title}
              </span>
              <span className="tg-hint mt-0.5 block text-sm">{parts[part]}</span>
            </span>
          </li>
        ))}
      </ul>
      <ul className="my-5 list-disc space-y-1 pl-5">
        {K.exam.rules(EXAM_MINUTES).map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      {best !== undefined && (
        <p className="mb-4 rounded-2xl bg-tg-blue-tint p-4 text-center font-bold text-tg-blue-text">{K.best(best)}</p>
      )}
      <button
        type="button"
        data-vibrate="press"
        onClick={() => onOpen(EXAM)}
        className="tg-button w-full rounded-full py-4 font-heading text-lg font-bold"
      >
        {K.exam.start}
      </button>
      {!game.exercisesDone.includes(EXAM) && (
        <p className="tg-hint mt-3 text-center text-sm">{K.exam.prize(XP.exam)}</p>
      )}
    </>
  );
}
