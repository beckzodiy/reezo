import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { getBanDays, type MockPulse, type SpeakingPaper } from "@/lib/mock";
import { useBackButton } from "@/lib/telegramWebApp";
import type { Send } from "../useApi";
import { Away, Leaving, useVisibleHeight, Wave } from "./Exam";
import { keep } from "./kept";
import { openMicrophone, record, sendVoice } from "./microphone";
import { Dialog, formatTime, Notice, useTick } from "./parts";
import { openRecordings, playPart, stopExamPlayer, unlockExamPlayer } from "./recordings";
import { M } from "./texts";
import { PAGE_ID, useSession } from "./useSession";

/** What the student does right now */
type Stage = "listen" | "prepare" | "speak";
/** Nobody has answered before that, so a finger that is too fast does not end the answer */
const LEAST_MS = 2000;

/** The examiner asks, the student answers. The questions are only heard, except for the card of Part 2 */
export default function Speaking({
  paper,
  stream,
  send,
  leaves,
  onEnd,
}: {
  paper: SpeakingPaper;
  stream: MediaStream;
  send: Send;
  leaves: number;
  onEnd: (pulse: MockPulse) => void;
}) {
  const { attempt, speaking } = paper;
  const { now, pulse, isOffline, warning, closeWarning } = useSession({
    send,
    attempt,
    now: paper.now,
    getWork: () => ({}),
    onPulse: (reply) => reply.status !== "speaking" && onEnd(reply),
  });
  useEffect(() => keep({ id: attempt.id, at: now(), answers: {}, tasks: ["", ""] }), [attempt.id, now]);

  const questions = useMemo(() => speaking.parts.flatMap((part, i) => part.questions.map((question) => ({ ...question, part: i }))), [speaking]);
  /** Beyond the last question, the examiner says goodbye */
  const [index, setIndex] = useState(paper.spoken);
  const question = questions[index];
  const part = speaking.parts[question?.part ?? speaking.parts.length - 1];

  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let isGone = false;
    const open = async () => {
      while (!isGone) {
        const opened = await openRecordings([speaking.audio], paper.secret).catch(() => null);
        if (opened) return isGone ? URL.revokeObjectURL(opened) : setUrl(opened);
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    };
    void open();
    return () => {
      isGone = true;
      stopExamPlayer();
    };
  }, [speaking.audio, paper.secret]);

  const microphone = useRef(stream);
  useEffect(() => () => microphone.current.getTracks().forEach((track) => track.stop()), []);

  // The answers go to the server while the exam goes on
  const [waiting, setWaiting] = useState(0);
  const queue = useRef(Promise.resolve());
  const isGone = useRef(false);
  useEffect(() => {
    isGone.current = false;
    return () => void (isGone.current = true);
  }, []);
  const hand = useCallback(
    (number: number, voice: Blob) => {
      setWaiting((n) => n + 1);
      queue.current = queue.current.then(() => sendVoice(send, `/api/mock/${attempt.id}/voice`, number, voice, () => isGone.current)).finally(() => setWaiting((n) => n - 1));
    },
    [send, attempt.id]
  );

  const [stage, setStage] = useState<Stage>("listen");
  const [endsAt, setEndsAt] = useState(0);
  const [needsTap, setNeedsTap] = useState(false);
  const goOn = useRef(() => {});
  const beganAt = useRef(0);
  /** As in the real exam, a question can be heard once more. Not the topic, which stands on the card */
  const [asksAgain, setAsksAgain] = useState(false);
  const wantsAgain = useRef(false);

  useEffect(() => {
    if (!url) return;
    let isOver = false;
    let stop = () => {};
    /** Resolves when the time is over, or when `goOn` is called */
    const wait = (seconds: number) =>
      new Promise<void>((resolve) => {
        beganAt.current = Date.now();
        setEndsAt(Date.now() + seconds * 1000);
        const timer = setTimeout(resolve, seconds * 1000);
        goOn.current = () => {
          clearTimeout(timer);
          resolve();
        };
      });
    const hear = async (from: number, to: number) => {
      while (!isOver) {
        try {
          return await playPart(url, from, to, () => isOver);
        } catch {
          // The phone wants a tap first
          setNeedsTap(true);
          await new Promise<void>((resolve) => (goOn.current = resolve));
          setNeedsTap(false);
        }
      }
    };
    const run = async (isAgain = false): Promise<void> => {
      setStage("listen");
      setAsksAgain(isAgain);
      await hear(question?.from ?? speaking.end.from, question?.to ?? speaking.end.to);
      if (isOver) return;
      if (!question) {
        await queue.current;
        while (!isOver && !(await send(`/api/mock/${attempt.id}`, "POST", { action: "finish", pageId: PAGE_ID }).then(() => true, () => false)))
          await new Promise((resolve) => setTimeout(resolve, 3000));
        if (!isOver) void pulse(); // tells that all is over
        return;
      }
      if (question.prepare) {
        setStage("prepare");
        await wait(question.prepare);
        if (isOver) return;
      }
      // The microphone may be gone, for example after a call
      if (microphone.current.getAudioTracks().every((track) => track.readyState === "ended"))
        microphone.current = await openMicrophone().catch(() => microphone.current);
      const recording = record(microphone.current);
      stop = recording.stop;
      setStage("speak");
      await wait(question.most);
      recording.stop();
      const voice = await recording.done;
      if (isOver) return;
      if (wantsAgain.current) {
        wantsAgain.current = false;
        return run(true);
      }
      hand(index, voice);
      setIndex(index + 1);
    };
    void run();
    return () => {
      isOver = true;
      stop();
      goOn.current();
    };
  }, [attempt.id, hand, index, pulse, question, send, speaking.end, url]);

  const [left, setLeft] = useState(0);
  useTick(() => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))));
  const [isLeaving, setLeaving] = useState(false);
  const [isBusy, setBusy] = useState(false);
  useBackButton(() => setLeaving((leaving) => !leaving));

  const isLong = !!question?.prepare;
  return (
    <div className="mk" lang="en" translate="no" ref={useVisibleHeight()}>
      <header className="mk-head">
        <button type="button" onClick={() => setLeaving(true)} aria-label={M.leaving.label}>
          <LogOut size={19} />
        </button>
        <span className="mk-who">
          <i>Candidate </i>
          {attempt.number}
        </span>
        <span className="mk-time">Speaking</span>
      </header>
      {isOffline && (
        <p role="alert" lang="uz" className="mk-offline">
          {M.offline}
        </p>
      )}
      {!url ? (
        <Notice title="Speaking">
          <p>The examiner is coming…</p>
        </Notice>
      ) : (
        <div className="mk-room">
          <p className="mk-room-part">{part.title}</p>
          {part.card && question && (isLong ? stage !== "listen" : true) && <Card {...part.card} />}
          <div className="mk-room-state" role="status">
            {!question ? (
              <>
                <h1>The speaking test is over</h1>
                {waiting > 0 && <p lang="uz">{M.speaking.sending(waiting)}</p>}
              </>
            ) : stage === "listen" ? (
              <>
                <span className="mk-examiner">
                  <Wave />
                </span>
                <h1>The examiner is speaking</h1>
                <p>Listen to the question.</p>
              </>
            ) : stage === "prepare" ? (
              <>
                <p className="mk-big">{formatTime(left * 1000)}</p>
                <h1>Prepare your talk</h1>
                <p>You can make notes on paper. The recording starts by itself.</p>
              </>
            ) : (
              <>
                <p className="mk-recording">
                  <i aria-hidden /> Recording
                </p>
                <h1>{isLong ? "Speak for 1 to 2 minutes" : "Speak now"}</h1>
                {/* A real examiner has no clock on the table, but stops an answer that is too long. Here it is announced */}
                <p>{isLong || left <= 10 ? `${formatTime(left * 1000)} left` : "Give a full answer in your own words."}</p>
              </>
            )}
          </div>
        </div>
      )}
      {question && stage === "speak" && url && (
        <div className="mk-notice-foot">
          <button type="button" className="mk-button" onClick={() => Date.now() - beganAt.current > LEAST_MS && goOn.current()}>
            I have finished my answer
          </button>
          {!isLong && !asksAgain && (
            <button
              type="button"
              className="mk-button-quiet"
              onClick={() => {
                wantsAgain.current = true;
                goOn.current();
              }}
            >
              Could you repeat the question, please?
            </button>
          )}
        </div>
      )}

      {needsTap && !isLeaving && (
        <Dialog label="Speaking">
          <h2>The examiner is ready</h2>
          <p>Tap the button to hear the question.</p>
          <button
            type="button"
            className="mk-button"
            onClick={() => {
              unlockExamPlayer();
              goOn.current();
            }}
          >
            Listen
          </button>
        </Dialog>
      )}
      {isLeaving ? (
        <Leaving
          days={getBanDays(leaves)}
          isTrial={attempt.isTrial}
          isBusy={isBusy}
          onStay={() => setLeaving(false)}
          onLeave={async () => {
            setBusy(true);
            if (!(await pulse({ leaves: true }))) setBusy(false);
          }}
        />
      ) : (
        warning !== null && question && <Away seconds={warning} onClose={closeWarning} />
      )}
    </div>
  );
}

const Card = ({ topic, points, last }: { topic: string; points: string[]; last: string }) => (
  <div className="mk-card">
    <h2>{topic}</h2>
    <p>You should say:</p>
    <ul>
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
    <p>{last}</p>
  </div>
);
