import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { LEAST_WORDS, type CheckedWork } from "@/lib/ielts";
import type { WritingTask } from "@/lib/ielts/writing";
import { countWritten, TASK_LENGTH } from "@/lib/mock";
import { useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import { useVisibleHeight } from "../tg/mock/Exam";
import { Clock } from "../tg/mock/parts";
import { newRequestId, toMessage, type Send } from "../tg/useApi";
import Chart from "./Chart";
import { Waiting } from "./parts";
import { waitForMarks } from "./waitForMarks";
import { T } from "./texts";

const toKey = (task: string) => `ielts-text-${task}`;
const read = (task: string) => {
  try {
    return localStorage.getItem(toKey(task)) ?? "";
  } catch {
    return "";
  }
};
const write = (task: string, text: string | null) => {
  try {
    if (text) localStorage.setItem(toKey(task), text);
    else localStorage.removeItem(toKey(task));
  } catch {
    // Then it lasts until the app is closed
  }
};
const clock = () => Date.now();

/** One task against the clock. The text stays on the phone until the AI has marked it */
export default function WritingDesk({ task, send, onWork, onClose }: { task: WritingTask; send: Send; onWork: (work: CheckedWork) => void; onClose: () => void }) {
  const [text, setText] = useState(() => read(task.id));
  const [side, setSide] = useState<"text" | "questions">("text");
  const [endsAt] = useState(() => Date.now() + task.minutes * 60_000);
  const [isLate, setLate] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const startedAt = useRef(Date.now());
  // The same id until the text changes, so that asking again after a lost answer costs nothing
  const requestId = useRef("");
  useSwipeLock();
  useBackButton(onClose);
  useEffect(() => write(task.id, text), [task.id, text]);
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), endsAt - Date.now());
    return () => clearTimeout(timer);
  }, [endsAt]);
  useEffect(() => void (requestId.current = newRequestId()), [text]);

  const words = countWritten(text);
  const check = async () => {
    if (words < LEAST_WORDS) return setProblem(T.writing.few(LEAST_WORDS));
    (document.activeElement as HTMLElement | null)?.blur();
    setBusy(true);
    setProblem("");
    try {
      const work = await waitForMarks(() => send("/api/ielts/writing", "POST", { requestId: requestId.current, task: task.id, text, seconds: Math.round((Date.now() - startedAt.current) / 1000) }));
      write(task.id, null);
      onWork(work);
    } catch (error) {
      requestId.current = newRequestId();
      setProblem(toMessage(error));
      setBusy(false);
    }
  };

  const screen = useVisibleHeight();
  return (
    <div className="mk" lang="en" ref={screen}>
      <header className="mk-head">
        <button type="button" onClick={onClose} aria-label={T.paper.leave}>
          <X size={21} />
        </button>
        <span className="mk-who">{T.practice.task(task.index)}</span>
        <span className="mk-time">{!isBusy && !isLate && <Clock endsAt={endsAt} now={clock} isExact />}</span>
      </header>
      {isBusy ? (
        <Waiting title={T.writing.reading} text={T.work.waits} />
      ) : (
        <>
          <div className="mk-switch" lang="uz">
            {(["text", "questions"] as const).map((one) => (
              <button key={one} type="button" aria-pressed={side === one} onClick={() => setSide(one)}>
                {one === "text" ? T.writing.task : T.writing.answer}
              </button>
            ))}
          </div>
          {isLate && (
            <p lang="uz" className="mk-check">
              {T.writing.late}
            </p>
          )}
          <div className="mk-main mk-split" data-side={side}>
            <div className="mk-pane mk-left">
              <div className="mk-width ie-task">
                {task.text.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {task.chart && <Chart chart={task.chart} />}
                <p className="mk-hint">
                  Write at least {task.least} words. {task.minutes} minutes.
                </p>
              </div>
            </div>
            <div className="mk-write mk-right">
              <textarea value={text} onChange={(event) => {
                  setText(event.target.value);
                  setProblem("");
                }} maxLength={TASK_LENGTH} placeholder={T.writing.hint} aria-label={T.writing.answer} spellCheck={false} autoCorrect="off" autoComplete="off" autoCapitalize="sentences" data-gramm="false" />
            </div>
          </div>
          <footer className="ie-desk" lang="uz">
            {problem && (
              <p role="alert" className="ie-problem">
                {problem}
              </p>
            )}
            <span data-enough={words >= task.least || undefined}>{T.writing.words(words, task.least)}</span>
            <button type="button" onClick={() => void check()} disabled={words === 0} className="ie-button">
              {T.writing.check}
            </button>
          </footer>
        </>
      )}
    </div>
  );
}
