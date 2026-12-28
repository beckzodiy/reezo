"use client";

// Everything that stood on the first page of the Mini App besides the map: HomeView.tsx and DayCard.tsx, without the tree, the
// chests and what gives or costs QCOIN.

import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import Avatar from "@/components/Avatar";
import { getBonusXp } from "@/lib/premium";
import { splitName, type MyProfile } from "@/lib/profile";
import { EXAM, SKILLS, type Skill } from "@/lib/skills";
import { tashkentHour } from "@/lib/time";
import Bubble from "@/components/tg/bota/Bubble";
import { countKnown } from "@/components/tg/cards/memory";
import { countScenes } from "@/components/tg/film/memory";
import { useTheme } from "@/components/tg/garden/useTheme";
import { HeartCount } from "@/components/tg/Hearts";
import { Calendar, Flame, TaskButton } from "@/components/tg/home/DayCard";
import { greet } from "@/components/tg/home/greeting";
import SectionCard, { type Accent } from "@/components/tg/home/SectionCard";
import { H, S } from "@/components/tg/home/texts";
import WeekCard from "@/components/tg/home/WeekCard";
import { formatXp } from "@/components/tg/progress";
import { SKILL_TEXTS } from "@/components/tg/skills/texts";
import { getSkillPicture } from "@/components/tg/smallPicture";
import { Art, Ring } from "@/components/tg/ui";
import type { GameState, HeartState, Overlay } from "@/components/tg/types";
import "@/components/tg/home/home.css";

export default function Practice({
  me,
  game,
  hearts,
  hasNext,
  onOpen,
  onMistakes,
  onBonus,
  onGoal,
  onStreak,
  onHearts,
  onRating,
  onProfile,
}: {
  me: MyProfile;
  game: GameState;
  hearts: HeartState;
  /** There is a lesson left */
  hasNext: boolean;
  onOpen: (page: Overlay) => void;
  onMistakes: () => void;
  onBonus: () => Promise<void>;
  onGoal: () => void;
  onStreak: () => void;
  onHearts: () => void;
  onRating: () => void;
  onProfile: () => void;
}) {
  const greeting = greet(game, splitName(me.name).first, me.goal, hasNext, tashkentHour());
  const isDark = useTheme() === "dark";
  const { todayXp, streak } = game;
  const isReached = todayXp >= me.goal;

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
        <button type="button" onClick={onProfile} aria-label={H.profile} className="tg-float-card rounded-full p-0.5">
          <Avatar name={me.name} photoUrl={me.photoUrl} className="h-10 w-10 text-lg" />
        </button>
        <h1 className="tg-wordmark">QOODUQ</h1>
        <button type="button" onClick={onHearts} className="tg-float-card flex h-11 items-center rounded-full px-3.5 text-lg">
          <HeartCount hearts={hearts} />
        </button>
      </header>

      <Bubble move={greeting.move}>
        {greeting.text}
        {!game.bonusClaimed && (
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

      <ul className="mb-8 mt-4 grid grid-cols-2 gap-3">
        {sections.map(({ view, ...section }) => (
          <li key={view}>
            <SectionCard {...section} onClick={() => onOpen(view)} />
          </li>
        ))}
      </ul>

      <section className="mb-8">
        <h2 className="mb-3 font-heading text-lg font-bold">{H.more}</h2>
        <div className="tg-card divide-y divide-tg-line rounded-3xl px-3.5">
          {game.mistakes.length > 0 && (
            <Row picture="mistakes" title={H.mistakes.title} text={H.mistakes.text(game.mistakes.length)} onClick={onMistakes} />
          )}
          <Row
            picture="writing"
            title={SKILL_TEXTS.writing.title}
            text={`${SKILL_TEXTS.writing.subtitle} · ${game.exercisesDone.filter((id) => id.startsWith("writing-")).length}/${SKILLS.writing}`}
            onClick={() => onOpen("writing")}
          />
          <Row picture="video" title={H.videoTitle} text={H.videos.text} onClick={() => onOpen("lessons")} />
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 font-heading text-lg font-bold">{H.day}</h2>
        <div className="tg-card divide-y divide-tg-line rounded-3xl px-4">
          <button
            type="button"
            onClick={onGoal}
            aria-label={`${H.goal.title}: ${todayXp} / ${me.goal} XP. ${H.goal.change}`}
            className="flex w-full items-center gap-4 py-4 text-left"
          >
            <Ring percent={(todayXp / me.goal) * 100}>
              <Art name={isReached ? "trophy" : "target"} className="h-9 w-9" />
            </Ring>
            <span className="min-w-0 flex-1">
              <span className="tg-hint block text-sm font-semibold">{H.goal.title}</span>
              <span className="block font-heading text-xl font-bold">
                {todayXp} / {me.goal} XP
              </span>
              <span className={`block text-sm ${isReached ? "font-bold text-tg-green-text" : "tg-hint"}`}>
                {isReached ? H.goal.reached : H.goal.left(me.goal - todayXp)}
              </span>
            </span>
            <ChevronRight aria-hidden className="h-5 w-5 flex-shrink-0" />
          </button>
          <button type="button" onClick={onStreak} aria-label={`${S.title(streak)}. ${S.open}`} className="block w-full py-4 text-left">
            <span className="mb-3 flex items-center gap-2">
              <Flame isLit={game.isTodayDone} className="h-8 w-8" />
              <span className="flex-1 font-heading font-bold">{S.title(streak)}</span>
            </span>
            <Calendar game={game} />
          </button>
          {game.bonusClaimed && (
            <p className="tg-hint py-3.5 text-center text-sm font-semibold">✓ {H.bonus.taken(game.bonusXp, getBonusXp(streak + 1, false))}</p>
          )}
        </div>
      </section>

      <WeekCard thisWeek={game.thisWeek} lastWeek={game.lastWeek}>
        <Row picture="xp" title={H.total(formatXp(game.xp))} text={H.rating} onClick={onRating} />
      </WeekCard>
    </>
  );
}

const Row = ({ picture, title, text, onClick }: { picture: string; title: string; text: ReactNode; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="flex w-full items-center gap-3 py-3 text-left">
    <Art name={picture} className="h-12 w-12 flex-shrink-0" />
    <span className="min-w-0 flex-1 leading-tight">
      <span className="block font-heading font-bold">{title}</span>
      <span className="tg-hint mt-0.5 block text-xs">{text}</span>
    </span>
    <ChevronRight aria-hidden className="tg-hint h-5 w-5 flex-shrink-0" />
  </button>
);
