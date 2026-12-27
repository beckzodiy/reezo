import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Flag, LogOut } from "lucide-react";
import {
  countWritten,
  findPhase,
  getBanDays,
  getPhases,
  numberGroups,
  TASK_LENGTH,
  type Listening,
  type MockAnswers,
  type MockPaper,
  type MockPulse,
  type Reading,
  type Writing,
} from "@/lib/mock";
import { useBackButton } from "@/lib/telegramWebApp";
import type { Send } from "../useApi";
import { keep, readKept } from "./kept";
import { Clock, Dialog, Notice, useTick } from "./parts";
import Questions, { toPlace } from "./Questions";
import { getExamPlayer, openRecordings, stopExamPlayer } from "./recordings";
import { M } from "./texts";
import { useSession } from "./useSession";

const SIZES = ["Standard", "Large", "Extra large"];

/** Listening, Reading and Writing, one after another, by the clock of the server */
export default function Exam({
  paper,
  send,
  leaves,
  onEnd,
}: {
  paper: MockPaper;
  send: Send;
  /** How often this student has left an exam before */
  leaves: number;
  onEnd: (pulse: MockPulse) => void;
}) {
  const { attempt } = paper;
  const [startedAt, setStartedAt] = useState(attempt.startedAt);
  // What this phone has kept is newer if the last words did not reach the server
  const [work, setWork] = useState(() => {
    const kept = readKept();
    const isNewer = kept?.id === attempt.id && kept.at > paper.savedAt;
    return { answers: { ...paper.answers, ...(isNewer && kept.answers) }, tasks: isNewer ? kept.tasks : paper.tasks };
  });
  const latest = useRef(work);
  useEffect(() => {
    latest.current = work;
  });

  const { now, pulse, isOffline, warning, closeWarning } = useSession({
    send,
    attempt,
    now: paper.now,
    getWork: () => latest.current,
    onPulse: (reply) => {
      if (reply.status !== "running") return onEnd(reply);
      setStartedAt(reply.startedAt);
    },
  });
  useEffect(() => {
    const timer = setTimeout(() => keep({ id: attempt.id, at: now(), ...work }), 400);
    return () => clearTimeout(timer);
  }, [attempt.id, now, work]);

  const phases = useMemo(() => getPhases(startedAt, attempt.audioSeconds), [startedAt, attempt.audioSeconds]);
  const [index, setIndex] = useState(() => findPhase(phases, now())?.index ?? phases.length);
  useTick(() => setIndex(findPhase(phases, now())?.index ?? phases.length));
  const phase = phases[index];
  // What was written in the last seconds of a part has to arrive. At the end the server closes the exam with it
  useEffect(() => void pulse(), [index, pulse]);
  useTick(() => void (!phase && pulse()), 2000);

  const answer = useCallback((given: MockAnswers) => setWork((all) => ({ ...all, answers: { ...all.answers, ...given } })), []);
  const write = useCallback((i: number, text: string) => {
    setWork((all) => ({ ...all, tasks: all.tasks.map((task, n) => (n === i ? text : task)) as [string, string] }));
  }, []);

  const [isLeaving, setLeaving] = useState(false);
  const [isGone, setGone] = useState(false);
  useBackButton(() => setLeaving((leaving) => !leaving));
  const [size, setSize] = useState(0);
  const { needsTap, startsIn, partAt, unlock } = useListening(paper.listening, attempt.audio, paper.secret, startedAt, now, index === 0);

  let content: ReactNode;
  if (!phase) content = <Notice title="Your answers are being saved…" />;
  else if (startsIn > 0)
    content = (
      <Notice title="Listening">
        <p>4 parts, 40 questions. You will hear each part once only.</p>
        <p className="mk-big">{startsIn}</p>
      </Notice>
    );
  else if (phase.kind === "intro") content = <Intro section={phase.section as "reading" | "writing"} onStart={() => void pulse({ skip: phase.index })} />;
  else if (phase.section === "listening")
    content = <ListeningPaper key="L" listening={paper.listening} answers={work.answers} heardPart={partAt} onAnswer={answer} />;
  else if (phase.section === "reading") content = <ReadingPaper key="R" reading={paper.reading} answers={work.answers} onAnswer={answer} />;
  else content = <WritingPaper key="W" writing={paper.writing} texts={work.tasks} onWrite={write} />;

  const days = getBanDays(leaves);
  return (
    <div className="mk" lang="en" translate="no" data-size={size} ref={useVisibleHeight()}>
      <header className="mk-head">
        <button type="button" onClick={() => setLeaving(true)} aria-label={M.leaving.label}>
          <LogOut size={19} />
        </button>
        <span className="mk-who">
          <i>Candidate </i>
          {attempt.number}
        </span>
        <span className="mk-time">
          {phase && startsIn <= 0 && (
            <>
              {phase.kind === "audio" && <Wave />}
              <Clock key={index} endsAt={phase.endsAt} now={now} isExact={phase.kind === "check" || phase.kind === "intro"} />
            </>
          )}
        </span>
        {attempt.isTrial && phase && (
          <button type="button" className="mk-skip" onClick={() => void pulse({ skip: phase.index })}>
            Skip
          </button>
        )}
        <button type="button" onClick={() => setSize((size + 1) % SIZES.length)} aria-label={`Text size: ${SIZES[size]}`} className="mk-size">
          A
        </button>
      </header>
      {isOffline && (
        <p role="alert" lang="uz" className="mk-offline">
          {M.offline}
        </p>
      )}
      {phase?.kind === "check" && <p className="mk-check">The recording has ended. You have two minutes to check your answers.</p>}
      {content}

      {needsTap && startsIn <= 0 && !isLeaving && (
        <Dialog label="Listening">
          <h2>The recording is playing</h2>
          <p>Tap the button to hear it.</p>
          <button type="button" className="mk-button" onClick={unlock}>
            Listen
          </button>
        </Dialog>
      )}
      {isLeaving ? (
        <Leaving
          days={days}
          isTrial={attempt.isTrial}
          isBusy={isGone}
          onStay={() => setLeaving(false)}
          onLeave={async () => {
            setGone(true);
            if (!(await pulse({ leaves: true }))) setGone(false);
          }}
        />
      ) : (
        warning !== null && phase && <Away seconds={warning} onClose={closeWarning} />
      )}
    </div>
  );
}

