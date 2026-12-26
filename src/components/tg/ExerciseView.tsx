import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Volume2 } from "lucide-react";
import type { Exercise, Verdict } from "@/lib/exercises";
import { vibrate } from "@/lib/haptics";
import { playEffect, say } from "@/lib/sound";
import Bota from "./bota/Bota";

type Of<Kind extends Exercise["kind"]> = Extract<Exercise, { kind: Kind }>;

interface AnswerProps {
  /** What the student has chosen, put together or written so far */
  answer: string;
  onAnswer: (answer: string) => void;
  /** Set once the answer has been checked, which also locks it */
  verdict: Verdict | null;
}

function getTitle(exercise: Exercise): string {
  switch (exercise.kind) {
    case "picture":
      return `Qaysi biri “${exercise.word.uz}”?`;
    case "choose":
      return exercise.from === "en" ? "Tarjimasini tanlang" : "Inglizchasini tanlang";
    case "pairs":
      return "Juftini toping";
    case "build":
      return "Tarjima qiling";
    case "listen":
      return "Eshitgan gapingizni tuzing";
    case "gap":
      return "Bo'sh joyni to'ldiring";
    case "type":
      return "Inglizchasini yozing";
    case "question":
      return exercise.isClaim ? "To'g'rimi yoki noto'g'ri?" : exercise.ask;
  }
}

export default function ExerciseView({
  exercise,
  onCannotListen,
  ...props
}: AnswerProps & { exercise: Exercise; onCannotListen: () => void }) {
  return (
    <>
      <h1 className="mb-5 font-heading text-xl font-bold low:mb-4">{getTitle(exercise)}</h1>
      {exercise.kind === "picture" && <Pictures exercise={exercise} {...props} />}
      {exercise.kind === "choose" && <Choices exercise={exercise} {...props} />}
      {exercise.kind === "pairs" && <Pairs exercise={exercise} {...props} />}
      {exercise.kind === "build" && <Build exercise={exercise} {...props} />}
      {exercise.kind === "listen" && <Listen exercise={exercise} {...props} onCannotListen={onCannotListen} />}
      {exercise.kind === "gap" && <Gap exercise={exercise} {...props} />}
      {exercise.kind === "type" && <Type exercise={exercise} {...props} />}
      {exercise.kind === "question" && <Question exercise={exercise} {...props} />}
    </>
  );
}

/** Reads an English text aloud. */
export function SayButton({ text, className = "h-11 w-11" }: { text: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => say(text)}
      aria-label="Eshitish"
      className={`tg-press flex flex-shrink-0 items-center justify-center rounded-full bg-tg-blue text-tg-blue-ink ${className}`}
    >
      <Volume2 className="h-1/2 w-1/2" />
    </button>
  );
}

/** Says an English text by itself as soon as its exercise appears. */
function useAutoSay(text: string | null) {
  useEffect(() => {
    if (text) void say(text);
  }, [text]);
}

function Option({
  value,
  exercise,
  answer,
  verdict,
  onAnswer,
  className,
  children,
}: AnswerProps & { value: string; exercise: Exercise; className: string; children: ReactNode }) {
  const isPicked = answer === value;
  let state = isPicked ? "picked" : "idle";
  if (verdict) state = value === exercise.answer ? "right" : isPicked ? "wrong" : "off";
  return (
    <button
      type="button"
      disabled={verdict !== null}
      aria-pressed={isPicked}
      data-state={state}
      onClick={() => onAnswer(value)}
      className={`tg-option tg-press ${className}`}
    >
      {children}
    </button>
  );
}

function Pictures({ exercise, onAnswer, ...props }: AnswerProps & { exercise: Of<"picture"> }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {exercise.options.map(({ en, emoji }) => (
        <Option
          key={en}
          value={en}
          exercise={exercise}
          {...props}
          onAnswer={() => {
            void say(en);
            onAnswer(en);
          }}
          className="p-2 pb-3"
        >
          <span aria-hidden className="mb-2 flex h-[clamp(4.5rem,15vh,7.5rem)] items-center justify-center rounded-xl bg-tg-soft text-6xl">
            {emoji}
          </span>
          {en}
        </Option>
      ))}
    </div>
  );
}

