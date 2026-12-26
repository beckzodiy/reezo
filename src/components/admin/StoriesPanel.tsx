"use client";

import { useState } from "react";
import { STORY_XP, type StoryReport } from "@/lib/story";
import { openTelegramLink } from "@/lib/telegramWebApp";
import { useLoaded, type Say } from "../tg/profile/context";
import { Chevron, Group, Row, SwitchRow, Waiting } from "../tg/profile/parts";
import { formatMoment, P } from "../tg/profile/texts";
import { toMessage, type Send } from "../tg/useApi";
import { A } from "./texts";

const T = A.story;
const PATH = "/api/admin/stories";
interface State {
  isForAll: boolean;
  stories: StoryReport[];
}

/** Who has the daily task with the story, and who has posted one. A story opens in Telegram */
export default function StoriesPanel({ send, say }: { send: Send; say: Say }) {
  const [state, setState] = useState<State | null>(null);
  const { failed, retry } = useLoaded(async () => setState(await send<State>(PATH)));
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
  return (
    <>
      <Group note={T.note(STORY_XP)}>
        <SwitchRow label={T.forAll} sub={T.forAllText} isOn={state.isForAll} onChange={change} />
      </Group>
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
