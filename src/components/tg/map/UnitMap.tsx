import { useState, type CSSProperties } from "react";
import { MapPin } from "lucide-react";
import { COURSE } from "@/lib/course";
import Bota from "../bota/Bota";
import { useTheme } from "../garden/useTheme";
import { useNewYear } from "../newyear/useNewYear";
import Train from "./Train";
import { getPicture, getRegion, getSight, getTile, roadAt, sideOf, sightSideOf, stopsOf, type CourseProgress } from "./places";
import { M } from "./texts";

/** Between two lessons a few small tiles lead on. How far below a lesson they lie, in percent of the picture */
const STUDS = [10.4, 12.6];
/** How far below the next lesson the clouds begin, in percent of the picture */
const CLEAR = 9;
const BOTA_AWAY = 26;
const BOTA_CLOSE = 22;
/**
 * How far to the right of the next lesson Bo'ta stands: on the inside of the bend, but not at the first lesson, because the
 * name of the unit is there. Where the road bends to both sides, it stands on the side without the landmark.
 */
function botaBeside(unit: number, lesson: number): number {
  const side = sideOf(unit);
  if (side) return side * (lesson ? -BOTA_AWAY : BOTA_CLOSE);
  if (lesson < 2) return BOTA_CLOSE;
  return sightSideOf(unit) < 0 ? BOTA_AWAY : lesson === 2 ? -BOTA_AWAY : -BOTA_CLOSE;
}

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
  const hasSnow = useNewYear();
  const picture = getPicture(index, isDark, hasSnow);
  const [isLoaded, setLoaded] = useState(false);
  const unit = COURSE[index];
  const side = sideOf(index);
  const sightSide = sightSideOf(index);
  const points = stopsOf(index);
  const sight = getSight(index);
  const nextAt = unit.lessons.indexOf(progress.current!);
  const isAhead = (number: number) => COURSE[number].lessons.some((lesson) => progress.stateOfLesson(lesson) === "locked");
  /** Where the clouds begin: behind the next lesson, or where the unit does. Null if those of the unit before go on */
  const cloudsFrom = nextAt >= 0 ? points[nextAt].y + CLEAR : index > 0 && isAhead(index - 1) ? null : 0;
  // The name of the landmark makes room for Bo'ta
  const nameAt = sight.at + 13;
  const botaAt = points[nextAt]?.y;
  const isHidden = side !== 0 && botaAt !== undefined && nameAt > botaAt - 14 && nameAt < botaAt + 8;

  return (
    <section
      data-unit={index}
      aria-labelledby={`unit-${index}`}
      className="tg-map-unit"
      data-region={getRegion(index).key}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={picture}
        src={picture}
        alt=""
        loading={isNear ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`tg-map-picture ${isLoaded ? "" : "opacity-0"}`}
      />
      {isLoaded && <Train unit={unit.number} isDark={isDark} />}
      {isAhead(index) && (
        <div
          aria-hidden
          className="tg-mist"
          data-turned={index % 2 > 0 || undefined}
          data-begins={cloudsFrom !== null || undefined}
          style={{ "--from": `${cloudsFrom}%` } as CSSProperties}
        />
      )}

      <header className="tg-map-sign" style={{ [side < 0 ? "right" : "left"]: "3%" }}>
        <p className="text-[11px] font-bold text-tg-main-text">
          {M.unit(index + 1)} · {M.count(progress.countDone(index), unit.lessons.length)}
          {progress.isNew(index) && <span className="tg-map-new">{M.isNew}</span>}
        </p>
        <h2 id={`unit-${index}`} className="font-heading text-[15px] font-bold leading-tight">
          {unit.title} <span aria-hidden>{unit.emoji}</span>
        </h2>
        <p className="tg-hint mt-0.5 text-[11px] leading-tight">{unit.goal}</p>
      </header>
      {/* Where the road bends to both sides, there is less room beside it, so the name may need two lines */}
      <p
        className="tg-map-sight"
        style={{
          top: `${isHidden ? botaAt + 8.5 : nameAt}%`,
          [sightSide < 0 ? "left" : "right"]: "4%",
          maxWidth: side ? "52%" : sightSide < 0 ? "33%" : "42%",
        }}
      >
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
          const state = progress.stateOfLesson(lesson);
          const isNext = state === "next";
          return (
            <li key={lesson.id} data-next={isNext || undefined} className="absolute" style={{ left: `${points[i].x}%`, top: `${points[i].y}%` }}>
              <button
                type="button"
                disabled={state === "locked"}
                onClick={() => onOpen(lesson.id)}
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
          style={{ left: `${points[nextAt].x + botaBeside(index, nextAt)}%`, top: `${points[nextAt].y}%` }}
        >
          <Bota move="hello" className="w-[5.5rem]" />
        </div>
      )}
    </section>
  );
}
