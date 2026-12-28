import { useCallback, useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { formatBand } from "@/lib/bands";
import type { Card } from "@/lib/cards";
import { canTakeMock, getBanDays, getMinutes, MOCK_FRIENDS, SPEAKING_CRITERIA, WRITING_CRITERIA, type MockResult, type MockState } from "@/lib/mock";
import { K } from "../share/texts";
import { ErrorState, Header, Loader } from "../ui";
import { toMessage, type Send } from "../useApi";
import { keep } from "./kept";
import { formatLength, type MockGoal } from "./MockPlayer";
import { unlockExamPlayer } from "./recordings";
import { formatDay, M } from "./texts";

export interface MockPageProps {
  send: Send;
  /** Something lies over the page, such as the one for inviting friends */
  isCovered: boolean;
  onStart: (goal: MockGoal, state: MockState) => void;
  onPractice: () => void;
  onInvite: () => void;
  onPremium: () => void;
  /** Opens a picture with a result */
  onShare: (card: Card) => void;
  onBack: () => void;
}

const PARTS = ["listening", "reading", "writing", "speaking"] as const;

/** All about the mock exam: what it is like, whether it is open, and the results */
export default function MockPage({ send, isCovered, onBack, ...page }: MockPageProps) {
  const [state, setState] = useState<MockState | null>(null);
  const [failed, setFailed] = useState("");
  const load = useCallback(() => {
    setFailed("");
    send<MockState>("/api/mock").then(
      (now) => {
        setState(now);
        if (!now.attempt || now.attempt.status === "waiting") keep(null);
      },
      (problem) => setFailed(toMessage(problem))
    );
  }, [send]);
  // Also when the student comes back from inviting friends or from Premium
  useEffect(() => {
    if (!isCovered) load();
  }, [isCovered, load]);

  return (
    <div className="mp">
      <Header title={M.title} onBack={onBack} />
      {state ? <Content state={state} {...page} /> : failed ? <ErrorState message={failed} onRetry={load} /> : <Loader />}
    </div>
  );
}

function Content({ state, onStart, onPractice, onInvite, onPremium, onShare }: { state: MockState } & Omit<MockPageProps, "send" | "isCovered" | "onBack">) {
  const { attempt, next, results, leaves } = state;
  const isRunning = attempt?.status === "running" || attempt?.status === "speaking";
  const minutes = getMinutes(attempt?.audioSeconds ?? next?.audioSeconds ?? 27 * 60);

  // A page that was closed by accident loses time with every tap
  const start = (goal: MockGoal) => {
    unlockExamPlayer(); // iPhones only play what a tap has started
    onStart(goal, state);
  };

  return (
    <>
      {isRunning ? (
        <Status tone="red" title={M.running.title} text={M.running.text} button={M.running.go} onClick={() => start("back")} />
      ) : attempt ? (
        <Status title={M.waiting.title} text={M.waiting.text(formatDay(attempt.speakUntil!))} button={M.waiting.go} onClick={() => start("speak")} />
      ) : state.bannedUntil ? (
        <Status tone="red" title={M.banned.title} text={`${M.banned.text(formatDay(state.bannedUntil))} ${M.banned.next(getBanDays(leaves))}`} />
      ) : !canTakeMock(state) ? (
        <Locked friends={state.friends} onInvite={onInvite} onPremium={onPremium} />
      ) : (
        !next && <Status title={M.none.title} text={M.none.text} />
      )}

      {!isRunning && (
        <>
          {results.length > 0 && (
            <section>
              <h2 className="mp-title">{M.results.title}</h2>
              {results.map((result, i) => (
                <Result key={result.id} result={result} isOpen={i === 0} onShare={onShare} />
              ))}
            </section>
          )}

          <section className="mp-paper">
            <p className="mp-kind">{M.about.kind}</p>
            <h2 lang="en">{M.about.name}</h2>
            <p>{M.about.text}</p>
            <ol>
              {PARTS.map((part) => (
                <li key={part}>
                  <b lang="en">{M.about.parts[part].name}</b>
                  <span>{M.about.parts[part].text}</span>
                  <span className="mp-time">{M.about.minutes(part === "speaking" ? M.about.speakingMinutes : minutes[part])}</span>
                </li>
              ))}
            </ol>
            <p className="mp-small">{M.about.note}</p>
          </section>

          {next && !state.bannedUntil && canTakeMock(state) && (
            <>
              <section className="mp-rules">
                <h2>{M.rules.title}</h2>
                <ul>
                  {M.rules.list(leaves).map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
                {state.isStaff && <p className="mp-small">{M.rules.trial}</p>}
              </section>
              <button type="button" onClick={() => start("new")} className="tg-button w-full rounded-full py-4 font-heading text-lg font-bold">
                {M.open}
              </button>
              <p className="tg-hint mb-6 mt-2 text-center text-sm">{formatLength(next.audioSeconds)}</p>
            </>
          )}

          <section>
            <h2 className="mp-title">{M.practice.title}</h2>
            <button type="button" onClick={onPractice} className="mp-row tg-press">
              <span>
                <b>{M.practice.name}</b>
                <small>{M.practice.text}</small>
              </span>
              <ChevronRight size={20} />
            </button>
          </section>
          <p className="mp-small mp-last">{M.notOfficial}</p>
        </>
      )}
    </>
  );
}

function Status({ tone, title, text, button, onClick }: { tone?: "red"; title: string; text: string; button?: string; onClick?: () => void }) {
  return (
    <section data-tone={tone} className="mp-status">
      <h2>{title}</h2>
      <p>{text}</p>
      {button && (
        <button type="button" onClick={onClick} className="tg-button w-full rounded-full py-3.5 font-heading font-bold">
          {button}
        </button>
      )}
    </section>
  );
}

function Locked({ friends, onInvite, onPremium }: { friends: number; onInvite: () => void; onPremium: () => void }) {
  return (
    <section className="mp-status">
      <h2>{M.locked.title}</h2>
      <p>{M.locked.text}</p>
      <p className="mp-friends">
        {Array.from({ length: MOCK_FRIENDS }, (_, i) => (
          <i key={i} aria-hidden data-on={i < friends || undefined} />
        ))}
        <b>{M.locked.friends(friends)}</b>
      </p>
      <button type="button" onClick={onInvite} className="tg-button w-full rounded-full py-3.5 font-heading font-bold">
        {M.locked.invite}
      </button>
      <button type="button" onClick={onPremium} className="tg-button-plain mt-2 w-full rounded-full py-3 font-heading font-bold">
        {M.locked.premium}
      </button>
    </section>
  );
}

function Result({ result, isOpen, onShare }: { result: MockResult; isOpen: boolean; onShare: MockPageProps["onShare"] }) {
  const [showsMore, setShowsMore] = useState(false);
  const { listening, reading, writing, speaking, overall, isDone, isTrial } = result;
  const R = M.results;
  const bands = {
    listening: formatBand(listening.band),
    reading: formatBand(reading.band),
    writing: writing ? formatBand(writing.band) : "…",
    speaking: speaking === "missed" ? "–" : speaking ? formatBand(speaking.band) : "…",
  };
  const spoken = speaking && speaking !== "missed" ? speaking : null;
  return (
    <article className="mp-result" data-open={isOpen || undefined}>
      <header>
        <span>
          <b>{formatDay(result.startedAt)}</b>
          <small>
            {R.candidate(result.number)}
            {isTrial && ` · ${R.trial}`}
          </small>
        </span>
        <span className="mp-overall">
          <small>{overall === null && !isDone ? R.marking : R.overall}</small>
          <b>{overall === null ? "–" : formatBand(overall)}</b>
        </span>
      </header>
      <dl>
        {PARTS.map((part) => (
          <div key={part}>
            <dt lang="en">{M.about.parts[part].name}</dt>
            <dd>{bands[part]}</dd>
          </div>
        ))}
      </dl>
      {!isDone ? <p className="mp-small">{R.later}</p> : overall === null && <p className="mp-small">{R.noOverall}</p>}
      {overall !== null && !isTrial && (
        <button
          type="button"
          onClick={() =>
            onShare({ kind: "mock", overall: formatBand(overall), parts: PARTS.map((part) => ({ name: M.about.parts[part].name, band: bands[part] })) })
          }
          className="tg-button mt-3 w-full rounded-full py-3 font-heading font-bold"
        >
          {K.share}
        </button>
      )}
      <button type="button" aria-expanded={showsMore} onClick={() => setShowsMore(!showsMore)} className="mp-more">
        {showsMore ? R.less : R.more}
      </button>
      {showsMore && (
        <div className="mp-details">
          <h3 lang="en">Listening</h3>
          <p>{R.rights(listening.rights)}</p>
          <h3 lang="en">Reading</h3>
          <p>{R.rights(reading.rights)}</p>
          {writing && (
            <>
              <h3 lang="en">Writing</h3>
              <Marks names={WRITING_CRITERIA.map((id) => R.criteria[id])} columns={[R.task(1), R.task(2)]} marks={writing.tasks} />
              {writing.note && <Note text={writing.note} />}
            </>
          )}
          {spoken && (
            <>
              <h3 lang="en">Speaking</h3>
              <Marks names={SPEAKING_CRITERIA.map((id) => R.criteria[id])} marks={[spoken.marks]} />
              {spoken.note && <Note text={spoken.note} />}
            </>
          )}
          {speaking === "missed" && (
            <>
              <h3 lang="en">Speaking</h3>
              <p>{R.missed}</p>
            </>
          )}
        </div>
      )}
    </article>
  );
}

/** One line for each criterion, with one or two marks */
const Marks = ({ names, columns, marks }: { names: string[]; columns?: string[]; marks: number[][] }) => (
  <table>
    {columns && (
      <thead>
        <tr>
          <td />
          {columns.map((name) => (
            <th key={name} lang="en">
              {name}
            </th>
          ))}
        </tr>
      </thead>
    )}
    <tbody>
      {names.map((name, i) => (
        <tr key={name}>
          <th scope="row">{name}</th>
          {marks.map((column, n) => (
            <td key={n}>{column[i]}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

const Note = ({ text }: { text: string }) => (
  <blockquote>
    <b>{M.results.note}</b>
    <span lang="en">{text}</span>
  </blockquote>
);
