"use client";

import type { TalkEntry } from "@/lib/talk";
import Bubble from "../bota/Bubble";
import { Loader } from "../ui";
import TalkList from "./TalkList";
import { SPEAKER } from "./texts";

/** The tab "Native" of a native speaker: the students who have written. In English */
export default function SpeakerView({ entries, onOpen }: { /** Null until they are loaded */ entries: TalkEntry[] | null; onOpen: (entry: TalkEntry) => void }) {
  return (
    <div lang="en">
      <h1 className="mb-4 text-center font-heading text-lg font-bold leading-[44px]">{SPEAKER.title}</h1>
      <Bubble move="hello">{entries?.length === 0 ? SPEAKER.empty : SPEAKER.text}</Bubble>
      <div className="mt-6">
        {entries ? <TalkList side="speaker" entries={entries} onOpen={onOpen} /> : <Loader />}
      </div>
    </div>
  );
}