/** The keyboard of a phone covers the page, and iPhones don't tell it. This keeps the exam in what is left */
export function useVisibleHeight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const fit = () => {
      if (!ref.current) return;
      ref.current.style.height = `${view.height}px`;
      ref.current.style.top = `${view.offsetTop}px`;
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => {
      view.removeEventListener("resize", fit);
      view.removeEventListener("scroll", fit);
    };
  }, []);
  return ref;
}

export function Leaving({ days, isTrial, isBusy, onStay, onLeave }: { days: number; isTrial: boolean; isBusy: boolean; onStay: () => void; onLeave: () => void }) {
  return (
    <Dialog label={M.leaving.title} onClose={onStay}>
      <div lang="uz">
        <h2>{M.leaving.title}</h2>
        <p>{isTrial ? M.leaving.trial : M.leaving.text(days)}</p>
        <button type="button" className="mk-button" onClick={onStay}>
          {M.leaving.stay}
        </button>
        <button type="button" className="mk-button-red" disabled={isBusy} onClick={onLeave}>
          {M.leaving.go}
        </button>
      </div>
    </Dialog>
  );
}

export const Away = ({ seconds, onClose }: { seconds: number; onClose: () => void }) => (
  <Dialog label={M.away.title}>
    <div lang="uz">
      <h2>{M.away.title}</h2>
      <p>{M.away.text(seconds)}</p>
      <button type="button" className="mk-button" onClick={onClose}>
        {M.away.go}
      </button>
    </div>
  </Dialog>
);

/** Three bars that move while the recording is heard */
export const Wave = () => (
  <span role="img" aria-label="Audio is playing" className="mk-wave">
    <i />
    <i />
    <i />
  </span>
);

