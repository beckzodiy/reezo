"use client";

import { useState } from "react";
import type { Voice } from "@/lib/native";
import type { TalkEntry, TalkState } from "@/lib/talk";
import { useBackButton } from "@/lib/telegramWebApp";
import Sheet from "../Sheet";
import { Art, Dots } from "../ui";
import TalkList from "./TalkList";
import { N } from "./texts";

const T = N.talk;
const VOICES = Object.keys(T.voices) as Voice[];

/** Talking with native speakers, for students. Before the first time they say who they are */
export default function TalkSection({
  state,
  isBusy,
  onChoose,
  onOpen,
}: {
  state: TalkState;
  isBusy: boolean;
  onChoose: (voice: Voice) => Promise<void>;
  onOpen: (entry: TalkEntry) => void;
}) {
  const [asks, setAsks] = useState(false);
  const isReady = state.side === "student" && state.isReady;
  if (isReady && state.voice)
    return (
      <section className="mt-6">
        <h2 className="mb-3 font-heading text-lg font-bold">{T.title}</h2>
        {state.entries.length > 0 ? <TalkList side="student" entries={state.entries} isBusy={isBusy} onOpen={onOpen} /> : <p className="tg-card tg-hint rounded-2xl p-4 text-sm">{T.none}</p>}
      </section>
    );
  return (
    <section className="tg-card mt-6 rounded-3xl p-4">
      <div className="flex items-center gap-3">
        <Art name="speaking" className="h-14 w-14 flex-shrink-0" />
        <div className="min-w-0">
          <h2 className="font-heading font-bold leading-tight">{T.title}</h2>
          {!isReady && <p className="mt-1 inline-block rounded-full bg-tg-gold-tint px-2.5 py-0.5 text-xs font-bold text-tg-gold-text">{T.soon}</p>}
          <p className="tg-hint mt-1.5 text-sm leading-snug">{isReady ? T.invite : T.text}</p>
        </div>
      </div>
      {isReady && (
        <button type="button" onClick={() => setAsks(true)} className="tg-button mt-4 w-full rounded-full py-3 font-heading font-bold">
          {T.begin}
        </button>
      )}
      {asks && <Who isBusy={isBusy} onChoose={onChoose} onClose={() => setAsks(false)} />}
    </section>
  );
}

function Who({ isBusy, onChoose, onClose }: { isBusy: boolean; onChoose: (voice: Voice) => Promise<void>; onClose: () => void }) {
  useBackButton(onClose);
  return (
    <Sheet label={T.who} onClose={onClose}>
      <h2 className="font-heading text-xl font-bold">{T.who}</h2>
      <p className="tg-hint mt-2 text-sm">{T.whoText}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {VOICES.map((voice) => (
          <button key={voice} type="button" disabled={isBusy} onClick={() => void onChoose(voice)} className="tg-option h-14 text-base">
            {isBusy ? <Dots /> : T.voices[voice]}
          </button>
        ))}
      </div>
    </Sheet>
  );
}
