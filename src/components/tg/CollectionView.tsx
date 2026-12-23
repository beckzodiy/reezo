import { getRewards, isUnlocked } from "./progress";
import { Bar, Header, RewardPicture } from "./ui";
import type { GameState, TgLesson } from "./types";

export default function CollectionView({ game, lessons }: { game: GameState; lessons: TgLesson[] }) {
  const rewards = getRewards(game, lessons);
  return (
    <>
      <Header title="Kolleksiya" />
      <p className="tg-hint mb-5 text-center text-sm">
        {rewards.filter(isUnlocked).length} / {rewards.length} mukofot ochildi
      </p>
      <ul className="grid grid-cols-2 gap-3">
        {rewards.map((r) => (
          <li key={r.id} className="tg-card flex flex-col rounded-3xl p-3">
            <RewardPicture id={r.id} unlocked={isUnlocked(r)} />
            <p className="mt-3 font-heading text-sm font-bold">{r.name}</p>
            <p className="tg-hint mb-3 mt-0.5 flex-1 text-xs">{r.goal}</p>
            {isUnlocked(r) ? (
              <p className="text-xs font-bold text-tg-green-text">Sizniki ✓</p>
            ) : (
              <>
                <Bar value={r.current} max={r.target} />
                <p className="tg-hint mt-1 text-right text-[11px]">
                  {r.current} / {r.target}
                </p>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
