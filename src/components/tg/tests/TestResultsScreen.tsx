"use client";

import { useState } from "react";
import Avatar from "@/components/Avatar";
import { Numbers } from "@/components/admin/parts";
import { countRight, type TestDetails, type TestDraft, type TestResult } from "@/lib/tests";
import { openTelegramLink } from "@/lib/telegramWebApp";
import { useClose, useLoaded, useProfileApp, useReturn } from "../profile/context";
import Page from "../profile/Page";
import { ActionRow, Chevron, Group, Row, SwitchRow, Waiting } from "../profile/parts";
import Question from "../profile/Question";
import { formatMoment, P } from "../profile/texts";
import { toMessage } from "../useApi";
import { Review, toPercent } from "./parts";
import { T } from "./texts";

const S = T.test;
const toMinutes = ({ startedAt, finishedAt }: TestResult) => S.minutes(Math.floor(((finishedAt ?? startedAt) - startedAt) / 60_000));

/** A private test for its teacher: the link, and how many answers of every student are right */
export default function TestResultsScreen({ id }: { id: string }) {
  const { load, open, say } = useProfileApp();
  const close = useClose();
  const path = `/api/tests/${id}`;
  const [test, setTest] = useState<TestDetails | null>(null);
  const { failed, retry } = useLoaded(async () => setTest((await load<{ test: TestDetails }>(path)).test));
  // It was maybe changed, or somebody may try once more
  useReturn(retry);
  const [asks, setAsks] = useState(false);
  const [isBusy, setBusy] = useState(false);
  if (!test) {
    return (
      <Page title={S.title}>
        <Waiting failed={failed && P.failed} onRetry={retry} />
      </Page>
    );
  }

  const { title, questions, showAnswers, link, results } = test;
  const draft: TestDraft = { title, questions, showAnswers };
  const finished = results.filter((r) => r.finishedAt !== null);
  const right = finished.reduce((sum, r) => sum + countRight(questions, r.answers), 0);

  const share = () =>
    openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(S.message(title))}`);
  const copy = () =>
    navigator.clipboard.writeText(link).then(
      () => say(S.copied),
      () => say(S.notCopied, true)
    );
  const setOpen = async (isOpen: boolean) => {
    setTest({ ...test, isOpen });
    try {
      await load(path, "PUT", { isOpen });
    } catch (error) {
      setTest(test);
      say(toMessage(error), true);
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await load(path, "DELETE");
      close();
      say(S.removed);
    } catch (error) {
      say(toMessage(error), true);
      setBusy(false);
      setAsks(false);
    }
  };

  return (
    <Page
      title={title}
      footer={
        <button type="button" onClick={share} className="pf-main">
          {S.share}
        </button>
      }
    >
      <Group title={S.link} note={S.linkNote}>
        <Row label={<span className="block truncate">{link.replace("https://", "")}</span>} onClick={copy}>
          <span className="font-semibold text-[var(--pf-blue)]">{S.copy}</span>
        </Row>
      </Group>
      {results.length === 0 ? (
        <Group title={S.results} note={S.none} />
      ) : (
        <>
          <Group title={S.results}>
            <Numbers
              numbers={[
                [S.finished, finished.length],
                [S.average, finished.length ? `${toPercent(right, finished.length * questions.length)}%` : "–"],
                [S.unfinished, results.length - finished.length],
              ]}
            />
          </Group>
          <Group>
            {results.map((result) => {
              const own = countRight(questions, result.answers);
              const isDone = result.finishedAt !== null;
              return (
                <Row
                  key={result.id}
                  lead={<Avatar name={result.name} photoUrl={result.photoUrl} className="pf-face" />}
                  label={result.name}
                  sub={
                    isDone ? (
                      <>
                        <span className="block font-medium">
                          <span className="text-[color:var(--pf-green)]">{`${S.right}: ${own}`}</span>
                          {" · "}
                          <span className="text-[color:var(--pf-red)]">{`${S.wrong}: ${questions.length - own}`}</span>
                        </span>
                        {`${formatMoment(result.finishedAt!)} · ${toMinutes(result)}`}
                      </>
                    ) : (
                      S.started
                    )
                  }
                  onClick={isDone ? () => open({ name: "testAnswers", test, result }) : undefined}
                >
                  {isDone && (
                    <>
                      <span className="font-semibold tabular-nums">{toPercent(own, questions.length)}%</span>
                      <Chevron />
                    </>
                  )}
                </Row>
              );
            })}
          </Group>
        </>
      )}
      <Group title={S.settings}>
        <SwitchRow label={S.open} sub={S.openText} isOn={test.isOpen} onChange={setOpen} />
        <ActionRow icon="palette" label={S.edit} onClick={() => open({ name: "testEdit", id, draft, isLocked: results.length > 0 })} />
        <ActionRow
          icon="book-open"
          label={S.copyTest}
          onClick={() => open({ name: "testEdit", id: null, draft: { ...draft, title: S.copyName(title) } })}
        />
        <ActionRow icon="trash" label={S.remove} onClick={() => setAsks(true)} className="!text-[var(--pf-red)]" />
      </Group>
      {asks && (
        <Question
          title={S.removeAsk}
          text={S.removeText(results.length)}
          yes={S.removeYes}
          isRisky
          isBusy={isBusy}
          onYes={remove}
          onClose={() => setAsks(false)}
        />
      )}
    </Page>
  );
}

const A = T.answers;

/** What one student has answered */
export function TestAnswersScreen({ test: { id, questions }, result }: { test: TestDetails; result: TestResult }) {
  const { load, say } = useProfileApp();
  const close = useClose();
  const [asks, setAsks] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const right = countRight(questions, result.answers);
  const letAgain = async () => {
    setBusy(true);
    try {
      await load(`/api/tests/${id}/results/${result.id}`, "DELETE");
      close();
      say(A.againDone);
    } catch (error) {
      say(toMessage(error), true);
      setBusy(false);
      setAsks(false);
    }
  };
  return (
    <Page title={result.name}>
      <Group note={`${formatMoment(result.finishedAt!)} · ${A.minutes(toMinutes(result))}`}>
        <Numbers
          numbers={[
            [S.right, right],
            [S.wrong, questions.length - right],
            [T.take.result, `${toPercent(right, questions.length)}%`],
          ]}
        />
      </Group>
      <h2 className="pf-heading !mx-8">{A.title}</h2>
      <Review questions={questions} answers={result.answers} answerLabel={A.given} />
      <div className="h-4" />
      <Group note={A.againNote}>
        <ActionRow icon="graduation-cap" label={A.again} onClick={() => setAsks(true)} />
      </Group>
      {asks && <Question title={A.againAsk} text={A.againNote} yes={A.againYes} isRisky isBusy={isBusy} onYes={letAgain} onClose={() => setAsks(false)} />}
    </Page>
  );
}
