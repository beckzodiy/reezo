"use client";

import { ChevronRight, Lock } from "lucide-react";
import Avatar from "@/components/Avatar";
import { MAX_HEARTS } from "@/lib/hearts";
import { splitName, type MyProfile } from "@/lib/profile";
import { EXAM, SKILLS, type Skill } from "@/lib/skills";
import { tashkentHour } from "@/lib/time";
import Bubble from "./bota/Bubble";
import { countKnown } from "./cards/memory";
import DuelCard from "./duel/DuelCard";
import { countScenes } from "./film/memory";
import { HeartCount } from "./Hearts";
import DayCard from "./home/DayCard";
import { greet } from "./home/greeting";
import SectionCard, { type Accent } from "./home/SectionCard";
import { H } from "./home/texts";
import WeekCard from "./home/WeekCard";
import { formatXp, getNextLesson, isNewcomer } from "./progress";
import { SKILL_TEXTS } from "./skills/texts";
import { getSkillPicture } from "./smallPicture";
import type { GameState, HeartState, TgLesson, View } from "./types";
import { Art } from "./ui";
import { useTheme } from "./useTheme";
import "./home/home.css";

/** Everything to learn with besides the lessons on the map, and under it how the student is getting on */
export default function ExercisesView({
  me,
  game,
  hearts,
  lessons,
  onPractice,
  onBonus,
  onChannel,
  onShowGoal,
  onShowStreak,
  onShowHearts,
  onShowStory,
  onNavigate,
}: {
  me: MyProfile;
  game: GameState;
  hearts: HeartState;
  lessons: TgLesson[];
  /** Starts a session with old mistakes */
  onPractice: () => void;
  onBonus: () => Promise<void>;
  /** Returns whether the student is in the open channel. Throws with a message for the student */
  onChannel: () => Promise<boolean>;
  onShowGoal: () => void;
  onShowStreak: () => void;
  onShowHearts: () => void;
  onShowStory: () => void;
  onNavigate: (view: View) => void;
}) {
  const { inCourse, video } = getNextLesson(game, lessons);
  const hasDuel = game.duels.duel !== null || game.duels.calls.length > 0;
  const duel = <DuelCard me={me} duels={game.duels} onOpen={() => onNavigate("duel")} />;
  const greeting = greet(game, splitName(me.name).first, me.goal, !!(inCourse ?? video), tashkentHour());
  const isDark = useTheme() === "dark";

  const skill = (id: Skill, accent: Accent) => {
    const done = game.exercisesDone.filter((exercise) => exercise.startsWith(`${id}-`)).length;
    return { view: id, picture: getSkillPicture(id), accent, title: SKILL_TEXTS[id].title, text: SKILL_TEXTS[id].subtitle, done, all: SKILLS[id] };
  };
  const sections = [
    skill("reading", "blue"),
    skill("listening", "main"),
    skill("speaking", "red"),
    { view: EXAM, picture: EXAM, accent: "gold", title: SKILL_TEXTS.exam.title, text: SKILL_TEXTS.exam.subtitle },
    { view: "cards", picture: "flashcards", accent: "green", ...H.cards, ...countKnown() },
    { view: "film", picture: "film", accent: "clay", ...H.film, ...countScenes(game.scores) },
  ] as const;

  return (
    <>
      <div aria-hidden className="tg-city">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/map/home${isDark ? "-night" : ""}.webp`} alt="" />
      </div>

      <header className="mb-3 flex items-center justify-between">
        <button type="button" onClick={() => onNavigate("profile")} aria-label={H.profile} className="tg-float-card rounded-full p-0.5">
          <Avatar name={me.name} photoUrl={me.photoUrl} className="h-10 w-10 text-lg" />
        </button>
        <h1 className="tg-wordmark">QOODUQ</h1>
        <button type="button" onClick={onShowHearts} className="tg-float-card flex h-11 items-center rounded-full px-3.5 text-lg">
          <HeartCount hearts={hearts} />
        </button>
      </header>

      <Bubble move={greeting.move}>{greeting.text}</Bubble>

      {hasDuel && <div className="mt-4">{duel}</div>}
      <ul className="mb-8 mt-4 grid grid-cols-2 gap-3">
        {sections.map(({ view, ...section }) => (
          <li key={view}>
            <SectionCard {...section} onClick={() => onNavigate(view)} />
          </li>
        ))}
      </ul>

      <section className="mb-8">
        <h2 className="mb-3 font-heading text-lg font-bold">{H.more}</h2>
        <div className="tg-card divide-y divide-tg-line rounded-3xl px-3.5">
          {game.mistakes.length > 0 && (
            <Row
              picture="mistakes"
              title={H.mistakes.title}
              text={H.mistakes.text(game.mistakes.length)}
              note={hearts.left < MAX_HEARTS ? H.mistakes.heart.label : game.mistakesXp > 0 ? `+${game.mistakesXp} XP` : undefined}
              onClick={onPractice}
            />
          )}
          <Row
            picture="writing"
            title={SKILL_TEXTS.writing.title}
            text={`${SKILL_TEXTS.writing.subtitle} · ${game.exercisesDone.filter((id) => id.startsWith("writing-")).length}/${SKILLS.writing}`}
            onClick={() => onNavigate("writing")}
          />
          <Row
            picture="video"
            title={H.videoTitle}
            text={H.videos.text}
            badge={game.premiumUntil ? undefined : H.videos.premium}
            onClick={() => onNavigate(game.premiumUntil ? "lessons" : "premium")}
          />
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-heading text-lg font-bold">{H.day}</h2>
        <DayCard
          game={game}
          goal={me.goal}
          onGoal={onShowGoal}
          onStreak={onShowStreak}
          onBonus={onBonus}
          onChannel={onChannel}
          onPost={onShowStory}
        />
      </section>

      <WeekCard thisWeek={game.thisWeek} lastWeek={game.lastWeek}>
        <Row picture="xp" title={H.total(formatXp(game.xp))} text={H.rating} onClick={() => onNavigate("rating")} />
      </WeekCard>

      {!hasDuel && !isNewcomer(game) && <div className="mt-3">{duel}</div>}
      <div className="tg-card mt-3 rounded-3xl px-3.5">
        <Row picture="gift" title={H.invite.title} text={H.invite.text} onClick={() => onNavigate("invite")} />
      </div>
    </>
  );
}

const Row = ({
  picture,
  title,
  text,
  note,
  badge,
  onClick,
}: {
  picture: string;
  title: string;
  text: string;
  /** What it gives */
  note?: string;
  /** What it takes */
  badge?: string;
  onClick: () => void;
}) => (
  <button type="button" onClick={onClick} className="flex w-full items-center gap-3 py-3 text-left">
    <Art name={picture} className="h-12 w-12 flex-shrink-0" />
    <span className="min-w-0 flex-1 leading-tight">
      <span className="block font-heading font-bold">{title}</span>
      <span className="tg-hint mt-0.5 block text-xs">{text}</span>
    </span>
    {badge && (
      <span className="flex flex-shrink-0 items-center gap-1 rounded-full bg-tg-gold-tint px-2.5 py-1 text-xs font-bold text-tg-gold-text">
        <Lock aria-hidden className="h-3 w-3" strokeWidth={2.5} /> {badge}
      </span>
    )}
    {note && <span className="flex-shrink-0 text-sm font-bold text-tg-green-text">{note}</span>}
    <ChevronRight aria-hidden className="tg-hint h-5 w-5 flex-shrink-0" />
  </button>
);
