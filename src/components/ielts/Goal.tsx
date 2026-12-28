import { useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { formatBand } from "@/lib/bands";
import { vibrate } from "@/lib/haptics";
import { HIGHEST_TARGET, LOWEST_TARGET } from "@/lib/ielts";
import { useBackButton } from "@/lib/telegramWebApp";
import { toMessage } from "../tg/useApi";
import Dial from "./Dial";
import { toDay } from "./Home";
import { T } from "./texts";

export interface GoalValue {
  target: number;
  examDay: string | null;
}

/** Which band, and until when. New students answer it first, others come back to change it */
export default function Goal({ target: before, examDay: dayBefore, onSave, onBack }: { target: number | null; examDay: string | null; onSave: (goal: GoalValue) => Promise<void>; onBack: (() => void) | null }) {
  const [target, setTarget] = useState(before ?? 7);
  const [examDay, setExamDay] = useState(dayBefore);
  const [problem, setProblem] = useState("");
  const [isBusy, setBusy] = useState(false);
  useBackButton(onBack);
  const change = (next: number) => {
    if (next === target || next < LOWEST_TARGET || next > HIGHEST_TARGET) return;
    vibrate("tick");
    setTarget(next);
  };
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
    <main className="ie-goal">
      <h1>{T.goal.title}</h1>
      <Dial band={null} target={target} onChange={change}>
        <span className="ie-big">{formatBand(target)}</span>
        <span className="ie-steps">
          <button type="button" data-quiet onClick={() => change(target - 0.5)} disabled={target === LOWEST_TARGET} aria-label={T.goal.less}>
            <Minus size={20} />
          </button>
          <button type="button" data-quiet onClick={() => change(target + 0.5)} disabled={target === HIGHEST_TARGET} aria-label={T.goal.more}>
            <Plus size={20} />
          </button>
        </span>
      </Dial>
      <div className="ie-date">
        <label htmlFor="ie-exam-day">{T.goal.day}</label>
        <span>
          <input id="ie-exam-day" type="date" min={toDay(new Date())} value={examDay ?? ""} data-empty={!examDay || undefined} data-text={T.goal.noDay} onChange={(event) => setExamDay(event.target.value || null)} />
          {examDay && (
            <button type="button" onClick={() => setExamDay(null)} aria-label={T.goal.clear} className="ie-icon">
              <X size={18} />
            </button>
          )}
        </span>
      </div>
      <div className="ie-foot">
        {problem && (
          <p role="alert" className="ie-problem">
            {problem}
          </p>
        )}
        <button type="button" onClick={() => void save()} disabled={isBusy} className="ie-button">
          {T.goal.save}
        </button>
      </div>
    </main>
  );
}
