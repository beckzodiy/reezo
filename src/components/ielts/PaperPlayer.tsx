import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { formatBand } from "@/lib/bands";
import { toPartBand, type Gain, type IeltsResult } from "@/lib/ielts";
import { countRight, isAsked, type MockAnswers } from "@/lib/mock";
import { useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import { useVisibleHeight, Wave } from "../tg/mock/Exam";
import { Clock, Dialog, Notice } from "../tg/mock/parts";
import Questions from "../tg/mock/Questions";
import { getExamPlayer, stopExamPlayer, unlockExamPlayer } from "../tg/mock/recordings";
import { FAILED, newRequestId, toMessage, type Send } from "../tg/useApi";
import type { Paper } from "@/lib/ielts/content";
import Review from "./Review";
import { T } from "./texts";

const clock = () => Date.now();

const RETRY_MS = [2000, 5000, 10_000];
/** A phone may be without a connection for a moment. The server counts the same request only once */
async function deliver<T>(post: () => Promise<T>): Promise<T> {
  for (const pause of RETRY_MS) {
    try {
      return await post();
    } catch (error) {
      if (toMessage(error) !== FAILED) throw error;
      await new Promise((resolve) => setTimeout(resolve, pause));
    }
  }
  return post();
}

/** A part of Listening or a text of Reading, like in the exam, and then what was right */
export default function PaperPlayer({ paper, send, onResult, onClose }: { paper: Paper; send: Send; onResult: (result: IeltsResult, gain?: Gain) => void; onClose: () => void }) {
  const isListening = paper.skill === "listening";
  const letter = isListening ? "L" : "R";
  const [stage, setStage] = useState<"ready" | "work" | "review">(isListening ? "ready" : "work");
  const [answers, setAnswers] = useState<MockAnswers>({});
  const [endsAt] = useState(() => Date.now() + paper.minutes * 60_000);
  const [side, setSide] = useState<"text" | "questions">(isListening ? "questions" : "text");
  const [gain, setGain] = useState<Gain | null>(null);
  const startedAt = useRef(0);
  const [asks, setAsks] = useState<"leave" | "submit" | null>(null);
  useSwipeLock();
  useEffect(() => {
    if (stage === "work") startedAt.current = Date.now();
  }, [stage]);
  const sound = useSound(isListening ? paper.audio! : null);
  useBackButton(stage === "review" ? onClose : stage === "ready" ? onClose : () => setAsks((now) => (now ? null : "leave")));

  const groups = useMemo(() => {
    let next = paper.first;
    return paper.groups.map((group) => {
      const from = next;
      next += group.items.filter((item) => isAsked(group.kind, item)).length;
      return { group, from, to: next - 1 };
    });
  }, [paper]);
  const open = Array.from({ length: paper.count }, (_, i) => answers[letter + (paper.first + i)]).filter((answer) => !answer?.trim()).length;

  const right = useMemo(() => {
    // countRight() numbers from 1, so the answers move to there
    const moved = Object.fromEntries(Array.from({ length: paper.count }, (_, i) => [`${letter}${i + 1}`, answers[letter + (paper.first + i)] ?? ""]));
    return countRight([{ groups: paper.groups }], moved, letter)[0];
  }, [answers, letter, paper]);

  const submit = () => {
    setAsks(null);
    stopExamPlayer();
    setStage("review");
    // Whoever has only looked at it has no result
    if (open === paper.count) return;
    const body = {
      requestId: newRequestId(),
      skill: paper.skill,
      item: paper.id,
      answers: Array.from({ length: paper.count }, (_, i) => answers[letter + (paper.first + i)] ?? ""),
      seconds: Math.round((Date.now() - startedAt.current) / 1000),
    };
    void deliver(() => send<{ result: IeltsResult; gain?: Gain }>("/api/ielts/results", "POST", body)).then(
      ({ result, gain }) => {
        setGain(gain ?? null);
        onResult(result, gain);
      },
      () => {} // The answers are still on the screen. Only the streak has nothing of it
    );
  };

  const screen = useVisibleHeight();
  if (stage === "review") return <Review paper={paper} groups={groups} answers={answers} letter={letter} right={right} gain={gain} band={formatBand(toPartBand(paper.skill, right, paper.count))} audioUrl={sound.url} onClose={onClose} />;

  const questions = (
    <div className="mk-width">
      <Questions groups={groups} letter={letter} answers={answers} onAnswer={(more) => setAnswers((now) => ({ ...now, ...more }))} onTouch={() => {}} />
      <button type="button" className="mk-button ie-submit" onClick={() => (open > 0 ? setAsks("submit") : submit())}>
        {T.paper.submit}
      </button>
    </div>
  );
  return (
    <div className="mk" lang="en" translate="no" ref={screen}>
      <header className="mk-head">
        <button type="button" onClick={() => (stage === "ready" ? onClose() : setAsks("leave"))} aria-label={T.paper.leave}>
          <X size={21} />
        </button>
        <span className="mk-who">{paper.title}</span>
        <span className="mk-time">{stage === "work" && (isListening ? sound.isPlaying && <Wave /> : <Clock endsAt={endsAt} now={clock} isExact />)}</span>
      </header>
      {isListening && stage === "work" && <i aria-hidden className="ie-heard" style={{ transform: `scaleX(${sound.part})` }} />}
      {stage === "ready" ? (
        <Notice
          title={paper.title}
          footer={
            <button
              type="button"
              className="mk-button"
              disabled={!sound.url && !sound.hasFailed}
              onClick={() => {
                if (!sound.url) return sound.load();
                sound.play();
                setStage("work");
              }}
            >
              {sound.hasFailed ? T.retry : sound.url ? T.paper.start : T.paper.loading}
            </button>
          }
        >
          <p className="mk-hint" lang="uz">
            {T.practice.questions(paper.count)} · {T.practice.minutes(paper.minutes)}
          </p>
          <p lang="uz">{T.paper.once}</p>
        </Notice>
      ) : isListening ? (
        <div className="mk-main">
          <div className="mk-pane">{questions}</div>
        </div>
      ) : (
        <>
          <div className="mk-switch">
            {(["text", "questions"] as const).map((one) => (
              <button key={one} type="button" aria-pressed={side === one} onClick={() => setSide(one)}>
                {one === "text" ? "Passage" : `Questions ${paper.first}–${paper.first + paper.count - 1}`}
              </button>
            ))}
          </div>
          <div className="mk-main mk-split" data-side={side}>
            <div className="mk-pane mk-left">
              <article className="mk-width mk-text ie-text">
                <h2>{paper.title}</h2>
                {paper.text!.map((paragraph, i) => (
                  <p key={i}>
                    {paper.hasLetters && <b className="mk-letter">{String.fromCharCode(65 + i)}</b>}
                    {paragraph}
                  </p>
                ))}
              </article>
            </div>
            <div className="mk-pane mk-right">{questions}</div>
          </div>
        </>
      )}
      {stage === "work" && sound.isStuck && !asks && (
        <Dialog label={paper.title}>
          <button type="button" className="mk-button" lang="uz" onClick={sound.play}>
            {T.paper.listen}
          </button>
        </Dialog>
      )}
      {asks && (
        <Dialog label={asks === "leave" ? T.paper.leaveTitle : T.paper.submitTitle} onClose={() => setAsks(null)}>
          <div lang="uz">
            <h2>{asks === "leave" ? T.paper.leaveTitle : T.paper.submitTitle}</h2>
            <p>{asks === "leave" ? T.paper.leaveText : T.paper.open(open)}</p>
            <button type="button" className="mk-button" onClick={() => setAsks(null)}>
              {T.paper.stay}
            </button>
            <button type="button" className="mk-button-red" onClick={asks === "leave" ? onClose : submit}>
              {asks === "leave" ? T.paper.leave : T.paper.submit}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

/** The recording. It is loaded before it begins, and then nobody can stop it, as in the exam */
function useSound(path: string | null) {
  const [url, setUrl] = useState<string | null>(null);
  const [hasFailed, setFailed] = useState(false);
  const [part, setPart] = useState(0);
  const [isPlaying, setPlaying] = useState(false);
  const [isStuck, setStuck] = useState(false);
  const isOver = useRef(false);
  const load = useCallback(() => {
    if (!path) return;
    setFailed(false);
    fetch(path)
      .then((res) => (res.ok ? res.blob() : Promise.reject()))
      .then(
        (blob) => setUrl(URL.createObjectURL(blob)),
        () => setFailed(true)
      );
  }, [path]);
  useEffect(load, [load]);
  useEffect(() => {
    if (url) return () => URL.revokeObjectURL(url);
  }, [url]);

  useEffect(() => {
    if (!url) return;
    const audio = getExamPlayer();
    const isOurs = () => audio.src === url;
    const onTime = () => isOurs() && setPart(audio.duration ? audio.currentTime / audio.duration : 0);
    const onPlay = () => isOurs() && (setPlaying(true), setStuck(false));
    const onEnd = () => {
      if (!isOurs()) return;
      isOver.current = true;
      setPlaying(false);
      setPart(1);
    };
    // A call or another app has stopped it
    const onPause = () => {
      if (!isOurs() || isOver.current || audio.ended) return;
      setPlaying(false);
      setStuck(true);
    };
    const events = { timeupdate: onTime, playing: onPlay, ended: onEnd, pause: onPause };
    for (const [name, run] of Object.entries(events)) audio.addEventListener(name, run);
    return () => {
      isOver.current = true;
      for (const [name, run] of Object.entries(events)) audio.removeEventListener(name, run);
      if (isOurs()) stopExamPlayer();
    };
  }, [url]);

  const play = useCallback(() => {
    if (!url) return;
    unlockExamPlayer();
    const audio = getExamPlayer();
    isOver.current = false;
    if (audio.src !== url) audio.src = url;
    audio.play().catch(() => setStuck(true));
  }, [url]);
  return { url, hasFailed, part, isPlaying, isStuck, load, play };
}
