"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { getIelts } from "@/lib/skills";
import { getFirst, getItems, IELTS, IELTS_MINUTES, isRight, toBand, toLetter } from "@/lib/skills/ielts";
import { WORDS } from "@/lib/skills/ielts/words";
import { useBackButton } from "@/lib/telegramWebApp";
import { IELTS_LEAST, XP } from "@/lib/xp";
import { preloadMoves } from "../bota/sheets";
import type { PlayerApp } from "../player/ExercisePlayer";
import Finish from "../player/Finish";
import { BUTTON, Player, QUIET_BUTTON, Screen } from "../player/parts";
import Sheet from "../Sheet";
import { Segmented } from "../ui";
import { getPassages, readDraft, saveDraft, type Draft } from "./ielts";
import IeltsQuestions, { IeltsReview } from "./IeltsQuestions";
import { Clock } from "./parts";
import ReadingText from "./ReadingText";
import { K } from "./texts";
import { useCountdown } from "./useCountdown";

const WARN_AT = 5 * 60;
type Side = "text" | "questions";

/**
 * An IELTS Reading test with its three texts against the clock, or one text of it without. The student goes back and
 * forth between text and questions, and what was right is only shown at the end.
 */
export default function IeltsPlayer({
  id,
  game,
  goal,
  onFinish,
  onClose,
}: PlayerApp & { id: string; onFinish: (score: number) => Promise<unknown> }) {
  const [before] = useState(game);
  const { test, passage } = getIelts(id)!;
  const isTest = !passage;
  const passages = useMemo(
    () => getPassages(id).map((p, i) => ({ ...p, first: getFirst(IELTS[test - 1], passage ? passage - 1 : i), count: getItems(p).length })),
    [id, test, passage]
  );
  const [draft, setDraft] = useState<Draft | undefined>(() => readDraft(id) ?? (isTest ? undefined : { answers: {}, endsAt: null }));
  const [status, setStatus] = useState<"writing" | "done" | "review">("writing");
  const [isTimeOver, setTimeOver] = useState(false);
  const [open, setOpen] = useState(0);
  const [side, setSide] = useState<Side>("text");
  const [isAsking, setAsking] = useState(false);
  useBackButton(isAsking ? () => setAsking(false) : null);

  const answers = draft?.answers ?? {};
  const isWriting = status === "writing";
  useEffect(() => void preloadMoves(["grad", "strong"], true), []);
  useEffect(() => {
    if (draft && isWriting) saveDraft(id, draft);
  }, [id, draft, isWriting]);

  const submit = () => {
    saveDraft(id, null);
    setAsking(false);
    setStatus("done");
  };
  const { left, isLate } = useCountdown((isWriting && draft?.endsAt) || null, WARN_AT, () => {
    setTimeOver(true);
    submit();
  });

  const results = passages.map((p) => getItems(p).filter((item, i) => isRight(item, answers[p.first + i])).length);
  const right = results.reduce((sum, n) => sum + n, 0);
  const all = passages.reduce((sum, { count }) => sum + count, 0);
  const percent = Math.round((right / all) * 100);
  const countAnswered = ({ first, count }: { first: number; count: number }) =>
    Array.from({ length: count }, (_, i) => answers[first + i]).filter((answer) => answer?.trim()).length;
  const answered = passages.reduce((sum, p) => sum + countAnswered(p), 0);

  if (!draft)
    return (
      <Player progress={null} isFree thing="sinov" onClose={onClose}>
        <Screen
          footer={
            <button
              type="button"
              data-vibrate="press"
              onClick={() => setDraft({ answers: {}, endsAt: Date.now() + IELTS_MINUTES * 60_000 })}
              className={BUTTON}
            >
              {K.ielts.start}
            </button>
          }
        >
          <h1 className="font-heading text-2xl font-bold">
            {K.ielts.title} · {K.ielts.test(test)}
          </h1>
          <p className="tg-hint mt-1 font-semibold">{K.ielts.facts(all, IELTS_MINUTES)}</p>
          <ol lang="en" className="tg-card mt-5 divide-y divide-tg-line rounded-2xl px-4">
            {passages.map(({ title, emoji, first, count }) => (
              <li key={title} className="flex items-center gap-3 py-3">
                <span aria-hidden className="text-3xl">
                  {emoji}
                </span>
                <span className="leading-tight">
                  <span className="block font-heading font-bold">{title}</span>
                  <span lang="uz" className="tg-hint text-sm">
                    {K.ielts.range(first, first + count - 1)}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <ul className="my-5 list-disc space-y-1.5 pl-5">
            {K.ielts.rules(IELTS_MINUTES, XP.ielts).map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </Screen>
      </Player>
    );

  if (status === "done") {
    const isWon = percent >= IELTS_LEAST;
    return (
      <Finish
        title={isTest ? K.ielts.band(toBand(right)) : `${percent}%`}
        caption={isWon ? "ielts" : "tryAgain"}
        move={isWon ? "grad" : "strong"}
        isWon={isWon}
        before={before}
        game={game}
        goal={goal}
        onSave={() => onFinish(percent)}
        onClose={() => setStatus("review")}
      >
        <p className="mt-4 max-w-xs font-bold">
          {isTimeOver && `${K.exam.timeOver} `}
          {K.ielts.right(right, all)}
        </p>
        {isTest && (
          <>
            <Results results={results.map((n, i) => ({ right: n, all: passages[i].count }))} />
            <p className="tg-hint mt-3 max-w-xs text-sm">{K.ielts.estimate}</p>
          </>
        )}
        {!isWon && <p className="tg-hint mt-2 max-w-xs text-sm">{K.ielts.least}</p>}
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
          <p className="tg-hint mt-1 font-semibold">
            {isTest && `${K.ielts.band(toBand(right))} · `}
            {K.ielts.right(right, all)}
          </p>
          {passages.map((p) => (
            <section key={p.title} className="mt-6">
              <h2 lang="en" className="mb-3 font-heading text-lg font-bold">
                {p.title}
              </h2>
              <IeltsReview passage={p} first={p.first} answers={answers} isRight={isRight} />
            </section>
          ))}
        </Screen>
      </Player>
    );

  const isLast = open === passages.length - 1;
  const goTo = (next: number) => {
    setOpen(next);
    setSide("text");
  };
  return (
    <>
      <Player
        progress={{ value: answered, max: all }}
        right={isTest ? <Clock left={left} isLate={isLate} /> : <span className="text-sm font-bold">{`${answered}/${all}`}</span>}
        isFree={!isTest && answered === 0}
        thing={isTest ? "sinov" : "mashq"}
        leaving={isTest ? K.ielts.leaving.test : K.ielts.leaving.practice}
        onClose={onClose}
      >
        <div className="tg-ielts flex min-h-0 flex-1 flex-col">
          {isTest && (
            <div className="px-4 pb-2" data-hides>
              <Segmented
                options={passages.map((p, i) => ({ id: i, label: K.ielts.passage(i + 1), note: K.ielts.answered(countAnswered(p), p.count) }))}
                value={open}
                onChange={goTo}
              />
            </div>
          )}
          {/* All of them stay, so that each one keeps its place while the student looks something up */}
          <div className="relative min-h-0 flex-1">
            {passages.map((p, i) => (
              <div key={p.title}>
                <Pane isShown={i === open && side === "text"}>
                  <h1 lang="en" className="mb-3 font-heading text-2xl font-bold leading-tight">
                    {p.title}
                  </h1>
                  {!isTest && <p className="tg-hint mb-4 text-sm font-semibold">{K.reading.hint}</p>}
                  {isTest ? <PlainText text={p.text} hasLetters={p.hasLetters} /> : <ReadingText text={p.text} words={WORDS} hasLetters={p.hasLetters} />}
                </Pane>
                <Pane isShown={i === open && side === "questions"}>
                  <IeltsQuestions
                    passage={p}
                    first={p.first}
                    answers={answers}
                    onAnswer={(number, answer) => setDraft((old) => old && { ...old, answers: { ...old.answers, [number]: answer } })}
                  />
                </Pane>
              </div>
            ))}
          </div>
          <div className="tg-player-footer flex flex-shrink-0 items-center gap-3 px-4 pt-3" data-hides>
            <Segmented
              className="min-w-0 flex-1"
              options={[
                { id: "text", label: K.ielts.text },
                { id: "questions", label: K.ielts.questions },
              ]}
              value={side}
              onChange={setSide}
            />
            {(side === "questions" || (isTest && isLast)) && (
              <button
                type="button"
                data-vibrate="press"
                onClick={() => {
                  if (!isLast) goTo(open + 1);
                  else if (answered < all) setAsking(true);
                  else submit();
                }}
                className="tg-button flex-shrink-0 rounded-full px-5 py-2.5 font-heading font-bold"
              >
                {isLast ? K.exam.submit : K.ielts.nextPassage}
              </button>
            )}
          </div>
        </div>
      </Player>
      {isAsking && (
        <Sheet label={K.exam.sure} onClose={() => setAsking(false)}>
          <h2 className="font-heading text-xl font-bold">{K.exam.sure}</h2>
          <p className="mb-5 mt-1">{K.exam.open(all - answered)}</p>
          <button type="button" onClick={() => setAsking(false)} className={BUTTON}>
            {isTest ? K.exam.stay : K.reading.close}
          </button>
          <button type="button" onClick={submit} className={QUIET_BUTTON}>
            {K.exam.submit}
          </button>
        </Sheet>
      )}
    </>
  );
}

/** One of several things that scroll in the same place */
const Pane = ({ isShown, children }: { isShown: boolean; children: ReactNode }) => (
  <div className={`tg-player-content absolute inset-0 overflow-y-auto overflow-x-hidden px-4 pb-8 pt-2 ${isShown ? "" : "invisible"}`}>
    {children}
  </div>
);

const PlainText = ({ text, hasLetters }: { text: string[]; hasLetters?: boolean }) => (
  <article lang="en" className="space-y-4 text-left text-[1.0625rem] leading-relaxed">
    {text.map((paragraph, i) => (
      <p key={paragraph}>
        {hasLetters && <b className="mr-2 text-tg-blue-text">{toLetter(i)}</b>}
        {paragraph}
      </p>
    ))}
  </article>
);

const Results = ({ results }: { results: { right: number; all: number }[] }) => (
  <dl className="mt-4 flex w-full max-w-xs gap-2.5">
    {results.map(({ right, all }, i) => (
      <div key={i} className="min-w-0 flex-1 rounded-2xl bg-tg-soft py-2 text-center">
        <dt className="tg-hint text-xs font-semibold">{K.ielts.passage(i + 1)}</dt>
        <dd className="font-heading text-lg font-bold">
          {right}/{all}
        </dd>
      </div>
    ))}
  </dl>
);
