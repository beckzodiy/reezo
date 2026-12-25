"use client";

import { LISTENING } from "@/lib/skills/listening";
import Bubble from "../bota/Bubble";
import { LEVELS } from "../skills/texts";
import { FACES } from "../skills/Transcript";
import { Bar, Header } from "../ui";
import { countScenes, getResult } from "./memory";
import { F } from "./texts";
import "./film.css";

/** All scenes, from easy to hard. Every one is open from the start. */
export default function FilmPage({ onOpen, onBack }: { onOpen: (id: string) => void; onBack: () => void }) {
  const { done, all } = countScenes();
  return (
    <>
      <Header title={F.title} onBack={onBack} />
      <Bubble move="listen">{F.about}</Bubble>
      <div className="mb-5 mt-5">
        <p className="mb-1.5 text-sm font-bold">{F.scenes(done, all)}</p>
        <Bar value={done} max={all} />
      </div>
      <ul className="space-y-3">
        {LISTENING.map(({ title, uz, emoji, level, lines, voices }, i) => {
          const result = getResult(i + 1);
          return (
            <li key={title}>
              <button type="button" data-vibrate="press" onClick={() => onOpen(`film-${i + 1}`)} className="tg-card tg-press flex w-full items-center gap-3.5 rounded-3xl p-3 text-left">
                <span aria-hidden className="tg-reel h-[4.5rem] w-24 flex-shrink-0">
                  <span className="text-3xl">{emoji}</span>
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="tg-hint block text-xs font-semibold">
                    {F.scene(i + 1)} · {LEVELS[level]}
                  </span>
                  <span lang="en" className="mt-0.5 block font-heading font-bold">
                    {title}
                  </span>
                  <span className="tg-hint mt-0.5 block text-xs">{uz}</span>
                  <span className="tg-hint mt-1 block text-xs">
                    <span aria-hidden>{Object.values(voices).map((voice) => FACES[voice]).join(" ")}</span> {F.lines(lines.length)}
                  </span>
                </span>
                {result !== undefined && <span className="flex-shrink-0 font-heading font-bold text-tg-green-text">{result}%</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
