"use client";

import { useState } from "react";
import { useLoaded, useProfileApp } from "./context";
import Page from "./Page";
import { ActionRow, Group, Icon, Row, Tile, Waiting } from "./parts";
import Question from "./Question";
import { P } from "./texts";

const U = P.usernames;

/** The own username. Whoever bought more of them before 29 December 2026 chooses which one is shown */
export default function UsernamesScreen() {
  const { usernames, loadUsernames, changeUsernames, open, say } = useProfileApp();
  const { failed, retry } = useLoaded(loadUsernames);
  const [asks, setAsks] = useState(false);
  const [isBusy, setBusy] = useState(false);
  if (!usernames) {
    return (
      <Page title={U.title}>
        <Waiting failed={failed && P.failed} onRetry={retry} />
      </Page>
    );
  }

  const free = usernames.find((own) => own.kind === "free");
  const hasMore = usernames.length > 1;
  const drop = async () => {
    setBusy(true);
    if (await changeUsernames({ action: "drop" })) say(U.dropped);
    setBusy(false);
    setAsks(false);
  };

  return (
    <Page title={U.title}>
      {usernames.length > 0 && (
        <Group title={hasMore ? U.mine : undefined} note={hasMore ? U.mainNote : U.text}>
          {hasMore ? (
            <div role="radiogroup" aria-label={U.mine}>
              {usernames.map(({ name, isMain }) => (
                <Row
                  key={name}
                  role="radio"
                  aria-checked={isMain}
                  lead={<Tile icon="at" />}
                  label={`@${name}`}
                  sub={isMain ? U.main : undefined}
                  onClick={() => !isMain && void changeUsernames({ action: "main", name })}
                >
                  <span className="h-6 w-6 text-[var(--pf-blue)]">{isMain && <Icon name="check-circle" size={24} />}</span>
                </Row>
              ))}
            </div>
          ) : (
            <Row lead={<Tile icon="at" />} label={`@${usernames[0].name}`} />
          )}
        </Group>
      )}
      <Group note={usernames.length > 0 ? undefined : U.text}>
        <ActionRow icon="at" label={free ? U.change : U.take} onClick={() => open({ name: "username" })} />
        {free && <ActionRow icon="trash" label={U.drop} onClick={() => setAsks(true)} className="!text-[var(--pf-red)]" />}
      </Group>
      {asks && free && (
        <Question title={U.dropAsk(free.name)} text={U.dropText} yes={U.dropYes} isRisky isBusy={isBusy} onYes={drop} onClose={() => setAsks(false)} />
      )}
    </Page>
  );
}
