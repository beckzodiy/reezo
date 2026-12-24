"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Lock, Play, Trophy } from "lucide-react";
import { COURSE, COURSE_LESSONS, LEVELS, type Unit } from "@/lib/course";
import { HeartCount } from "./Hearts";
import Mascot from "./Mascot";
import { Header } from "./ui";
import type { HeartState } from "./types";

const WIDTH = 288; // px, fits on the smallest phones
const TOP = 44; // px down to the middle of the first lesson
const ROW = 118; // px between two lessons
const BEND = 82; // px that the road moves to the side at the middle of a unit

/** Every unit has its own: a lesson's key, its side, the sign on it, and the banner behind white text */
const COLORS = [
  { color: "#58cc02", edge: "#46a302", ink: "#0d2b00", banner: "#1b7f43" },
  { color: "#1cb0f6", edge: "#1488c0", ink: "#04263a", banner: "#1f6fd6" },
  { color: "#ff86b3", edge: "#d65c8a", ink: "#42001c", banner: "#cf3163" },
  { color: "#ffa033", edge: "#d17d17", ink: "#3b1c00", banner: "#b45309" },
  { color: "#2bcbb5", edge: "#1c9e8c", ink: "#00302a", banner: "#0f766e" },
  { color: "#ff7a70", edge: "#d3564d", ink: "#3d0400", banner: "#bf3127" },
];
const DONE = { color: "#ffc800", edge: "#d99f00", ink: "#4a3200" };
const LOCKED = { color: "var(--tg-line)", edge: "var(--tg-line-edge)", ink: "var(--tg-hint)" };

/** Every unit has a tree beside the road, which grows with each finished lesson: picture and size */
const UNIT_TREES = [["seed", 0.7], ["sprout", 0.5], ["sapling", 0.74], ["young", 0.92], ["big", 1], ["big", 1]] as const;
/** Where apples hang on it when the unit is finished, in percent from the left and the top */
const APPLES = [
  [51, 39], [41, 38], [67, 38], [73, 25], [51, 25], [57, 51], [63, 19],
  [31, 24], [34, 46], [47, 15], [58, 32], [29, 36], [77, 35], [43, 50],
];

