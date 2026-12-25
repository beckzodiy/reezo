import { useState, type CSSProperties } from "react";
import { MapPin } from "lucide-react";
import { COURSE } from "@/lib/course";
import Bota from "../bota/Bota";
import { useTheme } from "../garden/useTheme";
import { getRegion, getSight, getTile, roadAt, sideOf, stopsOf, type CourseProgress } from "./places";
import { M } from "./texts";

/** Between two lessons a few small tiles lead on. How far below a lesson they lie, in percent of the picture */
const STUDS = [10.4, 12.6];
/** Bo'ta stands beside the open lesson, this far to the inside of the bend. At the first one the name of the unit is there */
const BOTA_AWAY = 26;
const BOTA_AWAY_FIRST = -22;

/** One unit: a part of the country with a landmark, and its lessons on the road */
export default function UnitMap({
  index,
  done,
  progress,
  fresh,
  isNear,
  onOpen,
}: {
  /** Number of the unit in the whole course, from 0 */
  index: number;
  done: string[];
  progress: CourseProgress;
  /** Lessons that have been finished since the map was last seen */
  fresh: string[];
  /** Its picture is needed at once */
  isNear: boolean;
  onOpen: (lessonId: string) => void;
}) {
  const isDark = useTheme() === "dark";
  const [isLoaded, setLoaded] = useState(false);
  const unit = COURSE[index];
  const state = progress.stateOf(index);
  const side = sideOf(index);
  const inside = side > 0 ? "left" : "right";
  const points = stopsOf(index);
  const sight = getSight(index);
  const wasLocked = index > 0 && progress.stateOf(index - 1) === "locked";
  const nextAt = unit.lessons.indexOf(progress.current!);
  // The name of the landmark makes room for Bo'ta
  const nameAt = sight.at + 13;
  const botaAt = points[nextAt]?.y;
  const isHidden = botaAt !== undefined && nameAt > botaAt - 14 && nameAt < botaAt + 8;

  return (
    <section
      data-unit={index}
      aria-labelledby={`unit-${index}`}
      className="tg-map-unit"
      data-region={getRegion(index).key}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={String(isDark)}
        src={`/map/${index + 1}${isDark ? "-night" : ""}.webp`}
        alt=""
        loading={isNear ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`tg-map-picture ${isLoaded ? "" : "opacity-0"}`}
      />
      {state === "locked" && <div aria-hidden className="tg-mist" data-begins={!wasLocked || undefined} />}

      <header className="tg-map-sign" style={{ [inside]: "3%" }}>
        <p className="text-[11px] font-bold text-tg-main-text">
          {M.unit(index + 1)} · {M.count(progress.countDone(index), unit.lessons.length)}
        </p>
        <h2 id={`unit-${index}`} className="font-heading text-[15px] font-bold leading-tight">
          {unit.title} <span aria-hidden>{unit.emoji}</span>
        </h2>
        <p className="tg-hint mt-0.5 text-[11px] leading-tight">{unit.goal}</p>
      </header>
      <p className="tg-map-sight" style={{ top: `${isHidden ? botaAt + 8.5 : nameAt}%`, [inside]: "4%" }}>
        <MapPin aria-hidden className="h-3 w-3 flex-shrink-0" strokeWidth={2.5} /> {sight.name}
      </p>

      {/* The way that has been walked */}
      {unit.lessons.map(({ id }, i) =>
        STUDS.map((down, k) => {
          const y = points[i].y + down;
          if (y > 99) return null;
          return (
            <i
              key={`${id}-${k}`}
              aria-hidden
              className="tg-stud"
              data-walked={done.includes(id) || undefined}
              data-fresh={fresh.includes(id) || undefined}
              style={{ left: `${roadAt(index, y / 100)}%`, top: `${y}%`, "--turn": k } as CSSProperties}
            />
          );
        })
      )}

      <ol>
        {unit.lessons.map((lesson, i) => {
          const isDone = done.includes(lesson.id);
          const isNext = lesson.id === progress.current?.id;
          const state = isDone ? "done" : isNext ? "next" : "locked";
          return (
            <li key={lesson.id} data-next={isNext || undefined} className="absolute" style={{ left: `${points[i].x}%`, top: `${points[i].y}%` }}>
              <button
                type="button"
                disabled={state === "locked"}
                onClick={() => onOpen(lesson.id)}
                data-vibrate="press"
                data-state={state}
                data-fresh={fresh.includes(lesson.id) || undefined}
                data-opens={(isNext && fresh.length > 0) || undefined}
                className="tg-stop"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={getTile(state, lesson.isReview)} alt="" />
                <span className="tg-stop-name">{lesson.title}</span>
                <span className="sr-only">{M.states[state]}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {nextAt >= 0 && (
        <div
          aria-hidden
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-[62%]"
          style={{ left: `${points[nextAt].x - side * (nextAt ? BOTA_AWAY : BOTA_AWAY_FIRST)}%`, top: `${points[nextAt].y}%` }}
        >
          <Bota move="hello" className="w-[5.5rem]" />
        </div>
      )}
    </section>
  );
}
