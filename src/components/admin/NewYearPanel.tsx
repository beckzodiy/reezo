"use client";

import { useState } from "react";
import { useLoaded, type Say } from "../tg/profile/context";
import { Group, SwitchRow, Waiting } from "../tg/profile/parts";
import { P } from "../tg/profile/texts";
import { toMessage, type Send } from "../tg/useApi";
import { A } from "./texts";

const T = A.newYear;
const PATH = "/api/admin/newyear";

/** Switches snow and lights on or off for everybody */
export default function NewYearPanel({ send, say, onChange }: { send: Send; say: Say; onChange?: () => void }) {
  const [isOn, setOn] = useState<boolean | null>(null);
  const { failed, retry } = useLoaded(async () => setOn((await send<{ isOn: boolean }>(PATH)).isOn));
  if (isOn === null) return <Waiting failed={failed && P.failed} onRetry={retry} />;

  const change = async (next: boolean) => {
    setOn(next);
    try {
      await send(PATH, "PUT", { isOn: next });
      onChange?.();
    } catch (error) {
      setOn(!next);
      say(toMessage(error), true);
    }
  };
  return (
    <Group note={T.note}>
      <SwitchRow label={T.label} sub={T.text} isOn={isOn} onChange={change} />
    </Group>
  );
}