const INTROS = {
  reading: ["Reading", "60 minutes", "3 passages, 40 questions", "Spend about 20 minutes on each passage. All answers must be entered before the time is over: there is no extra time at the end."],
  writing: ["Writing", "60 minutes", "2 tasks", "Task 2 counts twice as much as Task 1. Spend about 20 minutes on Task 1 and about 40 minutes on Task 2."],
};

function Intro({ section, onStart }: { section: keyof typeof INTROS; onStart: () => void }) {
  const [title, minutes, parts, text] = INTROS[section];
  return (
    <Notice
      title={title}
      footer={
        <button type="button" className="mk-button" onClick={onStart}>
          Start now
        </button>
      }
    >
      <p>
        <b>{minutes}</b> · {parts}
      </p>
      <p>{text}</p>
      <p>This part starts by itself when the time above is over.</p>
    </Notice>
  );
}

// ─── Listening ───

/** Farther from the clock than this, the recording jumps to where it should be */
const DRIFT_SECONDS = 2.5;

/** Plays the recording by the clock. Nobody can stop it or hear anything twice, not even by opening the app again */
function useListening(listening: Listening, names: string[], secret: string, startedAt: number, now: () => number, isOn: boolean) {
  const [url, setUrl] = useState<string | null>(null);
  const [needsTap, setNeedsTap] = useState(false);
  const [startsIn, setStartsIn] = useState(() => Math.ceil((startedAt - now()) / 1000));
  const [partAt, setPartAt] = useState(0);
  const isStarting = useRef(false);

  useEffect(() => {
    if (!isOn) return;
    let isGone = false;
    let opened: string | null = null;
    // Without a connection it is tried again until it works
    const open = async () => {
      while (!isGone && !opened) {
        opened = await openRecordings(names, secret).catch(() => null);
        if (!opened) await new Promise((resolve) => setTimeout(resolve, 3000));
      }
      if (opened && !isGone) setUrl(opened);
    };
    void open();
    return () => {
      isGone = true;
      stopExamPlayer();
      if (opened) URL.revokeObjectURL(opened);
    };
  }, [isOn, names, secret]);

  const follow = useCallback(() => {
    const at = (now() - startedAt) / 1000;
    setStartsIn(Math.max(0, Math.ceil(-at)));
    if (!isOn) return;
    setPartAt(Math.max(0, listening.parts.filter((part) => part.at <= at).length - 1));
    if (!url || at < 0 || isStarting.current) return;
    const audio = getExamPlayer();
    if (audio.src !== url) {
      audio.src = url;
      audio.load();
      return;
    }
    if (audio.readyState < HTMLMediaElement.HAVE_METADATA || audio.ended) return;
    if (Math.abs(audio.currentTime - at) > DRIFT_SECONDS) audio.currentTime = at;
    if (!audio.paused) return;
    isStarting.current = true;
    audio
      .play()
      .then(
        () => setNeedsTap(false),
        (error) => error instanceof DOMException && error.name === "NotAllowedError" && setNeedsTap(true)
      )
      .finally(() => (isStarting.current = false));
  }, [isOn, listening, now, startedAt, url]);
  useTick(follow);

  const unlock = () => {
    isStarting.current = false;
    follow();
    setNeedsTap(false);
  };
  return { needsTap: needsTap && isOn, startsIn, partAt, unlock };
}

interface PaperProps {
  answers: MockAnswers;
  onAnswer: (answers: MockAnswers) => void;
}

/** What is the same in Listening and Reading: which part and which question is open, and which ones are marked for later */
function useSheet(letter: "L" | "R") {
  const [part, setPart] = useState(0);
  const [touched, setTouched] = useState(1);
  const [flagged, setFlagged] = useState<ReadonlySet<number>>(new Set());
  const [goal, setGoal] = useState<number | null>(null);
  useEffect(() => {
    if (goal === null) return;
    document.getElementById(toPlace(letter + goal))?.scrollIntoView({ block: "center" });
    setGoal(null);
  }, [goal, letter]);
  const flag = () =>
    setFlagged((all) => {
      const next = new Set(all);
      if (!next.delete(touched)) next.add(touched);
      return next;
    });
  return { part, setPart, touched, setTouched, flagged, flag, setGoal };
}

