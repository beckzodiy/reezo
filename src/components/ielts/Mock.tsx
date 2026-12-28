import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatBand } from "@/lib/bands";
import { SKILLS } from "@/lib/ielts";
import { canTakeMock, getBanDays, getMinutes, type MockResult, type MockState } from "@/lib/mock";
import type { MockGoal } from "../tg/mock/MockPlayer";
import { Marks, Page } from "./parts";
import { formatDate, NAMES, T } from "./texts";

/** The mock exam: how long it takes, whether it is open, and the results. The exam itself is the same as in Qooduq */
export default function Mock({ mock, onStart, onInvite, onPremium, onBack }: { mock: MockState; onStart: (goal: MockGoal) => void; onInvite: () => void; onPremium: () => void; onBack: () => void }) {
  const { attempt, next, results, leaves, bannedUntil } = mock;
  const minutes = getMinutes(attempt?.audioSeconds ?? next?.audioSeconds ?? 27 * 60);
  const isRunning = attempt?.status === "running" || attempt?.status === "speaking";
  const isOpen = canTakeMock(mock);
  const canStart = !attempt && !bannedUntil && isOpen && next;

  const main = (label: string, onClick: () => void) => (
    <button type="button" className="ie-button" onClick={onClick}>
      {label}
    </button>
  );
  const footer = isRunning ? (
    main(T.mock.back, () => onStart("back"))
  ) : attempt ? (
    main(T.mock.speak, () => onStart("speak"))
  ) : bannedUntil ? undefined : !isOpen ? (
    <>
      {main(T.mock.premium, onPremium)}
      <button type="button" className="ie-quiet" onClick={onInvite}>
        {T.mock.invite}
      </button>
    </>
  ) : (
    canStart && main(T.mock.start, () => onStart("new"))
  );
  const message = isRunning
    ? T.mock.running
    : attempt
      ? T.mock.waiting(formatDate(attempt.speakUntil!))
      : bannedUntil
        ? T.mock.banned(formatDate(bannedUntil))
        : !isOpen
          ? T.mock.locked
          : !next && T.mock.none;
  return (
    <Page title={T.mock.title} onBack={onBack} footer={footer || undefined}>
      {message && (
        <p className="ie-message" data-hot={isRunning || !!bannedUntil || undefined}>
          {message}
          {!isRunning && !attempt && !bannedUntil && !isOpen && <small>{T.mock.friends(mock.friends)}</small>}
        </p>
      )}
      {results.length > 0 && (
        <section>
          <h2>{T.mock.results}</h2>
          {results.map((result, i) => (
            <Result key={result.id} result={result} startsOpen={i === 0} />
          ))}
        </section>
      )}
      <dl className="ie-rows ie-parts">
        {SKILLS.map((skill) => (
          <div key={skill}>
            <dt lang="en">{NAMES[skill]}</dt>
            <dd>{T.mock.minutes(skill === "speaking" ? "11–14" : minutes[skill])}</dd>
          </div>
        ))}
      </dl>
      {!attempt && !bannedUntil && next && (
        <ul className="ie-rules">
          {T.mock.rules(getBanDays(leaves)).map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
          {mock.isStaff && <li>{T.mock.trial}</li>}
        </ul>
      )}
      <p className="ie-note">{T.mock.note}</p>
    </Page>
  );
}

function Result({ result, startsOpen }: { result: MockResult; startsOpen: boolean }) {
  const [isOpen, setOpen] = useState(startsOpen);
  const { listening, reading, writing, speaking, overall, isDone, isTrial, startedAt } = result;
  const spoken = speaking === "missed" ? null : speaking;
  const bands = { listening, reading, writing, speaking: spoken };
  return (
    <article className="ie-result">
      <button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>
        <span>
          <b>{formatDate(startedAt)}</b>
          <small>{overall !== null ? isTrial && T.mock.trialMark : isDone ? T.mock.missed : T.mock.marking}</small>
        </span>
        <b className="ie-band">{overall === null ? "–" : formatBand(overall)}</b>
        <ChevronDown size={20} />
      </button>
      {isOpen && (
        <>
          <dl className="ie-rows">
            {SKILLS.map((skill) => (
              <div key={skill}>
                <dt lang="en">{NAMES[skill]}</dt>
                <small>{(skill === "listening" || skill === "reading") && T.mock.rights(result[skill].rights)}</small>
                <dd>
                  <b className="ie-band">{bands[skill] ? formatBand(bands[skill]!.band) : "–"}</b>
                </dd>
              </div>
            ))}
          </dl>
          {writing?.tasks.map((marks, i) => (
            <div key={i}>
              <h3 lang="en">Writing, {T.practice.task(i)}</h3>
              <Marks skill="writing" marks={marks} />
            </div>
          ))}
          {writing?.note && (
            <p lang="en" className="ie-feedback">
              {writing.note}
            </p>
          )}
          {spoken && (
            <>
              <h3 lang="en">Speaking</h3>
              <Marks skill="speaking" marks={spoken.marks} />
              {spoken.note && (
                <p lang="en" className="ie-feedback">
                  {spoken.note}
                </p>
              )}
            </>
          )}
        </>
      )}
    </article>
  );
}
