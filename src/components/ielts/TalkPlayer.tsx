import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import type { CheckedWork } from "@/lib/ielts";
import { useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import { Wave } from "../tg/mock/Exam";
import { openMicrophone, record, sendVoice } from "../tg/mock/microphone";
import { Dialog, formatTime, Notice, useTick } from "../tg/mock/parts";
import { playPart, stopExamPlayer, unlockExamPlayer } from "../tg/mock/recordings";
import { toMessage, type Send } from "../tg/useApi";
import type { Talk } from "@/lib/ielts/content";
import { Waiting } from "./parts";
import { waitForMarks } from "./waitForMarks";
import { T } from "./texts";

type Stage = "ready" | "listen" | "prepare" | "speak" | "sending" | "marking";
/** Nobody has answered before that, so a finger that is too fast does not end the answer */
const LEAST_MS = 1500;

/** A short talk with the examiner in three parts. The questions are heard and stand on the screen, and the AI marks the answers */
export default function TalkPlayer({ talk, send, onWork, onClose }: { talk: Talk; send: Send; onWork: (work: CheckedWork) => void; onClose: () => void }) {
  const questions = useMemo(() => talk.parts.flatMap((part, i) => part.questions.map((question) => ({ ...question, part: i }))), [talk]);
  const [stage, setStage] = useState<Stage>("ready");
  const [index, setIndex] = useState(0);
  const [endsAt, setEndsAt] = useState(0);
  const [problem, setProblem] = useState("");
  const [needsTap, setNeedsTap] = useState(false);
  const [isLeaving, setLeaving] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const isGone = useRef(false);
  const microphone = useRef<MediaStream | null>(null);
  const goOn = useRef(() => {});
  const beganAt = useRef(0);
  const stopRecording = useRef(() => {});
  const talkId = useRef("");
  useSwipeLock();
  const isOn = stage !== "ready" && stage !== "marking";
  useBackButton(() => (isOn ? setLeaving((now) => !now) : onClose()));

  useEffect(() => {
    isGone.current = false;
    return () => {
      isGone.current = true;
      stopRecording.current();
      goOn.current();
      stopExamPlayer();
      microphone.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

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
  const hear = async (url: string, from: number, to: number) => {
    while (!isGone.current) {
      try {
        return await playPart(url, from, to, () => isGone.current);
      } catch {
        // The phone wants a tap first
        setNeedsTap(true);
        await new Promise<void>((resolve) => (goOn.current = resolve));
        setNeedsTap(false);
      }
    }
  };

  const mark = useCallback(async () => {
    setProblem("");
    setStage("marking");
    try {
      const work = await waitForMarks(() => send(`/api/ielts/speaking/${talkId.current}`, "POST"));
      if (!isGone.current) onWork(work);
    } catch (error) {
      if (!isGone.current) setProblem(toMessage(error));
    }
  }, [onWork, send]);

  const start = async () => {
    unlockExamPlayer(); // iPhones only play what a tap has started
    setProblem("");
    setBusy(true);
    let url: string;
    try {
      microphone.current = await openMicrophone();
      const sound = await fetch(`/ielts/${talk.id}.mp3?${talk.endTo}`);
      if (!sound.ok) throw new Error(T.retry);
      url = URL.createObjectURL(await sound.blob());
      talkId.current = (await send<{ id: string }>("/api/ielts/speaking", "POST", { item: talk.id })).id;
    } catch (error) {
      microphone.current?.getTracks().forEach((track) => track.stop());
      const message = toMessage(error);
      setBusy(false);
      return setProblem(message === "refused" ? T.speaking.refused : message === "missing" ? T.speaking.missing : message);
    }
    setBusy(false);
    // The answers go to the server while the talk goes on
    let queue = Promise.resolve();
    for (const [i, question] of Array.from(questions.entries())) {
      if (isGone.current) break;
      setIndex(i);
      setStage("listen");
      await hear(url, question.from, question.to);
      if (isGone.current) break;
      if (question.prepare) {
        setStage("prepare");
        await wait(question.prepare);
        if (isGone.current) break;
      }
      // The microphone may be gone, for example after a call
      if (microphone.current!.getAudioTracks().every((track) => track.readyState === "ended")) microphone.current = await openMicrophone().catch(() => microphone.current);
      const recording = record(microphone.current!);
      stopRecording.current = recording.stop;
      setStage("speak");
      await wait(question.most);
      recording.stop();
      const voice = await recording.done;
      if (isGone.current) break;
      queue = queue.then(() => sendVoice(send, `/api/ielts/speaking/${talkId.current}/voice`, i, voice, () => isGone.current));
    }
    if (!isGone.current) {
      setStage("sending");
      microphone.current?.getTracks().forEach((track) => track.stop());
      await Promise.all([queue, hear(url, talk.endFrom, talk.endTo)]);
    }
    URL.revokeObjectURL(url);
    if (!isGone.current) await mark();
  };

  const [left, setLeft] = useState(0);
  useTick(() => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))));
  const question = questions[index];
  const part = talk.parts[question.part];
  return (
    <div className="mk" lang="en" translate="no">
      <header className="mk-head">
        <button type="button" onClick={() => (isOn ? setLeaving(true) : onClose())} aria-label={T.paper.leave}>
          <X size={21} />
        </button>
        <span className="mk-who">{stage === "ready" ? "Speaking" : part.title}</span>
        <span className="mk-time">{isOn && `${index + 1} / ${questions.length}`}</span>
      </header>
      {stage === "ready" ? (
        <Notice
          title={talk.title}
          footer={
            <>
              {problem && (
                <p role="alert" lang="uz" className="mk-problem">
                  {problem}
                </p>
              )}
              <button type="button" className="mk-button" lang="uz" disabled={isBusy} onClick={() => void start()}>
                {T.speaking.start}
              </button>
            </>
          }
        >
          <p lang="uz">{T.speaking.text}</p>
          <p lang="uz" className="mk-hint">
            {T.speaking.privacy}
          </p>
        </Notice>
      ) : stage === "marking" ? (
        problem ? (
          <Notice
            title={T.speaking.mark}
            footer={
              <button type="button" className="mk-button" lang="uz" onClick={() => void mark()}>
                {T.retry}
              </button>
            }
          >
            <p role="alert" lang="uz">
              {problem}
            </p>
          </Notice>
        ) : (
          <Waiting title={T.speaking.hearing} text={T.work.waits} />
        )
      ) : (
        <>
          <div className="ie-talk" data-stage={stage}>
            {part.card && stage !== "sending" ? (
              <div className="ie-card">
                <h2>{part.card.topic}</h2>
                {stage !== "listen" && (
                  <>
                    <p>You should say:</p>
                    <ul>
                      {part.card.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                    <p>{part.card.last}</p>
                  </>
                )}
              </div>
            ) : (
              stage !== "sending" && <h2>{question.text}</h2>
            )}
            <div role="status" lang="uz" className="ie-stage">
              {stage === "listen" ? (
                <Wave />
              ) : stage === "sending" ? (
                <p>{T.speaking.sending}…</p>
              ) : (
                <>
                  <span className="ie-big">{formatTime(left * 1000)}</span>
                  <p>
                    {stage === "speak" && <i aria-hidden />}
                    {stage === "speak" ? T.speaking.speak : T.speaking.prepare}
                  </p>
                </>
              )}
            </div>
          </div>
          {(stage === "speak" || stage === "prepare") && (
            <div className="mk-notice-foot">
              <button type="button" className="mk-button" lang="uz" onClick={() => Date.now() - beganAt.current > LEAST_MS && goOn.current()}>
                {stage === "speak" ? T.speaking.next : T.speaking.begin}
              </button>
            </div>
          )}
        </>
      )}
      {needsTap && !isLeaving && (
        <Dialog label={T.speaking.listen}>
          <button
            type="button"
            className="mk-button"
            lang="uz"
            onClick={() => {
              unlockExamPlayer();
              goOn.current();
            }}
          >
            {T.speaking.tap}
          </button>
        </Dialog>
      )}
      {isLeaving && (
        <Dialog label={T.paper.leaveTitle} onClose={() => setLeaving(false)}>
          <div lang="uz">
            <h2>{T.paper.leaveTitle}</h2>
            <p>{T.speaking.leaveText}</p>
            <button type="button" className="mk-button" onClick={() => setLeaving(false)}>
              {T.paper.stay}
            </button>
            <button type="button" className="mk-button-red" onClick={onClose}>
              {T.paper.leave}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
