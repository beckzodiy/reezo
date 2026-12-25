"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { playEffect } from "@/lib/sound";
import { vibrate } from "@/lib/telegramWebApp";
import { getUsernameProblem, toUsername, USERNAME_LENGTH, type UsernameOffer } from "@/lib/usernames";
import { Dots } from "../ui";
import { newRequestId } from "../useApi";
import { useClose, useProfileApp } from "./context";
import Page from "./Page";
import { ActionRow, Group } from "./parts";
import Question from "./Question";
import { P } from "./texts";

const U = P.usernames;
/** The server is asked when nobody has typed for so long */
const PAUSE_MS = 350;

/**
 * Chooses one username: the free one, which can be changed later, or one that costs QCOIN.
 * A special one is only bought, because its name is fixed.
 */
export default function UsernameScreen({ for: purpose }: { for: "free" | "extra" | UsernameOffer }) {
  const { me, isPremium, game, shop, load, changeUsernames, open, say } = useProfileApp();
  const close = useClose();
  const offer = typeof purpose === "object" ? purpose : null;
  const isBought = purpose !== "free";
  const mine = shop?.mine ?? [];
  const old = (!isBought && mine.find((own) => own.kind === "free")?.name) || "";
  // From when it was opened, because there is one more as soon as it is bought
  const [{ price, title }] = useState(() => ({
    price: isBought ? offer?.price ?? shop?.prices[mine.length - 1] ?? 0 : 0,
    title: isBought && !offer ? U.nth[mine.length] : U.title,
  }));
  const [typed, setTyped] = useState(offer?.name ?? old);
  const [isSaving, setSaving] = useState(false);
  const [asks, setAsks] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  // At once, because iPhones show the keyboard only as an answer to a tap
  useLayoutEffect(() => field.current?.focus({ preventScroll: true }), []);

  const name = toUsername(typed);
  const isOld = name === old;
  const problem = offer || !name || isOld ? null : getUsernameProblem(name, { isPremium, isAdmin: me.isAdmin });
  /** What the server says about a name that looks fine here */
  const [answer, setAnswer] = useState<{ name: string; problem: string | null } | null>(null);
  const isAsking = !offer && name !== "" && !isOld && problem === null;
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
  const missing = price - game.coins;
  const canSave = offer !== null || (isAsking && known?.problem === null);

  // The same purchase keeps its id, so that trying again after an error never pays twice
  const requestId = useRef(newRequestId());
  const save = async () => {
    setSaving(true);
    const isDone = await changeUsernames(isBought ? { action: "buy", name, price, requestId: requestId.current } : { action: "take", name });
    setSaving(false);
    setAsks(false);
    if (!isDone) return setAnswer(null);
    playEffect(isBought ? "reward" : "right");
    vibrate("success");
    close(); // takes older messages away
    say(isBought ? U.bought(name) : U.saved);
  };

  return (
    <Page
      title={title}
      footer={
        <button type="button" onClick={isBought ? () => setAsks(true) : save} disabled={!canSave || isSaving || missing > 0} data-vibrate="press" className="pf-main">
          {isSaving ? <Dots /> : !isBought ? U.save : missing > 0 ? U.poor(missing) : U.buy(price)}
        </button>
      }
    >
      {offer ? (
        <p className="px-6 pb-6 pt-8 text-center text-[2rem] font-semibold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere]">@{offer.name}</p>
      ) : (
        <Group title={isBought ? undefined : U.choosing}>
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
              onKeyDown={(event) => event.key === "Enter" && canSave && !isBought && void save()}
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
      )}
      {!offer && (
        <p id="username-state" role="status" className={`-mt-4 mb-5 min-h-[1.25rem] px-8 text-sm ${wrong ? "text-[var(--pf-red)]" : known ? "text-[var(--pf-green)]" : "text-[var(--pf-soft)]"}`}>
          {wrong ?? (isAsking ? (known ? U.isFree(name) : U.checking) : "")}
        </p>
      )}
      <p className="mb-6 px-8 text-sm text-[var(--pf-soft)]">
        {offer ? U.offersNote : U.rules} {!isBought && U.text}
      </p>
      {isBought && missing > 0 && (
        <Group>
          <ActionRow icon="tree" label={U.toCoins} onClick={() => open({ name: "coins" })} />
        </Group>
      )}
      {asks && <Question title={U.buyAsk(name)} text={U.buyText(price, game.coins - price)} yes={U.buyYes} isBusy={isSaving} onYes={save} onClose={() => setAsks(false)} />}
    </Page>
  );
}
