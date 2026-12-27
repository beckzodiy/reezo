import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Mic, Volume2 } from "lucide-react";
import { getBanDays, type MockAttempt, type MockPaper, type MockPulse, type MockState, type SpeakingPaper } from "@/lib/mock";
import { useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import { stopTalking } from "@/lib/sound";
import { useRecorder } from "../skills/useRecorder";
import { toMessage, type Send } from "../useApi";
import Exam from "./Exam";
import { keep } from "./kept";
import { openMicrophone } from "./microphone";
import { Notice } from "./parts";
import { getExamPlayer, loadRecordings, stopExamPlayer, unlockExamPlayer } from "./recordings";
import Speaking from "./Speaking";
import { formatDay, M } from "./texts";
import { canKeepScreenOn, PAGE_ID } from "./useSession";

/** A new exam, one that goes on after the app was closed, or Speaking */
export type MockGoal = "new" | "back" | "speak";
type Paper = { kind: "papers"; paper: MockPaper } | { kind: "speaking"; paper: SpeakingPaper; stream: MediaStream };
type End = "left" | "late" | "elsewhere" | "written" | "finished";

const CHECK = "/mock/check.mp3";

/** Everything from the button of the page to the end of the exam. It covers the whole app */
export default function MockPlayer({ state, goal, send, onClose }: { state: MockState; goal: MockGoal; send: Send; onClose: () => void }) {
  const [paper, setPaper] = useState<Paper | null>(null);
  const [end, setEnd] = useState<End | null>(null);
  const [wantsSpeaking, setWantsSpeaking] = useState(goal === "speak");
  /** Known once the exam runs or has run */
  const [attempt, setAttempt] = useState<MockAttempt | null>(state.attempt);
  useSwipeLock();
  useEffect(() => stopExamPlayer, []);

  const open = (next: Paper) => {
    setAttempt(next.paper.attempt);
    setPaper(next);
  };
  const finish = useCallback((pulse: MockPulse) => {
    stopExamPlayer();
    setPaper(null);
    setAttempt((before) => before && { ...before, speakUntil: pulse.speakUntil });
    if (pulse.status !== "elsewhere") keep(null);
    setEnd(pulse.status === "left" || pulse.status === "elsewhere" ? pulse.status : pulse.status === "waiting" ? "written" : "finished");
  }, []);

  // After the app was closed, nobody has time for a page in between
  const [returned, setReturned] = useState<SpeakingPaper | null>(null);
  const isAsked = useRef(goal !== "back");
  const [failed, setFailed] = useState("");
  const comeBack = useCallback(async () => {
    setFailed("");
    try {
      const back = await send<MockPaper | SpeakingPaper>(`/api/mock/${state.attempt!.id}`, "POST", { action: "return", pageId: PAGE_ID });
      if ("listening" in back) return open({ kind: "papers", paper: back });
      setReturned(back);
      setWantsSpeaking(true);
    } catch (problem) {
      // Either it is too late, or there is no connection
      const now = await send<MockState>("/api/mock").catch(() => null);
      if (now && now.attempt?.id !== state.attempt!.id) {
        keep(null);
        setEnd(now.results[0]?.id === state.attempt!.id ? "finished" : "late");
      } else if (now?.attempt?.status === "waiting") {
        keep(null);
        setAttempt(now.attempt);
        setEnd("written");
      } else setFailed(toMessage(problem));
    }
  }, [send, state.attempt]);
  useEffect(() => {
    if (isAsked.current) return;
    isAsked.current = true;
    void comeBack();
  }, [comeBack]);

  let content: ReactNode;
  if (paper?.kind === "papers") return <Exam paper={paper.paper} send={send} leaves={state.leaves} onEnd={finish} />;
  if (paper?.kind === "speaking") return <Speaking {...paper} send={send} leaves={state.leaves} onEnd={finish} />;
  if (end) content = <Ended end={end} state={state} attempt={attempt} onSpeak={() => (setEnd(null), setWantsSpeaking(true))} onClose={onClose} />;
  else if (wantsSpeaking)
    content = <BeforeSpeaking attempt={attempt!} returned={returned} send={send} onOpen={(next, stream) => open({ kind: "speaking", paper: next, stream })} onClose={onClose} />;
  else if (goal === "new") content = <Ready state={state} send={send} onOpen={(next) => open({ kind: "papers", paper: next })} onClose={onClose} />;
  else
    content = (
      <Notice
        title={M.running.title}
        footer={
          failed && (
            <button type="button" className="mk-button" onClick={() => void comeBack()}>
              {M.retry}
            </button>
          )
        }
      >
        <p role="alert">{failed || M.running.text}</p>
      </Notice>
    );
  return <div className="mk mk-plain">{content}</div>;
}

const Close = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className="mk-button-quiet" onClick={onClick}>
    {M.close}
  </button>
);

