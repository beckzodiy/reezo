"use client";

import { Fragment } from "react";
import { toLetter, type Group, type Item, type Passage } from "@/lib/skills/ielts";
import type { Answers } from "./ielts";
import { K } from "./texts";

const CHOICE = "tg-option min-h-[2.75rem] px-2 text-sm leading-tight";

/** All questions about one text, in groups like in the exam */
export default function IeltsQuestions({
  passage,
  first,
  answers,
  onAnswer,
}: {
  passage: Passage;
  /** Number of the first question */
  first: number;
  answers: Answers;
  onAnswer: (number: number, answer: string) => void;
}) {
  let number = first;
  return (
    <>
      {passage.groups.map((group) => {
        const from = number;
        number += group.items.length;
        return (
          <section key={from} className="mb-9">
            <h2 className="font-heading text-lg font-bold">{K.ielts.range(from, number - 1)}</h2>
            <p lang="en" className="mt-1 font-semibold">
              {group.task}
            </p>
            <p className="tg-hint mt-1 text-sm">{group.uz}</p>
            {group.kind === "list" && (
              <ol lang="en" className="tg-card mt-4 space-y-1.5 rounded-2xl p-4">
                {group.choices!.map((choice, i) => (
                  <li key={choice} className="flex gap-2 leading-snug">
                    <b className="w-6 flex-shrink-0 text-tg-blue-text">{toLetter(i, group.isRoman)}</b> {choice}
                  </li>
                ))}
              </ol>
            )}
            {group.title && (
              <h3 lang="en" className="mt-4 font-heading font-bold">
                {group.title}
              </h3>
            )}
            <ol className={group.kind === "gap" ? "tg-card mt-2 space-y-3 rounded-2xl p-4" : "mt-5 space-y-6"}>
              {group.items.map((item, i) => (
                <li key={item.ask} className="flex gap-2.5">
                  <span aria-hidden className={`w-6 flex-shrink-0 text-right font-bold text-tg-blue-text ${group.kind === "gap" ? "leading-[2.6rem]" : "pt-px"}`}>
                    {from + i}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Question
                      group={group}
                      item={item}
                      number={from + i}
                      answer={answers[from + i] ?? ""}
                      onAnswer={(answer) => onAnswer(from + i, answer)}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </>
  );
}

function Question({
  group: { kind, choices, isRoman },
  item: { ask, options },
  number,
  answer,
  onAnswer,
}: {
  group: Group;
  item: Item;
  number: number;
  answer: string;
  onAnswer: (answer: string) => void;
}) {
  if (kind === "gap") {
    const [before, after] = ask.split("___");
    return (
      <p lang="en" className="leading-[2.6rem]">
        {before}
        <input
          type="text"
          value={answer}
          onChange={(event) => onAnswer(event.target.value)}
          // The keyboard covers the lower half of the screen
          onFocus={({ currentTarget }) => setTimeout(() => currentTarget?.scrollIntoView({ block: "center" }), 350)}
          onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
          enterKeyHint="done"
          maxLength={40}
          aria-label={K.ielts.question(number)}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="tg-option h-10 w-36 max-w-full px-3 align-middle text-base focus:outline-none"
        />
        {after}
      </p>
    );
  }
  // A second tap takes an answer back
  const choice = (value: string) => ({
    type: "button" as const,
    "aria-pressed": answer === value,
    "data-vibrate": "select",
    "data-state": answer === value ? "picked" : undefined,
    onClick: () => onAnswer(answer === value ? "" : value),
  });
  return (
    <div role="group" aria-label={K.ielts.question(number)} lang="en">
      <p className="mb-2.5 font-semibold leading-snug">{ask}</p>
      {kind === "say" && (
        <div className="grid grid-cols-[1fr_1fr_1.35fr] gap-2">
          {choices!.map((value) => (
            <button key={value} {...choice(value)} className={CHOICE}>
              {value}
            </button>
          ))}
        </div>
      )}
      {kind === "list" && (
        <div className="flex flex-wrap gap-2">
          {choices!.map((name, i) => {
            const letter = toLetter(i, isRoman);
            return (
              <button key={letter} {...choice(letter)} aria-label={`${letter}: ${name}`} className={`${CHOICE} min-w-[2.75rem]`}>
                {letter}
              </button>
            );
          })}
        </div>
      )}
      {kind === "pick" && (
        <div className="space-y-2">
          {options!.map((option, i) => (
            <button key={option} {...choice(toLetter(i))} className="tg-option flex min-h-[2.75rem] w-full gap-2.5 px-3.5 py-2.5 text-left leading-snug">
              <b className="text-tg-blue-text">{toLetter(i)}</b>
              <span className="min-w-0 font-medium">{option}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** What a letter stands for, together with the letter */
function spell({ kind, choices, isRoman }: Group, { options }: Item, answer: string) {
  const names = kind === "pick" ? options! : kind === "list" ? choices! : [];
  const name = names.find((_, i) => toLetter(i, isRoman) === answer);
  return name ? `${answer} – ${name}` : answer.split("/")[0];
}

/** The questions with what was answered, what is right, and where the text says it */
export function IeltsReview({
  passage,
  first,
  answers,
  isRight,
}: {
  passage: Passage;
  first: number;
  answers: Answers;
  isRight: (item: Item, given?: string) => boolean;
}) {
  let number = first - 1;
  return (
    <ol className="space-y-3">
      {passage.groups.map((group) =>
        group.items.map((item) => {
          const given = answers[++number]?.trim();
          const right = isRight(item, given);
          const color = right ? "text-tg-green-text" : "text-tg-red-text";
          return (
            <li key={number} className="tg-card rounded-2xl p-4">
              <p className="flex gap-2 font-bold leading-snug">
                <span className={`flex-shrink-0 ${color}`}>
                  {number} <span aria-hidden>{right ? "✓" : "✕"}</span>
                </span>
                <span lang="en">
                  {item.ask.split("___").map((part, i) => (
                    <Fragment key={i}>
                      {i > 0 && "……"}
                      {part}
                    </Fragment>
                  ))}
                </span>
              </p>
              <p className={`mt-1.5 ${color}`}>
                {K.exam.yours} <b>{given ? spell(group, item, given) : K.exam.none}</b>
              </p>
              {!right && (
                <p className="mt-1">
                  {K.exam.right} <b>{spell(group, item, item.answer)}</b>
                </p>
              )}
              {item.proof && (
                <p lang="en" className="tg-hint mt-2 border-l-4 border-tg-line pl-2.5 text-sm">
                  {item.proof}
                </p>
              )}
              {item.why && (
                <p className="tg-hint mt-2 text-sm">
                  <b>{K.ielts.why}</b> {item.why}
                </p>
              )}
            </li>
          );
        })
      )}
    </ol>
  );
}
