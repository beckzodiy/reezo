"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Avatar from "@/components/Avatar";
import { SEARCH_FROM, toUsername, type FoundStudent } from "@/lib/usernames";
import { useClose, useProfileApp } from "./context";
import Page from "./Page";
import { ActionRow, Badge, Chevron, GlassButton, Group, Row, SearchField, Waiting } from "./parts";
import { P } from "./texts";

const F = P.find;
const PAUSE_MS = 250;

/** Finds other students by their usernames. */
export default function FindScreen() {
  const { me, load, open } = useProfileApp();
  const close = useClose();
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ letters: string; students: FoundStudent[] | null } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const field = useRef<HTMLInputElement>(null);
  // At once, because iPhones show the keyboard only as an answer to a tap
  useLayoutEffect(() => field.current?.focus({ preventScroll: true }), []);

  const letters = toUsername(query);
  const isSearch = letters.length >= SEARCH_FROM;
  const latest = useRef(load);
  useEffect(() => {
    latest.current = load;
  });
  useEffect(() => {
    if (!isSearch) return setFound(null);
    let isStale = false;
    const timer = setTimeout(() => {
      latest.current<{ students: FoundStudent[] }>(`/api/students?search=${encodeURIComponent(letters)}`).then(
        ({ students }) => !isStale && setFound({ letters, students }),
        () => !isStale && setFound({ letters, students: null })
      );
    }, PAUSE_MS);
    return () => {
      isStale = true;
      clearTimeout(timer);
    };
  }, [letters, isSearch, attempt]);

  return (
    <Page
      // The field takes the place of the title
      left={<SearchField inputRef={field} value={query} label={F.field} onChange={setQuery} className="pf-glass !mx-0 h-11 min-w-0 !flex-1 !bg-[var(--pf-glass)] !px-3.5" />}
      title={null}
      right={<GlassButton onClick={close}>{P.cancel}</GlassButton>}
    >
      {!isSearch ? (
        <>
          <p className="px-8 pb-8 pt-6 text-center text-[var(--pf-soft)]">{F.hint}</p>
          {me.usernames.length === 0 && (
            <Group note={F.own}>
              <ActionRow icon="at" label={P.usernames.choosing} onClick={() => open({ name: "usernames" })} />
            </Group>
          )}
        </>
      ) : !found || !found.students ? (
        <Waiting failed={found !== null && P.failed} onRetry={() => setAttempt(attempt + 1)} />
      ) : found.students.length === 0 ? (
        <p role="status" className="px-8 py-10 text-center text-[var(--pf-soft)] [overflow-wrap:anywhere]">
          {F.nobody(found.letters)}
        </p>
      ) : (
        <Group title={F.results}>
          {found.students.map(({ publicId, name, photoUrl, username, badge }) => (
            <Row
              key={publicId}
              lead={<Avatar name={name} photoUrl={photoUrl} className="pf-face" />}
              label={
                <span className="flex items-center gap-1">
                  <span className="truncate">{name}</span>
                  {badge && <Badge id={badge} size={18} />}
                </span>
              }
              sub={`@${username}`}
              onClick={() => open(publicId === me.publicId ? { name: "mine" } : { name: "student", publicId })}
            >
              <Chevron />
            </Row>
          ))}
        </Group>
      )}
    </Page>
  );
}
