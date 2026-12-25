"use client";

import { CheckCircle2 } from "lucide-react";
import type { Skill } from "@/lib/skills";
import { IELTS } from "@/lib/skills/ielts";
import { LISTENING } from "@/lib/skills/listening";
import { READING } from "@/lib/skills/reading";
import { SPEAKING } from "@/lib/skills/speaking";
import type { Level, Topic } from "@/lib/skills/types";
import { WRITING } from "@/lib/skills/writing";
import { XP } from "@/lib/xp";
import Bubble from "../bota/Bubble";
import type { Move } from "../bota/moves";
import type { GameState } from "../types";
import { Bar, Header } from "../ui";
import { K, LEVELS, SKILL_TEXTS } from "./texts";

const TOPICS: Record<Skill, Topic[]> = { reading: READING, listening: LISTENING, writing: WRITING, speaking: SPEAKING };
const MOVES: Record<Skill, Move> = { reading: "read", listening: "listen", writing: "write", speaking: "speak" };

/** All exercises of a skill, from easy to hard. Every one is open from the start. */
export default function SkillPage({
  skill,
  game,
  onOpen,
  onBack,
}: {
  skill: Skill;
  game: GameState;
  onOpen: (id: string) => void;
  onBack: () => void;
}) {
  const topics = TOPICS[skill].map((topic, i) => ({ ...topic, id: `${skill}-${i + 1}` }));
  const isDone = (id: string) => game.exercisesDone.includes(id);
  const done = topics.filter(({ id }) => isDone(id)).length;
  const { title, about } = SKILL_TEXTS[skill];
  return (
    <>
      <Header title={title} onBack={onBack} />
      <Bubble move={MOVES[skill]}>{about}</Bubble>
      <div className="mb-6 mt-5">
        <p className="mb-1.5 text-sm font-bold">{K.progress(done, topics.length)}</p>
        <Bar value={done} max={topics.length} />
      </div>
      {(Object.keys(LEVELS).map(Number) as Level[]).map((level) => (
        <section key={level} className="mb-6">
          <h2 className="mb-3 font-heading text-lg font-bold">{LEVELS[level]}</h2>
          <ul className="space-y-3">
            {topics
              .filter((topic) => topic.level === level)
              .map(({ id, emoji, title: name, uz }) => (
                <TopicCard key={id} emoji={emoji} title={name} uz={uz} score={game.scores[id]} isDone={isDone(id)} xp={XP[skill]} onOpen={() => onOpen(id)} />
              ))}
          </ul>
        </section>
      ))}
      {skill === "reading" && (
        <section className="mb-6">
          <h2 className="font-heading text-lg font-bold">{K.ielts.title}</h2>
          <p className="mb-3 mt-1 text-sm">{K.ielts.practice}</p>
          <ul className="space-y-3">
            {IELTS.flatMap(({ passages }, i) =>
              passages.map(({ emoji, title: name, uz }, j) => {
                const id = `ielts-${i + 1}-${j + 1}`;
                return <TopicCard key={id} emoji={emoji} title={name} uz={uz} score={game.scores[id]} isDone={isDone(id)} xp={XP.reading} onOpen={() => onOpen(id)} />;
              })
            )}
          </ul>
          <p className="tg-hint mt-3 text-sm">{K.ielts.sameTexts}</p>
        </section>
      )}
      {done > 0 && <p className="tg-hint mb-6 text-center text-sm">{K.repeat(XP.practice)}</p>}
    </>
  );
}

function TopicCard({
  emoji,
  title,
  uz,
  score,
  isDone,
  xp,
  onOpen,
}: Pick<Topic, "emoji" | "title" | "uz"> & { score?: number; isDone: boolean; xp: number; onOpen: () => void }) {
  return (
    <li>
      <button
        type="button"
        data-vibrate="press"
        onClick={onOpen}
        className="tg-card tg-press flex w-full items-center gap-3 rounded-2xl p-3 text-left"
      >
        <span aria-hidden className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-tg-soft text-3xl">
          {emoji}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span lang="en" className="block font-heading font-bold">
            {title}
          </span>
          <span className="tg-hint mt-0.5 block text-sm">{uz}</span>
        </span>
        {isDone ? (
          <span className="flex flex-shrink-0 items-center gap-1.5 text-sm font-bold text-tg-green-text">
            {score !== undefined && `${score}%`}
            <CheckCircle2 aria-label={K.done} className="h-6 w-6" />
          </span>
        ) : (
          <span className="flex-shrink-0 text-sm font-bold text-tg-green-text">+{xp} XP</span>
        )}
      </button>
    </li>
  );
}
