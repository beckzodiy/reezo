"use client";

import { useEffect, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { checkAnswer, getItemName, spokenText, type Exercise, type Verdict } from "@/lib/exercises";
import { vibrate } from "@/lib/haptics";
import { playEffect, preload, say, stopTalking } from "@/lib/sound";
import Bota from "../bota/Bota";
import Caption, { type CaptionId } from "../bota/Caption";
import type { Move } from "../bota/moves";
import { preloadMoves } from "../bota/sheets";
import ExerciseView from "../ExerciseView";
import { BuyPremiumButton, HeartCount, HeartsPanel } from "../Hearts";
import type { BuyPremium, GameState, HeartState } from "../types";
import Finish from "./Finish";
import { BOTA, BUTTON, Confetti, Feedback, Message, Player, QUIET_BUTTON, Screen, SPRING } from "./parts";

/** How a right answer feels: the more of them in a row, the stronger */
const feelRight = (inRow: number) => (inRow >= 5 ? "best" : inRow >= 3 ? "better" : "right");

/** Bo'ta celebrates when this many answers in a row are right. */
const COMBOS: Record<number, { move: Move; caption: CaptionId }> = {
  5: { move: "cheer", caption: "five" },
  10: { move: "star", caption: "ten" },
};

interface Run {
  /** A wrong answer puts its exercise at the end once more */
  queue: Exercise[];
  total: number;
  /** -1 while it is explained what comes */
  position: number;
  /** Wrong answers */
  errors: number;
  /** Names of the words and sentences that were answered wrong, one for each wrong answer */
  mistakes: string[];
  /** Right answers since the last mistake */
  inRow: number;
}

/** What came out of the exercises */
export interface Outcome {
  /** Right answers in percent */
  score: number;
  /** Names of the words and sentences that were answered wrong, and of all the others */
  mistakes: string[];
  solved: string[];
}

/** What all exercises get from the app */
export interface PlayerApp {
  game: GameState;
  /** XP for one day */
  goal: number;
  hearts: HeartState;
  onLoseHeart: () => void;
  onBuyPremium: BuyPremium;
  onClose: () => void;
}

/** Exercises one after another, from the introduction to the result */
export default function ExercisePlayer({
  build,
  costsHearts,
  startLabel,
  intro,
  help,
  outro,
  thing,
  title,
  finalMove,
  game,
  goal,
  hearts,
  onLoseHeart,
  onBuyPremium,
  onFinish,
  onLeave,
  onClose,
}: PlayerApp & {
  /** Makes the exercises, once at the start */
  build: () => Exercise[];
  costsHearts: boolean;
  startLabel: string;
  intro: ReactNode;
  /** Stands above every question */
  help?: ReactNode;
  /** A page between the last exercise and the result */
  outro?: ReactNode;
  thing?: ComponentProps<typeof Player>["thing"];
  /** The result, and what Bo'ta does there. Without it, that depends on the mistakes */
  title: string;
  finalMove?: Move;
  /** Saves the result, throws if that did not work */
  onFinish: (outcome: Outcome) => Promise<unknown>;
  /** Called with the mistakes so far if the student leaves early */
  onLeave?: (mistakes: string[]) => void;
}) {
  const [run, setRun] = useState<Run>(() => {
    const queue = build();
    return { queue, total: queue.length, position: -1, errors: 0, mistakes: [], inRow: 0 };
  });
  const [answer, setAnswer] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [combo, setCombo] = useState<number | null>(null);
  const [cannotListen, setCannotListen] = useState(false);
  const [showsOutro, setShowsOutro] = useState(!!outro);
  // How things were at the start, because they change once the lesson has been saved
  const [before] = useState(game);

  const { queue, total, position, errors, mistakes, inRow } = run;
  const planned: Exercise | undefined = queue[position];
  const exercise: Exercise | undefined =
    cannotListen && planned?.kind === "listen" ? { ...planned, kind: "build", from: "uz" } : planned;
  const isOut = costsHearts && hearts.left === 0;
  const solved = total - (queue.length - Math.max(position, 0)) + (verdict ? 1 : 0);

  const atTheEnd = finalMove ?? (errors ? "dance" : "trophy");

  useEffect(() => void preloadMoves(["idle", "happy", "sad"]), []);
  // A little before it is needed
  const isNearEnd = position >= 0 && queue.length - position <= 3;
  const isLastHeart = costsHearts && hearts.left === 1;
  const upcoming = isNearEnd ? atTheEnd : COMBOS[inRow + 2]?.move ?? (isLastHeart ? "cry" : undefined);
  useEffect(() => {
    if (upcoming) void preloadMoves([upcoming], true);
  }, [upcoming]);
  useEffect(() => {
    new Set(queue.map(spokenText)).forEach((text) => {
      if (text) void preload(text);
    });
  }, [queue]);

  const leave = () => {
    onLeave?.(mistakes);
    onClose();
  };

  const check = (given: string) => {
    if (!planned || !exercise) return;
    const result = checkAnswer(exercise, given);
    const isWrong = result === "wrong";
    setVerdict(result);
    if (isWrong) {
      setRun({
        ...run,
        queue: [...queue, planned],
        errors: errors + 1,
        mistakes: mistakes.concat(getItemName(planned) ?? []),
        inRow: 0,
      });
      if (costsHearts) {
        onLoseHeart();
        if (!hearts.unlimited) vibrate("heart", { delay: 0.45 });
      }
    } else setRun({ ...run, inRow: inRow + 1 });
    // The more right answers in a row, the higher the notes
    if (isWrong) playEffect("wrong");
    else playEffect("right", { pitch: 2 ** (Math.min(inRow, 9) / 12), feel: feelRight(inRow + 1) });
    // Only what the student has not just heard
    const isUnheard =
      exercise.kind === "gap" || exercise.kind === "type" || (exercise.kind === "build" && exercise.from === "uz");
    const text = spokenText(exercise);
    if (text && (isUnheard || isWrong)) void say(text, { delay: 350 }); // after the effect
  };

  const next = () => {
    stopTalking();
    setVerdict(null);
    setAnswer("");
    setRun({ ...run, position: position + 1 });
    if (position + 1 === queue.length) return; // the result speaks for itself
    if (isOut) vibrate("warning");
    else if (verdict !== "wrong" && COMBOS[inRow]) setCombo(inRow); // Bo'ta's jumps can be felt
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (verdict) next();
    else if (answer.trim()) check(answer);
  };

  if (position === queue.length && !showsOutro) {
    const names = new Set(queue.map(getItemName).filter((name) => name !== null));
    const outcome: Outcome = {
      score: Math.round((total / (total + errors)) * 100),
      mistakes,
      solved: Array.from(names).filter((name) => !mistakes.includes(name)),
    };
    return (
      <Finish
        title={title}
        caption={errors ? "done" : "perfect"}
        move={atTheEnd}
        accuracy={outcome.score}
        before={before}
        game={game}
        goal={goal}
        onSave={() => onFinish(outcome)}
        onClose={onClose}
      />
    );
  }

  let screen: ReactNode;
  if (position < 0)
    screen = (
      <Screen
        footer={
          <button
            type="button"
            data-vibrate="press"
            onClick={() => {
              stopTalking();
              setRun({ ...run, position: 0 });
            }}
            className={BUTTON}
          >
            {startLabel}
          </button>
        }
      >
        {intro}
      </Screen>
    );
  else if (position === queue.length)
    screen = (
      <Screen
        footer={
          <button type="button" onClick={() => setShowsOutro(false)} className={BUTTON}>
            Davom etish
          </button>
        }
      >
        {outro}
      </Screen>
    );
  else if (combo)
    screen = (
      <Screen
        hasOpenTop
        footer={
          <button type="button" onClick={() => setCombo(null)} className={BUTTON}>
            Davom etish
          </button>
        }
      >
        <Confetti />
        <Message
          picture={<Bota move={COMBOS[combo].move} isLoud className={BOTA} />}
          title={`${combo} ta ketma-ket! 🔥`}
          text={<Caption id={COMBOS[combo].caption} />}
        />
      </Screen>
    );
  else if (isOut && !verdict)
    // Goes on by itself as soon as a heart is back or Premium has been bought
    screen = (
      <Screen
        footer={
          <>
            <BuyPremiumButton label="Cheksiz yurak" onBuy={onBuyPremium} />
            <button type="button" onClick={leave} className={QUIET_BUTTON}>
              Chiqish
            </button>
          </>
        }
      >
        <div className="flex min-h-full flex-col justify-center text-center">
          <HeartsPanel hearts={hearts} isLoud />
        </div>
      </Screen>
    );
  else if (exercise)
    screen = (
      <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
        <Screen
          footer={
            <button type="submit" disabled={!answer.trim() || verdict !== null} className={`${BUTTON} ${exercise.kind === "pairs" ? "invisible" : ""}`}>
              Tekshirish
            </button>
          }
        >
          {exercise.kind === "question" && help}
          <motion.div key={position} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={SPRING}>
            {position >= total && <p className="mb-2 text-sm font-bold text-tg-gold-text">🔁 Xatoni tuzatamiz</p>}
            <ExerciseView
              exercise={exercise}
              answer={answer}
              onAnswer={(given) => {
                setAnswer(given);
                if (exercise.kind === "pairs") check(given); // only ends when everything matches
              }}
              verdict={verdict}
              onCannotListen={() => {
                stopTalking();
                setAnswer("");
                setCannotListen(true);
              }}
            />
          </motion.div>
        </Screen>
        {verdict && <Solution exercise={exercise} verdict={verdict} number={position} />}
      </form>
    );

  const isPlaying = !!exercise && !(isOut && !verdict);
  return (
    <Player
      progress={isPlaying ? { value: solved, max: total } : null}
      above={
        inRow >= 3 && (
          <p key={inRow} className="tg-pop absolute bottom-full left-1 pb-0.5 text-xs font-bold leading-none text-tg-gold-text">
            {inRow} ta ketma-ket 🔥
          </p>
        )
      }
      right={costsHearts && <HeartCount hearts={hearts} />}
      isFree={position < 0 || (isOut && !verdict)}
      thing={thing}
      onClose={leave}
    >
      {screen}
    </Player>
  );
}

/** Says whether the answer was right, and what would have been. */
function Solution({ exercise, verdict, number }: { exercise: Exercise; verdict: Verdict; number: number }) {
  const isWrong = verdict === "wrong";
  const isSentence = exercise.kind === "gap" || exercise.kind === "listen";
  // In the others Bo'ta is already on the screen, beside the speech bubble
  const hasBota =
    isSentence || exercise.kind === "picture" || exercise.kind === "pairs" || (exercise.kind === "question" && !exercise.isClaim);
  return (
    <Feedback isWrong={isWrong} number={number} hasBota={hasBota}>
      {isWrong && <p className="mt-1">To&apos;g&apos;ri javob:</p>}
      {verdict === "typo" && <p className="mt-1">Yozilishiga e&apos;tibor bering:</p>}
      {(isWrong || verdict === "typo" || exercise.kind === "listen") && (
        <p className="mt-0.5 text-lg font-bold text-tg-text">{isSentence ? exercise.sentence.en : exercise.answer}</p>
      )}
      {exercise.kind === "listen" && <p className="mt-0.5">{exercise.sentence.uz}</p>}
      {exercise.kind === "question" && isWrong && (
        <p lang="en" className="mt-2 border-l-4 border-current pl-2.5 text-sm">
          {exercise.proof}
        </p>
      )}
    </Feedback>
  );
}
