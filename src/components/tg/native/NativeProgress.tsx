import { ChevronRight } from "lucide-react";
import { SKILL_TEXTS } from "../skills/texts";
import { getSkillPicture } from "../smallPicture";
import type { GameState } from "../types";
import { Art, Bar } from "../ui";
import { formatPercent, getNativeProgress } from "./progress";
import { N } from "./texts";

export type NativeSkill = keyof ReturnType<typeof getNativeProgress>;

/** How far the student has come on the way to a native speaker. Each line leads to the exercises that make it longer */
export default function NativeProgress({ game, onOpen }: { game: GameState; onOpen: (skill: NativeSkill) => void }) {
  const progress = getNativeProgress(game);
  return (
    <section className="tg-card rounded-3xl p-4">
      <h2 className="font-heading font-bold">{N.progress.title}</h2>
      {(Object.keys(progress) as NativeSkill[]).map((skill) => (
        <button key={skill} type="button" onClick={() => onOpen(skill)} className="flex w-full items-center gap-3 py-2.5 text-left active:opacity-70">
          <Art name={getSkillPicture(skill)} className="h-12 w-12 flex-shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="mb-1.5 flex items-baseline justify-between font-heading font-bold leading-tight">
              {SKILL_TEXTS[skill].title}
              <span className="text-tg-main-text">{formatPercent(progress[skill])}</span>
            </span>
            <Bar value={progress[skill]} max={100} />
          </span>
          <ChevronRight aria-hidden className="tg-hint h-5 w-5 flex-shrink-0" />
        </button>
      ))}
      <p className="tg-hint mt-1 text-xs">{N.progress.text}</p>
    </section>
  );
}
