"use client";

import { useEffect, useState, type SyntheticEvent } from "react";
import { Pause, Play } from "lucide-react";
import { checkDictation, toBlanks, toHint, type CheckedWord } from "@/lib/skills/dictation";
import { LISTENING } from "@/lib/skills/listening";
import { playEffect, stopTalking } from "@/lib/sound";
import type { PlayerApp } from "../player/ExercisePlayer";
import Finish from "../player/Finish";
import { BUTTON, Feedback, Player, QUIET_BUTTON, Screen } from "../player/parts";
import Transcript, { FACES } from "../skills/Transcript";
import { useRecording } from "../skills/useRecording";
import { K } from "../skills/texts";
import { Dots } from "../ui";
import { saveResult } from "./memory";
import { F } from "./texts";
import "./film.css";

/** Percent from which there is something to celebrate */
const GOOD = 50;

/** A conversation as a scene of a film. The student hears it line by line, and writes what was said. */
export default function FilmPlayer({
  number,
  game,
  goal,
  onFinish,
  onClose,
}: PlayerApp & { number: number; onFinish: (score: number) => Promise<unknown> }) {
  /** How things were at the start */
  const [before, setBefore] = useState(game);
  const scene = LISTENING[number - 1];
  const clip = useRecording(`listening-${number}`);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [hasHint, setHint] = useState(false);
  const [checked, setChecked] = useState<{ words: CheckedWord[]; right: number } | null>(null);
  /** Words of the lines before */
  const [score, setScore] = useState({ right: 0, all: 0 });
  /** After the result, the whole conversation is shown */
  const [isReview, setReview] = useState(false);
  const isOver = index === scene.lines.length;
  const percent = score.all ? Math.round((score.right / score.all) * 100) : 0;

  const { starts, length, playFrom } = clip;
  const play = () => void playFrom(starts[index], (starts[index + 1] ?? length) - 0.12);
  // Every line but the first is heard at once
  useEffect(() => {
    if (index > 0 && !isOver) play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
  useEffect(() => {
    if (isOver) saveResult(number, percent);
  }, [isOver, number, percent]);

  if (isOver && isReview)
    return (
      <Player progress={null} isFree onClose={onClose}>
        <Screen
          footer={
            <>
              <button type="button" onClick={onClose} className={BUTTON}>
                {F.close}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopTalking();
                  setBefore(game);
                  setScore({ right: 0, all: 0 });
                  setReview(false);
                  setIndex(0);
                }}
                className={QUIET_BUTTON}
              >
                {F.repeat}
              </button>
            </>
          }
        >
          <h1 className="font-heading text-xl font-bold">{F.script}</h1>
          <p className="tg-hint mb-3 text-sm">{F.scriptHint}</p>
          <Transcript conversation={scene} clip={clip} />
        </Screen>
      </Player>
    );
  if (isOver) {
    const isGood = percent >= GOOD;
    return (
      <Finish
        title={F.finished}
        caption={isGood ? "film" : "tryAgain"}
        move={isGood ? "dance" : "happy"}
        isWon={isGood}
        accuracy={percent}
        before={before}
        game={game}
        goal={goal}
        onSave={() => onFinish(percent)}
        onClose={() => setReview(true)}
      />
    );
  }

  const [name, line, meaning] = scene.lines[index];
  const submit = (event: SyntheticEvent) => {
    event.preventDefault();
    if (!checked) {
      stopTalking();
      const result = checkDictation(text, line);
      const isRight = result.right === result.words.length;
      setChecked(result);
      playEffect(isRight ? "right" : "wrong");
      return;
    }
    setScore({ right: score.right + checked.right, all: score.all + checked.words.length });
    setChecked(null);
    setText("");
    setHint(false);
    setIndex(index + 1);
  };

  return (
    <Player
      progress={{ value: index, max: scene.lines.length }}
      isFree={index === 0 && !checked}
      thing="mashq"
      onClose={onClose}
    >
      <form onSubmit={submit} className="relative flex min-h-0 flex-1 flex-col">
        <Screen
          footer={
            <button type="submit" className={`${text.trim() ? "tg-button" : "tg-button-plain"} w-full rounded-full py-3.5 font-heading font-bold`}>
              {text.trim() ? F.check : F.skip}
            </button>
          }
        >
          <h1 className="sr-only">{scene.title}</h1>
          <div className="tg-reel tg-screen">
            <span className="tg-speaker" data-speaks={clip.isPlaying || undefined}>
              <span role="img" aria-label={name}>
                {FACES[scene.voices[name]]}
              </span>
            </span>
            <span lang="en" className="mt-1.5 font-heading text-sm font-bold">
              {name}
            </span>
            {/* The place of the subtitles */}
            <p lang="en" aria-hidden={!checked} className="tg-subtitle">
              {checked
                ? checked.words.map(({ text: word, isRight }, i) => (
                    <span key={i} data-state={isRight ? "right" : "wrong"}>
                      {word}{" "}
                    </span>
                  ))
                : (hasHint ? toHint : toBlanks)(line)}
            </p>
            {checked && <p className="px-4 text-center text-xs text-[#c4d4d6]">{meaning}</p>}
          </div>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={clip.isPlaying ? stopTalking : play}
              className="tg-button-play flex h-12 flex-1 items-center justify-center gap-2 rounded-full font-heading font-bold"
            >
              {clip.status === "loading" ? (
                <Dots />
              ) : (
                <>
                  {clip.isPlaying ? <Pause aria-hidden className="h-5 w-5" fill="currentColor" /> : <Play aria-hidden className="h-5 w-5" fill="currentColor" />}
                  {clip.isPlaying ? K.clip.pause : clip.time > starts[index] ? F.again : F.play}
                </>
              )}
            </button>
            <button
              type="button"
              aria-pressed={clip.isSlow}
              aria-label={F.slow}
              data-state={clip.isSlow ? "picked" : "idle"}
              onClick={clip.toggleSpeed}
              className="tg-option h-12 w-12 flex-shrink-0 !rounded-full text-xl"
            >
              <span aria-hidden>🐢</span>
            </button>
          </div>
          {clip.status === "failed" && (
            <p role="alert" className="mt-2 text-center text-sm text-tg-red-text">
              {K.clip.failed}
            </p>
          )}

          <textarea
            value={text}
            onChange={(event) => setText(event.target.value.replace(/\n/g, " "))}
            onKeyDown={(event) => event.key === "Enter" && submit(event)}
            disabled={!!checked}
            lang="en"
            rows={2}
            maxLength={200}
            aria-label={F.field}
            placeholder={F.placeholder}
            enterKeyHint="done"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="tg-option mt-4 block w-full resize-none px-4 py-3 text-lg !font-medium leading-relaxed focus:outline-none placeholder:text-tg-hint"
          />
          {!checked && (
            <button
              type="button"
              aria-pressed={hasHint}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => setHint(!hasHint)}
              className="mx-auto mt-2 block min-h-[2.75rem] px-4 text-sm font-bold text-tg-main-text"
            >
              💡 {F.hint}
            </button>
          )}
        </Screen>
        {checked && (
          <Feedback isWrong={checked.right < checked.words.length} number={index} hasBota={false}>
            <p className="mt-1 text-sm font-semibold">{F.right(checked.right, checked.words.length)}</p>
          </Feedback>
        )}
      </form>
    </Player>
  );
}