function Ended({ end, state, attempt, onSpeak, onClose }: { end: End; state: MockState; attempt: MockAttempt | null; onSpeak: () => void; onClose: () => void }) {
  useBackButton(onClose);
  const close = (
    <button type="button" className="mk-button" onClick={onClose}>
      {M.close}
    </button>
  );
  if (end === "elsewhere") return <Notice title={M.elsewhere.title} footer={close}><p>{M.elsewhere.text}</p></Notice>;
  if (end === "finished") return <Notice icon={<Done />} title={M.finished.title} footer={close}><p>{M.finished.text}</p></Notice>;
  if (end === "written")
    return (
      <Notice
        icon={<Done />}
        title={M.written.title}
        footer={
          <>
            <button type="button" className="mk-button" onClick={onSpeak}>
              {M.written.now}
            </button>
            <button type="button" className="mk-button-quiet" onClick={onClose}>
              {M.written.later}
            </button>
          </>
        }
      >
        <p>{M.written.text(formatDay(attempt!.speakUntil!))}</p>
      </Notice>
    );
  const until = formatDay(Date.now() + getBanDays(state.leaves) * 24 * 60 * 60_000);
  return (
    <Notice title={M.left.title} footer={close}>
      <p>{attempt?.isTrial ? M.left.trial : M.left.text(until)}</p>
    </Notice>
  );
}

const Done = () => (
  <span aria-hidden className="mk-done">
    <Check size={30} strokeWidth={3} />
  </span>
);

const Steps = ({ step }: { step: number }) => (
  <ol className="mk-steps">
    {M.ready.steps.map((name, i) => (
      <li key={name} aria-current={i === step ? "step" : undefined} data-done={i < step || undefined}>
        {name}
      </li>
    ))}
  </ol>
);

