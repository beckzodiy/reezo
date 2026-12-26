"use client";

import type { TestSummary } from "@/lib/tests";
import Bota from "../bota/Bota";
import { useLoaded, useProfileApp, useReturn } from "../profile/context";
import Page from "../profile/Page";
import { Chevron, Group, Row, Tile, Waiting } from "../profile/parts";
import { P } from "../profile/texts";
import { T } from "./texts";

const L = T.list;

/** The private tests of a teacher */
export default function TestsScreen() {
  const { load, open } = useProfileApp();
  const { data, failed, retry } = useLoaded(() => load<{ tests: TestSummary[] }>("/api/tests"));
  // A test was maybe made or changed
  useReturn(retry);
  return (
    <Page
      title={L.title}
      footer={
        <button type="button" onClick={() => open({ name: "testEdit", id: null })} className="pf-main">
          {L.create}
        </button>
      }
    >
      {!data ? (
        <Waiting failed={failed && P.failed} onRetry={retry} />
      ) : data.tests.length === 0 ? (
        <div className="flex flex-col items-center px-8 pt-8 text-center">
          <Bota move="write" className="w-28" />
          <p className="mt-4 text-[var(--pf-soft)]">{L.empty}</p>
        </div>
      ) : (
        <Group>
          {data.tests.map(({ id, title, count, isOpen, finished }) => (
            <Row
              key={id}
              lead={<Tile icon="graduation-cap" color={isOpen ? "main" : "grey"} />}
              label={title}
              sub={L.about(count, finished)}
              onClick={() => open({ name: "testResults", id })}
            >
              {!isOpen && <span className="pf-value">{L.closed}</span>}
              <Chevron />
            </Row>
          ))}
        </Group>
      )}
    </Page>
  );
}
