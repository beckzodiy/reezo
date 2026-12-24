import type { Week } from "@/lib/game";
import Mascot from "../Mascot";
import { formatXp } from "../progress";
import { H } from "./texts";

const W = H.week;

/** This week next to the last one, and what Soniya says about it */
export default function WeekCard({ thisWeek, lastWeek }: { thisWeek: Week; lastWeek: Week }) {
  const more = thisWeek.xp - lastWeek.xp;
  const line =
    thisWeek.lessons === 0
      ? W.empty
      : lastWeek.xp === 0
        ? W.first
        : more > 0
          ? W.better(more)
          : more === 0
            ? W.same
            : W.less(-more);
  return (
    <section>
      <h2 className="mb-3 font-heading text-lg font-bold">{W.title}</h2>
      <div className="tg-card rounded-3xl p-4">
        <dl className="grid grid-cols-3 divide-x-2 divide-tg-line text-center">
          {(["lessons", "xp", "days"] as const).map((key) => {
            const isMore = thisWeek[key] > lastWeek[key];
            return (
              <div key={key} className="flex flex-col px-1">
                <dt className="tg-hint order-2 text-xs font-semibold">{W[key]}</dt>
                <dd className="font-heading text-2xl font-bold">
                  {formatXp(thisWeek[key])}
                  {isMore && <span aria-hidden className="ml-0.5 align-middle text-xs text-tg-green-text">▲</span>}
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="tg-hint mt-3 text-center text-xs">{W.last(lastWeek.lessons, formatXp(lastWeek.xp), lastWeek.days)}</p>
        <div className="mt-4 flex items-center gap-3">
          <Mascot mood={more > 0 ? "happy" : "hello"} className="w-14 flex-shrink-0" />
          <p className="tg-bubble rounded-2xl px-4 py-2.5 text-sm font-semibold">{line}</p>
        </div>
      </div>
    </section>
  );
}
