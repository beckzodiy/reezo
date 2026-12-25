"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { findSlips, isSame } from "@/lib/skills/check";
import { WRITING, type Writing } from "@/lib/skills/writing";
import { playEffect } from "@/lib/sound";
import { vibrate } from "@/lib/telegramWebApp";
import { preloadMoves } from "../bota/sheets";
import type { PlayerApp } from "../player/ExercisePlayer";
import Finish from "../player/Finish";
import { BUTTON, Feedback, Player, QUIET_BUTTON, Screen, SPRING } from "../player/parts";
import ClipBar from "./ClipBar";
import { TopicTitle } from "./parts";
import { explain, K } from "./texts";
import TextField from "./TextField";
import { useRecording } from "./useRecording";

const STEPS = ["fix", "finish", "text", "compare"] as const;

/** Keeps an unfinished text on the phone, so that a call or a closed app does not take it away */
const draft = {
  read: (id: string) => {
    try {
      return localStorage.getItem(`qooduq-draft-${id}`) ?? "";
    } catch {
      return ""; // the browser does not let us store anything
    }
  },
  write: (id: string, text: string) => {
    try {
      if (text) localStorage.setItem(`qooduq-draft-${id}`, text);
      else localStorage.removeItem(`qooduq-draft-${id}`);
    } catch {
      // Then it lasts until the exercise is closed
    }
  },
};

/** A sentence to correct, a sentence to finish, a text of one's own, and an example to compare it with */
export default function WritingPlayer({
  number,
  game,
  goal,
  onFinish,
  onClose,
}: PlayerApp & { number: number; onFinish: () => Promise<unknown> }) {
  const topic = WRITING[number - 1];
  const id = `writing-${number}`;
  const [step, setStep] = useState(0);
  const [before] = useState(game);
  const [text, setText] = useState(() => draft.read(id));
  useEffect(() => {
    void preloadMoves(["happy", "sad"]).then(() => preloadMoves(["dance"], true));
  }, []);

  if (step === STEPS.length)
    return (
      <Finish title={K.writing.finished} caption="done" before={before} game={game} goal={goal} onSave={onFinish} onClose={onClose} />
    );

  const next = () => setStep(step + 1);
  return (
    <Player progress={{ value: step, max: STEPS.length }} isFree={step === 0} thing="mashq" onClose={onClose}>
      {STEPS[step] === "fix" && <Fix topic={topic} onDone={next} />}
      {STEPS[step] === "finish" && <FinishSentence topic={topic} onDone={next} />}
      {STEPS[step] === "text" && (
        <Free
          topic={topic}
          text={text}
          onChange={(value) => {
            setText(value);
            draft.write(id, value);
          }}
          onDone={next}
        />
      )}
      {STEPS[step] === "compare" && (
        <Compare
          id={id}
          topic={topic}
          text={text}
          onBack={() => setStep(step - 1)}
          onDone={() => {
            draft.write(id, "");
            next();
          }}
        />
      )}
    </Player>
  );
}

/** One step: what to do, and a button that submits it */
function Step({
  children,
  footer,
  overlay,
  onSubmit,
}: {
  children: ReactNode;
  footer: ReactNode;
  /** Slides up over the footer */
  overlay?: ReactNode;
  onSubmit: () => void;
}) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <Screen footer={footer}>
        <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={SPRING}>
          {children}
        </motion.div>
      </Screen>
      {overlay}
    </form>
  );
}

const Submit = ({ disabled }: { disabled: boolean }) => (
  <button type="submit" disabled={disabled} className={BUTTON}>
    {K.check}
  </button>
);

const answer = (isRight: boolean) => {
  vibrate(isRight ? "success" : "error");
  playEffect(isRight ? "right" : "wrong");
};

function Fix({ topic, onDone }: { topic: Writing; onDone: () => void }) {
  const { wrong, right, rule } = topic.fix;
  const [text, setText] = useState(wrong);
  const [verdict, setVerdict] = useState<"right" | "wrong" | null>(null);
  const check = () => {
    if (verdict) return onDone();
    const isRight = isSame(text, right);
    setVerdict(isRight ? "right" : "wrong");
    answer(isRight);
  };
  return (
    <Step
      onSubmit={check}
      footer={<Submit disabled={!text.trim() || verdict !== null} />}
      overlay={
        verdict && (
          <Feedback isWrong={verdict === "wrong"} number={topic.level} hasBota>
            {verdict === "wrong" && (
              <>
                <p className="mt-1">{K.writing.fixed}</p>
                <p lang="en" className="text-lg font-bold text-tg-text">
                  {right}
                </p>
              </>
            )}
            <p className="mt-1 text-sm">{rule}</p>
          </Feedback>
        )
      }
    >
      <TopicTitle topic={topic} />
      <h2 className="mb-3 font-heading text-lg font-bold">{K.writing.fix}</h2>
      <p lang="en" className="tg-card mb-4 rounded-2xl p-4 text-lg">
        {wrong}
      </p>
      <TextField value={text} label={K.writing.fix} onChange={setText} />
    </Step>
  );
}

