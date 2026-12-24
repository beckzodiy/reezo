"use client";

import { Check, Crown, Lock } from "lucide-react";
import { FREE_SPECIES, SPECIES, type Species } from "@/lib/garden";
import { Dots } from "../ui";
import { PanelHeader } from "./GardenMenu";
import StagePicture from "./StagePicture";
import { getStageName, SPECIES_TEXTS, T } from "./texts";

/** What the panel shows on the island before anything is chosen */
export interface Preview {
  species: Species;
  stage: number;
}

export default function TreesPanel({
  current,
  stage,
  isPremium,
  preview,
  busy,
  onPreview,
  onChoose,
  onPremium,
  onClose,
}: {
  /** The tree on the island, and its stage */
  current: Species;
  stage: number;
  isPremium: boolean;
  preview: Preview | null;
  busy: boolean;
  onPreview: (preview: Preview) => void;
  onChoose: (species: Species) => void;
  onPremium: () => void;
  onClose: () => void;
}) {
  const shown = preview ?? { species: current, stage };
  const { name, about } = SPECIES_TEXTS[shown.species];
  const isLocked = shown.species !== FREE_SPECIES && !isPremium;

  return (
    <>
      <PanelHeader title={T.trees.title} onClose={onClose} />
      <ul className="flex snap-x gap-2 overflow-x-auto overscroll-contain px-4 pb-1 [scrollbar-width:none]">
        {SPECIES.map((species) => {
          const isShown = species === shown.species;
          const needsPremium = species !== FREE_SPECIES;
          return (
            <li key={species} className="snap-center">
              <button
                type="button"
                aria-pressed={isShown}
                onClick={() => onPreview({ species, stage: 6 })}
                className={`tg-press relative flex w-[5.25rem] [@media(max-height:760px)]:w-[4.5rem] flex-col items-center rounded-2xl border-2 pb-1.5 ${
                  isShown ? "border-tg-green bg-tg-green-tint" : "border-tg-line bg-tg-page"
                }`}
              >
                <span className="tg-sky relative block aspect-[1/1.02] w-full overflow-hidden rounded-t-[0.85rem]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/garden/tree-${species}.webp`} alt="" loading="lazy" className="h-full w-full object-contain object-bottom" />
                </span>
                <span className="mt-1 text-xs font-bold">{SPECIES_TEXTS[species].name}</span>
                {species === current && (
                  <Badge className="left-1 bg-tg-green text-tg-green-ink">
                    <Check className="h-3 w-3" strokeWidth={4} />
                  </Badge>
                )}
                {needsPremium && (
                  <Badge className="right-1 bg-tg-gold text-tg-gold-ink">
                    {isPremium ? <Crown className="h-3 w-3" strokeWidth={3} /> : <Lock className="h-3 w-3" strokeWidth={3} />}
                    <span className="sr-only">{T.trees.premium}</span>
                  </Badge>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="px-4 pb-4 pt-2">
        <p className="flex items-center gap-2 font-heading font-bold">
          {name}
          {shown.species !== FREE_SPECIES && (
            <span className="flex items-center gap-1 rounded-full bg-tg-gold px-2 py-0.5 font-sans text-[10px] text-tg-gold-ink">
              <Crown className="h-3 w-3" strokeWidth={3} /> {T.trees.premium}
            </span>
          )}
        </p>
        <p className="tg-hint mt-0.5 text-sm leading-snug">{about}</p>

        <div role="group" aria-label={T.trees.stages} className="mt-2 grid grid-cols-7 gap-1">
          {Array.from({ length: 7 }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={getStageName(shown.species, i)}
              aria-pressed={i === shown.stage}
              onClick={() => onPreview({ species: shown.species, stage: i })}
              className={`tg-sky overflow-hidden rounded-lg border-2 ${i === shown.stage ? "border-tg-green" : "border-transparent"}`}
            >
              <StagePicture species={shown.species} stage={i} className="w-full" />
            </button>
          ))}
        </div>
        <p className="tg-hint mt-1 text-center text-xs font-semibold">
          {T.stage(shown.stage + 1)}: {getStageName(shown.species, shown.stage)}
        </p>

        {shown.species === current ? (
          <p className="mt-1 flex h-12 items-center justify-center gap-2 font-heading font-bold text-tg-green-text">
            <Check className="h-5 w-5" strokeWidth={3} /> {T.trees.current}
          </p>
        ) : (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => (isLocked ? onPremium() : onChoose(shown.species))}
              data-vibrate="press"
              className={`mt-2 w-full rounded-full py-3 font-heading font-bold ${isLocked ? "tg-button-gold" : "tg-button"}`}
            >
              {busy ? <Dots /> : isLocked ? T.trees.locked : T.trees.choose}
            </button>
            <p className="tg-hint mt-2.5 text-center text-xs [@media(max-height:760px)]:hidden">{isLocked ? T.trees.lockedAbout : T.trees.kept}</p>
          </>
        )}
      </div>
    </>
  );
}

const Badge = ({ className, children }: { className: string; children: React.ReactNode }) => (
  <span className={`absolute top-1 flex h-5 w-5 items-center justify-center rounded-full ${className}`}>{children}</span>
);
