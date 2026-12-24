"use client";

import { useState } from "react";
import Avatar from "@/components/Avatar";
import { Badge } from "./profile/parts";
import { formatXp } from "./progress";
import { Art, Header } from "./ui";
import type { GameState, Leaderboard } from "./types";

// Shown as 2nd, 1st, 3rd, like a podium
const PODIUM = [
  { place: 2, medal: "w-14", box: "pt-3 pb-4" },
  { place: 1, medal: "w-20", box: "pt-3 pb-8 !border-tg-gold-border !bg-tg-gold-tint" },
  { place: 3, medal: "w-14", box: "pt-3 pb-3" },
];

type Entry = Leaderboard["top"][number];

export default function RatingView({ game, onOpen }: { game: GameState; onOpen: (entry: Entry) => void }) {
  const [period, setPeriod] = useState<"month" | "year">("month");
  const { top, myRank } = game[period];

  return (
    <>
      <Header title="Reyting" />
      <div className="tg-card mx-auto mb-6 grid max-w-xs grid-cols-2 rounded-full p-1">
        {(["month", "year"] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={period === p}
            onClick={() => setPeriod(p)}
            className={`rounded-full py-2 text-sm font-bold ${period === p ? "bg-tg-green text-tg-green-ink" : "tg-hint"}`}
          >
            {p === "month" ? "Oylik" : "Yillik"}
          </button>
        ))}
      </div>

      {top.length === 0 ? (
        <p className="tg-hint py-16 text-center text-sm">
          Hali hech kim XP to&apos;plamadi. Birinchi bo&apos;ling!
        </p>
      ) : (
        <div className="mb-4 grid grid-cols-3 items-end gap-2">
          {PODIUM.map(({ place, medal, box }) => {
            const entry = top[place - 1];
            if (!entry) return <div key={place} />;
            return (
              <button
                key={place}
                type="button"
                disabled={!entry.publicId}
                onClick={() => onOpen(entry)}
                className="tg-press flex min-w-0 flex-col items-center"
              >
                <Art name={`medal${place}`} className={`${medal} relative z-10 -mb-2`} />
                <span className={`tg-card flex w-full flex-col items-center rounded-2xl px-2 ${box}`}>
                  <Avatar name={entry.name} photoUrl={entry.photoUrl} className="h-10 w-10" />
                  <Name entry={entry} className="mt-1.5 max-w-full text-sm font-bold" />
                  <span className="font-heading font-bold text-tg-gold-text">{formatXp(entry.xp)}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {top.length > 3 && (
        <ol className="tg-card divide-y-2 divide-tg-line rounded-2xl px-4">
          {top.slice(3).map((entry, i) => (
            <li key={i}>
              <button
                type="button"
                disabled={!entry.publicId}
                onClick={() => onOpen(entry)}
                className={`flex w-full items-center gap-3 py-3 text-left text-sm ${entry.isMe ? "text-tg-gold-text" : ""}`}
              >
                <span className="w-6 font-bold">{i + 4}</span>
                <Avatar name={entry.name} photoUrl={entry.photoUrl} className="h-8 w-8 text-xs" />
                <Name entry={entry} className="min-w-0 flex-1 font-semibold" />
                <span className="font-heading font-bold">{formatXp(entry.xp)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
      {myRank !== null && myRank > top.length && (
        <p className="mt-4 text-center text-sm font-semibold">Sizning o&apos;rningiz: {myRank}</p>
      )}
    </>
  );
}

/** A name with the badge of Premium next to it */
const Name = ({ entry, className }: { entry: Entry; className: string }) => (
  <span className={`flex items-center gap-1 ${className}`}>
    <span className="truncate">{entry.isMe ? "Siz" : entry.name}</span>
    {entry.badge && <Badge id={entry.badge} size={17} />}
  </span>
);
