"use client";

// What waits for the examiners of the mock exam. Every teacher and every admin is one.

import { useMemo, useRef, useState } from "react";
import { formatBand, toSpeakingBand, toWritingBand } from "@/lib/bands";
import { countWritten, HIGHEST_BAND, NOTE_LENGTH, SPEAKING_CRITERIA, WRITING_CRITERIA, type MockWork, type SpeakingWork, type WritingWork } from "@/lib/mock";
import { useClose, useLoaded, useProfileApp, useReturn } from "../profile/context";
import Page from "../profile/Page";
import { Group, LinkRow, Waiting } from "../profile/parts";
import Question from "../profile/Question";
import { toMessage } from "../useApi";
import { SPEAKING_LEVELS, WRITING_LEVELS } from "./descriptors";
import { formatDay, M } from "./texts";

const W = M.works;

/** All of them, the oldest first */
export default function WorksScreen() {
  const { load, open } = useProfileApp();
  const { data, failed, retry } = useLoaded(() => load<{ works: MockWork[] }>("/api/mock/works"));
  useReturn(retry);
  return (
    <Page title={W.title}>
      {!data ? (
        <Waiting failed={failed && M.failed} onRetry={retry} />
      ) : data.works.length === 0 ? (
        <p className="px-8 py-10 text-center text-[var(--pf-soft)]">{W.empty}</p>
      ) : (
        <Group note={W.note}>
          {data.works.map(({ id, kind, number, at, isTrial }) => (
            <LinkRow
              key={`${id}-${kind}`}
              icon={kind === "writing" ? "pencil" : "speaker"}
              color={kind === "writing" ? "blue" : "clay"}
              label={`${W.kinds[kind]} · ${number}`}
              sub={`${formatDay(at)}${isTrial ? ` · ${W.trial}` : ""}`}
              onClick={() => open({ name: "mockWork", id, kind })}
            />
          ))}
        </Group>
      )}
    </Page>
  );
}

/** One exam to mark: the texts of Writing, or the voice of Speaking */
export function WorkScreen({ id, kind }: Pick<MockWork, "id" | "kind">) {
  const { load } = useProfileApp();
  const { data, failed, retry } = useLoaded(() => load<WritingWork | SpeakingWork>(`/api/mock/works/${id}?kind=${kind}`));
  return (
    <Page title={data ? `${W.kinds[kind]} · ${data.number}` : W.kinds[kind]}>
      {!data ? <Waiting failed={failed && W.failed} onRetry={retry} /> : data.kind === "writing" ? <WritingMarker work={data} /> : <SpeakingMarker work={data} />}
    </Page>
  );
}

const none = (count: number): (number | null)[] => Array.from({ length: count }, () => null);
const isWhole = (marks: (number | null)[]): marks is number[] => marks.every((mark) => mark !== null);

function WritingMarker({ work }: { work: WritingWork }) {
  const [marks, setMarks] = useState(() => work.tasks.map(() => none(WRITING_CRITERIA.length)));
  const isDone = marks.every(isWhole);
  return (
    <>
      {work.tasks.map(({ text, picture, pictureText, least }, i) => (
        <section key={i} className="mw">
          <h2 lang="en">Task {i + 1}</h2>
          <details>
            <summary>{W.question}</summary>
            <div lang="en">
              {text.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {picture && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={picture} alt={pictureText} className="mk-picture" />
              )}
            </div>
          </details>
          <h3>{W.answer}</h3>
          <p className="mw-count">{W.words(countWritten(work.texts[i]), least)}</p>
          <div lang={work.texts[i].trim() ? "en" : undefined} className="mw-text">
            {work.texts[i].trim() || W.nothing}
          </div>
          <h3>{W.marks}</h3>
          {WRITING_CRITERIA.map((criterion, n) => (
            <Mark
              key={criterion}
              name={M.results.criteria[criterion]}
              levels={WRITING_LEVELS[criterion]}
              value={marks[i][n]}
              onChange={(mark) => setMarks(marks.map((task, t) => (t === i ? task.map((old, c) => (c === n ? mark : old)) : task)))}
            />
          ))}
        </section>
      ))}
      <Save work={work} band={isDone ? toWritingBand(marks as number[][]) : null} body={{ tasks: marks }} />
    </>
  );
}

