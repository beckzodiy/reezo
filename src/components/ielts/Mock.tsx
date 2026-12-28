import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatBand } from "@/lib/bands";
import { NAME_LENGTH, SKILLS, toCertificateName, type Certificate, type IeltsState } from "@/lib/ielts";
import { canTakeMock, getBanDays, getMinutes, type MockResult } from "@/lib/mock";
import type { MockGoal } from "../tg/mock/MockPlayer";
import { toMessage, type Send } from "../tg/useApi";
import { Marks } from "./parts";
import { PayButton, Points } from "./sheets";
import { formatDate, NAMES, T } from "./texts";

/** Speaking takes 11 to 14 minutes */
const SPEAKING_MINUTES = 14;

/** The mock exam: whether it is open, what it costs, and the results. The exam itself is the same as in Qooduq */
export default function Mock({ state, send, onReload, onStart, onInvite, onPremium, onCertificate, onSample }: { state: IeltsState; send: Send; onReload: () => Promise<IeltsState>; onStart: (goal: MockGoal) => void; onInvite: () => void; onPremium: () => void; onCertificate: (certificate: Certificate) => void; onSample: () => void }) {
  const { mock, certificates } = state;
  const { attempt, next, results, leaves, bannedUntil } = mock;
  const [asked, setAsked] = useState<MockResult | null>(null);
  const { listening, reading, writing } = getMinutes(attempt?.audioSeconds ?? next?.audioSeconds ?? 27 * 60);
  const isRunning = attempt?.status === "running" || attempt?.status === "speaking";
  const isOpen = canTakeMock(mock);
  const isNext = !attempt && !bannedUntil && next !== null;

  if (asked) return <Name result={asked} name={state.name} send={send} onReload={onReload} onDone={onCertificate} />;

  const main = (label: string, onClick: () => void) => (
    <button type="button" className="ie-button el-press" onClick={onClick}>
      {label}
    </button>
  );
  return (
    <>
      <h2 lang="en">Mock exam</h2>
      <p className="el-sub" data-hot={isRunning || !!bannedUntil || undefined}>
        {isRunning ? T.mock.running : attempt ? T.mock.waiting(formatDate(attempt.speakUntil!)) : bannedUntil ? T.mock.banned(formatDate(bannedUntil)) : next ? T.mock.length(listening + reading + writing + SPEAKING_MINUTES) : T.mock.none}
      </p>
      {isNext && <Points points={T.mock.points} />}
      {isNext && isOpen && (
        <ul className="el-rules">
          {T.mock.rules(getBanDays(leaves)).map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
          {mock.isStaff && <li>{T.mock.trial}</li>}
        </ul>
      )}
      {isRunning ? (
        main(T.mock.back, () => onStart("back"))
      ) : attempt ? (
        main(T.mock.speak, () => onStart("speak"))
      ) : isNext && isOpen ? (
        main(T.mock.start, () => onStart("new"))
      ) : (
        isNext && (
          <>
            <PayButton kind="mock" text={T.mock.open} send={send} onReload={onReload} hasArrived={(now) => canTakeMock(now.mock)} />
            <p className="el-fine">{T.mock.leaving}</p>
            <button type="button" onClick={onPremium} className="ie-quiet">
              {T.mock.premium}
            </button>
            <button type="button" onClick={onInvite} className="ie-quiet">
              {T.mock.friends(mock.friends)}
            </button>
          </>
        )
      )}
      {results.length > 0 && (
        <section>
          <h3>{T.mock.results}</h3>
          {results.map((result, i) => (
            <Result key={result.id} result={result} startsOpen={i === 0} certificate={certificates.find(({ attemptId }) => attemptId === result.id)} onAsk={() => setAsked(result)} onOpen={onCertificate} />
          ))}
        </section>
      )}
      {!certificates.length && (
        <button type="button" onClick={onSample} className="ie-quiet">
          {T.certificate.sample}
        </button>
      )}
      <p className="el-fine">{T.mock.note}</p>
    </>
  );
}

function Result({ result, startsOpen, certificate, onAsk, onOpen }: { result: MockResult; startsOpen: boolean; certificate?: Certificate; onAsk: () => void; onOpen: (certificate: Certificate) => void }) {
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
          {overall !== null && !isTrial && (
            <button type="button" onClick={() => (certificate ? onOpen(certificate) : onAsk())} className="ie-button el-press">
              {certificate ? T.certificate.open : T.certificate.get}
            </button>
          )}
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
              <h4 lang="en">Writing, {T.practice.task(i)}</h4>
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
              <h4 lang="en">Speaking</h4>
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

/** The name on the certificate. It is asked once, because afterwards it stays */
function Name({ result, name: before, send, onReload, onDone }: { result: MockResult; name: string; send: Send; onReload: () => Promise<IeltsState>; onDone: (certificate: Certificate) => void }) {
  const [name, setName] = useState(before.slice(0, NAME_LENGTH));
  const [problem, setProblem] = useState("");
  const [isBusy, setBusy] = useState(false);
  const get = async () => {
    if (!toCertificateName(name)) return setProblem(T.certificate.wrongName);
    setBusy(true);
    setProblem("");
    try {
      const certificate = await send<Certificate>("/api/ielts/certificates", "POST", { attemptId: result.id, name });
      void onReload().catch(() => {});
      onDone(certificate);
    } catch (error) {
      setProblem(toMessage(error));
      setBusy(false);
    }
  };
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void get();
      }}
    >
      <h2>{T.certificate.title}</h2>
      <label className="el-field">
        {T.certificate.name}
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={NAME_LENGTH} autoComplete="name" autoCapitalize="words" spellCheck={false} enterKeyHint="done" />
      </label>
      <p className="el-fine">{T.certificate.privacy}</p>
      {problem && (
        <p role="alert" className="ie-problem">
          {problem}
        </p>
      )}
      <button type="submit" disabled={isBusy} className="ie-button el-press">
        {T.certificate.get}
      </button>
    </form>
  );
}