function ListeningPaper({ listening, answers, heardPart, onAnswer }: { listening: Listening; heardPart: number } & PaperProps) {
  const parts = useMemo(() => numberGroups(listening.parts), [listening]);
  const sheet = useSheet("L");
  // The page turns when the next part begins. Everybody can still go back
  const { setPart, setTouched } = sheet;
  useEffect(() => {
    setPart(heardPart);
    setTouched(parts[heardPart].first);
  }, [heardPart, parts, setPart, setTouched]);
  return (
    <>
      <div className="mk-main">
        {parts.map(({ first, last, groups }, i) => (
          <div key={first} hidden={i !== sheet.part} className="mk-part mk-pane">
            <div className="mk-width">
              <PartHead title={`Part ${i + 1}`} text={`Listen and answer questions ${first}–${last}.`} />
              <Questions groups={groups} letter="L" answers={answers} onAnswer={onAnswer} onTouch={sheet.setTouched} />
            </div>
          </div>
        ))}
      </div>
      <Palette letter="L" name="Part" parts={parts} answers={answers} sheet={sheet} />
    </>
  );
}

const PartHead = ({ title, text }: { title: string; text: string }) => (
  <div className="mk-part-head">
    <b>{title}</b>
    <span>{text}</span>
  </div>
);

// ─── Reading ───

function ReadingPaper({ reading, answers, onAnswer }: { reading: Reading } & PaperProps) {
  const parts = useMemo(() => numberGroups(reading.passages), [reading]);
  const sheet = useSheet("R");
  const [side, setSide] = useState<"text" | "questions">("text");
  return (
    <>
      <Switch
        sides={[
          ["text", "Passage"],
          ["questions", "Questions"],
        ]}
        value={side}
        onChange={setSide}
      />
      <div className="mk-main" data-side={side}>
        {parts.map(({ part, first, last, groups }, i) => (
          <div key={first} hidden={i !== sheet.part} className="mk-part mk-split">
            <div className="mk-pane mk-left">
              <PartHead title={`Passage ${i + 1}`} text={`Questions ${first}–${last}, about 20 minutes`} />
              <Passage {...part} />
            </div>
            <div className="mk-pane mk-right">
              <Questions groups={groups} letter="R" answers={answers} onAnswer={onAnswer} onTouch={sheet.setTouched} />
            </div>
          </div>
        ))}
      </div>
      <Palette letter="R" name="Passage" parts={parts} answers={answers} sheet={sheet} onOpen={() => setSide("questions")} />
    </>
  );
}

/** On a phone only one side is seen at a time. In a wide window both are, as in the real exam */
function Switch<Side extends string>({ sides, value, onChange }: { sides: [Side, string][]; value: Side; onChange: (side: Side) => void }) {
  return (
    <div className="mk-switch">
      {sides.map(([side, label]) => (
        <button key={side} type="button" aria-pressed={side === value} data-quiet onClick={() => onChange(side)}>
          {label}
        </button>
      ))}
    </div>
  );
}

