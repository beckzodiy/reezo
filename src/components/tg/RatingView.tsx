"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, Search, Share2 } from "lucide-react";
import Avatar from "@/components/Avatar";
import { CARD_PLACES, type Card } from "@/lib/cards";
import { vibrate } from "@/lib/haptics";
import type { Period } from "@/lib/periods";
import type { Rating, RatingEntry } from "@/lib/rating";
import { NOTE_PLACES, type RatingNote, type Reaction } from "@/lib/ratingNotes";
import Bota from "./bota/Bota";
import { Badge } from "./profile/parts";
import { P } from "./profile/texts";
import { formatXp } from "./progress";
import { Banner, Bubble, WriteButton } from "./rating/Bubble";
import NoteSheet from "./rating/NoteSheet";
import Portrait, { METALS, RISE } from "./rating/Portrait";
import WriteSheet from "./rating/WriteSheet";
import { K } from "./share/texts";
import { Art, Dots, ErrorState, Segmented } from "./ui";
import type { Send } from "./useApi";

const PERIODS: { id: Period; label: string; about: string; empty: string }[] = [
  {
    id: "week",
    label: "Haftalik",
    about: "Har dushanba yangidan boshlanadi",
    empty: "Yangi hafta boshlandi, hali hech kim XP to'plamadi. Birinchi bo'ling!",
  },
  {
    id: "month",
    label: "Oylik",
    about: "Har oyning birinchi kunida yangidan boshlanadi",
    empty: "Yangi oy boshlandi, hali hech kim XP to'plamadi. Birinchi bo'ling!",
  },
  { id: "all", label: "Umumiy", about: "Barcha vaqt davomida to'plangan XP", empty: "Hali hech kim XP to'plamadi. Birinchi bo'ling!" },
];

/** Shown as 2nd, 1st, 3rd: the height of the step, and when it rises */
const PODIUM = [
  { place: 2, height: "3.75rem", delay: 0.12 },
  { place: 1, height: "5.5rem", delay: 0.24 },
  { place: 3, height: "2.75rem", delay: 0 },
];

