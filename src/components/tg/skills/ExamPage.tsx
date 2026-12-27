"use client";

import { useState } from "react";
import { EXAM } from "@/lib/skills";
import { EXAM_LISTENING, EXAM_MINUTES, EXAM_READING, EXAM_WRITING } from "@/lib/skills/exam";
import { getItems, IELTS, IELTS_MINUTES, toBand, toRight } from "@/lib/skills/ielts";
import { XP } from "@/lib/xp";
import Bubble from "../bota/Bubble";
import { M } from "../mock/texts";
import { getSkillPicture } from "../smallPicture";
import type { GameState } from "../types";
import { Art, Header, Segmented } from "../ui";
import { readDraft } from "./ielts";
import { K, SKILL_TEXTS } from "./texts";

type Kind = "own" | "ielts";
/** The page is built anew after every exam, and shows the same one again */
let lastKind: Kind = "own";

/** What the two exams for practice are like, before they start */
export default function ExamPage({ onBack, ...page }: { game: GameState; onOpen: (id: string) => void; onBack: () => void }) {
  const [kind, setKind] = useState(lastKind);
  return (
    <>
      <Header title={M.practice.name} onBack={onBack} />
      <Segmented
        className="mb-5"
        options={(["own", "ielts"] as const).map((id) => ({ id, label: K.ielts.tabs[id] }))}
        value={kind}
        onChange={(id) => setKind((lastKind = id))}
      />
      {kind === "own" ? <Own {...page} /> : <Ielts {...page} />}
    </>
  );
}

/** All IELTS Reading tests, with the best band of each */
function Ielts({ game, onOpen }: { game: GameState; onOpen: (id: string) => void }) {
  return (
    <>
      <Bubble move="read">{K.ielts.about}</Bubble>
      <ul className="mt-5 space-y-3">
        {IELTS.map(({ passages }, i) => {
          const id = `ielts-${i + 1}`;
          const score: number | undefined = game.scores[id];
          const endsAt = readDraft(id)?.endsAt;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onOpen(id)}
                className="tg-card tg-press flex w-full items-center gap-3 rounded-2xl p-4 text-left"
              >
                <Art name="exam" className="h-14 w-14 flex-shrink-0" />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block font-heading text-lg font-bold">
                    {K.ielts.title} · {K.ielts.test(i + 1)}
                  </span>
                  <span className="tg-hint mt-1 block text-sm">{K.ielts.facts(passages.flatMap(getItems).length, IELTS_MINUTES)}</span>
                  <span className={`mt-1 block text-sm font-bold ${endsAt ? "text-tg-red-text" : "text-tg-green-text"}`}>
                    {endsAt
                      ? K.ielts.continues(Math.ceil((endsAt - Date.now()) / 60_000))
                      : score !== undefined
                        ? K.ielts.band(toBand(toRight(score)))
                        : `+${XP.ielts} XP`}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="tg-hint mt-4 text-sm">{K.ielts.estimate}</p>
    </>
  );
}

/** Our own exam: reading, listening and writing */
function Own({ game, onOpen }: { game: GameState; onOpen: (id: string) => void }) {
  const best: number | undefined = game.scores[EXAM];
  const parts = {
    reading: K.exam.parts.reading(EXAM_READING.questions.length),
    listening: K.exam.parts.listening(EXAM_LISTENING.questions.length),
    writing: K.exam.parts.writing(EXAM_WRITING.least),
  };
  return (
    <>
      <Bubble move="think">{SKILL_TEXTS.exam.about}</Bubble>
      <ul className="tg-card mt-5 divide-y divide-tg-line rounded-2xl px-4">
        {(Object.keys(parts) as (keyof typeof parts)[]).map((part) => (
          <li key={part} className="flex items-center gap-3 py-3">
            <Art name={getSkillPicture(part)} className="h-11 w-11 flex-shrink-0" />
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
