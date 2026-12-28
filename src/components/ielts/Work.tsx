import { useCallback, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatBand } from "@/lib/bands";
import type { CheckedWork } from "@/lib/ielts";
import { toMessage, type Send } from "../tg/useApi";
import { findTitle } from "@/lib/ielts/content";
import { GainCard, Marks, Page } from "./parts";
import { T } from "./texts";

/** The marks of the AI. `work` is either there already or only known by its id */
export default function Work({ work: given, send, onBack }: { work: CheckedWork | string; send: Send; onBack: () => void }) {
  const [work, setWork] = useState(typeof given === "string" ? null : given);
  const [problem, setProblem] = useState("");
  const [isOpen, setOpen] = useState(false);
  const load = useCallback(() => {
    if (typeof given !== "string") return;
    setProblem("");
    send<CheckedWork>(`/api/ielts/results/${given}`).then(setWork, (error) => setProblem(toMessage(error)));
  }, [given, send]);
  useEffect(load, [load]);
  return (
    <div className="ie-cover">
      <Page
        title={work ? findTitle(work.skill, work.item) : ""}
        onBack={onBack}
        footer={
          <button type="button" className="ie-button" onClick={problem ? load : onBack}>
            {problem ? T.retry : T.review.done}
          </button>
        }
      >
        {problem && (
          <p role="alert" className="ie-problem">
            {problem}
          </p>
        )}
        {work && (
          <>
            <p className="ie-score">
              <span className="ie-big">{formatBand(work.band)}</span>
            </p>
            {work.gain && <GainCard gain={work.gain} />}
            <Marks skill={work.skill} marks={work.marks} />
            {work.note && (
              <section>
                <h2>{T.work.feedback}</h2>
                <p lang="en" className="ie-feedback">
                  {work.note}
                </p>
              </section>
            )}
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)} className="ie-fold">
              {work.text !== undefined ? T.work.text : T.work.answers} <ChevronDown size={20} />
            </button>
            {isOpen && (
              <div lang="en" className="ie-script">
                {work.text !== undefined ? (
                  <p>{work.text}</p>
                ) : (
                  work.answers?.map(({ question, text }) => (
                    <div key={question}>
                      <p data-quiet>{question}</p>
                      <p>{text || <i lang="uz">{T.work.silent}</i>}</p>
                    </div>
                  ))
                )}
              </div>
            )}
            <p className="ie-note">{T.work.note}</p>
          </>
        )}
      </Page>
    </div>
  );
}
