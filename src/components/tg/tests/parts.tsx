import type { Answers, TestQuestion } from "@/lib/tests";
import { Icon } from "../profile/parts";
import { T, toLetter } from "./texts";

/** What is typed on this phone stays there until it is saved, also if Telegram closes the app */
export function readNote<V>(key: string): V | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as V | null;
  } catch {
    return null;
  }
}
export function writeNote(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // No room, or the browser does not allow it
  }
}

export const toPercent = (right: number, all: number) => (all ? Math.round((right / all) * 100) : 0);

/** Every question with what was answered and what is right */
export function Review({ questions, answers, answerLabel }: { questions: TestQuestion[]; answers: Answers; answerLabel: string }) {
  return (
    <ol>
      {questions.map(({ text, options, right }, i) => {
        const given = answers[i] ?? null;
        const isRight = given === right;
        return (
          <li key={i} className="pf-section pf-group !mb-3 px-4 py-3">
            <p className="flex items-start gap-3">
              <span className="min-w-0 flex-1 whitespace-pre-line font-medium [overflow-wrap:anywhere]">{`${i + 1}. ${text}`}</span>
              <span className={isRight ? "text-[color:var(--pf-green)]" : "text-[color:var(--pf-red)]"}>
                <Icon name={isRight ? "bold-check" : "bold-x"} size={20} />
                <span className="sr-only">{isRight ? T.take.right : T.take.wrong}</span>
              </span>
            </p>
            <p className={`mt-2 [overflow-wrap:anywhere] ${isRight ? "text-[color:var(--pf-green)]" : "text-[color:var(--pf-red)]"}`}>
              <span className="pf-sub !mt-0">{answerLabel}</span>
              {given === null ? T.answers.none : `${toLetter(given)}) ${options[given]}`}
            </p>
            {!isRight && (
              <p className="mt-1.5 text-[color:var(--pf-green)] [overflow-wrap:anywhere]">
                <span className="pf-sub !mt-0">{T.take.key}</span>
                {`${toLetter(right)}) ${options[right]}`}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
