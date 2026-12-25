import type { ReactNode } from "react";
import type { Week } from "@/lib/game";
import Bota from "../bota/Bota";
import { formatXp } from "../progress";
import { H } from "./texts";

const W = H.week;

/** This week next to the last one, and what Bo'ta says about it */
export default function WeekCard({
  thisWeek,
  lastWeek,
  children,
}: {
  thisWeek: Week;
  lastWeek: Week;
  /** Stands under it */
  children: ReactNode;
}) {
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
        <dl className="grid grid-cols-3 divide-x divide-tg-line text-center">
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
          <Bota move={more > 0 ? "happy" : "idle"} className="w-12" />
          <p className="tg-bubble rounded-2xl px-4 py-2.5 text-sm font-semibold">{line}</p>
        </div>
        <div className="-mb-2 mt-4 border-t border-tg-line pt-1">{children}</div>
      </div>
    </section>
  );
}