function SpeakingMarker({ work }: { work: SpeakingWork }) {
  const [marks, setMarks] = useState(() => none(SPEAKING_CRITERIA.length));
  let number = 0;
  return (
    <>
      {work.parts.map(({ title, card, questions }) => (
        <section key={title} className="mw">
          <h2 lang="en">{title}</h2>
          {card && (
            <p lang="en" className="mw-count">
              {[...card.points, card.last].join("; ")}
            </p>
          )}
          <ol>
            {questions.map(({ text }) => (
              <Answer key={text} id={work.id} question={number++} text={text} />
            ))}
          </ol>
        </section>
      ))}
      <section className="mw">
        <h2>{W.marks}</h2>
        {SPEAKING_CRITERIA.map((criterion, n) => (
          <Mark
            key={criterion}
            name={M.results.criteria[criterion]}
            levels={SPEAKING_LEVELS[criterion]}
            value={marks[n]}
            onChange={(mark) => setMarks(marks.map((old, c) => (c === n ? mark : old)))}
          />
        ))}
      </section>
      <Save work={work} band={isWhole(marks) ? toSpeakingBand(marks) : null} body={{ marks }} />
    </>
  );
}

/** Loaded when it is needed, because all answers together are some megabytes */
function Answer({ id, question, text }: { id: string; question: number; text: string }) {
  const { load, say } = useProfileApp();
  const [url, setUrl] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const open = async () => {
    setBusy(true);
    try {
      const { type, pieces } = await load<{ type: string; pieces: string[] }>(`/api/mock/works/${id}/voice/${question}`);
      const bytes = pieces.map((piece) => Uint8Array.from(atob(piece), (letter) => letter.charCodeAt(0)));
      setUrl(URL.createObjectURL(new Blob(bytes, { type })));
    } catch {
      say(W.voiceFailed, true);
    }
    setBusy(false);
  };
  return (
    <li>
      <p lang="en">{text}</p>
      {url ? (
        <audio src={url} controls autoPlay onError={() => say(W.voiceFailed, true)} />
      ) : (
        <button type="button" disabled={isBusy} onClick={open} className="mw-play">
          {W.play}
        </button>
      )}
    </li>
  );
}

const BANDS = Array.from({ length: HIGHEST_BAND + 1 }, (_, i) => i);

/** One of the four criteria. Only whole bands are given, as in the real exam */
function Mark({ name, levels, value, onChange }: { name: string; levels: Record<number, string>; value: number | null; onChange: (mark: number) => void }) {
  return (
    <div className="mw-mark">
      <h4>{name}</h4>
      <div role="radiogroup" aria-label={name}>
        {BANDS.map((band) => (
          <button key={band} type="button" role="radio" aria-checked={band === value} onClick={() => onChange(band)}>
            {band}
          </button>
        ))}
      </div>
      {value !== null && levels[value] && <p>{levels[value]}</p>}
    </div>
  );
}

function Save({ work, band, body }: { work: MockWork; band: number | null; body: object }) {
  const { load, say } = useProfileApp();
  const close = useClose();
  const [note, setNote] = useState("");
  const [isAsking, setAsking] = useState(false);
  const isBusy = useRef(false);
  const save = async () => {
    if (isBusy.current) return;
    isBusy.current = true;
    try {
      await load(`/api/mock/works/${work.id}`, "POST", { kind: work.kind, note, ...body });
      close(); // first, because it takes away what was said on this screen
      say(W.saved);
    } catch (problem) {
      say(toMessage(problem), true);
    }
    isBusy.current = false;
    setAsking(false);
  };
  const id = useMemo(() => `note-${work.id}`, [work.id]);
  return (
    <section className="mw">
      <label htmlFor={id}>{W.note1}</label>
      <textarea id={id} value={note} maxLength={NOTE_LENGTH} placeholder={W.noteHint} onChange={(event) => setNote(event.target.value)} />
      <button type="button" disabled={band === null} onClick={() => setAsking(true)} className="pf-main">
        {band === null ? W.missing : `${W.save} (${formatBand(band)})`}
      </button>
      {isAsking && <Question title={W.saveAsk} text={W.saveText} yes={W.saveYes} onYes={save} onClose={() => setAsking(false)} />}
    </section>
  );
}
