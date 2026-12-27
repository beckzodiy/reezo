"use client";

import { useState } from "react";
import { ChevronRight, Flame, Heart, Star } from "lucide-react";
import type { RatingEntry } from "@/lib/rating";
import { REACTIONS, type RatingNote, type Reaction } from "@/lib/ratingNotes";
import { openTelegramLink, useBackButton } from "@/lib/telegramWebApp";
import { Icon as Symbol } from "../profile/parts";
import Question from "../profile/Question";
import { formatXp } from "../progress";
import Sheet from "../Sheet";
import { Dots } from "../ui";
import { toMessage } from "../useApi";
import { Drops, getLook, NoteText } from "./Bubble";
import Portrait from "./Portrait";
import { N } from "./texts";

const ICONS = { heart: [Heart, "#d8483f"], fire: [Flame, "#e87a1e"], star: [Star, "#dfa11c"] } as const;

/** The whole note, with the channel that it mentions. Others can react to it, the author can change it */
export default function NoteSheet({
  entry,
  note,
  onReact,
  onProfile,
  onEdit,
  onRemove,
  onClose,
}: {
  entry: RatingEntry;
  note: RatingNote;
  onReact: (note: RatingNote, reaction: Reaction) => void;
  onProfile: () => void;
  onEdit: () => void;
  /** Throws with a message for the student */
  onRemove: (note: RatingNote) => Promise<void>;
  onClose: () => void;
}) {
  const { place, name, photoUrl, xp, isMe, publicId } = entry;
  const { text, channel, reactions, mine, canRemove } = note;
  const [isAsking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useBackButton(onClose);

  const remove = async () => {
    setBusy(true);
    try {
      await onRemove(note);
    } catch (reason) {
      setError(toMessage(reason));
      setAsking(false);
      setBusy(false);
    }
  };

  return (
    <>
      <Sheet label={`${name}: ${text}`} onClose={onClose}>
        <p className={`relative mx-auto mt-1 w-max max-w-full rounded-[1.6rem] px-6 py-4 font-heading text-xl font-bold leading-snug [overflow-wrap:anywhere] ${getLook(place)}`}>
          <NoteText note={note} />
          <Drops place={place} />
        </p>
        <button type="button" disabled={!publicId} onClick={onProfile} aria-label={`${name}. ${N.profile}`} className={`mx-auto flex max-w-full flex-col items-center ${place === 1 ? "mt-12" : "mt-5"}`}>
          <Portrait place={place} name={name} photoUrl={photoUrl} />
          <b className="mt-3 max-w-full truncate text-lg">{name}</b>
          <span className="tg-hint text-sm">{N.standing(place, formatXp(xp))}</span>
        </button>

        {channel && (
          <button
            type="button"
            onClick={() => openTelegramLink(`https://t.me/${channel.username}`)}
            className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-tg-blue-tint px-3.5 py-2.5 text-left"
          >
            <Symbol name="plane" size={24} className="flex-shrink-0 text-tg-blue-text" />
            <span className="min-w-0 flex-1 leading-tight">
              <b className="block truncate">{channel.title}</b>
              <span className="block truncate text-sm text-tg-blue-text">@{channel.username}</span>
            </span>
            <ChevronRight aria-hidden className="h-5 w-5 flex-shrink-0 text-tg-blue-text" />
          </button>
        )}

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {REACTIONS.map((reaction) => {
            const [Icon, color] = ICONS[reaction];
            return (
              <button
                key={reaction}
                type="button"
                disabled={isMe}
                aria-pressed={mine === reaction}
                aria-label={`${N.reactions[reaction]}: ${reactions[reaction]}`}
                onClick={() => onReact(note, reaction)}
                className={`flex h-12 items-center justify-center gap-2 rounded-full border-2 font-heading font-bold tabular-nums ${mine === reaction ? "border-tg-main bg-tg-main-tint" : "border-tg-line"}`}
              >
                <Icon aria-hidden className="h-6 w-6" fill={color} color={color} />
                {reactions[reaction]}
              </button>
            );
          })}
        </div>

        {isMe && (
          <button type="button" onClick={onEdit} className="tg-button mt-4 w-full rounded-full py-3 font-heading font-bold">
            {N.edit}
          </button>
        )}
        {canRemove && (
          <button type="button" disabled={busy} onClick={() => (isMe ? remove() : setAsking(true))} className="mt-1.5 h-11 w-full rounded-full font-semibold text-tg-red-text">
            {busy ? <Dots /> : N.remove}
          </button>
        )}
        {error && (
          <p role="alert" className="mt-2 text-sm font-bold text-tg-red-text">
            {error}
          </p>
        )}
      </Sheet>
      {isAsking && <Question title={N.sure} text={N.consequence(name)} yes={N.remove} isRisky isBusy={busy} onYes={remove} onClose={() => setAsking(false)} />}
    </>
  );
}