/** All students, those with the most XP first */
export default function RatingView({
  send,
  onSearch,
  onOpen,
  onStudy,
  onShare,
}: {
  send: Send;
  /** Opens the search for a student */
  onSearch: () => void;
  onOpen: (entry: RatingEntry) => void;
  /** Opens the next lesson */
  onStudy: () => void;
  /** Opens the picture with the own place */
  onShare: (card: Card) => void;
}) {
  const [period, setPeriod] = useState<Period>("week");
  // What was seen once is shown at once, and brought up to date in the background
  const [ratings, setRatings] = useState<Partial<Record<Period, Rating>>>({});
  const [failed, setFailed] = useState(false);
  /** The place whose note is open, or "write" for the own one */
  const [sheet, setSheet] = useState<number | "write" | null>(null);
  const { about, empty } = PERIODS.find((p) => p.id === period)!;
  const rating = ratings[period];

  /** Puts in the first places, or those after a place, and leaves the others as they are */
  const show = useCallback(
    (loaded: Rating, after = 0) =>
      setRatings((all) => {
        const old = all[period]?.top ?? [];
        const top = [...old.slice(0, after), ...loaded.top, ...old.slice(after + loaded.top.length)].slice(0, loaded.count);
        return { ...all, [period]: { ...loaded, top } };
      }),
    [period]
  );
  const fetchPlaces = useCallback(
    async (after: number) => show(await send<Rating>(`/api/rating?period=${period}&after=${after}`), after),
    [send, period, show]
  );
  const load = useCallback(() => {
    setFailed(false);
    fetchPlaces(0).catch(() => setFailed(true));
  }, [fetchPlaces]);
  useEffect(load, [load]);

  const showNote = (note: RatingNote) =>
    setRatings((all) => ({
      ...all,
      [period]: all[period] && { ...all[period], top: all[period].top.map((entry) => (entry.note?.id === note.id ? { ...entry, note } : entry)) },
    }));
  /** Only the answer to the last tap still counts */
  const taps = useRef(0);
  const react = async (note: RatingNote, tapped: Reaction) => {
    const { mine } = note;
    // The same one again takes it back
    const reaction = tapped === mine ? null : tapped;
    const reactions = { ...note.reactions };
    if (mine) reactions[mine]--;
    if (reaction) reactions[reaction]++;
    showNote({ ...note, mine: reaction, reactions });
    const tap = ++taps.current;
    try {
      const counted = await send<RatingNote>(`/api/rating/notes/${note.id}`, "POST", { reaction });
      if (tap === taps.current) showNote(counted);
    } catch {
      showNote(note);
      load(); // maybe it is not there any more
    }
  };
  const write = async (text: string) => {
    show(await send<Rating>("/api/rating/notes", "POST", { period, text }));
    vibrate("light");
    setSheet(null);
  };
  const remove = async (note: RatingNote) => {
    await send(`/api/rating/notes/${note.id}`, "DELETE");
    setSheet(null);
    load();
  };
  const opened = typeof sheet === "number" ? rating?.top[sheet - 1] : undefined;
  const mine = rating?.top.slice(0, NOTE_PLACES).find(({ isMe }) => isMe);

  let content: ReactNode;
  if (rating)
    content = (
      <>
        {!rating.top[0]?.xp && <Nobody text={empty} onStudy={onStudy} />}
        <Places key={period} rating={rating} onMore={fetchPlaces} onOpen={onOpen} onNote={setSheet} onStudy={onStudy} onShare={({ place, xp }) => onShare({ kind: "place", period, place, xp })} />
      </>
    );
  else if (failed) content = <ErrorState message="" onRetry={load} />;
  else content = <Skeleton />;

  return (
    <>
      <h1 className="sr-only">Reyting</h1>
      <button
        type="button"
        onClick={onSearch}
        className="tg-hint mx-auto -mt-2 mb-2 flex h-11 w-full max-w-sm items-center gap-2 rounded-full bg-tg-soft px-4 text-left text-sm font-semibold"
      >
        <Search aria-hidden className="h-4 w-4 flex-shrink-0" strokeWidth={2.5} />
        {P.find.field}
      </button>
      <Segmented options={PERIODS} value={period} onChange={setPeriod} className="mx-auto max-w-sm" />
      <p className="tg-hint mb-3 mt-1.5 text-center text-xs">{about}</p>
      {content}
      {opened?.note && (
        <NoteSheet
          entry={opened}
          note={opened.note}
          onReact={react}
          onProfile={() => onOpen(opened)}
          onEdit={() => setSheet("write")}
          onRemove={remove}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "write" && mine && <WriteSheet entry={mine} onPost={write} onClose={() => setSheet(null)} />}
    </>
  );
}

function Places({
  rating: { top, count, me },
  onMore,
  onOpen,
  onNote,
  onStudy,
  onShare,
}: {
  rating: Rating;
  /** Loads what comes after a place */
  onMore: (after: number) => Promise<void>;
  onOpen: (entry: RatingEntry) => void;
  /** Opens the note over a place, or the field for the own one */
  onNote: (place: number | "write") => void;
  onStudy: () => void;
  onShare: (me: RatingEntry) => void;
}) {
  // Nobody stands on the podium without XP
  const winners = top.slice(0, PODIUM.length).filter(({ xp }) => xp > 0);
  const others = top.slice(winners.length);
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
      {me && me.xp > 0 && me.place <= CARD_PLACES && <ShareRow place={me.place} onClick={() => onShare(me)} />}
      {winners.length > 0 && (
        <div className="mx-auto mb-6 grid max-w-sm grid-cols-3 items-end">
          {PODIUM.map(({ place, height, delay }) => {
            const entry = winners[place - 1];
            if (!entry) return <div key={place} />;
            const { color, edge, ink } = METALS[place - 1];
            return (
              <div key={place} ref={entry.isMe ? setMine : undefined} className="flex min-w-0 flex-col items-center">
                {entry.note ? (
                  <Bubble key={entry.note.id} place={place} name={entry.name} note={entry.note} delay={delay + 0.5} onOpen={() => onNote(place)} />
                ) : (
                  entry.isMe && <WriteButton onClick={() => onNote("write")} />
                )}
                <button
                  type="button"
                  disabled={!entry.publicId}
                  onClick={() => onOpen(entry)}
                  aria-label={describe(entry)}
                  className="tg-press flex w-full min-w-0 flex-col items-center"
                >
                  <motion.span
                    className={`flex w-full flex-col items-center px-1 ${place === 1 ? "pt-8" : ""}`}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...RISE, delay: delay + 0.18 }}
                  >
                    <Portrait place={place} name={entry.name} photoUrl={entry.photoUrl} />
                    <Name entry={entry} className={`mt-2.5 max-w-full text-sm font-bold ${entry.isMe ? "text-tg-gold-text" : ""}`} />
                    <span className="font-heading text-sm font-bold text-tg-gold-text">{formatXp(entry.xp)} XP</span>
                  </motion.span>
                  <span className="mt-2 block w-full overflow-hidden px-0.5" style={{ height }}>
                    <motion.span
                      className="flex h-full items-center justify-center rounded-t-xl border-t-[5px] font-heading text-2xl font-bold"
                      style={{ background: color, borderColor: edge, color: ink }}
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      transition={{ ...RISE, delay }}
                    >
                      {place}
                    </motion.span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}
      {winners.length > 0 && <Banner winner={winners.find(({ isMe }) => isMe)} onWrite={() => onNote("write")} />}

      {others.length > 0 && (
        <ol className="tg-card overflow-hidden rounded-3xl">
          {others.map((entry) => (
            <li
              key={entry.place}
              ref={entry.isMe ? setMine : undefined}
              className={`border-b border-tg-line last:border-0 ${entry.isMe ? "bg-tg-gold-tint" : ""}`}
            >
              <Line entry={entry} onOpen={onOpen} />
            </li>
          ))}
        </ol>
      )}

      {top.length < count && <More key={top.length} onSeen={() => onMore(top.length)} />}

      {!seesMine && me && winners.length > 0 && <Mine me={me} onOpen={onOpen} onStudy={onStudy} />}
      {/* So that it does not cover the end of the list */}
      {(others.length > 0 || !mine) && <div className="h-16" />}
    </>
  );
}

/** For the best ones: a picture with the own place, for a story or a friend */
const ShareRow = ({ place, onClick }: { place: number; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="tg-press mx-auto mb-3 flex min-h-[2.75rem] w-full max-w-sm items-center gap-2.5 rounded-full border border-tg-gold-border bg-tg-gold-tint py-1 pl-3 pr-4 text-left"
  >
    <Art name={place <= 3 ? `medal${place}` : "trophy"} className="h-8 w-8 flex-shrink-0" />
    <span className="min-w-0 flex-1 text-sm leading-snug">
      <b className="text-tg-gold-text">{K.top(place)}</b> {K.topText}
    </span>
    <Share2 aria-hidden className="h-5 w-5 flex-shrink-0 text-tg-gold-text" strokeWidth={2.5} />
  </button>
);

/** The end of what is loaded. The next places come by themselves before anybody gets there */
function More({ onSeen }: { onSeen: () => Promise<void> }) {
  const [end, setEnd] = useState<HTMLElement | null>(null);
  const [failed, setFailed] = useState(false);
  const seen = useRef(onSeen);
  seen.current = onSeen;
  useEffect(() => {
    if (!end || failed) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[entries.length - 1].isIntersecting) return;
        observer.disconnect();
        seen.current().catch(() => setFailed(true));
      },
      { rootMargin: "0px 0px 900px" }
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [end, failed]);
  return (
    <div ref={setEnd} className="flex h-16 items-center justify-center">
      {failed ? (
        <button type="button" onClick={() => setFailed(false)} className="tg-button-plain rounded-full px-6 py-2.5 text-sm font-bold">
          Yana ko&apos;rsatish
        </button>
      ) : (
        <Dots />
      )}
    </div>
  );
}

const describe = (entry: RatingEntry) => `${entry.place}-o'rin: ${entry.isMe ? "Siz" : entry.name}, ${entry.xp} XP`;

const Place = ({ children }: { children: number }) => (
  <span className="min-w-[1.75rem] flex-shrink-0 text-center font-heading font-bold tabular-nums">{children}</span>
);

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
      <Place>{entry.place}</Place>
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
function Mine({ me, onOpen, onStudy }: { me: NonNullable<Rating["me"]>; onOpen: (entry: RatingEntry) => void; onStudy: () => void }) {
  return (
    <div className="tg-mine fixed inset-x-0 z-30 mx-auto max-w-xl px-3">
      <div className="overflow-hidden rounded-3xl border-2 border-tg-gold-border bg-tg-gold-tint shadow-lg">
        {me.xp > 0 ? (
          <Line entry={me} note={getGap(me)} onOpen={onOpen} />
        ) : (
          <div className="flex items-center gap-3 py-2 pl-3 pr-2">
            <Place>{me.place}</Place>
            <p className="min-w-0 flex-1 text-sm font-semibold">Bitta dars qiling va yuqoriga ko&apos;tariling!</p>
            <button type="button" onClick={onStudy} className="tg-button mb-1 flex-shrink-0 rounded-full px-5 py-2.5 text-sm font-bold">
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
      <Bota move="hello" className="w-32" />
      <p className="mt-5 max-w-xs font-semibold">{text}</p>
      <button type="button" onClick={onStudy} className="tg-button mt-5 rounded-full px-8 py-3 font-heading font-bold">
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
