"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { LEVELS } from "@/lib/course";
import { playEffect } from "@/lib/sound";
import { useBackButton } from "@/lib/telegramWebApp";
import { HeartCount } from "@/components/tg/Hearts";
import { useNewYear } from "@/components/tg/newyear/useNewYear";
import { Flame } from "@/components/tg/home/DayCard";
import { S } from "@/components/tg/home/texts";
import type { GameState, HeartState } from "@/components/tg/types";
import RegionSheet from "@/components/tg/map/RegionSheet";
import UnitMap from "@/components/tg/map/UnitMap";
import { getRegion, readProgress, unitsOf } from "@/components/tg/map/places";
import { M } from "@/components/tg/map/texts";
import "@/components/tg/map/map.css";

/** The lessons that were done when the map was open for the last time, so that a new one can be celebrated */
let seen: string[] | null = null;

/**
 * The first page of the test copy: MissionMap.tsx of the Mini App, with the streak in place of the button that goes back.
 */
export default function MapPage({
  place,
  hearts,
  isCovered,
  onOpen,
  onShowHearts,
  onAskLevel,
  onShowStreak,
}: {
  /** How far the student is in the course */
  place: GameState;
  hearts: HeartState;
  /** Something lies over the map, so what is new waits */
  isCovered: boolean;
  onOpen: (lessonId: string) => void;
  onShowHearts: () => void;
  /** Opens the question for the level again */
  onAskLevel: () => void;
  onShowStreak: () => void;
}) {
  const done = place.courseDone;
  const progress = readProgress(place);
  const { current, currentUnit } = progress;
  /** Another one only if the student has chosen a region there */
  const [level, setLevel] = useState(progress.level);
  /** A unit that the student has chosen. Otherwise the map goes to the next lesson */
  const [goal, setGoal] = useState<number | null>(null);
  /** The unit in the middle of the screen */
  const [here, setHere] = useState(progress.place);
  const [isChoosing, setChoosing] = useState(false);
  const [finished] = useState(() => (seen ? done.filter((id) => !seen!.includes(id)) : []));
  const fresh = isCovered ? [] : finished;
  const list = useRef<HTMLDivElement>(null);
  const hasSnow = useNewYear();
  useBackButton(isChoosing ? () => setChoosing(false) : null);

  useEffect(() => {
    seen = done;
  }, [done]);
  const isNew = fresh.length > 0;
  useEffect(() => {
    if (!isNew) return;
    const timer = setTimeout(() => playEffect("mission"), 350);
    return () => clearTimeout(timer);
  }, [isNew]);

  // After the page's own jump to the top
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target =
        goal === null ? list.current?.querySelector("[data-next]") : list.current?.querySelector(`[data-unit="${goal}"]`);
      if (target) target.scrollIntoView({ block: goal === null ? "center" : "start", behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [level, goal]);

  // Which region is seen
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((e) => e.isIntersecting);
        if (!entry) return;
        setHere(Number((entry.target as HTMLElement).dataset.unit));
      },
      { rootMargin: "-49% 0px -49% 0px" }
    );
    list.current?.querySelectorAll("[data-unit]").forEach((unit) => observer.observe(unit));
    return () => observer.disconnect();
  }, [level]);

  const show = (index: number, unit: number | null = null) => {
    setGoal(unit);
    setLevel(index);
  };
  const region = getRegion(here);
  const levelName = LEVELS[region.level].name;
  const count = progress.ofRegion(region);
  const missions = M.missions(count.done, count.all);
  const next = LEVELS[level + 1];
  const nextUnit = next && unitsOf(level + 1)[0];

  return (
    <main className="tg-map" data-snow={hasSnow || undefined}>
      <h1 className="sr-only">{M.title}</h1>
      <div className="tg-map-bar">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onShowStreak}
            aria-label={`${S.title(place.streak)}. ${S.open}`}
            className="tg-float-card tg-press flex h-11 flex-shrink-0 items-center gap-1 rounded-full pl-2.5 pr-3 font-heading font-bold"
          >
            <Flame isLit={place.isTodayDone} className="h-6 w-6" /> {place.streak}
          </button>
          <button
            type="button"
            onClick={() => setChoosing(true)}
            aria-label={M.openMap(levelName, region.name, missions)}
            className="tg-float-card tg-press flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full pl-1.5 pr-3 text-left max-[359px]:gap-2 max-[359px]:pr-2"
          >
            <span className="tg-level !h-8 !w-8 !rounded-full text-sm font-bold">{levelName}</span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-sm font-bold leading-tight max-[359px]:text-[13px]">{region.name}</span>
              <span className="tg-hint block text-[11px] font-semibold tabular-nums leading-tight">{missions}</span>
            </span>
            <ChevronDown aria-hidden className="h-4 w-4 flex-shrink-0 max-[359px]:hidden" />
          </button>
          <button type="button" onClick={onShowHearts} className="tg-float-card tg-press flex h-11 flex-shrink-0 items-center rounded-full px-3">
            <HeartCount hearts={hearts} />
          </button>
        </div>
      </div>

      <div ref={list}>
        {unitsOf(level).map((unit) => (
          <UnitMap key={unit} index={unit} done={done} progress={progress} fresh={fresh} isNear={Math.abs(unit - here) < 2} onOpen={onOpen} />
        ))}
      </div>

      <div className="tg-map-end">
        {next && progress.stateOf(nextUnit) !== "locked" ? (
          <button type="button" onClick={() => show(level + 1, nextUnit)} className="tg-button w-full max-w-xs rounded-full py-3.5 font-heading font-bold">
            {M.nextLevel(next.name, next.title)}
          </button>
        ) : (
          <p className="max-w-xs whitespace-pre-line text-center text-sm font-semibold">
            {next ? M.nextLocked(next.name, next.title) : current ? M.endLocked : M.end}
          </p>
        )}
      </div>

      {isChoosing && (
        <RegionSheet
          progress={progress}
          here={region}
          onClose={() => setChoosing(false)}
          onAskLevel={() => {
            setChoosing(false);
            onAskLevel();
          }}
          onChoose={(chosen) => {
            setChoosing(false);
            // Goes to the next lesson if it is there
            show(chosen.level, chosen.units.includes(currentUnit) ? null : chosen.units[0]);
          }}
        />
      )}
    </main>
  );
}
