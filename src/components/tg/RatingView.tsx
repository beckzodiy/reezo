"use client";

import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, Search } from "lucide-react";
import Avatar from "@/components/Avatar";
import type { Period, Rating, RatingEntry } from "@/lib/rating";
import Mascot from "./Mascot";
import { Badge } from "./profile/parts";
import { P } from "./profile/texts";
import { formatXp } from "./progress";
import { Art, ErrorState, Header } from "./ui";
import type { Send } from "./useApi";

const PERIODS: { id: Period; label: string; note: string; empty: string }[] = [
  {
    id: "week",
    label: "Haftalik",
    note: "Har dushanba yangidan boshlanadi",
    empty: "Yangi hafta boshlandi, hali hech kim XP to'plamadi. Birinchi bo'ling!",
  },
  {
    id: "month",
    label: "Oylik",
    note: "Har oyning birinchi kunida yangidan boshlanadi",
    empty: "Yangi oy boshlandi, hali hech kim XP to'plamadi. Birinchi bo'ling!",
  },
  { id: "all", label: "Umumiy", note: "Barcha vaqt davomida to'plangan XP", empty: "Hali hech kim XP to'plamadi. Birinchi bo'ling!" },
];

/** Shown as 2nd, 1st, 3rd: height of the step, its color, side and number, and when it rises */
const PODIUM = [
  { place: 2, height: "3.75rem", color: "#c6d2da", edge: "#a3b3bd", ink: "#33424b", delay: 0.12, avatar: "h-14 w-14 text-xl" },
  { place: 1, height: "5.5rem", color: "#ffc800", edge: "#e0a800", ink: "#4a3200", delay: 0.24, avatar: "h-[4.5rem] w-[4.5rem] text-2xl" },
  { place: 3, height: "2.75rem", color: "#efa968", edge: "#cf8743", ink: "#4a2300", delay: 0, avatar: "h-14 w-14 text-xl" },
];
const RISE = { type: "spring", stiffness: 260, damping: 22 } as const;

/** The students with the most XP */
export default function RatingView({
  send,
  onSearch,
  onOpen,
  onStudy,
}: {
  send: Send;
  /** Opens the search for a student */
  onSearch: () => void;
  onOpen: (entry: RatingEntry) => void;
  /** Opens the next lesson */
  onStudy: () => void;
}) {
  const [period, setPeriod] = useState<Period>("week");
  // What was seen once is shown at once, and brought up to date in the background
  const [ratings, setRatings] = useState<Partial<Record<Period, Rating>>>({});
  const [failed, setFailed] = useState(false);
  const index = PERIODS.findIndex((p) => p.id === period);
  const { note, empty } = PERIODS[index];
  const rating = ratings[period];

  const load = useCallback(() => {
    setFailed(false);
    send<Rating>(`/api/rating?period=${period}`).then(
      (loaded) => setRatings((old) => ({ ...old, [period]: loaded })),
      () => setFailed(true)
    );
  }, [send, period]);
  useEffect(load, [load]);

  let content: ReactNode;
  if (rating?.top.length) content = <Places key={period} rating={rating} onOpen={onOpen} onStudy={onStudy} />;
  else if (rating) content = <Nobody text={empty} onStudy={onStudy} />;
  else if (failed) content = <ErrorState message="" onRetry={load} />;
  else content = <Skeleton />;

  return (
    <>
      <Header title="Reyting" />
      <button
        type="button"
        onClick={onSearch}
        className="tg-hint mx-auto mb-3 flex w-full max-w-sm items-center gap-2 rounded-full bg-tg-soft px-4 py-3 text-left text-sm font-semibold"
      >
        <Search aria-hidden className="h-4 w-4 flex-shrink-0" strokeWidth={2.5} />
        {P.find.field}
      </button>
      <div className="tg-card relative mx-auto grid w-full max-w-sm grid-cols-3 rounded-full p-1">
        <span
          aria-hidden
          className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-tg-green transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${index * 100}%)` }}
        />
        {PERIODS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={period === id}
            onClick={() => setPeriod(id)}
            className={`relative rounded-full py-2.5 text-sm font-bold transition-colors ${period === id ? "text-tg-green-ink" : "tg-hint"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="tg-hint mb-5 mt-2 text-center text-xs">{note}</p>
      {content}
    </>
  );
}

