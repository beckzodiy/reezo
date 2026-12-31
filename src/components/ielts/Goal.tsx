import { useState } from "react";
import { X } from "lucide-react";
import { formatBand } from "@/lib/bands";
import { vibrate } from "@/lib/haptics";
import { toMessage } from "../tg/useApi";
import { Mark, Rings } from "./art";
import { Letters, light } from "./moving";
import { getWidth, useRings } from "./parts";
import { T } from "./texts";

export interface GoalValue {
  target: number;
  examDay: string | null;
}

const TARGETS = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9];
const USUAL = 7;

const pad = (n: number) => String(n).padStart(2, "0");
/** By the calendar of the phone */
export const toDay = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Which band, and until when */
export function GoalForm({ target: before, examDay: dayBefore, button, onSave }: { target: number | null; examDay: string | null; button: string; onSave: (goal: GoalValue) => Promise<void> }) {
  const [target, setTarget] = useState(before ?? USUAL);
  const [examDay, setExamDay] = useState(dayBefore);
  const [problem, setProblem] = useState("");
  const [isBusy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    setProblem("");
    try {
      await onSave({ target, examDay });
    } catch (error) {
      setProblem(toMessage(error));
      setBusy(false);
    }
  };
  return (
    <>
      <div role="radiogroup" aria-label={T.goal.title} className="el-pick">
        {TARGETS.map((band) => (
          <button
            key={band}
            type="button"
            role="radio"
            aria-checked={band === target}
            onClick={() => {
              vibrate("tick");
              setTarget(band);
            }}
            className="el-press el-num"
          >
            {formatBand(band)}
          </button>
        ))}
      </div>
      <div className="el-date">
        <label htmlFor="el-exam-day">{T.goal.day}</label>
        <input id="el-exam-day" type="date" min={toDay(new Date())} value={examDay ?? ""} data-empty={!examDay || undefined} data-text={T.goal.noDay} onChange={(event) => setExamDay(event.target.value || null)} />
        {examDay && (
          <button type="button" onClick={() => setExamDay(null)} aria-label={T.goal.clear} className="ie-icon">
            <X size={18} />
          </button>
        )}
      </div>
      {problem && (
        <p role="alert" className="ie-problem">
          {problem}
        </p>
      )}
      <button type="button" onClick={() => void save()} disabled={isBusy} className="ie-button el-press">
        {button}
      </button>
    </>
  );
}

/** The only question for new students */
export default function Welcome({ onSave }: { onSave: (goal: GoalValue) => Promise<void> }) {
  useRings(() => [getWidth() / 2, innerHeight * 0.24]);
  return (
    <div className="el-app" {...light}>
      <Rings />
      <main className="el-screen el-welcome">
        <div>
          <Mark size={104} />
          <Letters text="ELEVEL" />
          <p>{T.goal.ask}</p>
        </div>
        <div className="el-glass">
          <GoalForm target={null} examDay={null} button={T.start} onSave={onSave} />
        </div>
      </main>
    </div>
  );
}
