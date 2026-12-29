"use client";

import { useState } from "react";
import { COURSE, type CourseLesson } from "@/lib/course";
import { buildExercises, buildFirst } from "@/lib/exercises";
import { XP } from "@/lib/xp";
import Bota from "./bota/Bota";
import { SayButton } from "./ExerciseView";
import MistakesPlayer from "./MistakesPlayer";
import ExercisePlayer, { type Outcome, type PlayerApp } from "./player/ExercisePlayer";
import { Message, PICTURE } from "./player/parts";
import { Art, Marked } from "./ui";

/** One lesson of the course: new words, exercises and the result. Without hearts it can wait until old mistakes are fixed. */
export default function CoursePlayer({
  lesson,
  isRepeat,
  isFirst,
  onFixed,
  ...app
}: PlayerApp & {
  lesson: CourseLesson;
  /** The student has never learned anything here. Then it is very short, begins at once and costs no hearts */
  isFirst: boolean;
  /** Finished before, so it costs no hearts and gives fewer XP. Lessons skipped by choosing a level are not finished */
  isRepeat: boolean;
  onFinish: (outcome: Outcome) => Promise<unknown>;
  onLeave: (mistakes: string[]) => void;
  /** Saves the session with old mistakes that brings a heart back */
  onFixed: (outcome: Outcome) => Promise<unknown>;
}) {
  const [isFixing, setFixing] = useState(false);
  const unit = COURSE.findIndex((u) => u.lessons.includes(lesson));
  return (
    <>
      <ExercisePlayer
        build={() => (isFirst ? buildFirst(lesson) : buildExercises(lesson))}
        costsHearts={!isRepeat && !isFirst}
        startLabel={isRepeat ? "Boshlash" : `Boshlash +${XP.course} XP`}
        intro={isFirst ? null : <Intro lesson={lesson} unit={unit} isRepeat={isRepeat} />}
        title={isFirst ? "Birinchi darsingiz yakunlandi!" : lesson.isReview ? `${unit + 1}-bo'lim yakunlandi!` : "Dars yakunlandi!"}
        finalMove={lesson.isReview ? "trophy" : undefined}
        isPaused={isFixing}
        onFix={() => setFixing(true)}
        {...app}
      />
      {isFixing && <MistakesPlayer {...app} onFinish={onFixed} onNext={undefined} onClose={() => setFixing(false)} />}
    </>
  );
}

function Intro({ lesson, unit, isRepeat }: { lesson: CourseLesson; unit: number; isRepeat: boolean }) {
  if (lesson.isReview)
    return <Message picture={<Art name="trophy" className={PICTURE} />} title={`${unit + 1}-${lesson.title.toLowerCase()}`} text={lesson.tip} />;

  return (
    <>
      <div className="mb-5 flex items-center gap-4">
        <Bota move="hello" className="w-20" />
        <div>
          <p className="tg-hint text-sm font-semibold">
            {unit + 1}-bo&apos;lim · {COURSE[unit].lessons.indexOf(lesson) + 1}-dars
          </p>
          <h1 className="font-heading text-2xl font-bold leading-tight">{lesson.title}</h1>
        </div>
      </div>
      {isRepeat && (
        <p className="mb-4 rounded-2xl bg-tg-blue-tint p-4 text-sm font-semibold text-tg-blue-text">
          🌱 Bu darsni tugatgansiz, shuning uchun yurak ketmaydi. Kuniga bir marta +{XP.practice} XP gacha!
        </p>
      )}
      <p className="tg-card mb-4 rounded-2xl p-4 leading-relaxed">
        <Marked text={lesson.tip} />
      </p>
      <section className="tg-card rounded-2xl px-4 py-3">
        <h2 className="font-heading font-bold">Yangi so&apos;zlar</h2>
        <ul className="divide-y divide-tg-line">
          {lesson.words.map((word) => (
            <li key={word.en} className="flex items-center gap-3 py-2">
              <span className="min-w-0 flex-1 leading-snug">
                <b>{word.en}</b>
                <span className="tg-hint block text-sm">{word.uz}</span>
              </span>
              {word.emoji && <span aria-hidden className="text-2xl">{word.emoji}</span>}
              <SayButton text={word.en} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