function Choices({ exercise, onAnswer, ...props }: AnswerProps & { exercise: Of<"choose"> }) {
  const { word, from } = exercise;
  const isEnglish = from === "en";
  useAutoSay(isEnglish ? word.en : null);
  return (
    <>
      <Bubble verdict={props.verdict}>
        {isEnglish && <SayButton text={word.en} />}
        {word[from]}
      </Bubble>
      <div className="mt-6 grid gap-2.5 low:mt-5">
        {exercise.options.map((option) => (
          <Option
            key={option}
            value={option}
            exercise={exercise}
            {...props}
            onAnswer={() => {
              if (!isEnglish) void say(option);
              onAnswer(option);
            }}
            className="px-4 py-3.5 text-left low:py-3"
          >
            {option}
          </Option>
        ))}
      </div>
    </>
  );
}

function Gap({ exercise, ...props }: AnswerProps & { exercise: Of<"gap"> }) {
  const [before, after] = exercise.sentence.en.split(new RegExp(`\\b${exercise.answer}\\b`));
  return (
    <>
      <p className="tg-option px-5 py-6 text-center text-xl leading-loose low:py-4 low:leading-[1.8]">
        {before}
        <span
          className={`inline-block min-w-[4.5rem] border-b-2 border-dashed border-tg-hint px-1 leading-tight ${
            props.answer ? "text-tg-blue-text" : "text-transparent"
          }`}
        >
          {props.answer || "…"}
        </span>
        {after}
      </p>
      <p className="tg-hint mt-3 text-center low:leading-snug">{exercise.sentence.uz}</p>
      <div className="mt-6 grid gap-2.5 low:mt-4">
        {exercise.options.map((option) => (
          <Option key={option} value={option} exercise={exercise} {...props} className="px-4 py-3.5 low:py-3">
            {option}
          </Option>
        ))}
      </div>
    </>
  );
}

