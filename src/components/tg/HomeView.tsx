"use client";

import { useEffect } from "react";
import { ChevronRight } from "lucide-react";
import Avatar from "@/components/Avatar";
import { COURSE } from "@/lib/course";
import { splitName, type MyProfile } from "@/lib/profile";
import { vibrate } from "@/lib/telegramWebApp";
import { tashkentHour } from "@/lib/time";
import { XP } from "@/lib/xp";
import { UnitRoad } from "./CourseView";
import { HeartCount } from "./Hearts";
import DayCard, { Flame } from "./home/DayCard";
import { greet } from "./home/greeting";
import { H } from "./home/texts";
import WeekCard from "./home/WeekCard";
import { formatXp, getNextLesson } from "./progress";
import Soniya from "./Soniya";
import { Art } from "./ui";
import type { GameState, HeartState, TgLesson, View } from "./types";

const COMING_SOON = [
  { picture: "reading", title: "Reading", subtitle: "Matnlar" },
  { picture: "listening", title: "Listening", subtitle: "Audio" },
  { picture: "writing", title: "Writing", subtitle: "Essay" },
  { picture: "speaking", title: "Speaking", subtitle: "Gapirish" },
  { picture: "exam", title: "Mock Exam", subtitle: "To'liq sinov" },
];

/** Only once until the app is opened again */
let hasWarned = false;

/** The last unit in which something is still open */
const findUnit = (lessonId?: string) => {
  const index = COURSE.findIndex((unit) => unit.lessons.some((l) => l.id === lessonId));
  return index === -1 ? COURSE.length - 1 : index;
};

export default function HomeView({
  me,
  game,
  hearts,
  lessons,
  onStudy,
  onOpenLesson,
  onPractice,
  onBonus,
  onShowGoal,
  onShowStreak,
  onShowHearts,
  onShowChest,
  onNavigate,
}: {
  me: MyProfile;
  game: GameState;
  hearts: HeartState;
  lessons: TgLesson[];
  /** Opens the next lesson */
  onStudy: () => void;
  /** Opens a lesson of the course */
  onOpenLesson: (id: string) => void;
  /** Starts a session with old mistakes */
  onPractice: () => void;
  onBonus: () => Promise<void>;
  onShowGoal: () => void;
  onShowStreak: () => void;
  onShowHearts: () => void;
  onShowChest: () => void;
  onNavigate: (view: View) => void;
}) {
  const { inCourse, video } = getNextLesson(game, lessons);
  const next = inCourse ?? video;
  const unit = findUnit(inCourse?.id);
  const greeting = greet(game, splitName(me.name).first, me.goal, !!next, tashkentHour());
  const tile = "tg-card flex flex-col items-center rounded-2xl px-1 pb-3 pt-4 text-center";
  const stat = "flex h-11 items-center gap-1 rounded-full px-1 font-heading font-bold";

  // When she is worried about the streak
  const isWorried = greeting.line === "streak" && !game.wasSaved;
  useEffect(() => {
    if (!isWorried || hasWarned) return;
    hasWarned = true;
    vibrate("warning");
  }, [isWorried]);

  return (
    <>
      <header className="mb-3 flex items-center justify-between">
        <h1 className="sr-only">QOODUQ</h1>
        <button type="button" onClick={() => onNavigate("profile")} aria-label={H.profile} className="rounded-full">
          <Avatar name={me.name} photoUrl={me.photoUrl} className="h-11 w-11 text-lg" />
        </button>
        <button type="button" onClick={onShowStreak} aria-label={H.streakOf(game.streak)} className={stat}>
          <Flame isLit={game.isTodayDone} className="h-7 w-7" /> {game.streak}
        </button>
        <button type="button" onClick={() => onNavigate("rating")} aria-label={H.xpOf(game.xp)} className={stat}>
          <Art name="gem" className="h-7 w-7" /> {formatXp(game.xp)}
        </button>
        <button type="button" onClick={onShowHearts} className={stat}>
          <HeartCount hearts={hearts} />
        </button>
      </header>

      <section className="tg-card mb-4 rounded-3xl p-4">
        <Soniya mood={greeting.mood} line={greeting.line}>
          {greeting.text}
        </Soniya>
        {next && (
          <p className="mt-4 px-1 leading-tight">
            <span className="tg-hint block text-sm font-semibold">
              {H.next} · {inCourse ? H.unit(unit + 1) : H.video}
            </span>
            <span className="line-clamp-2 font-heading text-xl font-bold">{next.title}</span>
          </p>
        )}
        <button
          type="button"
          onClick={onStudy}
          data-vibrate="press"
          className="tg-button mt-4 flex w-full items-center justify-center gap-2 rounded-full py-4 font-heading text-lg font-bold"
        >
          {next ? (game.results.lessons ? H.go : H.start) : H.repeat}
          {next && <span className="text-sm">+{XP.course} XP</span>}
        </button>
      </section>

      <DayCard
        game={game}
        goal={me.goal}
        onGoal={onShowGoal}
        onStreak={onShowStreak}
        onBonus={onBonus}
        onChest={onShowChest}
        onTree={() => onNavigate("tree")}
      />

      <div className="mb-7">
        <UnitRoad unit={COURSE[unit]} index={unit} done={game.courseDone} currentId={inCourse?.id} onOpen={onOpenLesson} />
        <button
          type="button"
          onClick={() => onNavigate("course")}
          className="flex w-full items-center justify-center gap-1 rounded-full border-2 border-tg-line py-3 font-heading font-bold"
        >
          {H.course} <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <section className="mb-7">
        <h2 className="mb-3 font-heading text-lg font-bold">{H.exercises}</h2>
        {game.mistakes.length > 0 && (
          <button
            type="button"
            onClick={onPractice}
            data-vibrate="press"
            className="tg-card tg-press mb-4 flex w-full items-center gap-3 rounded-2xl p-3 text-left"
          >
            <Art name="mistakes" className="h-12 w-12 flex-shrink-0" />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block font-heading font-bold">{H.mistakes.title}</span>
              <span className="tg-hint mt-0.5 block text-xs">{H.mistakes.text(game.mistakes.length)}</span>
            </span>
            {game.mistakesXp > 0 && (
              <span className="flex-shrink-0 text-sm font-bold text-tg-green-text">+{game.mistakesXp} XP</span>
            )}
          </button>
        )}
        <div className="grid grid-cols-3 gap-3">
          <button type="button" onClick={() => onNavigate("lessons")} className={`${tile} tg-press`}>
            <Art name="video" className="h-12 w-12" />
            <span className="mt-2 text-sm font-bold">Video</span>
            <span className="tg-hint text-xs">{lessons.length} ta dars</span>
          </button>
          {COMING_SOON.map((item) => (
            <div key={item.title} className={`${tile} relative`}>
              <Art name={item.picture} className="h-12 w-12" />
              <span className="mt-2 text-sm font-bold">{item.title}</span>
              <span className="tg-hint text-xs">{item.subtitle}</span>
              <span className="absolute -top-2.5 rounded-full bg-tg-gold px-2 py-0.5 text-[10px] font-bold text-tg-gold-ink">
                {H.soon}
              </span>
            </div>
          ))}
        </div>
      </section>

      <WeekCard thisWeek={game.thisWeek} lastWeek={game.lastWeek} />
    </>
  );
}
