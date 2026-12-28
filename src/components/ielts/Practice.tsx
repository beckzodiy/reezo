import { ArrowRight } from "lucide-react";
import { formatBand } from "@/lib/bands";
import type { IeltsResult, IeltsState, Skill } from "@/lib/ielts";
import { findTitle, PAPERS, SPEAKING, WRITING_TASKS, type Paper, type Talk } from "./content";
import { Page } from "./parts";
import { formatDate, NAMES, T } from "./texts";
import Trend from "./Trend";
import type { WritingTask } from "@/lib/ielts/writing";

export type Chosen = { kind: "paper"; paper: Paper } | { kind: "writing"; task: WritingTask } | { kind: "talk"; talk: Talk };

/** All that can be practised in one skill, and what came out of it */
export default function Practice({ skill, state, onChoose, onWork, onPremium, onBack }: { skill: Skill; state: IeltsState; onChoose: (chosen: Chosen) => void; onWork: (id: string) => void; onPremium: () => void; onBack: () => void }) {
  const results = state.results.filter((result) => result.skill === skill);
  const last = (id: string) => results.find(({ item }) => item === id);
  const isMarked = skill === "writing" || skill === "speaking";
  return (
    <Page title={NAMES[skill]} onBack={onBack}>
      {results.length > 1 && <Trend bands={results.map(({ band }) => band).reverse()} target={state.target} />}
      {isMarked && <Checks state={state} onPremium={onPremium} />}
      {skill === "writing" ? (
        [0, 1].map((index) => (
          <section key={index}>
            <h2 lang="en">{T.practice.task(index)} · {T.practice.minutes(index ? 40 : 20)}</h2>
            <List>
              {WRITING_TASKS.filter((task) => task.index === index).map((task) => (
                <Row key={task.id} title={task.title} last={last(task.id)} onClick={() => onChoose({ kind: "writing", task })} />
              ))}
            </List>
          </section>
        ))
      ) : (
        <List>
          {skill === "speaking"
            ? SPEAKING.map((talk) => <Row key={talk.id} title={talk.title} last={last(talk.id)} onClick={() => onChoose({ kind: "talk", talk })} />)
            : PAPERS[skill].map((paper) => (
                <Row
                  key={paper.id}
                  title={paper.title}
                  text={`${T.practice.questions(paper.count)} · ${T.practice.minutes(paper.minutes)}`}
                  last={last(paper.id)}
                  onClick={() => onChoose({ kind: "paper", paper })}
                />
              ))}
        </List>
      )}
      {isMarked && results.length > 0 && (
        <section>
          <h2>{T.practice.results}</h2>
          <List>
            {results.map((result) => (
              <Row key={result.id} title={findTitle(skill, result.item)} text={formatDate(result.createdAt)} last={result} onClick={() => onWork(result.id)} />
            ))}
          </List>
        </section>
      )}
    </Page>
  );
}

function Checks({ state: { checks, premiumUntil }, onPremium }: { state: IeltsState; onPremium: () => void }) {
  const { left, none } = checks;
  return (
    <p className="ie-checks" data-none={none ?? undefined}>
      <span>{none === "own" ? T.practice.checksOwn(premiumUntil !== null) : none === "all" ? T.practice.checksAll : T.practice.checks(left)}</span>
      {!premiumUntil && (
        <button type="button" onClick={onPremium}>
          {T.practice.more}
        </button>
      )}
    </p>
  );
}

const List = ({ children }: { children: React.ReactNode }) => <ul className="ie-list">{children}</ul>;

const Row = ({ title, text, last, onClick }: { title: string; text?: string; last?: IeltsResult; onClick: () => void }) => (
  <li>
    <button type="button" onClick={onClick}>
      <span>
        <b lang="en">{title}</b>
        {text && <small>{text}</small>}
      </span>
      {last ? <b className="ie-band">{last.right !== undefined && last.right !== null ? `${last.right}/${last.total}` : formatBand(last.band)}</b> : <ArrowRight size={20} />}
    </button>
  </li>
);
