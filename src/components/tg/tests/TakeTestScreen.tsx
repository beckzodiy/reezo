"use client";

import { useEffect, useState } from "react";
import { FieldRow, Numbers } from "@/components/admin/parts";
import { playEffect } from "@/lib/sound";
import { MOST, type Answers, type TestQuestion, type TestVisit } from "@/lib/tests";
import Bota from "../bota/Bota";
import { useClose, useLoaded, useProfileApp } from "../profile/context";
import Page from "../profile/Page";
import { ActionRow, Group, Icon, Waiting } from "../profile/parts";
import Question from "../profile/Question";
import { Dots } from "../ui";
import { toMessage } from "../useApi";
import { readNote, Review, toPercent, writeNote } from "./parts";
import { T, toLetter } from "./texts";

const S = T.take;
/** From here on Bo'ta dances */
const GOOD = 60;

/** A private test for somebody who has its link: a name, all questions on one page, and the result */
export default function TakeTestScreen({ id }: { id: string }) {
  const { load, open, say, refreshGame } = useProfileApp();
  const close = useClose();
  const path = `/api/tests/${id}/take`;
  const key = `qooduq-answers-${id}`;
  const [visit, setVisit] = useState<TestVisit | null>(null);
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<Answers>(() => readNote<Answers>(key) ?? []);
  const [asks, setAsks] = useState(false);
  const [isBusy, setBusy] = useState(false);

  const { failed, retry } = useLoaded(async () => {
    const { visit: found } = await load<{ visit: TestVisit }>(path);
    if (found.state === "mine") {
      close();
      return open({ name: "testResults", id });
    }
    setVisit(found);
    setName(found.name);
  });
  // Stays on the phone, so that a call or a bad connection does not cost the answers
  const state = visit?.state;
  useEffect(() => {
    if (state === "started") writeNote(key, answers);
    if (state === "done") writeNote(key, null);
  }, [key, state, answers]);

  if (!visit) {
    return (
      <Page title={S.title}>
        <Waiting failed={failed && S.failed} onRetry={retry} />
      </Page>
    );
  }

  const send = async (body: object) => {
    setBusy(true);
    try {
      const { visit: next } = await load<{ visit: TestVisit }>(path, "POST", body);
      setVisit(next);
      if (next.state === "started") setAnswers(Array(next.count).fill(null));
      if (next.result?.xp) {
        playEffect("xp");
        refreshGame().catch(() => {}); // the XP are saved, they show next time
      }
    } catch (error) {
      say(toMessage(error), true);
    }
    setBusy(false);
    setAsks(false);
  };

  const { title, teacher, count, questions = [], result } = visit;

  if (result) {
    const percent = toPercent(result.right, count);
    return (
      // The key lets every step begin at the top
      <Page key="result" title={title}>
        <div className="flex flex-col items-center px-8 pb-5 text-center">
          <Bota move={percent >= GOOD ? "dance" : "strong"} className="w-28" />
          <h2 className="mt-3 text-2xl font-semibold leading-8">{S.done}</h2>
          <p className="mt-1 text-[2.5rem] font-semibold leading-[2.875rem] tabular-nums tracking-[-0.02em]">{S.score(result.right, count)}</p>
          {result.xp > 0 && (
            <p className="mt-2 rounded-full bg-[var(--tg-gold-tint)] px-4 py-1.5 font-semibold text-[color:var(--tg-gold-text)]">{S.gotXp(result.xp)}</p>
          )}
        </div>
        <Group>
          <Numbers
            numbers={[
              [S.right, result.right],
              [S.wrong, count - result.right],
              [S.result, `${percent}%`],
            ]}
          />
          {!visit.isPremium && <ActionRow icon="seal-check" label={S.xpPremium} onClick={() => open({ name: "premium" })} />}
        </Group>
        {result.key && result.answers ? (
          <>
            <h2 className="pf-heading !mx-8">{S.answers}</h2>
            <Review
              questions={questions.map((q, i): TestQuestion => ({ ...q, right: result.key![i] }))}
              answers={result.answers}
              answerLabel={S.yours}
            />
          </>
        ) : (
          <Group note={S.noAnswers} />
        )}
      </Page>
    );
  }

  if (state !== "started") {
    const isClosed = state === "closed";
    return (
      <Page
        title={S.title}
        footer={
          !isClosed && (
            <button type="button" onClick={() => send({ action: "start", name })} disabled={isBusy || !name.trim()} className="pf-main">
              {isBusy ? <Dots /> : S.start}
            </button>
          )
        }
      >
        <div className="flex flex-col items-center px-8 pb-6 pt-2 text-center">
          <Bota move={isClosed ? "sleep" : "hello"} className="w-28" />
          <h2 className="mt-4 text-[1.5rem] font-semibold leading-[1.8125rem] tracking-[-0.02em] [overflow-wrap:anywhere]">{title}</h2>
          <p className="mt-1.5 text-[var(--pf-soft)]">{S.about(teacher, count)}</p>
          {isClosed && <p className="mt-4">{S.closed}</p>}
        </div>
        {!isClosed && (
          <>
            <Group note={S.nameNote}>
              <FieldRow label={S.name}>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={MOST.name}
                  autoComplete="name"
                  className="w-full bg-transparent py-1 outline-none"
                />
              </FieldRow>
            </Group>
            {visit.isPremium ? (
              <p className="-mt-1 px-8 text-center text-sm font-semibold text-[color:var(--tg-gold-text)]">{S.xp}</p>
            ) : (
              <Group>
                <ActionRow icon="seal-check" label={S.xpPremium} onClick={() => open({ name: "premium" })} />
              </Group>
            )}
          </>
        )}
      </Page>
    );
  }

  const answered = questions.filter((_, i) => answers[i] != null).length;
  return (
    <Page
      key="questions"
      title={title}
      footer={
        <button type="button" onClick={() => setAsks(true)} disabled={answered === 0} className="pf-main tabular-nums">
          {S.finish(answered, count)}
        </button>
      }
    >
      <ol>
        {questions.map(({ text, options }, i) => (
          <li key={i} className="pf-section">
            <div className="pf-group">
              <p id={`question-${i}`} className="pf-row whitespace-pre-line !py-3 font-medium [overflow-wrap:anywhere]">{`${i + 1}. ${text}`}</p>
              <div role="radiogroup" aria-labelledby={`question-${i}`}>
                {options.map((option, k) => {
                  const isChosen = answers[i] === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={isChosen}
                      onClick={() => setAnswers((old) => questions.map((_, n) => (n === i ? k : (old[n] ?? null))))}
                      className={`pf-row !gap-3 !py-2.5 ${isChosen ? "!bg-[var(--pf-tint)] font-medium text-[color:var(--pf-blue)]" : ""}`}
                    >
                      <span
                        className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-full text-sm font-semibold ${isChosen ? "bg-[var(--pf-fill)] text-[color:var(--pf-ink)]" : "bg-[var(--pf-press)]"}`}
                      >
                        {isChosen ? <Icon name="bold-check" size={15} /> : toLetter(k)}
                      </span>
                      <span className="pf-label">{option}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </li>
        ))}
      </ol>
      {asks && (
        <Question
          title={S.ask}
          text={answered < count ? S.askOpen(count - answered) : S.askText}
          yes={S.yes}
          isBusy={isBusy}
          onYes={() => send({ action: "finish", answers: questions.map((_, i) => answers[i] ?? null) })}
          onClose={() => setAsks(false)}
        />
      )}
    </Page>
  );
}
