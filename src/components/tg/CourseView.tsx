"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Check, Lock, Play, Trophy } from "lucide-react";
import { COURSE, COURSE_LESSONS, type Unit } from "@/lib/course";
import Mascot from "./Mascot";
import { Art, Header } from "./ui";

const WIDTH = 288; // px, fits on the smallest phones
const TOP = 44; // px down to the middle of the first lesson
const ROW = 118; // px between two lessons
const BEND = 82; // px that the road moves to the side at the middle of a unit

// "key" is a lesson that can be opened: light, dark and side. "banner" lies behind white text.
const COLORS = [
  { key: ["#b295ff", "#6a3cf0", "#4420b8"], banner: "#7443f6, #4f28c9" },
  { key: ["#ff9db5", "#f0467a", "#a81f49"], banner: "#cf3163, #a11f48" },
  { key: ["#8fe37a", "#23a052", "#146b35"], banner: "#1b7f43, #11582d" },
  { key: ["#ffc46b", "#e8801a", "#a5540a"], banner: "#a85a08, #7a3f04" },
  { key: ["#7fd9ff", "#2f86f2", "#1a57b0"], banner: "#1f6fd6, #174fa0" },
];
const DONE = ["#ffe796", "#f7a325", "#b8690a"];
const LOCKED = ["#39417f", "#2b3270", "#1b2154"];

/** The course as a winding road. Lessons open one after another. */
export default function CourseView({
  done,
  onOpen,
  onBack,
}: {
  /** Ids of the finished lessons */
  done: string[];
  onOpen: (lessonId: string) => void;
  onBack: () => void;
}) {
  const current = COURSE_LESSONS.find((l) => !done.includes(l.id));
  return (
    <>
      <Header title="Ingliz tili kursi" onBack={onBack} />
      {COURSE.map((unit, i) => (
        <UnitRoad key={unit.title} unit={unit} index={i} done={done} currentId={current?.id} onOpen={onOpen} />
      ))}
    </>
  );
}

function UnitRoad({
  unit,
  index,
  done,
  currentId,
  onOpen,
}: {
  unit: Unit;
  index: number;
  done: string[];
  currentId?: string;
  onOpen: (lessonId: string) => void;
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
    const frame = requestAnimationFrame(() =>
      currentRef.current?.scrollIntoView({ block: "center", behavior: "instant" })
    );
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section className="mb-6">
      <header
        className="mb-4 flex items-center gap-3 rounded-3xl px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
        style={{ background: `linear-gradient(135deg, ${color.banner})` }}
      >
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
                <path d={d} stroke="#2a3480" strokeWidth={34} />
                <path d={d} stroke={isWalked ? "#ffd76a" : "#8f9ae0"} strokeWidth={5} strokeDasharray="1 14" />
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
          {isCurrent ? (
            <Mascot mood="hello" className="w-28" />
          ) : (
            <Art name={`tree${(index % 6) + 1}`} className={`w-32 ${finished ? "" : "opacity-40 grayscale"}`} />
          )}
        </li>

        {unit.lessons.map((lesson, i) => {
          const isDone = done.includes(lesson.id);
          const isNext = lesson.id === currentId;
          const isLocked = !isDone && !isNext;
          const [light, dark, edge] = isDone ? DONE : isLocked ? LOCKED : color.key;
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
                className="flex w-full flex-col items-center gap-1.5"
              >
                <span
                  className={`tg-key ${isNext ? "tg-key-next" : ""}`}
                  style={{ "--light": light, "--dark": dark, "--edge": edge } as CSSProperties}
                >
                  <span className={isDone ? "text-[#6b3d00]" : isLocked ? "text-[#a3acec]" : "text-white"}>
                    <Icon className="h-7 w-7" strokeWidth={3} fill={Icon === Play ? "currentColor" : "none"} />
                  </span>
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold leading-tight ${
                    isNext ? "bg-white text-[#2a1b5e]" : isLocked ? "bg-[#0a1040]/80 text-[#a3acec]" : "bg-[#0a1040]/80"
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
