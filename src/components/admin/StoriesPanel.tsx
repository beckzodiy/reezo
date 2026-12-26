"use client";

import { useState, type FormEvent } from "react";
import { STORY_XP_LIMITS, type StoryReport } from "@/lib/story";
import { openTelegramLink } from "@/lib/telegramWebApp";
import { useLoaded, type Say } from "../tg/profile/context";
import { Chevron, Group, Row, SwitchRow, Waiting } from "../tg/profile/parts";
import { formatMoment, P } from "../tg/profile/texts";
import { Dots } from "../tg/ui";
import { toMessage, type Send } from "../tg/useApi";
import { NumberField } from "./parts";
import { A } from "./texts";

const T = A.story;
const PATH = "/api/admin/stories";
interface State {
  isForAll: boolean;
  xp: number;
  stories: StoryReport[];
}

/** Who has the daily task with the story, what it brings, and who has posted one. A story opens in Telegram */
export default function StoriesPanel({ send, say }: { send: Send; say: Say }) {
  const [state, setState] = useState<State | null>(null);
  const [typed, setTyped] = useState("");
  const [isBusy, setBusy] = useState(false);
  const { failed, retry } = useLoaded(async () => {
    const loaded = await send<State>(PATH);
    setState(loaded);
    setTyped(String(loaded.xp));
  });
  if (!state) return <Waiting failed={failed && P.failed} onRetry={retry} />;

  const change = async (isForAll: boolean) => {
    setState({ ...state, isForAll });
    try {
      setState(await send<State>(PATH, "PUT", { isForAll }));
    } catch (error) {
      setState(state);
      say(toMessage(error), true);
    }
  };
  const xp = Number(typed);
  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      setState(await send<State>(PATH, "PUT", { xp }));
      setTyped(String(xp));
      say(T.saved(xp));
    } catch (error) {
      say(toMessage(error), true);
    }
    setBusy(false);
  };
  return (
    <>
      <Group>
        <SwitchRow label={T.forAll} sub={T.forAllText} isOn={state.isForAll} onChange={change} />
      </Group>
      <form onSubmit={save}>
        <Group note={T.note(STORY_XP_LIMITS.min, STORY_XP_LIMITS.max)}>
          <label className="pf-row">
            <span className="pf-label">{T.xp}</span>
            <NumberField value={typed} max={STORY_XP_LIMITS.max} label={T.xp} onChange={setTyped} />
          </label>
        </Group>
        {xp !== state.xp && (
          <div className="mx-4 -mt-2 mb-7">
            <button type="submit" disabled={isBusy || xp < STORY_XP_LIMITS.min || xp > STORY_XP_LIMITS.max} className="pf-main">
              {isBusy ? <Dots /> : T.save}
            </button>
          </div>
        )}
      </form>
      <Group title={T.last} note={state.stories.length ? undefined : T.none}>
        {state.stories.length > 0 &&
          state.stories.map(({ userId, name, startedAt, state: how, link }) => (
            <Row
              key={`${userId} ${startedAt}`}
              label={name.replace(/\u00a0/g, " ")}
              sub={`${formatMoment(startedAt)} · ${T.states[how]}`}
              onClick={link ? () => openTelegramLink(link) : undefined}
            >
              {link && <Chevron />}
            </Row>
          ))}
      </Group>
    </>
  );
}
