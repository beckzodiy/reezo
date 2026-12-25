"use client";

import { useEffect, useMemo, useState } from "react";
import { buildQuestions, checkAnswer, type Exercise } from "@/lib/exercises";
import { countWords, findSlips, scoreText } from "@/lib/skills/check";
import { EXAM_LISTENING, EXAM_MINUTES, EXAM_READING, EXAM_WRITING } from "@/lib/skills/exam";
import { stopTalking } from "@/lib/sound";
import { useBackButton, vibrate } from "@/lib/telegramWebApp";
import { EXAM_PASS } from "@/lib/xp";
import { preloadMoves } from "../bota/sheets";
import ExerciseView from "../ExerciseView";
import type { PlayerApp } from "../player/ExercisePlayer";
import Finish from "../player/Finish";
import { BUTTON, Player, QUIET_BUTTON, Screen } from "../player/parts";
import Sheet from "../Sheet";
import ClipBar from "./ClipBar";
import { Speakers } from "./ListeningPlayer";
import { ShowText, TextSheet } from "./parts";
import TextField from "./TextField";
import { explain, K, SKILL_TEXTS } from "./texts";
import { useRecording } from "./useRecording";

type Part = "reading" | "listening" | "writing";
type Question = Extract<Exercise, { kind: "question" }>;
/** Every page of the exam. A part with questions starts with its text or conversation */
type Page = { part: Part; question?: number };

const PARTS: Part[] = ["reading", "listening", "writing"];
const LAST_MINUTE = 60;

