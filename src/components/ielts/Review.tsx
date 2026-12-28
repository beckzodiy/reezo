import { useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import type { Gain } from "@/lib/ielts";
import { countRight, isAsked, toLetter, type MockAnswers } from "@/lib/mock";
import type { OpenGroup, Paper } from "@/lib/ielts/content";
import { GainCard, Page } from "./parts";
import { T } from "./texts";

type Numbered = { group: OpenGroup; from: number; to: number };

/** What was right, and where the answer stands */
export default function Review({ paper, groups, answers, letter, right, gain, band, audioUrl, onClose }: { paper: Paper; groups: Numbered[]; answers: MockAnswers; letter: "L" | "R"; right: number; gain: Gain | null; band: string; audioUrl: string | null; onClose: () => void }) {
  return (
    <div className="ie-cover">
      <Page
        title={paper.title}
        onBack={onClose}
        footer={
          <button type="button" className="ie-button" onClick={onClose}>
            {T.review.done}
          </button>
        }
      >
        <p className="ie-score">
          <span className="ie-big">{band}</span>
          <b>{T.review.right(right, paper.count)}</b>
        </p>
        {gain && <GainCard gain={gain} />}
        <ol className="ie-review">{groups.map((numbered) => rows(numbered, answers, letter))}</ol>
        {paper.script && <Script paper={paper} audioUrl={audioUrl} />}
        <p className="ie-note">{T.review.note}</p>
      </Page>
    </div>
  );
}

/** A letter with what it stands for, because nobody remembers the letters */
function spell({ kind, choices, isRoman }: OpenGroup, options: string[] | undefined, answer: string): string {
  const list = kind === "list" ? choices : kind === "pick" || kind === "two" ? options : undefined;
  const text = list?.find((_, i) => toLetter(i, isRoman) === answer);
  return text ? `${answer}. ${text}` : answer.split("/")[0];
}

function rows({ group, from }: Numbered, answers: MockAnswers, letter: "L" | "R") {
  const items = group.items.filter((item) => isAsked(group.kind, item));
  // Two letters belong together, and their order does not matter
  const pair = group.kind === "two" ? items.map((_, i) => answers[letter + (from + i)] ?? "") : [];
  return items.map((item, i) => {
    const given = (answers[letter + (from + i)] ?? "").trim();
    const wanted = item.answer!;
    const isRight = group.kind === "two" ? pair.includes(given) && items.some(({ answer }) => answer === given) : countRight([{ groups: [{ ...group, items: [item] }] }], { [`${letter}1`]: given }, letter)[0] === 1;
    const options = items[0].options && group.kind === "two" ? items[0].options : item.options;
    const missed = group.kind === "two" ? (items.find(({ answer }) => !pair.includes(answer!))?.answer ?? wanted) : wanted;
    return (
      <li key={from + i} data-right={isRight || undefined}>
        <span className="ie-mark">
          {isRight ? <Check size={16} strokeWidth={3} aria-label="✓" /> : <X size={16} strokeWidth={3} aria-label="✗" />}
          <b>{from + i}</b>
        </span>
        <div lang="en">
          {(group.kind !== "two" || i === 0) && <p>{item.ask.replace("___", "……")}</p>}
          <p>
            <b className="ie-right">{spell(group, options, isRight ? given : missed)}</b>
            {!isRight && <s>{given ? spell(group, options, given) : <i lang="uz">{T.review.nothing}</i>}</s>}
          </p>
          {!isRight && (item.proof ? <blockquote>{item.proof}</blockquote> : item.why && <p lang="uz" className="ie-why">{item.why}</p>)}
        </div>
      </li>
    );
  });
}

function Script({ paper, audioUrl }: { paper: Paper; audioUrl: string | null }) {
  const [isOpen, setOpen] = useState(false);
  let before = "";
  return (
    <section>
      {audioUrl && <audio controls src={audioUrl} className="ie-audio" />}
      <button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)} className="ie-fold">
        {T.review.script} <ChevronDown size={20} />
      </button>
      {isOpen && (
        <div lang="en" className="ie-script">
          {paper.script!.map((line, i) => {
            if (typeof line === "number") return null;
            const [who, text] = line;
            const isNew = who !== before;
            before = who;
            return (
              <p key={i} data-quiet={who === "narrator" || undefined}>
                {isNew && who !== "narrator" && <b>{who[0].toUpperCase() + who.slice(1)}</b>} {text}
              </p>
            );
          })}
        </div>
      )}
    </section>
  );
}