/** What everybody has to do before the clock starts: load the recording, check the sound, and agree to the rules */
function Ready({ state, send, onOpen, onClose }: { state: MockState; send: Send; onOpen: (paper: MockPaper) => void; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const back = () => (step === 0 ? onClose() : setStep(step - 1));
  useBackButton(back);

  const names = state.next!.audio;
  const [loaded, setLoaded] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  const load = useCallback(() => {
    setLoadFailed(false);
    loadRecordings(names, setLoaded).catch(() => setLoadFailed(true));
  }, [names]);
  useEffect(load, [load]);

  const [canStayOn, setCanStayOn] = useState(true);
  useEffect(() => void canKeepScreenOn().then(setCanStayOn), []);

  const [hasHeard, setHasHeard] = useState(false);
  const [agrees, setAgrees] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const start = async () => {
    unlockExamPlayer();
    setBusy(true);
    setProblem("");
    // Whoever closes the app now must find the way back, even if the answer of the server never arrives
    keep({ id: "", at: 0, answers: {}, tasks: ["", ""] });
    try {
      onOpen(await send<MockPaper>("/api/mock", "POST", { pageId: PAGE_ID }));
    } catch (error) {
      setProblem(toMessage(error));
      setBusy(false);
    }
  };

  if (step === 0)
    return (
      <Notice
        title={M.ready.title}
        footer={
          <>
            {loadFailed ? (
              <p role="alert" className="mk-problem">
                {M.ready.loadFailed}.{" "}
                <button type="button" onClick={load}>
                  {M.retry}
                </button>
              </p>
            ) : (
              <p role="status" className="mk-load" style={{ "--loaded": loaded } as React.CSSProperties}>
                {loaded === 1 ? M.ready.loaded : M.ready.loading(Math.round(loaded * 100))}
              </p>
            )}
            <button type="button" className="mk-button" disabled={loaded < 1} onClick={() => setStep(1)}>
              {M.ready.next}
            </button>
            <Close onClick={onClose} />
          </>
        }
      >
        <Steps step={0} />
        <ul className="mk-list">
          {M.ready.list(formatLength(state.next!.audioSeconds)).map((line) => (
            <li key={line}>{line}</li>
          ))}
          {!canStayOn && <li>{M.ready.screen}</li>}
        </ul>
      </Notice>
    );
  if (step === 1)
    return (
      <Notice
        title={M.sound.title}
        footer={
          <button type="button" className="mk-button" disabled={!hasHeard} onClick={() => (stopExamPlayer(), setStep(2))}>
            {M.sound.heard}
          </button>
        }
      >
        <Steps step={1} />
        <p>{M.sound.text}</p>
        <button
          type="button"
          className="mk-button-line"
          onClick={() => {
            const audio = getExamPlayer();
            audio.src = CHECK;
            audio.play().then(() => setHasHeard(true), () => setHasHeard(false));
          }}
        >
          <Volume2 size={20} /> {M.sound.play}
        </button>
      </Notice>
    );
  return (
    <Notice
      title={M.start.title}
      footer={
        <>
          {problem && (
            <p role="alert" className="mk-problem">
              {problem}
            </p>
          )}
          <button type="button" className="mk-button" disabled={!agrees || isBusy} onClick={start}>
            {M.start.go}
          </button>
          <p className="mk-hint">{M.start.note}</p>
        </>
      }
    >
      <Steps step={2} />
      <ul className="mk-list">
        {M.rules.list(state.leaves).map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
        {state.isStaff && <li>{M.rules.trial}</li>}
      </ul>
      <button type="button" role="checkbox" aria-checked={agrees} className="mk-agree" onClick={() => setAgrees(!agrees)}>
        <i aria-hidden />
        <span>{state.isStaff ? M.start.agreeTrial : M.start.agree(getBanDays(state.leaves))}</span>
      </button>
    </Notice>
  );
}

/** Listening with its two minutes, Reading, Writing and Speaking, with a little for what lies between */
export function formatLength(audioSeconds: number): string {
  const minutes = Math.ceil((audioSeconds / 60 + 2 + 60 + 60 + 2 + 14) / 5) * 5;
  return M.length(Math.floor(minutes / 60), minutes % 60);
}

/** Tries the microphone before the examiner comes */
function BeforeSpeaking({
  attempt,
  returned,
  send,
  onOpen,
  onClose,
}: {
  attempt: MockAttempt;
  /** It is running already, and the app was closed */
  returned: SpeakingPaper | null;
  send: Send;
  onOpen: (paper: SpeakingPaper, stream: MediaStream) => void;
  onClose: () => void;
}) {
  const { status, problem, voice, start, stop } = useRecorder();
  const [isBusy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  useBackButton(returned ? null : onClose);
  useEffect(() => void loadRecordings([attempt.speakingAudio]).catch(() => {}), [attempt.speakingAudio]);

  const begin = async () => {
    unlockExamPlayer();
    stopTalking();
    setBusy(true);
    setFailed("");
    try {
      const stream = await openMicrophone().catch((error: Error) => {
        throw new Error(error.message === "refused" ? M.speaking.refused : M.speaking.missing);
      });
      try {
        const action = returned ? "return" : "speak";
        onOpen(await send<SpeakingPaper>(`/api/mock/${attempt.id}`, "POST", { action, pageId: PAGE_ID }), stream);
      } catch (error) {
        stream.getTracks().forEach((track) => track.stop());
        throw error;
      }
    } catch (error) {
      setFailed(toMessage(error));
      setBusy(false);
    }
  };

  const isRecording = status === "recording";
  const isTested = !!voice && !isRecording;
  const wrong = failed || (problem && (problem === "refused" ? M.speaking.refused : M.speaking.missing));
  return (
    <Notice
      title={M.speaking.title}
      footer={
        <>
          {wrong && (
            <p role="alert" className="mk-problem">
              {wrong}
            </p>
          )}
          {isTested && !returned && <p className="mk-hint">{M.speaking.listen}</p>}
          {!returned && (
            <button type="button" className={isTested ? "mk-button-line" : "mk-button"} data-on={isRecording || undefined} onClick={isRecording ? stop : start}>
              <Mic size={20} /> {isRecording ? M.speaking.checking : isTested ? M.speaking.again : M.speaking.check}
            </button>
          )}
          {(isTested || returned) && (
            <button type="button" className="mk-button" disabled={isBusy} onClick={begin}>
              {returned ? M.running.go : M.speaking.go}
            </button>
          )}
          {!returned && <Close onClick={onClose} />}
        </>
      }
    >
      {returned ? (
        <p role="alert">{M.speaking.returnText}</p>
      ) : (
        <>
          <p>{M.speaking.text}</p>
          <ul className="mk-list">
            {M.speaking.list.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mk-hint">{M.speaking.privacy}</p>
        </>
      )}
    </Notice>
  );
}