function Places({ rating: { top, me }, onOpen, onStudy }: { rating: Rating; onOpen: (entry: RatingEntry) => void; onStudy: () => void }) {
  /** The own place on the podium or in the list, if it is there */
  const [mine, setMine] = useState<HTMLElement | null>(null);
  const [seesMine, setSeesMine] = useState(!!me && me.place <= top.length);
  useEffect(() => {
    if (!mine) return setSeesMine(false);
    // The tab bar covers the end of the screen
    // A busy phone tells of several changes at once, and only the last one still counts
    const observer = new IntersectionObserver((entries) => setSeesMine(entries[entries.length - 1].isIntersecting), {
      rootMargin: "0px 0px -90px",
    });
    observer.observe(mine);
    return () => observer.disconnect();
  }, [mine]);

  return (
    <>
      <div className="mx-auto mb-6 grid max-w-sm grid-cols-3 items-end">
        {PODIUM.map(({ place, avatar, ...step }) => {
          const entry = top[place - 1];
          if (!entry) return <div key={place} />;
          return (
            <button
              key={place}
              ref={entry.isMe ? setMine : undefined}
              type="button"
              disabled={!entry.publicId}
              onClick={() => onOpen(entry)}
              aria-label={describe(entry)}
              className="tg-press flex min-w-0 flex-col items-center"
            >
              <motion.span
                className="flex w-full flex-col items-center px-1"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...RISE, delay: step.delay + 0.18 }}
              >
                {place === 1 && (
                  <motion.span
                    className="-mb-2 block w-11"
                    initial={{ opacity: 0, y: -26, rotate: -18 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ ...RISE, delay: 0.7 }}
                  >
                    <Art name="crown" className="w-full" />
                  </motion.span>
                )}
                <span className="relative rounded-full p-1" style={{ background: step.color }}>
                  <Avatar name={entry.name} photoUrl={entry.photoUrl} className={avatar} />
                  <Art name={`medal${place}`} className="absolute -bottom-2 -right-2 w-8" />
                </span>
                <Name entry={entry} className={`mt-2.5 max-w-full text-sm font-bold ${entry.isMe ? "text-tg-gold-text" : ""}`} />
                <span className="font-heading text-sm font-bold text-tg-gold-text">{formatXp(entry.xp)} XP</span>
              </motion.span>
              <span className="mt-2 block w-full overflow-hidden px-0.5" style={{ height: step.height }}>
                <motion.span
                  className="flex h-full items-center justify-center rounded-t-xl border-t-[5px] font-heading text-2xl font-bold"
                  style={{ background: step.color, borderColor: step.edge, color: step.ink }}
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ ...RISE, delay: step.delay }}
                >
                  {place}
                </motion.span>
              </span>
            </button>
          );
        })}
      </div>

      {top.length > 3 && (
        <ol className="tg-card overflow-hidden rounded-3xl">
          {top.slice(3).map((entry) => (
            <li
              key={entry.place}
              ref={entry.isMe ? setMine : undefined}
              className={`border-b-2 border-tg-line last:border-0 ${entry.isMe ? "bg-tg-gold-tint" : ""}`}
            >
              <Line entry={entry} onOpen={onOpen} />
            </li>
          ))}
        </ol>
      )}

      {!seesMine && <Mine me={me} onOpen={onOpen} onStudy={onStudy} />}
      {/* So that it does not cover the end of the list */}
      {(top.length > 3 || !mine) && <div className="h-16" />}
    </>
  );
}

const describe = (entry: RatingEntry) => `${entry.place}-o'rin: ${entry.isMe ? "Siz" : entry.name}, ${entry.xp} XP`;

