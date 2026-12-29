"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { playEffect } from "@/lib/sound";
import { getUsernameProblem, toUsername, USERNAME_LENGTH } from "@/lib/usernames";
import { Dots } from "../ui";
import { useClose, useProfileApp } from "./context";
import Page from "./Page";
import { Group } from "./parts";
import { P } from "./texts";

const U = P.usernames;
/** The server is asked when nobody has typed for so long */
const PAUSE_MS = 350;

/** Chooses the username, or changes it */
export default function UsernameScreen() {
  const { me, isPremium, usernames, load, changeUsernames, say } = useProfileApp();
  const close = useClose();
  const old = usernames?.find((own) => own.kind === "free")?.name ?? "";
  const [typed, setTyped] = useState(old);
  const [isSaving, setSaving] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  // At once, because iPhones show the keyboard only as an answer to a tap
  useLayoutEffect(() => field.current?.focus({ preventScroll: true }), []);

  const name = toUsername(typed);
  const isOld = name === old;
  const problem = !name || isOld ? null : getUsernameProblem(name, { isPremium, isAdmin: me.isAdmin });
  /** What the server says about a name that looks fine here */
  const [answer, setAnswer] = useState<{ name: string; problem: string | null } | null>(null);
  const isAsking = name !== "" && !isOld && problem === null;
  const latest = useRef(load);
  useEffect(() => {
    latest.current = load;
  });
  useEffect(() => {
    if (!isAsking) return;
    let isStale = false;
    const timer = setTimeout(() => {
      latest.current<{ problem: string | null }>(`/api/usernames?name=${encodeURIComponent(name)}`).then(
        (reply) => !isStale && setAnswer({ name, problem: reply.problem }),
        () => !isStale && setAnswer({ name, problem: P.failed })
      );
    }, PAUSE_MS);
    return () => {
      isStale = true;
      clearTimeout(timer);
    };
  }, [name, isAsking]);

  const known = answer?.name === name ? answer : null;
  const wrong = problem ?? (isAsking && known?.problem) ?? null;
  const canSave = isAsking && known?.problem === null;

  const save = async () => {
    setSaving(true);
    const isDone = await changeUsernames({ action: "take", name });
    setSaving(false);
    if (!isDone) return setAnswer(null);
    playEffect("right");
    close(); // takes older messages away
    say(U.saved);
  };

  return (
    <Page
      title={U.title}
      footer={
        <button type="button" onClick={save} disabled={!canSave || isSaving} className="pf-main">
          {isSaving ? <Dots /> : U.save}
        </button>
      }
    >
      <Group title={U.choosing}>
        <label className="pf-row">
          <span aria-hidden className="-mr-3 text-[var(--pf-soft)]">
            @
          </span>
          <input
            ref={field}
            type="text"
            value={typed}
            // An @ or capital letters are fine here, they are left out
            onChange={(event) => setTyped(event.target.value.replace(/\s/g, "").replace(/^@+/, ""))}
            onKeyDown={(event) => event.key === "Enter" && canSave && !isSaving && void save()}
            placeholder={U.field}
            aria-label={U.title}
            aria-invalid={wrong !== null}
            aria-describedby="username-state"
            maxLength={USERNAME_LENGTH.max + 8}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            className="pf-field"
          />
        </label>
      </Group>
      <p id="username-state" role="status" className={`-mt-4 mb-5 min-h-[1.25rem] px-8 text-sm ${wrong ? "text-[var(--pf-red)]" : known ? "text-[var(--pf-green)]" : "text-[var(--pf-soft)]"}`}>
        {wrong ?? (isAsking ? (known ? U.isFree(name) : U.checking) : "")}
      </p>
      <p className="mb-6 px-8 text-sm text-[var(--pf-soft)]">
        {U.rules} {U.text}
      </p>
    </Page>
  );
}