function Pairs({ exercise, onAnswer }: AnswerProps & { exercise: Of<"pairs"> }) {
  const [picked, setPicked] = useState<{ side: "en" | "uz"; text: string } | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [mismatch, setMismatch] = useState<string[]>([]);

  const pick = (side: "en" | "uz", text: string) => {
    setMismatch([]);
    if (side === "en") void say(text);
    if (!picked || picked.side === side) return setPicked({ side, text });
    setPicked(null);
    const pair = [picked.text, text];
    if (exercise.words.some((word) => pair.includes(word.en) && pair.includes(word.uz))) {
      const all = [...matched, ...pair];
      setMatched(all);
      if (all.length === exercise.words.length * 2) onAnswer("done");
      else playEffect("match");
    } else {
      vibrate("mismatch");
      setMismatch(pair);
    }
  };

  const column = (side: "en" | "uz", texts: string[]) => (
    <div className="grid gap-2.5">
      {texts.map((text) => {
        const isMatched = matched.includes(text);
        const isPicked = picked?.text === text;
        const state = isMatched ? "off" : isPicked ? "picked" : mismatch.includes(text) ? "wrong" : "idle";
        return (
          <button
            key={text}
            type="button"
            disabled={isMatched}
            aria-pressed={isPicked}
            data-state={state}
            onClick={() => pick(side, text)}
            className="tg-option tg-press min-h-[3.5rem] px-2 py-2 leading-tight"
          >
            {text}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="grid grid-cols-2 gap-3">
      {column("en", exercise.left)}
      {column("uz", exercise.right)}
    </div>
  );
}

function Build({ exercise, ...props }: AnswerProps & { exercise: Of<"build"> }) {
  const { sentence, from, tiles } = exercise;
  const isEnglish = from === "en";
  useAutoSay(isEnglish ? sentence.en : null);
  return (
    <>
      <Bubble verdict={props.verdict}>
        {isEnglish && <SayButton text={sentence.en} />}
        {sentence[from]}
      </Bubble>
      <Tiles tiles={tiles} {...props} />
    </>
  );
}

function Listen({
  exercise,
  onCannotListen,
  ...props
}: AnswerProps & { exercise: Of<"listen">; onCannotListen: () => void }) {
  const { sentence, tiles } = exercise;
  useAutoSay(sentence.en);
  return (
    <>
      <div className="flex items-center justify-center gap-4">
        <SayButton text={sentence.en} className="h-20 w-20 low:h-16 low:w-16" />
        <button
          type="button"
          onClick={() => say(sentence.en, { speed: 0.7 })}
          className="tg-option tg-press flex h-14 items-center gap-2 !rounded-full px-5 text-sm"
        >
          <span aria-hidden className="text-xl">🐢</span> Sekinroq
        </button>
      </div>
      <Tiles tiles={tiles} {...props} />
      {!props.verdict && (
        <button type="button" onClick={onCannotListen} className="tg-hint mx-auto mt-5 block px-4 py-2 text-sm font-semibold">
          Hozir eshita olmayman
        </button>
      )}
    </>
  );
}

function Type({ exercise, answer, onAnswer, verdict }: AnswerProps & { exercise: Of<"type"> }) {
  return (
    <>
      <Bubble verdict={verdict}>
        {exercise.word.emoji && <span aria-hidden className="text-3xl">{exercise.word.emoji}</span>}
        {exercise.word.uz}
      </Bubble>
      <input
        value={answer}
        onChange={(e) => onAnswer(e.target.value)}
        disabled={verdict !== null}
        autoFocus
        lang="en"
        aria-label="Inglizcha so'z"
        placeholder="Shu yerga yozing"
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        className="tg-option mt-6 w-full px-5 py-4 text-lg focus:outline-none placeholder:font-medium placeholder:text-tg-hint"
      />
      {/* So that "goodbye" is not answered with "bye" */}
      <p className="tg-hint mt-2 px-1 text-sm">
        Birinchi harfi “{exercise.answer[0]}”, jami {exercise.answer.length} ta harf
      </p>
    </>
  );
}

function Question({ exercise, ...props }: AnswerProps & { exercise: Of<"question"> }) {
  return (
    <>
      {exercise.isClaim && <Bubble verdict={props.verdict}>{exercise.ask}</Bubble>}
      <div className={exercise.isClaim ? "mt-6 grid grid-cols-2 gap-3" : "grid gap-2.5"}>
        {exercise.options.map((option) => (
          <Option
            key={option}
            value={option}
            exercise={exercise}
            {...props}
            className={`px-4 py-3.5 ${exercise.isClaim ? "" : "text-left"}`}
          >
            {option}
          </Option>
        ))}
      </div>
    </>
  );
}

/** Bo'ta with the word or sentence to translate */
function Bubble({ verdict, children }: { verdict: Verdict | null; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Bota move={verdict === null ? "idle" : verdict === "wrong" ? "sad" : "happy"} className="w-16" />
      <p className="tg-bubble flex min-h-[3.75rem] items-center gap-3 rounded-2xl px-4 py-2 text-lg font-bold leading-snug">
        {children}
      </p>
    </div>
  );
}

/** Words that are tapped one after another to make a sentence. They fly between the two places. */
function Tiles({ tiles, onAnswer, verdict }: AnswerProps & { tiles: string[] }) {
  const [picked, setPicked] = useState<number[]>([]);
  const locked = verdict !== null;

  const change = (next: number[]) => {
    vibrate("land");
    setPicked(next);
    onAnswer(next.map((i) => tiles[i]).join(" "));
  };
  const tile = (i: number, onClick: () => void) => (
    <motion.button
      layoutId={`tile-${i}`}
      transition={{ type: "spring", stiffness: 600, damping: 40 }}
      type="button"
      disabled={locked}
      onClick={onClick}
      className="tg-tile"
    >
      {tiles[i]}
    </motion.button>
  );

  return (
    <>
      <ul aria-label="Javobingiz" className="tg-lines mt-6 flex flex-wrap content-start gap-x-2 low:mt-4">
        {picked.map((i) => (
          <li key={i}>{tile(i, () => change(picked.filter((other) => other !== i)))}</li>
        ))}
      </ul>
      <ul aria-label="So'zlar" className="mt-6 flex flex-wrap justify-center gap-2.5 low:mt-4 low:gap-2">
        {tiles.map((text, i) => (
          <li key={i} className="rounded-xl bg-tg-line">
            {picked.includes(i) ? (
              <span aria-hidden className="tg-tile invisible block">
                {text}
              </span>
            ) : (
              tile(i, () => change([...picked, i]))
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