/** Reading, listening and writing against the clock. What was right is only shown at the end. */
export default function ExamPlayer({
  game,
  goal,
  onFinish,
  onClose,
}: PlayerApp & { onFinish: (score: number) => Promise<unknown> }) {
  const [before] = useState(game);
  const [questions] = useState(() => ({
    reading: buildQuestions(EXAM_READING.questions) as Question[],
    listening: buildQuestions(EXAM_LISTENING.questions) as Question[],
    writing: [] as Question[],
  }));
  const pages = useMemo(
    () => PARTS.flatMap((part): Page[] => [{ part }, ...questions[part].map((_, question) => ({ part, question }))]),
    [questions]
  );
  const [position, setPosition] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [text, setText] = useState("");
  const [sheet, setSheet] = useState<"text" | "submit" | null>(null);
  const [status, setStatus] = useState<"writing" | "done" | "review">("writing");
  const [endsAt] = useState(() => Date.now() + EXAM_MINUTES * 60_000);
  const [left, setLeft] = useState(EXAM_MINUTES * 60);
  const clip = useRecording("exam");
  useBackButton(sheet ? () => setSheet(null) : null);

  useEffect(() => void preloadMoves(["grad", "strong"], true), []);

  const submit = () => {
    stopTalking();
    setSheet(null);
    setStatus("done");
  };

  // By the clock, because the timers of a phone stop while its screen is off
  const isRunning = status === "writing";
  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))), 500);
    return () => clearInterval(timer);
  }, [isRunning, endsAt]);
  const isLastMinute = left <= LAST_MINUTE;
  const isTimeOver = left === 0;
  useEffect(() => {
    if (isTimeOver) submit();
    else if (isLastMinute) vibrate("warning");
  }, [isLastMinute, isTimeOver]);

  const isRight = (part: Part, question: number) =>
    checkAnswer(questions[part][question], answers[`${part} ${question}`] ?? "") === "right";
  const scores = PARTS.map((part) => {
    const all = questions[part];
    const right = all.filter((_, i) => isRight(part, i)).length;
    return { part, score: all.length ? Math.round((right / all.length) * 100) : scoreText(text, EXAM_WRITING.least) };
  });
  const total = Math.round(scores.reduce((sum, { score }) => sum + score, 0) / PARTS.length);

  if (status === "done") {
    const isPassed = total >= EXAM_PASS;
    return (
      <Finish
        title={isPassed ? K.exam.passed(total) : K.exam.failed(total)}
        caption={isPassed ? "passed" : "tryAgain"}
        move={isPassed ? "grad" : "strong"}
        isWon={isPassed}
        before={before}
        game={game}
        goal={goal}
        onSave={() => onFinish(total)}
        onClose={() => setStatus("review")}
      >
        {(isTimeOver || !isPassed) && (
          <p className="mt-4 max-w-xs text-sm font-semibold">
            {isTimeOver && `${K.exam.timeOver} `}
            {!isPassed && K.exam.toPass}
          </p>
        )}
        <Scores scores={scores} />
      </Finish>
    );
  }

  if (status === "review")
    return (
      <Player progress={null} isFree onClose={onClose}>
        <Screen
          footer={
            <button type="button" onClick={onClose} className={BUTTON}>
              {K.exam.close}
            </button>
          }
        >
          <h1 className="font-heading text-2xl font-bold">{K.exam.review}</h1>
          <Scores scores={scores} />
          {PARTS.map((part) => (
            <section key={part} className="mt-6">
              <h2 lang="en" className="mb-3 font-heading text-lg font-bold">
                {SKILL_TEXTS[part].title}
              </h2>
              {part === "writing" ? (
                <WritingReview text={text} />
              ) : (
                <ol className="space-y-3">
                  {questions[part].map((question, i) => (
                    <Answer key={i} question={question} given={answers[`${part} ${i}`]} isRight={isRight(part, i)} />
                  ))}
                </ol>
              )}
            </section>
          ))}
        </Screen>
      </Player>
    );

  const { part, question } = pages[position];
  const exercise = question === undefined ? undefined : questions[part][question];
  const answer = answers[`${part} ${question}`] ?? "";
  const isLast = position === pages.length - 1;
  const open = questions.reading.length + questions.listening.length - Object.values(answers).filter(Boolean).length;
  const words = countWords(text);
  const go = (step: number) => {
    if (part !== pages[position + step].part) stopTalking();
    setPosition(position + step);
  };
  const label = isLast ? K.exam.submit : exercise ? (answer ? K.exam.nextQuestion : K.exam.skip) : K.toQuestions;

  return (
    <>
      <Player
        progress={{ value: position, max: pages.length }}
        right={
          <span
            role="timer"
            aria-label={K.exam.time}
            className={`font-heading font-bold tabular-nums ${isLastMinute ? "text-tg-red-text" : ""}`}
          >
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </span>
        }
        isFree={false}
        thing="sinov"
        onClose={onClose}
      >
        <Screen
          key={position} // starts at the top
          footer={
            <div className="flex gap-3">
              {position > 0 && (
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="flex-shrink-0 rounded-full border-2 border-tg-line px-5 font-heading font-bold"
                >
                  {K.exam.previous}
                </button>
              )}
              <button
                type="button"
                data-vibrate="press"
                onClick={() => {
                  if (!isLast) go(1);
                  else if (open > 0 || words < EXAM_WRITING.least) setSheet("submit");
                  else submit();
                }}
                className={exercise && !answer ? "flex-1 rounded-full py-3.5 font-heading font-bold" : BUTTON}
              >
                {label}
              </button>
            </div>
          }
        >
          <p className="tg-hint mb-1 text-sm font-semibold">
            {PARTS.indexOf(part) + 1}/{PARTS.length} · <span lang="en">{SKILL_TEXTS[part].title}</span>
          </p>
          {part === "writing" && (
            <>
              <h1 className="font-heading text-xl font-bold">{K.exam.write}</h1>
              <ul className="mb-4 mt-2 list-disc space-y-0.5 pl-5">
                {EXAM_WRITING.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <TextField value={text} label={K.exam.write} isLong least={EXAM_WRITING.least} onChange={setText} />
            </>
          )}
          {part === "reading" && !exercise && (
            <>
              <h1 className="mb-3 font-heading text-xl font-bold">{K.exam.read}</h1>
              <ExamText />
            </>
          )}
          {part === "listening" && !exercise && (
            <>
              <h1 className="mb-4 font-heading text-xl font-bold">{K.exam.listen}</h1>
              <Speakers conversation={EXAM_LISTENING} clip={clip} />
            </>
          )}
          {part === "listening" && <ClipBar clip={clip} canSlow={false} className={exercise ? "mb-5" : "mt-4"} />}
          {part === "reading" && exercise && <ShowText onClick={() => setSheet("text")} />}
          {exercise && (
            <ExerciseView
              exercise={exercise}
              answer={answer}
              onAnswer={(given) => setAnswers({ ...answers, [`${part} ${question}`]: given })}
              verdict={null}
              onCannotListen={() => {}}
            />
          )}
        </Screen>
      </Player>
      {sheet === "text" && (
        <TextSheet title={EXAM_READING.title} onClose={() => setSheet(null)}>
          <ExamText />
        </TextSheet>
      )}
      {sheet === "submit" && (
        <Sheet label={K.exam.sure} onClose={() => setSheet(null)}>
          <h2 className="font-heading text-xl font-bold">{K.exam.sure}</h2>
          <p className="mb-5 mt-1">
            {open > 0 && `${K.exam.open(open)} `}
            {words < EXAM_WRITING.least && K.exam.short(words, EXAM_WRITING.least)}
          </p>
          <button type="button" onClick={() => setSheet(null)} className={BUTTON}>
            {K.exam.stay}
          </button>
          <button type="button" onClick={submit} className={QUIET_BUTTON}>
            {K.exam.submit}
          </button>
        </Sheet>
      )}
    </>
  );
}