/** The course as a winding road. Lessons open one after another. */
export default function CourseView({
  done,
  hearts,
  onOpen,
  onShowHearts,
  onBack,
}: {
  /** Ids of the finished lessons */
  done: string[];
  hearts: HeartState;
  onOpen: (lessonId: string) => void;
  onShowHearts: () => void;
  onBack: () => void;
}) {
  const current = COURSE_LESSONS.find((l) => !done.includes(l.id));
  /** Opens with the level of the next lesson, or with the last one if the course is finished */
  const [level, setLevel] = useState(() => {
    const at = LEVELS.findIndex(({ units }) => units.some((unit) => unit.lessons.some((l) => l.id === current?.id)));
    return at < 0 ? LEVELS.length - 1 : at;
  });
  const show = (i: number) => {
    setLevel(i);
    // A level with the next lesson then scrolls to it
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  return (
    <>
      <Header title="Ingliz tili kursi" onBack={onBack}>
        <button type="button" onClick={onShowHearts} className="tg-card flex h-11 items-center rounded-full px-3">
          <HeartCount hearts={hearts} />
        </button>
      </Header>
      <div
        className="tg-card sticky z-10 mx-auto mb-5 grid w-full max-w-sm grid-cols-3 rounded-full p-1"
        style={{ top: "calc(var(--tg-top) + 0.5rem)" }}
      >
        <span
          aria-hidden
          className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-tg-green transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${level * 100}%)` }}
        />
        {LEVELS.map(({ name, title }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={level === i}
            onClick={() => show(i)}
            className={`relative rounded-full py-2 text-sm font-bold leading-tight transition-colors ${level === i ? "text-tg-green-ink" : "tg-hint"}`}
          >
            {name}
            <span className="block text-[11px] font-semibold">{title}</span>
          </button>
        ))}
      </div>
      {LEVELS[level].units.map((unit) => (
        <UnitRoad key={unit.title} unit={unit} index={COURSE.indexOf(unit)} done={done} currentId={current?.id} onOpen={onOpen} isWholeCourse />
      ))}
    </>
  );
}

/** The lessons of one unit. */
export function UnitRoad({
  unit,
  index,
  done,
  currentId,
  onOpen,
  isWholeCourse,
}: {
  unit: Unit;
  index: number;
  done: string[];
  currentId?: string;
  onOpen: (lessonId: string) => void;
  /** With all units on the page, Soniya stands beside the open one, which is scrolled to */
  isWholeCourse?: boolean;
}) {
  const currentRef = useRef<HTMLLIElement>(null);
  const color = COLORS[index % COLORS.length];
  const side = index % 2 ? -1 : 1;
  const last = unit.lessons.length - 1;
  const points = unit.lessons.map((_, i) => ({
    x: Math.round(WIDTH / 2 + side * BEND * Math.sin((i / last) * Math.PI)),
    y: TOP + i * ROW,
  }));
  const isCurrent = unit.lessons.some((l) => l.id === currentId);
  const finished = unit.lessons.filter((l) => done.includes(l.id)).length;

  // After the page's own jump to the top
  useEffect(() => {
    if (!isWholeCourse) return;
    const frame = requestAnimationFrame(() =>
      currentRef.current?.scrollIntoView({ block: "center", behavior: "instant" })
    );
    return () => cancelAnimationFrame(frame);
  }, [isWholeCourse]);

  return (
    <section className="mb-6">
      <header className="mb-4 flex items-center gap-3 rounded-3xl px-5 py-4 text-white" style={{ background: color.banner }}>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold">
            {index + 1}-bo&apos;lim · {finished}/{unit.lessons.length}
          </p>
          <h2 className="font-heading text-lg font-bold leading-tight">{unit.title}</h2>
          <p className="mt-0.5 text-sm">{unit.goal}</p>
        </div>
        <span aria-hidden className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white/20 text-3xl">
          {unit.emoji}
        </span>
      </header>

      <ol className="relative mx-auto" style={{ width: WIDTH, height: TOP + last * ROW + 74 }}>
        <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" fill="none" strokeLinecap="round">
          {points.slice(1).map((to, i) => {
            const from = points[i];
            const d = `M${from.x} ${from.y}C${from.x} ${from.y + ROW / 2} ${to.x} ${to.y - ROW / 2} ${to.x} ${to.y}`;
            const isWalked = done.includes(unit.lessons[i].id);
            return (
              <g key={i}>
                <path d={d} stroke="var(--tg-soft)" strokeWidth={34} />
                <path d={d} stroke={isWalked ? DONE.color : "var(--tg-line-edge)"} strokeWidth={5} strokeDasharray="1 14" />
              </g>
            );
          })}
        </svg>

        {/* In the hollow of the bend */}
        <li
          aria-hidden
          className="absolute"
          style={{ top: TOP + (last / 2) * ROW - 72, [side > 0 ? "left" : "right"]: 6 }}
        >
          {isWholeCourse && isCurrent ? (
            <Mascot mood="hello" className="w-28" />
          ) : (
            <UnitTree finished={finished} isDone={finished === unit.lessons.length} />
          )}
        </li>

        {unit.lessons.map((lesson, i) => {
          const isDone = done.includes(lesson.id);
          const isNext = lesson.id === currentId;
          const isLocked = !isDone && !isNext;
          const key = isDone ? DONE : isLocked ? LOCKED : color;
          const Icon = lesson.isReview ? Trophy : isDone ? Check : isLocked ? Lock : Play;
          return (
            <li
              key={lesson.id}
              ref={isNext ? currentRef : undefined}
              className="absolute w-32 -translate-x-1/2"
              style={{ left: points[i].x, top: points[i].y - 34 }}
            >
              <button
                type="button"
                disabled={isLocked}
                onClick={() => onOpen(lesson.id)}
                data-vibrate="press"
                className="flex w-full flex-col items-center gap-1.5"
              >
                <span
                  className={`tg-key ${isNext ? "tg-key-next" : ""}`}
                  style={{ "--color": key.color, "--edge": key.edge, color: key.ink } as CSSProperties}
                >
                  <span>
                    <Icon className="h-7 w-7" strokeWidth={3} fill={Icon === Play ? "currentColor" : "none"} />
                  </span>
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold leading-tight ${
                    isNext ? "bg-tg-text text-tg-page" : `bg-tg-page ${isLocked ? "tg-hint" : ""}`
                  }`}
                >
                  {lesson.title}
                </span>
                <span className="sr-only">{isDone ? "Yakunlangan" : isLocked ? "Qulflangan" : "Boshlash"}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function UnitTree({ finished, isDone }: { finished: number; isDone: boolean }) {
  const [picture, size] = UNIT_TREES[Math.min(finished, UNIT_TREES.length - 1)];
  return (
    <div className="tg-tree aspect-square w-32" style={{ transform: `scale(${size})` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/tg/tree/${picture}.svg`} alt="" className="h-full w-full" />
      {isDone &&
        APPLES.map(([left, top], i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src="/tg/tree/apple.svg" alt="" className="absolute w-[8.5%]" style={{ left: `${left - 4}%`, top: `${top - 4}%` }} />
        ))}
    </div>
  );
}
