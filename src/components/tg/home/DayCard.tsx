import { useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import type { GameState } from "@/lib/game";
import { getCondition, isBasketFull } from "@/lib/garden";
import { STORY_PICTURE } from "@/lib/story";
import { MAX_SHIELDS } from "@/lib/streak";
import { describeGarden } from "../garden/texts";
import { Art, Dots, Ring } from "../ui";
import { H, S } from "./texts";

/** The goal and the streak, and what waits for the student today */
export default function DayCard({
  game,
  goal,
  onGoal,
  onStreak,
  onBonus,
  onChest,
  onTree,
  onPost,
}: {
  game: GameState;
  goal: number;
  onGoal: () => void;
  onStreak: () => void;
  onBonus: () => Promise<void>;
  onChest: () => void;
  onTree: () => void;
  /** Opens the task with the story */
  onPost: () => void;
}) {
  const { todayXp, streak, isTodayDone, shields, garden } = game;
  const isReached = todayXp >= goal;
  const treeCalls = getCondition(garden) !== "healthy" || isBasketFull(garden);
  const tree = describeGarden(garden);
  return (
    <section className="tg-card divide-y divide-tg-line rounded-3xl px-4">
      <button
        type="button"
        onClick={onGoal}
        aria-label={`${H.goal.title}: ${todayXp} / ${goal} XP. ${H.goal.change}`}
        className="flex w-full items-center gap-4 py-4 text-left"
      >
        <Ring percent={(todayXp / goal) * 100}>
          <Art name={isReached ? "trophy" : "target"} className="h-9 w-9" />
        </Ring>
        <span className="min-w-0 flex-1">
          <span className="tg-hint block text-sm font-semibold">{H.goal.title}</span>
          <span className="block font-heading text-xl font-bold">
            {todayXp} / {goal} XP
          </span>
          <span className={`block text-sm ${isReached ? "font-bold text-tg-green-text" : "tg-hint"}`}>
            {isReached ? H.goal.reached : H.goal.left(goal - todayXp)}
          </span>
        </span>
        <ChevronRight className="h-5 w-5 flex-shrink-0" />
      </button>

      <button type="button" onClick={onStreak} aria-label={`${S.title(streak)}. ${S.open}`} className="block w-full py-4 text-left">
        <span className="mb-3 flex items-center gap-2">
          <Flame isLit={isTodayDone} className="h-8 w-8" />
          <span className="flex-1 font-heading font-bold">{S.title(streak)}</span>
          <Shields held={shields} className="h-7 w-7" />
        </span>
        <Calendar game={game} />
      </button>

      {treeCalls && (
        <Task picture={<Art name="tree" className="h-11 w-11" />} title={tree.title} text={tree.text}>
          <TaskButton label={H.toTree} onClick={onTree} />
        </Task>
      )}
      {garden.chests > 0 && (
        <Task
          // eslint-disable-next-line @next/next/no-img-element
          picture={<img src="/garden/chest.webp" alt="" className="tg-nudge h-11 w-11 object-contain" />}
          title={H.chest.title(garden.chests)}
          text={H.chest.text}
        >
          <TaskButton label={H.chest.open} onClick={onChest} />
        </Task>
      )}
      {game.bonusClaimed ? (
        <p className="tg-hint py-3.5 text-center text-sm font-semibold">✓ {H.bonus.taken(game.bonusXp)}</p>
      ) : (
        <Task picture={<Art name="gift" className="h-11 w-11" />} title={H.bonus.title} text={H.bonus.text}>
          <TaskButton label={H.bonus.take(game.bonusXp)} onClick={onBonus} />
        </Task>
      )}
      {game.story === "open" ? (
        <Task
          // eslint-disable-next-line @next/next/no-img-element
          picture={<img src={STORY_PICTURE} alt="" className="tg-story h-11 w-11" />}
          title={H.story.title}
          text={H.story.text}
        >
          <TaskButton label={H.story.take(game.storyXp)} onClick={onPost} />
        </Task>
      ) : (
        game.story && (
          <p className="tg-hint py-3.5 text-center text-sm font-semibold">
            {game.story === "done" ? `✓ ${H.story.taken(game.storyXp)}` : H.story.deleted(game.storyXp)}
          </p>
        )
      )}
    </section>
  );
}

/** Burns when something was done today */
export const Flame = ({ isLit, className }: { isLit: boolean; className: string }) => (
  <Art name="flame" className={`${className} ${isLit ? "" : "opacity-60 grayscale"}`} />
);

/** The places for shields, filled or empty */
export const Shields = ({ held, className }: { held: number; className: string }) => (
  <span className="flex gap-1">
    {Array.from({ length: MAX_SHIELDS }, (_, i) => (
      <Art key={i} name="shield" className={`${className} ${i < held ? "" : "opacity-25 grayscale"}`} />
    ))}
    <span className="sr-only">{S.held(held)}</span>
  </span>
);

/** This week from Monday to Sunday */
export function Calendar({ game: { calendar, weekday } }: { game: GameState }) {
  return (
    <span className="grid grid-cols-7 text-center">
      {calendar.map((mark, i) => (
        <span key={i} className="flex flex-col items-center gap-1">
          <span className={`text-xs font-bold ${i === weekday ? "text-tg-text" : "tg-hint"}`}>{S.days[i]}</span>
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
              mark === "done"
                ? "bg-tg-gold text-tg-gold-ink"
                : mark === "saved"
                  ? "bg-tg-blue-tint text-tg-blue-text"
                  : `bg-tg-soft ${i === weekday ? "ring-2 ring-tg-gold-border" : ""}`
            }`}
          >
            <span aria-hidden>{mark === "done" ? "✓" : mark === "saved" ? "❄" : ""}</span>
            <span className="sr-only">{S.marks[mark ?? "none"]}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

const Task = ({ picture, title, text, children }: { picture: ReactNode; title: string; text: string; children: ReactNode }) => (
  <div className="flex items-center gap-3 py-3.5">
    <span className="flex-shrink-0">{picture}</span>
    <span className="min-w-0 flex-1 leading-tight">
      <span className="block font-heading font-bold">{title}</span>
      <span className="tg-hint mt-0.5 block text-xs">{text}</span>
    </span>
    {children}
  </div>
);

/** Waits for what it does */
function TaskButton({ label, onClick }: { label: string; onClick: () => Promise<void> | void }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await onClick();
        setBusy(false);
      }}
      className="tg-button-gold flex h-11 min-w-[5.25rem] flex-shrink-0 items-center justify-center rounded-2xl px-3 text-sm font-bold"
    >
      {busy ? <Dots /> : label}
    </button>
  );
}