const ExamText = () => (
  <article lang="en" className="space-y-3 text-left text-lg leading-relaxed">
    <h2 className="font-heading text-xl font-bold">{EXAM_READING.title}</h2>
    {EXAM_READING.text.map((paragraph) => (
      <p key={paragraph}>{paragraph}</p>
    ))}
  </article>
);

const Scores = ({ scores }: { scores: { part: Part; score: number }[] }) => (
  <dl className="mt-4 flex w-full max-w-xs gap-2.5">
    {scores.map(({ part, score }) => (
      <div key={part} className="min-w-0 flex-1 rounded-2xl bg-tg-soft py-2 text-center">
        <dt lang="en" className="tg-hint text-xs font-semibold">
          {SKILL_TEXTS[part].title}
        </dt>
        <dd className={`font-heading text-lg font-bold ${score >= EXAM_PASS ? "text-tg-green-text" : "text-tg-red-text"}`}>
          {score}%
        </dd>
      </div>
    ))}
  </dl>
);

/** A question of the exam with what was answered and what is right */
function Answer({ question, given, isRight }: { question: Question; given?: string; isRight: boolean }) {
  return (
    <li className="tg-card rounded-2xl p-4">
      <p className="flex gap-2 font-bold leading-snug">
        <span aria-hidden className={isRight ? "text-tg-green-text" : "text-tg-red-text"}>
          {isRight ? "✓" : "✕"}
        </span>
        <span lang="en">{question.ask}</span>
      </p>
      <p className={`mt-1.5 ${isRight ? "text-tg-green-text" : "text-tg-red-text"}`}>
        {K.exam.yours} <b>{given || K.exam.none}</b>
      </p>
      {!isRight && (
        <>
          <p className="mt-1">
            {K.exam.right} <b>{question.answer}</b>
          </p>
          <p lang="en" className="tg-hint mt-2 border-l-4 border-tg-line pl-2.5 text-sm">
            {question.proof}
          </p>
        </>
      )}
    </li>
  );
}

function WritingReview({ text }: { text: string }) {
  const notes = findSlips(text, EXAM_WRITING.least).map(explain);
  return (
    <>
      <p className="tg-hint mb-3 text-sm">{K.exam.checked}</p>
      {notes.length > 0 ? (
        <ul className="mb-3 list-disc space-y-0.5 pl-5 text-tg-red-text">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : (
        <p className="mb-3 font-bold text-tg-green-text">✓ {K.exam.clean}</p>
      )}
      {text.trim() && (
        <p lang="en" className="tg-card mb-3 whitespace-pre-wrap break-words rounded-2xl p-4 leading-relaxed">
          {text.trim()}
        </p>
      )}
      <h3 className="mb-1.5 font-heading font-bold">{K.writing.model}</h3>
      <p lang="en" className="rounded-2xl bg-tg-blue-tint p-4 leading-relaxed">
        {EXAM_WRITING.model}
      </p>
    </>
  );
}
