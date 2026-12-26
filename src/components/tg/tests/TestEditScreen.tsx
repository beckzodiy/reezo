"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { RemoveButton } from "@/components/admin/parts";
import { findProblem, hasSameShape, LEAST_OPTIONS, MOST, readQuestions, type TestDraft, type TestQuestion } from "@/lib/tests";
import { useClose, useProfileApp } from "../profile/context";
import Page from "../profile/Page";
import { ActionRow, Group, Icon, SwitchRow } from "../profile/parts";
import { Dots } from "../ui";
import { toMessage } from "../useApi";
import { readNote, writeNote } from "./parts";
import { T, toLetter } from "./texts";

const E = T.edit;
/** How long nothing is typed before it is kept on the phone */
const PAUSE_MS = 400;

/** The id is only for React, because questions can be taken out of the middle */
type Card = TestQuestion & { id: number };
type Draft = Omit<TestDraft, "questions"> & { questions: Card[] };

let cardCount = 0;
const toCard = (question: TestQuestion): Card => ({ ...question, id: ++cardCount });
const newCard = () => toCard({ text: "", options: ["", "", ""], right: -1 });
const toCards = (draft: TestDraft): Draft => ({ ...draft, questions: draft.questions.map(toCard) });
const toDraft = ({ questions, ...draft }: Draft): TestDraft => ({
  ...draft,
  questions: questions.map(({ text, options, right }) => ({ text, options, right })),
});

/** Writes a new test, or changes one. What is typed stays on the phone until it is saved. */
export default function TestEditScreen({
  id,
  draft: given,
  isLocked = false,
}: {
  /** Null for a new test */
  id: string | null;
  /** The test as it is saved, or the one that is copied */
  draft?: TestDraft;
  /** Students have started it, so there have to be as many questions and options as before */
  isLocked?: boolean;
}) {
  const { load, open, say } = useProfileApp();
  const close = useClose();
  const key = `qooduq-test-${id ?? (given ? "copy" : "new")}`;
  const [start] = useState(() => {
    const first: TestDraft = given ?? { title: "", showAnswers: true, questions: [{ text: "", options: ["", "", ""], right: -1 }] };
    const note = id || !given ? readNote<TestDraft>(key) : null;
    const isNote = !!note && (!isLocked || hasSameShape(note.questions, first.questions));
    return { first: JSON.stringify(first), draft: toCards(isNote ? note : first), isNote };
  });
  const [draft, setDraft] = useState<Draft>(start.draft);
  const [added, setAdded] = useState<number | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const { questions } = draft;

  // Kept when the teacher pauses, and at once when the page goes away
  const latest = useRef(draft);
  const isSaved = useRef(false);
  const keep = useRef(() => {
    const now = toDraft(latest.current);
    writeNote(key, isSaved.current || JSON.stringify(now) === start.first ? null : now);
  });
  useEffect(() => {
    latest.current = draft;
    const timer = setTimeout(keep.current, PAUSE_MS);
    return () => clearTimeout(timer);
  }, [draft]);
  useEffect(() => {
    const now = keep.current;
    window.addEventListener("pagehide", now);
    return () => {
      window.removeEventListener("pagehide", now);
      now();
    };
  }, []);
  const tellsNote = useRef(start.isNote);
  useEffect(() => {
    if (tellsNote.current) say(E.restored);
    tellsNote.current = false;
  }, [say]);

  const change = useCallback((card: number, getChanges: (old: Card) => Partial<Card>) => {
    setDraft((old) => ({ ...old, questions: old.questions.map((q) => (q.id === card ? { ...q, ...getChanges(q) } : q)) }));
  }, []);
  const remove = useCallback((card: number) => setDraft((old) => ({ ...old, questions: old.questions.filter((q) => q.id !== card) })), []);

  const add = () => {
    const card = newCard();
    setAdded(card.id);
    setDraft({ ...draft, questions: [...questions, card] });
  };
  const paste = () => {
    const read = readQuestions(source ?? "").map(toCard);
    if (read.length === 0) return say(E.notPasted, true);
    // Cards that nobody has used make room
    const used = questions.filter((q) => q.text.trim() || q.options.some((option) => option.trim()));
    const all = [...used, ...read].slice(0, MOST.questions);
    setDraft({ ...draft, questions: all });
    setSource(null);
    const open = read.filter((q) => q.right < 0).length;
    say(open ? E.pastedOpen(read.length, open) : E.pasted(read.length));
  };

  const save = async () => {
    const test = toDraft(draft);
    const problem = findProblem(test);
    if (problem) {
      const card = problem.question === undefined ? "test-title" : `test-question-${questions[problem.question].id}`;
      document.getElementById(card)?.scrollIntoView({ block: "center", behavior: "smooth" });
      return say(E.problem(problem), true);
    }
    setBusy(true);
    try {
      const saved = id ? null : await load<{ id: string }>("/api/tests", "POST", test);
      if (id) await load(`/api/tests/${id}`, "PUT", test);
      isSaved.current = true;
      close(); // takes older messages away
      if (saved) open({ name: "testResults", id: saved.id });
      say(saved ? E.created : E.saved);
    } catch (error) {
      say(toMessage(error), true);
      setBusy(false);
    }
  };

  return (
    <Page
      title={id ? E.title : E.newTitle}
      footer={
        <button type="button" onClick={save} disabled={isBusy} className="pf-main">
          {isBusy ? <Dots /> : E.save}
        </button>
      }
    >
      <Group title={E.name} note={isLocked ? E.lockedNote : undefined}>
        <label className="pf-row">
          <input
            id="test-title"
            type="text"
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            placeholder={E.nameHint}
            aria-label={E.name}
            maxLength={MOST.title}
            autoComplete="off"
            className="pf-field"
          />
        </label>
      </Group>
      {questions.map((question, i) => (
        <QuestionCard
          key={question.id}
          question={question}
          number={i}
          isLocked={isLocked}
          hasFocus={question.id === added}
          onChange={change}
          onRemove={remove}
        />
      ))}
      {!isLocked && (
        <Group note={source === null ? E.rightNote : E.pasteNote}>
          {questions.length < MOST.questions && <ActionRow icon="graduation-cap" label={E.addQuestion} onClick={add} />}
          {source === null ? (
            <ActionRow icon="book-open" label={E.paste} onClick={() => setSource("")} />
          ) : (
            <>
              <label className="pf-row !py-2">
                <span className="min-w-0 flex-1">
                  <span className="pf-sub !mt-0">{E.pasteLabel}</span>
                  <textarea
                    value={source}
                    rows={7}
                    autoFocus
                    onChange={(event) => setSource(event.target.value)}
                    placeholder={E.pasteHint}
                    className="block w-full resize-none bg-transparent py-1 outline-none"
                  />
                </span>
              </label>
              <ActionRow icon="star" label={E.pasteDone} disabled={!source.trim()} onClick={paste} />
            </>
          )}
        </Group>
      )}
      <Group>
        <SwitchRow
          label={E.showAnswers}
          sub={E.showAnswersText}
          isOn={draft.showAnswers}
          onChange={(showAnswers) => setDraft({ ...draft, showAnswers })}
        />
      </Group>
    </Page>
  );
}

