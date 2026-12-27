import { useEffect, useRef } from "react";
import { Check, Lock } from "lucide-react";
import { LEVELS } from "@/lib/course";
import Sheet from "../Sheet";
import { useNewYear } from "../newyear/useNewYear";
import { getRegionPicture, REGIONS, type CourseProgress, type Region } from "./places";
import { M } from "./texts";

/**
 * The regions of the student's level at one glance, and below them those of all levels before it, because their lessons can be
 * done again. A tap leads to a region
 */
export default function RegionSheet({
  progress,
  here,
  onChoose,
  onAskLevel,
  onClose,
}: {
  progress: CourseProgress;
  /** The region that is seen on the map */
  here: Region;
  onChoose: (region: Region) => void;
  onAskLevel: () => void;
  onClose: () => void;
}) {
  // A higher level only if the student is looking at it or has been there
  const others = LEVELS.map((_, level) => level)
    .filter((level) => level < progress.level || (level > progress.level && (level === here.level || progress.ofLevel(level).done > 0)))
    .reverse();
  const hasSnow = useNewYear();
  const hereRow = useRef<HTMLButtonElement>(null);
  // The list can be long, so it opens at the region that is seen on the map
  useEffect(() => {
    const row = hereRow.current;
    const list = row?.closest("[data-scroll]");
    if (!row || !list) return;
    list.scrollTop += row.getBoundingClientRect().top - list.getBoundingClientRect().top - (list.clientHeight - row.offsetHeight) / 2;
  }, []);
  return (
    <Sheet label={M.map} onClose={onClose}>
      <h2 className="font-heading text-xl font-bold">{M.map}</h2>
      <p className="tg-hint mt-1 text-sm">{M.mapText}</p>
      {[progress.level, ...others].map((level) => (
        <section key={level} className="mt-5 text-left">
          <h3 className="tg-hint mb-2 text-sm font-bold">
            {LEVELS[level].name} · {LEVELS[level].title}
          </h3>
          <ul className="space-y-2">
            {REGIONS.filter((region) => region.level === level).map((region) => {
              const { done, all } = progress.ofRegion(region);
              const isHere = region.units.includes(progress.currentUnit);
              const isLocked = progress.stateOf(region.units[0]) === "locked";
              return (
                <li key={region.key}>
                  <button
                    ref={region === here ? hereRow : undefined}
                    type="button"
                    onClick={() => onChoose(region)}
                    aria-current={region === here || undefined}
                    className="tg-region tg-press"
                    data-here={isHere || undefined}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getRegionPicture(region, hasSnow)}
                      alt=""
                      loading="lazy"
                      className={`h-14 w-[4.75rem] flex-shrink-0 rounded-xl object-cover ${isLocked ? "opacity-60 grayscale" : ""}`}
                    />
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block font-heading font-bold">{region.name}</span>
                      <span className="tg-hint mt-0.5 block text-xs font-semibold">{isHere ? M.you : M.missions(done, all)}</span>
                      <span aria-hidden className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-tg-line">
                        <span className="block h-full rounded-full bg-tg-main" style={{ width: `${(done / all) * 100}%` }} />
                      </span>
                    </span>
                    {done === all ? (
                      <Check aria-label={M.states.done} className="h-5 w-5 flex-shrink-0 text-tg-green-text" strokeWidth={3} />
                    ) : (
                      isLocked && <Lock aria-label={M.states.locked} className="tg-hint h-4 w-4 flex-shrink-0" strokeWidth={2.5} />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <button type="button" onClick={onAskLevel} className="tg-button-plain mt-5 w-full rounded-full px-4 py-3 text-sm font-bold">
        {M.changeLevel}
      </button>
      <button type="button" onClick={onClose} className="mt-2 w-full rounded-full py-3 font-heading font-bold">
        Yopish
      </button>
    </Sheet>
  );
}
