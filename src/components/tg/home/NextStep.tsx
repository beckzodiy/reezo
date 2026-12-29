import { Play } from "lucide-react";
import { isNewcomer } from "../progress";
import type { GameState } from "../types";
import { Art } from "../ui";
import { TaskButton } from "./DayCard";
import { H } from "./texts";

/** The way to the next lesson, and beside it the bonus of the day until it is taken. Whoever is new gets the first lesson before it */
export default function NextStep({
  game,
  title,
  onStudy,
  onBonus,
}: {
  game: GameState;
  /** Name of the next lesson. Without one everything is done */
  title?: string;
  onStudy: () => void;
  onBonus: () => Promise<void>;
}) {
  const isNew = isNewcomer(game);
  const hasBonus = !game.bonusClaimed && !isNew;
  if (!title && !hasBonus) return null;
  return (
    <div className="mt-4 flex gap-2.5">
      {title && (
        <button type="button" onClick={onStudy} className="tg-button flex h-14 min-w-0 flex-1 items-center gap-2.5 rounded-2xl px-4 text-left">
          <Play aria-hidden className="h-5 w-5 flex-shrink-0" fill="currentColor" />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate font-heading font-bold">{isNew ? H.next.first : H.next.title}</span>
            <span className="block truncate text-xs font-semibold">{title}</span>
          </span>
        </button>
      )}
      {hasBonus && (
        <TaskButton
          label={
            <>
              <Art name="gift" className="-ml-1 h-8 w-8" /> <span className="sr-only">{H.bonus.title}</span> {H.bonus.take(game.bonusXp)}
            </>
          }
          className={`!h-14 whitespace-nowrap ${title ? "" : "flex-1"}`}
          onClick={onBonus}
        />
      )}
    </div>
  );
}
