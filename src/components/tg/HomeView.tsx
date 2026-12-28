"use client";

import { ChevronRight, Lock, MapPin } from "lucide-react";
import Avatar from "@/components/Avatar";
import { LEVELS } from "@/lib/course";
import { splitName, type MyProfile } from "@/lib/profile";
import { EXAM, SKILLS, type Skill } from "@/lib/skills";
import { tashkentHour } from "@/lib/time";
import { XP } from "@/lib/xp";
import Bubble from "./bota/Bubble";
import { countKnown } from "./cards/memory";
import ClassCard from "./class/ClassCard";
import DuelCard from "./duel/DuelCard";
import { countScenes } from "./film/memory";
import { useTheme } from "./garden/useTheme";
import { HeartCount } from "./Hearts";
import DayCard, { TaskButton } from "./home/DayCard";
import { greet } from "./home/greeting";
import SectionCard, { type Accent } from "./home/SectionCard";
import { H } from "./home/texts";
import WeekCard from "./home/WeekCard";
import { getPicture, getRegion, getSight, readProgress } from "./map/places";
import { useNewYear } from "./newyear/useNewYear";
import { formatXp, getNextLesson, isNewcomer } from "./progress";
import { SKILL_TEXTS } from "./skills/texts";
import { getSkillPicture } from "./smallPicture";
import { Art, Bar } from "./ui";
import type { GameState, HeartState, TgLesson, View } from "./types";
import "./home/home.css";

/** The main menu: first the seven ways to learn, and under them how it goes */
export default function HomeView({
  me,
  game,
  hearts,
  lessons,
  onStudy,
  onPractice,
  onBonus,
  onChannel,
  onShowGoal,
  onShowStreak,
  onShowHearts,
  onShowChest,
  onShowStory,
  onNavigate,
}: {
  me: MyProfile;
  game: GameState;
  hearts: HeartState;
  lessons: TgLesson[];
  /** Opens the next lesson */
  onStudy: () => void;
  /** Starts a session with old mistakes */
  onPractice: () => void;
  onBonus: () => Promise<void>;
  /** Returns whether the student is in the open channel. Throws with a message for the student */
  onChannel: () => Promise<boolean>;
  onShowGoal: () => void;
  onShowStreak: () => void;
  onShowHearts: () => void;
  onShowChest: () => void;
  onShowStory: () => void;
  onNavigate: (view: View) => void;
}) {
  const { inCourse, video } = getNextLesson(game, lessons);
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

      <Bubble move={greeting.move}>
        {greeting.text}
        {/* A present for coming back. Whoever is new gets the first lesson before it */}
        {!game.bonusClaimed && !isNewcomer(game) && (
          <TaskButton
            label={
              <>
                <Art name="gift" className="-ml-1 h-7 w-7 max-[359px]:hidden" /> {H.bonus.button(game.bonusXp)}
              </>
            }
            className="mt-2.5 w-full whitespace-nowrap"
            onClick={onBonus}
          />
        )}
      </Bubble>

      <Missions game={game} next={inCourse ?? video} isDark={isDark} onStudy={onStudy} onOpen={() => onNavigate("course")} />
      {(!isNewcomer(game) || game.duels.duel || game.duels.calls.length > 0) && (
        <DuelCard me={me} duels={game.duels} onOpen={() => onNavigate("duel")} />
      )}
      {(!isNewcomer(game) || game.myClass) && <ClassCard myClass={game.myClass} onOpen={() => onNavigate("class")} />}
      <ul className="mb-8 mt-3 grid grid-cols-2 gap-3">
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
              note={game.mistakesXp > 0 ? `+${game.mistakesXp} XP` : undefined}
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
          onChest={onShowChest}
          onTree={() => onNavigate("tree")}
          onPost={onShowStory}
        />
      </section>

      <WeekCard thisWeek={game.thisWeek} lastWeek={game.lastWeek}>
        <Row picture="xp" title={H.total(formatXp(game.xp))} text={H.rating} onClick={() => onNavigate("rating")} />
      </WeekCard>

      <div className="tg-card mt-3 rounded-3xl px-3.5">
        <Row picture="gift" title={H.invite.title} text={H.invite.text} onClick={() => onNavigate("invite")} />
      </div>
    </>
  );
}

/** Leads to the map, or straight into the next lesson */
function Missions({
  game,
  next,
  isDark,
  onStudy,
  onOpen,
}: {
  game: GameState;
  next: { title: string } | undefined;
  isDark: boolean;
  onStudy: () => void;
  onOpen: () => void;
}) {
  // The map opens at the same place, so that its picture is not loaded twice
  const { place: unit, level, current, ofLevel } = readProgress(game);
  const { done, all } = ofLevel(level);
  const sight = getSight(unit);
  const hasSnow = useNewYear();
  return (
    <section className="tg-missions tg-card">
      <button type="button" onClick={onOpen} className="tg-press block w-full text-left">
        <span className="tg-missions-view">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={getPicture(unit, isDark, hasSnow)} alt="" style={{ objectPosition: `50% ${sight.at}%` }} />
          <span className="tg-missions-place">
            <MapPin aria-hidden className="h-3.5 w-3.5 flex-shrink-0" strokeWidth={2.5} /> {getRegion(unit).name}
          </span>
        </span>
        <span className="flex items-center gap-3 px-4 pt-3">
          <Art name="missions" className="tg-missions-icon" />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block font-heading text-xl font-bold">{H.missions.title}</span>
            <span className="tg-hint mt-0.5 block text-sm">
              <span className="font-bold text-tg-main-text">{H.missions.level(LEVELS[level].name)}</span> · {H.missions.text(done, all)}
            </span>
          </span>
          <ChevronRight aria-hidden className="h-5 w-5 flex-shrink-0" />
        </span>
        <span aria-hidden className="block px-4 pt-3">
          <Bar value={done} max={all} />
        </span>
      </button>
      <div className="flex items-center gap-3 p-4 pt-3.5">
        {next && (
          <p className="min-w-0 flex-1 leading-tight">
            <span className="tg-hint block text-xs font-semibold">
              {H.next} · {current ? H.unit(unit + 1) : H.video}
            </span>
            <span className="line-clamp-2 font-heading font-bold">{next.title}</span>
          </p>
        )}
        <button
          type="button"
          onClick={onStudy}
          className={`tg-button flex-shrink-0 rounded-full px-6 py-3 font-heading font-bold leading-tight ${next ? "" : "w-full"}`}
        >
          {next ? (game.results.lessons ? H.go : H.start) : H.repeat}
          {next && <span className="block text-xs">+{XP.course} XP</span>}
        </button>
      </div>
    </section>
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
