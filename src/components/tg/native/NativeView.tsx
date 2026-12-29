"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { SPEAKERS, type Speaker, type Voice } from "@/lib/native";
import type { Partner, Side, TalkEntry, TalkState } from "@/lib/talk";
import { Thumbnail } from "../LessonsView";
import type { Send } from "../useApi";
import type { GameState } from "../types";
import { Segmented } from "../ui";
import NativeProgress, { type NativeSkill } from "./NativeProgress";
import SpeakerView from "./SpeakerView";
import TalkSection from "./TalkSection";
import { N } from "./texts";
import { useTalks } from "./useTalks";

const VOICES = (Object.keys(N.shadowing.voices) as Voice[]).map((id) => ({ id, label: N.shadowing.voices[id] }));

/** Stays while the app is open, so that somebody who comes back from a video finds the same list */
let lastVoice: Voice = "men";

/**
 * Native speakers to copy and to talk with, only for those with a longer Premium. The speakers themselves find the students there
 * who have written to them.
 */
export default function NativeView({
  game,
  isCovered,
  load,
  onPractice,
  onOpen,
  onTalk,
  onNews,
  onError,
}: {
  game: GameState;
  /** Another screen lies over it, so nothing has to be loaded */
  isCovered: boolean;
  load: Send;
  /** Opens the exercises of a skill */
  onPractice: (skill: NativeSkill) => void;
  onOpen: (speaker: Speaker) => void;
  onTalk: (id: string, partner: Partner, side: Side) => void;
  /** Tells whether there is a message that was not read yet */
  onNews: (hasNews: boolean) => void;
  onError: (error: unknown) => void;
}) {
  const { state, keep } = useTalks(load, isCovered, onNews);
  const [isBusy, setBusy] = useState(false);
  const [voice, setVoice] = useState(lastVoice);
  const choose = (next: Voice) => setVoice((lastVoice = next));

  /** Does something with the server, one after another */
  const run = async (action: () => Promise<void>) => {
    if (isBusy) return;
    setBusy(true);
    await action().catch(onError);
    setBusy(false);
  };
  const openTalk = ({ partner, talk, speaker }: TalkEntry) =>
    run(async () => {
      const id = talk?.id ?? (await load<{ id: string }>("/api/talks", "POST", { speaker })).id;
      onTalk(id, partner, state!.side);
    });

  if (game.isSpeaker || state?.side === "speaker") return <SpeakerView entries={state?.entries ?? null} onOpen={(entry) => void openTalk(entry)} />;
  const talks = state && (
    <TalkSection
      state={state}
      isBusy={isBusy}
      onChoose={(voice) => run(async () => keep(await load<TalkState>("/api/talks", "POST", { voice })))}
      onOpen={(entry) => void openTalk(entry)}
    />
  );
  // As long as there is nobody to talk with, it stands at the end
  const isTalkFirst = state?.isReady;

  return (
    <>
      <h1 className="mb-4 text-center font-heading text-lg font-bold leading-[44px]">{N.title}</h1>
      <NativeProgress game={game} onOpen={onPractice} />

      {isTalkFirst && talks}

      <section className="mt-6">
        <h2 className="mb-3 font-heading text-lg font-bold">{N.shadowing.title}</h2>
        <ol className="tg-card mb-3 grid grid-cols-3 gap-2 rounded-3xl p-3 text-center text-xs font-semibold leading-tight">
          {N.shadowing.steps.map((step, i) => (
            <li key={step}>
              <span aria-hidden className="mx-auto mb-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-tg-main-tint font-heading text-sm font-bold text-tg-main-text">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <Segmented options={VOICES} value={voice} onChange={choose} className="mb-3" />
        <ul className="space-y-3">
          {SPEAKERS.filter((speaker) => speaker.voice === voice).map((speaker) => (
            <li key={speaker.id}>
              <button
                type="button"
                onClick={() => onOpen(speaker)}
                className="tg-card flex w-full items-center gap-3 rounded-2xl p-3 text-left active:opacity-70"
              >
                <Thumbnail src={`https://i.ytimg.com/vi/${speaker.video}/mqdefault.jpg`} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span lang="en" className="block font-heading font-bold">{speaker.name}</span>
                  <span className="tg-hint mt-0.5 block text-xs">{speaker.about}</span>
                </span>
                <ChevronRight aria-hidden className="tg-hint h-5 w-5 flex-shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      {!isTalkFirst && talks}
    </>
  );
}