function FinishSentence({ topic, onDone }: { topic: Writing; onDone: () => void }) {
  const { task, start, example } = topic.finish;
  const [text, setText] = useState(`${start} `);
  const [isRight, setRight] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const check = () => {
    if (isRight) return onDone();
    const isFinished = text.startsWith(start) && /[A-Za-z0-9]/.test(text.slice(start.length));
    const found = isFinished ? findSlips(text, 1).map(explain) : [K.writing.unfinished(start)];
    setNotes(found);
    setRight(found.length === 0);
    answer(found.length === 0);
  };
  return (
    <Step
      onSubmit={check}
      footer={<Submit disabled={isRight} />}
      overlay={isRight && <Feedback isWrong={false} number={topic.level + 1} hasBota />}
    >
      <h1 className="mb-1 font-heading text-xl font-bold">{task}</h1>
      <p className="tg-hint mb-4">
        {K.writing.example} <span lang="en">{example}</span>
      </p>
      <TextField value={text} label={task} onChange={setText} />
      <Notes notes={notes} />
    </Step>
  );
}

function Free({
  topic,
  text,
  onChange,
  onDone,
}: {
  topic: Writing;
  text: string;
  onChange: (text: string) => void;
  onDone: () => void;
}) {
  const [notes, setNotes] = useState<string[]>([]);
  /** What is only a matter of form can also stay as it is */
  const [canKeep, setCanKeep] = useState(false);
  const check = () => {
    const slips = findSlips(text, topic.least);
    answer(slips.length === 0);
    if (slips.length === 0) return onDone();
    setNotes(slips.map(explain));
    setCanKeep(slips.every(({ kind }) => kind !== "short" && kind !== "english"));
  };
  return (
    <Step
      onSubmit={check}
      footer={
        <>
          <Submit disabled={!text.trim()} />
          {canKeep && (
            <button type="button" onClick={onDone} className={QUIET_BUTTON}>
              {K.writing.keep}
            </button>
          )}
        </>
      }
    >
      <h1 className="font-heading text-xl font-bold">{K.writing.text}</h1>
      <ul className="mb-4 mt-2 list-disc space-y-0.5 pl-5">
        {topic.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <Notes notes={notes} />
      <TextField
        value={text}
        label={K.writing.text}
        isLong
        least={topic.least}
        words={topic.words}
        onChange={(value) => {
          onChange(value);
          setNotes([]);
          setCanKeep(false);
        }}
      />
      <p className="tg-hint mt-4 text-sm">🔒 {K.writing.private}</p>
    </Step>
  );
}

/** What is still wrong */
function Notes({ notes }: { notes: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  // On a small phone they would be outside of what is seen
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "center" });
  }, [notes]);
  if (notes.length === 0) return null;
  return (
    <div ref={ref} role="alert" className="tg-pop my-3 rounded-2xl bg-tg-red-tint p-3 text-sm text-tg-red-text">
      <b>{K.writing.slips}</b>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  );
}

function Compare({
  id,
  topic,
  text,
  onBack,
  onDone,
}: {
  id: string;
  topic: Writing;
  text: string;
  onBack: () => void;
  onDone: () => void;
}) {
  const clip = useRecording(id);
  return (
    <Step
      onSubmit={onDone}
      footer={
        <>
          <button type="submit" data-vibrate="press" className={BUTTON}>
            {K.next}
          </button>
          <button type="button" onClick={onBack} className={QUIET_BUTTON}>
            {K.writing.edit}
          </button>
        </>
      }
    >
      <h1 className="font-heading text-xl font-bold">{K.writing.compare}</h1>
      <p className="tg-hint mb-4 mt-1 text-sm">{K.writing.compareHint}</p>
      <h2 className="mb-1.5 font-heading font-bold">{K.writing.mine}</h2>
      <p lang="en" className="tg-card mb-5 whitespace-pre-wrap break-words rounded-2xl p-4 leading-relaxed">
        {text.trim()}
      </p>
      <h2 className="mb-1.5 font-heading font-bold">{K.writing.model}</h2>
      <p lang="en" className="mb-2 rounded-2xl bg-tg-blue-tint p-4 leading-relaxed">
        {topic.model}
      </p>
      <ClipBar clip={clip} />
    </Step>
  );
}