/** One question. Memoized, because a test can have a hundred of them and every letter changes only one */
const QuestionCard = memo(function QuestionCard({
  question: { id, text, options, right },
  number,
  isLocked,
  hasFocus,
  onChange,
  onRemove,
}: {
  question: Card;
  number: number;
  isLocked: boolean;
  hasFocus: boolean;
  onChange: (card: number, getChanges: (old: Card) => Partial<Card>) => void;
  onRemove: (card: number) => void;
}) {
  const setOption = (i: number, option: string) =>
    onChange(id, (old) => ({ options: old.options.map((words, k) => (k === i ? option : words)) }));
  const removeOption = (i: number) =>
    onChange(id, (old) => ({
      options: old.options.filter((_, k) => k !== i),
      right: old.right === i ? -1 : old.right > i ? old.right - 1 : old.right,
    }));
  return (
    <section id={`test-question-${id}`} aria-label={E.question(number)} className="pf-section">
      <div className="flex items-end justify-between">
        <h2 className="pf-heading">{E.question(number)}</h2>
        {!isLocked && (
          <span className="mr-4">
            <RemoveButton label={E.removeQuestion(number)} onClick={() => onRemove(id)} />
          </span>
        )}
      </div>
      <div className="pf-group">
        <div className="pf-row !py-2.5">
          <textarea
            value={text}
            // Grows with the text, roughly
            rows={Math.min(8, text.split("\n").reduce((rows, line) => rows + Math.max(1, Math.ceil(line.length / 34)), 0))}
            autoFocus={hasFocus}
            onChange={(event) => onChange(id, () => ({ text: event.target.value }))}
            placeholder={E.text}
            aria-label={E.text}
            maxLength={MOST.text}
            className="block min-w-0 flex-1 resize-none bg-transparent font-medium outline-none placeholder:font-normal placeholder:text-[color:var(--pf-soft)]"
          />
        </div>
        <div role="radiogroup" aria-label={E.question(number)}>
          {options.map((option, i) => (
            <div key={i} className="pf-row">
              <button
                type="button"
                role="radio"
                aria-checked={right === i}
                aria-label={E.markRight(toLetter(i))}
                onClick={() => onChange(id, () => ({ right: i }))}
                className={`-m-2.5 grid h-11 w-11 flex-shrink-0 place-items-center ${right === i ? "text-[color:var(--pf-green)]" : "text-[color:var(--pf-faint)]"}`}
              >
                {right === i ? <Icon name="check-circle" size={28} /> : <span className="h-6 w-6 rounded-full border-2 border-current" />}
              </button>
              <input
                type="text"
                value={option}
                onChange={(event) => setOption(i, event.target.value)}
                placeholder={E.option(toLetter(i))}
                aria-label={E.option(toLetter(i))}
                maxLength={MOST.option}
                autoComplete="off"
                autoCapitalize="none"
                className="pf-field"
              />
              {!isLocked && options.length > LEAST_OPTIONS && <RemoveButton label={E.removeOption(toLetter(i))} onClick={() => removeOption(i)} />}
            </div>
          ))}
        </div>
        {!isLocked && options.length < MOST.options && (
          <button
            type="button"
            onClick={() => onChange(id, (old) => ({ options: [...old.options, ""] }))}
            className="pf-row font-medium text-[color:var(--pf-blue)]"
          >
            {E.addOption}
          </button>
        )}
      </div>
    </section>
  );
});
