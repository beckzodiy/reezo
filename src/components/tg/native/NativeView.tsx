"use client";

import { useState } from "react";
import { ChevronRight, Lock } from "lucide-react";
import { SPEAKERS, type Speaker, type Voice } from "@/lib/native";
import Bubble from "../bota/Bubble";
import BuyPremiumButton from "../BuyPremiumButton";
import { Thumbnail } from "../LessonsView";
import type { BuyPremium } from "../types";
import { Art, Segmented } from "../ui";
import { N } from "./texts";

const VOICES = (Object.keys(N.shadowing.voices) as Voice[]).map((id) => ({ id, label: N.shadowing.voices[id] }));

/** Stays while the app is open, so that somebody who comes back from a video finds the same list */
let lastVoice: Voice = "men";

/** Native speakers to copy, and later to talk with. Only for those with a longer Premium, but everybody sees what is in it */
export default function NativeView({ isOpen, onOpen, onBuy }: { isOpen: boolean; onOpen: (speaker: Speaker) => void; onBuy: BuyPremium }) {
  const [voice, setVoice] = useState(lastVoice);
  const choose = (next: Voice) => setVoice((lastVoice = next));

  return (
    <>
      <h1 className="mb-4 text-center font-heading text-lg font-bold leading-[44px]">{N.title}</h1>
      {isOpen ? (
        <Bubble move="listen">{N.about}</Bubble>
      ) : (
        <section className="tg-card rounded-3xl p-5 text-center">
          <Art name="lock" className="mx-auto h-16 w-16" />
          <h2 className="mt-2 font-heading text-xl font-bold leading-tight">{N.locked.title}</h2>
          <p className="tg-hint mb-4 mt-1.5 text-sm">{N.locked.text}</p>
          <BuyPremiumButton label={N.locked.buy} onBuy={onBuy} />
        </section>
      )}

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
                disabled={!isOpen}
                onClick={() => onOpen(speaker)}
                className="tg-card flex w-full items-center gap-3 rounded-2xl p-3 text-left active:opacity-70"
              >
                <Thumbnail src={`https://i.ytimg.com/vi/${speaker.video}/mqdefault.jpg`} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span lang="en" className="block font-heading font-bold">{speaker.name}</span>
                  <span className="tg-hint mt-0.5 block text-xs">{speaker.about}</span>
                </span>
                {isOpen ? (
                  <ChevronRight aria-hidden className="tg-hint h-5 w-5 flex-shrink-0" />
                ) : (
                  <Lock aria-hidden className="tg-hint h-4 w-4 flex-shrink-0" />
                )}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="tg-card mt-6 flex items-center gap-3 rounded-3xl p-4">
        <Art name="speaking" className="h-14 w-14 flex-shrink-0" />
        <div className="min-w-0">
          <h2 className="font-heading font-bold leading-tight">{N.talk.title}</h2>
          <p className="mt-1 inline-block rounded-full bg-tg-gold-tint px-2.5 py-0.5 text-xs font-bold text-tg-gold-text">{N.talk.soon}</p>
          <p className="tg-hint mt-1.5 text-sm leading-snug">{N.talk.text}</p>
        </div>
      </section>
    </>
  );
}
