"use client";

import { useState } from "react";
import type { DuelState } from "@/lib/duels";
import { useProfileApp } from "../profile/context";
import { Group, LinkRow } from "../profile/parts";
import Question from "../profile/Question";
import { toMessage } from "../useApi";
import { D } from "./texts";

/** Invites another student from their profile, or leads to what there is already with them */
export default function CallRow({ publicId, name }: { publicId: string; name: string }) {
  const { game, load, open, say, setDuels } = useProfileApp();
  const [asks, setAsks] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const { duel, calls, sent } = game.duels;
  const isIt = (one: { rival: { publicId: string } } | null | undefined) => one?.rival.publicId === publicId;
  const isRunning = duel !== null && duel.endsIn !== null;
  const found = isRunning && isIt(duel) ? D.running : calls.some(isIt) ? D.called(name) : isIt(sent) ? D.waits(name) : null;
  // One at a time
  if (isRunning && !found) return null;

  const call = async () => {
    setBusy(true);
    try {
      setDuels(await load<{ duels: DuelState; shields: number }>("/api/duels", "POST", { action: "call", publicId }));
      say(D.isSent(name));
    } catch (error) {
      say(toMessage(error), true);
    }
    setBusy(false);
    setAsks(false);
  };
  return (
    <>
      <Group>
        <LinkRow
          icon="trophy"
          color="gold"
          label={found ?? D.call}
          sub={found ? undefined : D.openText}
          onClick={() => (found ? open({ name: "duel" }) : setAsks(true))}
        />
      </Group>
      {asks && <Question title={D.ask(name)} text={D.askText} yes={D.yes} isBusy={isBusy} onYes={call} onClose={() => setAsks(false)} />}
    </>
  );
}
