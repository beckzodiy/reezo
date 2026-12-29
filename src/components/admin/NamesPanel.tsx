"use client";

import { useState } from "react";
import type { SpecialUsername } from "@/lib/usernameStore";
import { toUsername, USERNAME_LENGTH } from "@/lib/usernames";
import { useLoaded, type Say } from "../tg/profile/context";
import { Group, Row, Tile, Waiting } from "../tg/profile/parts";
import Question from "../tg/profile/Question";
import { P } from "../tg/profile/texts";
import { Dots } from "../tg/ui";
import { toMessage, type Send } from "../tg/useApi";
import { FieldRow, RemoveButton } from "./parts";
import { A } from "./texts";

const N = A.names;
const PATH = "/api/admin/usernames";

/** The names that admins keep back, so that no student can take them */
export default function NamesPanel({ send, say }: { send: Send; say: Say }) {
  const [names, setNames] = useState<SpecialUsername[] | null>(null);
  const [name, setName] = useState("");
  const [removed, setRemoved] = useState<string | null>(null);
  const [busy, setBusy] = useState<"keep" | "remove" | null>(null);
  const { failed, retry } = useLoaded(async () => setNames((await send<{ special: SpecialUsername[] }>(PATH)).special));
  if (!names) return <Waiting failed={failed && P.failed} onRetry={retry} />;

  const save = async (what: NonNullable<typeof busy>, path: string, method: string, body?: object) => {
    setBusy(what);
    try {
      setNames((await send<{ special: SpecialUsername[] }>(path, method, body)).special);
      return true;
    } catch (error) {
      say(toMessage(error), true);
      return false;
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const kept = toUsername(name);
          if (!(await save("keep", PATH, "POST", { name: kept }))) return;
          say(N.kept(kept));
          setName("");
        }}
      >
        <Group title={N.special} note={N.specialNote}>
          <FieldRow label={N.name}>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value.replace(/\s/g, "").replace(/^@+/, ""))}
              maxLength={USERNAME_LENGTH.max}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              className="w-full bg-transparent py-1 outline-none"
            />
          </FieldRow>
        </Group>
        <div className="mx-4 -mt-2 mb-7">
          <button type="submit" disabled={busy !== null || !name} className="pf-main">
            {busy === "keep" ? <Dots /> : N.keep}
          </button>
        </div>
      </form>

      {names.length > 0 && (
        <Group>
          {names.map((special) => (
            <Row
              key={special.name}
              lead={<Tile icon="tag" color={special.owner ? "grey" : "gold"} />}
              label={`@${special.name}`}
              sub={special.owner ? N.soldTo(special.owner) : N.isKept}
            >
              {/* One that was sold is taken away from the student on the page of the account */}
              {!special.owner && <RemoveButton label={N.remove(special.name)} onClick={() => setRemoved(special.name)} />}
            </Row>
          ))}
        </Group>
      )}
      {removed && (
        <Question
          title={N.removeAsk(removed)}
          yes={N.removeYes}
          isRisky
          isBusy={busy === "remove"}
          onYes={async () => {
            await save("remove", `${PATH}/${removed}`, "DELETE");
            setRemoved(null);
          }}
          onClose={() => setRemoved(null)}
        />
      )}
    </>
  );
}