function Line({ entry, note, onOpen }: { entry: RatingEntry; note?: string; onOpen: (entry: RatingEntry) => void }) {
  const small = note ?? (entry.username && `@${entry.username}`);
  return (
    <button
      type="button"
      disabled={!entry.publicId}
      onClick={() => onOpen(entry)}
      aria-label={describe(entry)}
      className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
    >
      <span className="w-7 flex-shrink-0 text-center font-heading font-bold tabular-nums">{entry.place}</span>
      <Avatar name={entry.name} photoUrl={entry.photoUrl} className="h-10 w-10" />
      <span className="min-w-0 flex-1 leading-tight">
        <Name entry={entry} className="font-bold" />
        {small && <span className="tg-hint block truncate text-xs">{small}</span>}
      </span>
      {/* On narrow phones the note needs the room */}
      <span className={note && "max-[359px]:hidden"}>
        <Moved places={entry.moved} />
      </span>
      <span className="flex-shrink-0 font-heading font-bold tabular-nums">{formatXp(entry.xp)}</span>
    </button>
  );
}

/** The own place, which stays above the tab bar as long as it is not seen in the list */
function Mine({ me, onOpen, onStudy }: { me: Rating["me"]; onOpen: (entry: RatingEntry) => void; onStudy: () => void }) {
  return (
    <div className="tg-mine fixed inset-x-0 z-30 mx-auto max-w-xl px-3">
      <div className="overflow-hidden rounded-3xl border-2 border-tg-gold-border bg-tg-gold-tint shadow-lg">
        {me ? (
          <Line entry={me} note={getGap(me)} onOpen={onOpen} />
        ) : (
          <div className="flex items-center gap-3 py-2 pl-4 pr-2">
            <p className="min-w-0 flex-1 text-sm font-semibold">Bitta dars qiling va reytingga qo&apos;shiling!</p>
            <button type="button" onClick={onStudy} data-vibrate="press" className="tg-button mb-1 flex-shrink-0 rounded-full px-5 py-2.5 text-sm font-bold">
              Boshlash
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** How far the next place is */
function getGap({ place, xp, nextXp }: NonNullable<Rating["me"]>): string {
  if (nextXp === null) return "Siz birinchi o'rindasiz!";
  return nextXp === xp ? `${place - 1}-o'rin bilan tengsiz` : `${place - 1}-o'ringacha ${formatXp(nextXp - xp)} XP`;
}

/** Places won or lost since yesterday */
function Moved({ places }: { places: number | null }) {
  if (!places) return null;
  const isUp = places > 0;
  const Icon = isUp ? ChevronUp : ChevronDown;
  return (
    <span className={`flex flex-shrink-0 items-center text-xs font-bold ${isUp ? "text-tg-green-text" : "text-tg-red-text"}`}>
      <Icon aria-hidden className="h-4 w-4" strokeWidth={3} />
      {Math.abs(places)}
    </span>
  );
}

/** A name with the badge of Premium next to it */
const Name = ({ entry, className }: { entry: RatingEntry; className: string }) => (
  <span className={`flex items-center gap-1 ${className}`}>
    <span className="truncate">{entry.isMe ? "Siz" : entry.name}</span>
    {entry.badge && <Badge id={entry.badge} size={17} />}
  </span>
);

function Nobody({ text, onStudy }: { text: string; onStudy: () => void }) {
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <Mascot mood="hello" className="w-36" />
      <p className="mt-5 max-w-xs font-semibold">{text}</p>
      <button type="button" onClick={onStudy} data-vibrate="press" className="tg-button mt-5 rounded-full px-8 py-3 font-heading font-bold">
        Darsni boshlash
      </button>
    </div>
  );
}

/** The outlines of what is coming */
function Skeleton() {
  const block = (className: string, style?: CSSProperties) => (
    <span className={`tg-shimmer relative block overflow-hidden bg-tg-soft ${className}`} style={style} />
  );
  return (
    <div role="status" aria-label="Yuklanmoqda">
      <div className="mx-auto mb-6 grid max-w-sm grid-cols-3 items-end">
        {PODIUM.map(({ place, height }) => (
          <div key={place} className="flex flex-col items-center">
            {block(place === 1 ? "h-20 w-20 rounded-full" : "h-16 w-16 rounded-full")}
            {block("mt-3 h-4 w-16 rounded-full")}
            <span className="mt-2 block w-full px-0.5">{block("w-full rounded-t-xl", { height })}</span>
          </div>
        ))}
      </div>
      <div className="grid gap-2.5">{Array.from({ length: 5 }, (_, i) => <div key={i}>{block("h-14 rounded-2xl")}</div>)}</div>
    </div>
  );
}