const SENTENCES = /[^.!?]+(?:[.!?]+["”’)]*(?=\s|$)|$|[.!?]+)(?:\s+|$)?/g;

/** A tap marks a sentence. On paper it would be a pencil, and in the real exam on a computer the mouse */
const Passage = memo(function Passage({ title, intro, text, hasLetters }: Reading["passages"][number]) {
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setMarked((all) => {
      const next = new Set(all);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  return (
    <article className="mk-text">
      <h2>{title}</h2>
      {intro && <p className="mk-intro">{intro}</p>}
      {text.map((paragraph, i) => (
        <p key={i}>
          {hasLetters && <b className="mk-letter">{String.fromCharCode(65 + i)}</b>}
          {(paragraph.match(SENTENCES) ?? [paragraph]).map((sentence, n) => {
            const id = `${i}-${n}`;
            return (
              <span key={id} data-marked={marked.has(id) || undefined} onClick={() => toggle(id)}>
                {sentence}
              </span>
            );
          })}
        </p>
      ))}
      <p className="mk-hint">Tap a sentence to highlight it.</p>
    </article>
  );
});

// ─── The numbers at the bottom ───

type Sheet = ReturnType<typeof useSheet>;

function Palette({
  letter,
  name,
  parts,
  answers,
  sheet,
  onOpen,
}: {
  letter: "L" | "R";
  name: string;
  parts: { first: number; last: number }[];
  answers: MockAnswers;
  sheet: Sheet;
  onOpen?: () => void;
}) {
  const { part, touched, flagged } = sheet;
  const isAnswered = (n: number) => !!answers[letter + n]?.trim();
  const numbers = ({ first, last }: { first: number; last: number }) => Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    row.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [touched, part]);
  const go = (n: number) => {
    sheet.setTouched(n);
    onOpen?.();
    sheet.setGoal(n);
  };
  return (
    <footer className="mk-foot">
      <div className="mk-numbers" ref={row}>
        <button type="button" aria-pressed={flagged.has(touched)} data-quiet onClick={sheet.flag} aria-label={`Review question ${touched}`} className="mk-flag">
          <Flag size={16} />
        </button>
        {numbers(parts[part]).map((n) => (
          <button
            key={n}
            type="button"
            aria-current={n === touched || undefined}
            aria-label={`Question ${n}${isAnswered(n) ? ", answered" : ""}${flagged.has(n) ? ", marked for review" : ""}`}
            data-answered={isAnswered(n) || undefined}
            data-flagged={flagged.has(n) || undefined}
            onClick={() => go(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mk-parts">
        {parts.map((one, i) => {
          const all = numbers(one);
          return (
            <button
              key={one.first}
              type="button"
              aria-pressed={i === part}
              data-quiet
              onClick={() => {
                sheet.setPart(i);
                sheet.setTouched(one.first);
              }}
            >
              {name} {i + 1}
              <small>
                {all.filter(isAnswered).length}/{all.length}
              </small>
            </button>
          );
        })}
      </div>
    </footer>
  );
}

// ─── Writing ───

function WritingPaper({ writing, texts, onWrite }: { writing: Writing; texts: [string, string]; onWrite: (i: number, text: string) => void }) {
  const [part, setPart] = useState(0);
  const [side, setSide] = useState<"task" | "answer">("task");
  return (
    <>
      <Switch
        sides={[
          ["task", "Task"],
          ["answer", "Your answer"],
        ]}
        value={side}
        onChange={setSide}
      />
      <div className="mk-main" data-side={side === "task" ? "text" : "questions"}>
        {writing.tasks.map(({ text, picture, pictureText, least, minutes }, i) => (
          <div key={i} hidden={i !== part} className="mk-part mk-split">
            <div className="mk-pane mk-left">
              <PartHead title={`Writing Task ${i + 1}`} text={`You should spend about ${minutes} minutes on this task.`} />
              <div className="mk-text">
                {text.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p>
                  Write at least <b>{least}</b> words.
                </p>
                {picture && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={picture} alt={pictureText} className="mk-picture" />
                )}
              </div>
            </div>
            <div className="mk-right mk-write">
              <Editor label={`Writing Task ${i + 1}`} value={texts[i]} onChange={(value) => onWrite(i, value)} />
              <p className="mk-words">Words: {countWritten(texts[i])}</p>
            </div>
          </div>
        ))}
      </div>
      <footer className="mk-foot">
        <div className="mk-parts">
          {writing.tasks.map(({ least }, i) => (
            <button key={i} type="button" aria-pressed={i === part} data-quiet onClick={() => setPart(i)}>
              Task {i + 1}
              <small>
                {countWritten(texts[i])}/{least}
              </small>
            </button>
          ))}
        </div>
      </footer>
    </>
  );
}

/** Only what was copied in here can be pasted */
let copied = "";
const remember = () => {
  copied = document.getSelection()?.toString() ?? "";
};

function Editor({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onCopy={remember}
      onCut={remember}
      onPaste={(event) => {
        if (!copied || event.clipboardData.getData("text").trim() !== copied.trim()) event.preventDefault();
      }}
      onDrop={(event) => event.preventDefault()}
      aria-label={label}
      maxLength={TASK_LENGTH}
      placeholder="Write your answer here."
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="none"
      spellCheck={false}
    />
  );
}
