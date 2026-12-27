"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { COURSE, LEVELS, type CourseLesson } from "@/lib/course";
import { findPlace, levelOf } from "@/lib/coursePlace";
import { vibrate } from "@/lib/haptics";
import { playEffect } from "@/lib/sound";
import { askOnceForMessages, useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import { isNewcomer } from "../progress";
import Bota from "../bota/Bota";
import { getRegion, getRegionPicture } from "../map/places";
import { useNewYear } from "../newyear/useNewYear";
import { BUTTON, QUIET_BUTTON, Screen } from "../player/parts";
import type { GameState } from "../types";
import { Dots } from "../ui";
import { toMessage } from "../useApi";
import { I } from "./texts";

const T = I.level;

/**
 * Asks how much English the student knows. A new student starts the course at that level. Whoever has done a part of
 * another level already says whether to go on there or at the new level.
 */
export default function LevelQuestion({
  game,
  onChoose,
  onClose,
}: {
  game: GameState;
  /** Saves the answer. With `isStart` the course goes on from the beginning of the level */
  onChoose: (level: number, isStart: boolean) => Promise<unknown>;
  /** The question is put off, or nothing should change */
  onClose: () => void;
}) {
  const [level, setLevel] = useState(game.level);
  const [asksPlace, setAsksPlace] = useState(false);
  const [isStart, setStart] = useState<boolean | null>(null);
  const [isSaving, setSaving] = useState(false);
  const [problem, setProblem] = useState("");
  const hasSnow = useNewYear();

  const here = findPlace(game).current;
  const hasBegun = game.courseDone.length > 0;
  const isNew = isNewcomer(game) && game.level === null;
  /** The first lesson that is not finished from the beginning of the level on */
  const there = level === null ? undefined : findPlace({ ...game, startLevel: level }).current;
  const hasTwoWays = hasBegun && here && there && here !== there && levelOf(here) !== level;

  /** Without a connection nobody has to stay here. The question comes again when the app is opened the next time */
  const canPutOff = problem !== "" && game.level === null;
  const back = asksPlace ? () => setAsksPlace(false) : onClose;
  useBackButton(isSaving ? null : back);
  useSwipeLock();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => root.current?.focus({ preventScroll: true }), [asksPlace]);

  const save = async (startsThere: boolean) => {
    setSaving(true);
    setProblem("");
    try {
      await onChoose(level!, startsThere);
      playEffect("right");
    } catch (error) {
      vibrate("error");
      setProblem(toMessage(error));
      setSaving(false);
    }
  };
  const goOn = () => {
    if (asksPlace) return void save(isStart!);
    if (hasTwoWays) return setAsksPlace(true);
    if (isNew) void askOnceForMessages(); // Telegram's window lies over the lesson, which opens whatever the answer is
    void save(!hasBegun);
  };

  const title = asksPlace ? T.place.title : T.title;
  return (
    <div
      ref={root}
      role="dialog"
      aria-modal
      aria-label={title}
      tabIndex={-1}
      onKeyDown={({ key }) => key === "Escape" && !isSaving && back()}
      className="mx-auto flex h-full max-w-xl flex-col focus:outline-none"
    >
      <Screen
        footer={
          <>
            {problem && (
              <p role="alert" className="mb-3 text-center text-sm font-semibold text-tg-red-text">
                {problem}
              </p>
            )}
            <button type="button" onClick={goOn} disabled={isSaving || (asksPlace ? isStart : level) === null} className={BUTTON}>
              {isSaving ? <Dots /> : isNew ? T.first : T.go}
            </button>
            {(canPutOff || asksPlace || game.level !== null) && (
              <button type="button" onClick={canPutOff ? onClose : back} disabled={isSaving} className={QUIET_BUTTON}>
                {canPutOff ? T.later : asksPlace ? T.back : T.cancel}
              </button>
            )}
          </>
        }
      >
        <div className="mx-auto flex min-h-full max-w-md flex-col justify-center pt-1">
          <div className="flex items-center gap-4">
            <Bota key={String(asksPlace)} move={asksPlace ? "please" : "think"} className="w-[clamp(3.75rem,10vh,5.5rem)] flex-shrink-0" />
            <p className="tg-bubble min-w-0 flex-1 rounded-2xl px-4 py-3 text-sm">
              {asksPlace ? T.place.kept : isNew ? T.easy : game.level === null && hasBegun ? T.news : T.text}
            </p>
          </div>
          <h1 className="mt-3 text-center font-heading text-2xl font-bold leading-tight max-[374px]:text-xl">{title}</h1>
          <div role="radiogroup" aria-label={title} className="mt-3 space-y-1.5">
            {asksPlace
              ? [
                  { startsThere: false, lesson: here!, label: T.place.here },
                  { startsThere: true, lesson: there!, label: T.place.there(LEVELS[level!].name) },
                ].map(({ startsThere, lesson, label }) => (
                  <Choice
                    key={label}
                    isChosen={isStart === startsThere}
                    onChoose={() => setStart(startsThere)}
                    // eslint-disable-next-line @next/next/no-img-element
                    lead={<img src={getRegionPicture(getRegion(unitOf(lesson)), hasSnow)} alt="" className="h-16 w-20 flex-shrink-0 rounded-xl object-cover" />}
                    label={label}
                  >
                    {T.place.unit(LEVELS[levelOf(lesson)].name, unitOf(lesson) + 1, COURSE[unitOf(lesson)].title)}
                  </Choice>
                ))
              : LEVELS.map(({ name }, i) => (
                  <Choice
                    key={name}
                    isChosen={level === i}
                    onChoose={() => {
                      setLevel(i);
                      setStart(null);
                    }}
                    lead={<span className="tg-level">{name}</span>}
                    label={T.levels[i].about}
                  >
                    <span lang="en">“{T.levels[i].example}”</span>
                  </Choice>
                ))}
          </div>
          {!asksPlace && !isNew && <p className="tg-hint mt-2 text-center text-[0.8125rem] leading-tight">{T.unsure}</p>}
        </div>
      </Screen>
    </div>
  );
}

const unitOf = (lesson: CourseLesson) => COURSE.findIndex(({ lessons }) => lessons.includes(lesson));

const Choice = ({
  isChosen,
  lead,
  label,
  children,
  onChoose,
}: {
  isChosen: boolean;
  lead: ReactNode;
  label: string;
  children: ReactNode;
  onChoose: () => void;
}) => (
  <button
    type="button"
    role="radio"
    aria-checked={isChosen}
    data-state={isChosen ? "picked" : undefined}
    onClick={onChoose}
    className="tg-option tg-press flex w-full items-center gap-3 p-1.5 pr-3 text-left"
  >
    {lead}
    <span className="min-w-0 flex-1">
      <span className="block font-heading leading-tight">{label}</span>
      <span className="mt-0.5 block text-[0.8125rem] font-medium leading-tight opacity-90 max-[374px]:text-xs">{children}</span>
    </span>
  </button>
);
