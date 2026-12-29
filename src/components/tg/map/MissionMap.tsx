"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { LEVELS } from "@/lib/course";
import { playEffect } from "@/lib/sound";
import { useBackButton } from "@/lib/telegramWebApp";
import { HeartCount } from "../Hearts";
import { Flame, TaskButton } from "../home/DayCard";
import { H, S } from "../home/texts";
import { useNewYear } from "../newyear/useNewYear";
import { isNewcomer } from "../progress";
import type { GameState, HeartState } from "../types";
import { Art } from "../ui";
import RegionSheet from "./RegionSheet";
import UnitMap from "./UnitMap";
import { getRegion, readProgress, unitsOf } from "./places";
import { M } from "./texts";
import "./map.css";

/** The lessons that were done when the map was open for the last time, so that a new one can be celebrated */
let seen: string[] | null = null;

/**
 * The first page: the lessons of the student's level on a journey through Uzbekistan and the world. It only shows the course:
 * which lessons are open is decided there. Nobody has to look for the own level, because the app has asked for it.
 */
export default function MissionMap({
  game,
  hearts,
  isCovered,
  onOpen,
  onShowHearts,
  onShowStreak,
  onBonus,
  onAskLevel,
}: {
  game: GameState;
  hearts: HeartState;
  /** Something lies over the map, so what is new waits */
  isCovered: boolean;
  onOpen: (lessonId: string) => void;
  onShowHearts: () => void;
  onShowStreak: () => void;
  /** Collects the bonus of the day */
  onBonus: () => Promise<void>;
  /** Opens the question for the level again */
  onAskLevel: () => void;
}) {
  const done = game.courseDone;
  const progress = readProgress(game);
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
            aria-label={`${S.title(game.streak)}. ${S.open}`}
            className="tg-float-card tg-press flex h-11 flex-shrink-0 items-center gap-1 rounded-full pl-2.5 pr-3 font-heading font-bold tabular-nums"
          >
            <Flame isLit={game.isTodayDone} className="h-6 w-6" /> {game.streak}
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
        {/* A present for coming back. Whoever is new gets the first lesson before it. Nothing moves when it is gone */}
        {!game.bonusClaimed && !isNewcomer(game) && (
          <div className="absolute inset-x-0 top-full mt-2 flex justify-center">
            <TaskButton
              label={
                <>
                  <Art name="gift" className="-ml-1 h-7 w-7" /> {H.bonus.button(game.bonusXp)}
                </>
              }
              className="whitespace-nowrap !rounded-full !px-5"
              onClick={onBonus}
            />
          </div>
        )}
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
