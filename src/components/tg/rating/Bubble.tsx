import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import type { RatingEntry } from "@/lib/rating";
import type { RatingNote } from "@/lib/ratingNotes";
import { RISE } from "./Portrait";
import { N } from "./texts";

/** The winner thinks in gold. The colors are the same at night, like those of the podium */
export const getLook = (place: number) =>
  place === 1 ? "bg-[#f9dc88] text-[#16323a] [--link:#1d4f9c]" : "border border-tg-line bg-tg-card [--link:var(--tg-blue-text)]";

/** The text, in which the name of the channel stands out */
export const NoteText = ({ note: { text, channel } }: { note: RatingNote }) => (
  <>
    {(channel ? text.split(new RegExp(`(@${channel.username})`, "i")) : [text]).map((part, i) =>
      i % 2 ? (
        <b key={i} className="text-[color:var(--link)]">
          {part}
        </b>
      ) : (
        part
      )
    )}
  </>
);

/** Two drops that lead from a thought to whoever thinks it */
export const Drops = ({ place }: { place: number }) => (
  <>
    {["-bottom-1.5 left-[24%] h-4 w-4 [clip-path:inset(45%_-2px_-2px)]", "-bottom-3.5 left-[36%] h-[7px] w-[7px]"].map((where) => (
      <i key={where} aria-hidden className={`absolute rounded-full ${getLook(place)} ${where}`} />
    ))}
  </>
);

/** The note over one of the first three places. All of it is in the sheet behind it */
export function Bubble({ place, name, note, delay, onOpen }: { place: number; name: string; note: RatingNote; delay: number; onOpen: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`${name}: ${note.text}`}
      className={`relative mb-4 min-h-[2.75rem] origin-bottom rounded-[1.15rem] px-2.5 py-2 text-center text-xs font-semibold leading-snug shadow-[var(--tg-shadow)] ${getLook(place)} ${place === 1 ? "z-10 w-[calc(100%+1rem)]" : "w-[calc(100%-0.375rem)]"}`}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ ...RISE, delay }}
    >
      <span className="line-clamp-3 [overflow-wrap:anywhere]">
        <NoteText note={note} />
      </span>
      <Drops place={place} />
    </motion.button>
  );
}

/** In the place of the own note, as long as there is none */
export const WriteButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="mb-3 flex min-h-[2.75rem] items-center gap-1 rounded-full border-[1.5px] border-dashed border-tg-main px-2.5 text-xs font-bold text-tg-main-text"
  >
    <Plus aria-hidden className="h-4 w-4 flex-shrink-0" strokeWidth={3} />
    {N.write}
  </button>
);

/** Tells what the first places are good for, until the own note is there */
export function Banner({ winner, onWrite }: { /** The own place on the podium */ winner?: RatingEntry; onWrite: () => void }) {
  if (winner?.note) return null;
  return (
    <button type="button" disabled={!winner} onClick={onWrite} className="mx-auto mb-6 flex w-full max-w-sm items-center gap-3.5 rounded-3xl bg-tg-main-tint px-4 py-3.5 text-left">
      <svg aria-hidden viewBox="0 0 40 38" className="w-9 flex-shrink-0 text-tg-main" fill="currentColor">
        <rect width="40" height="25" rx="12.5" />
        <circle cx="11" cy="28" r="5" />
        <circle cx="18.5" cy="35.5" r="2.3" />
        <g fill="var(--tg-main-ink)">
          <circle cx="12" cy="12.5" r="2.6" />
          <circle cx="20" cy="12.5" r="2.6" />
          <circle cx="28" cy="12.5" r="2.6" />
        </g>
      </svg>
      <span className="min-w-0 text-sm leading-snug">
        <b className="block">{winner ? N.place(winner.place) : N.join}</b>
        {N.about}
      </span>
    </button>
  );
}
