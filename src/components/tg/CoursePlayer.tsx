"use client";

import { COURSE, type CourseLesson } from "@/lib/course";
import { buildExercises } from "@/lib/exercises";
import { XP } from "@/lib/xp";
import { SayButton } from "./ExerciseView";
import Mascot from "./Mascot";
import ExercisePlayer, { type Outcome, type PlayerApp } from "./player/ExercisePlayer";
import { Message, PICTURE } from "./player/parts";
import { Art } from "./ui";

/** One lesson of the course: new words, exercises and the result. */
export default function CoursePlayer({
  lesson,
  isRepeat,
  ...app
}: PlayerApp & {
  lesson: CourseLesson;
  /** Finished before, so it costs no hearts and gives fewer XP */
  isRepeat: boolean;
  onFinish: (outcome: Outcome) => Promise<unknown>;
  onLeave: (mistakes: string[]) => void;
}) {
  const unit = COURSE.findIndex((u) => u.lessons.includes(lesson));
  return (
    <ExercisePlayer
      build={() => buildExercises(lesson)}
      costsHearts={!isRepeat}
      startLabel={isRepeat ? "Boshlash" : `Boshlash +${XP.course} XP`}
      startLine="letsGo"
      intro={<Intro lesson={lesson} unit={unit} isRepeat={isRepeat} />}
      title={lesson.isReview ? `${unit + 1}-bo'lim yakunlandi!` : "Dars yakunlandi!"}
      picture={lesson.isReview && <Art name="trophy" className="absolute -right-14 bottom-0 w-20" />}
      {...app}
    />
  );
}

function Intro({ lesson, unit, isRepeat }: { lesson: CourseLesson; unit: number; isRepeat: boolean }) {
  if (lesson.isReview)
    return <Message picture={<Art name="trophy" className={PICTURE} />} title={`${unit + 1}-${lesson.title.toLowerCase()}`} text={lesson.tip} />;

  // English stands in quotation marks
  const parts = lesson.tip.split(/“([^”]+)”/);
  return (
    <>
      <div className="mb-5 flex items-center gap-4">
        <Mascot className="w-24 flex-shrink-0" />
        <div>
          <p className="tg-hint text-sm font-semibold">
            {unit + 1}-bo&apos;lim · {COURSE[unit].lessons.indexOf(lesson) + 1}-dars
          </p>
          <h1 className="font-heading text-2xl font-bold leading-tight">{lesson.title}</h1>
        </div>
      </div>
      {isRepeat && (
        <p className="mb-4 rounded-2xl bg-tg-blue-tint p-4 text-sm font-semibold text-tg-blue-text">
          🌱 Takrorlashda yurak ketmaydi, daraxtingiz esa o&apos;sadi. Kuniga bir marta +{XP.practice} XP!
        </p>
      )}
      <p className="tg-card mb-4 rounded-2xl p-4 leading-relaxed">
        {parts.map((part, i) =>
          i % 2 ? (
            <b key={i} className="text-tg-blue-text">
              {part}
            </b>
          ) : (
            part
          )
        )}
      </p>
      <section className="tg-card rounded-2xl px-4 py-3">
        <h2 className="font-heading font-bold">Yangi so&apos;zlar</h2>
        <ul className="divide-y-2 divide-tg-line">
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
