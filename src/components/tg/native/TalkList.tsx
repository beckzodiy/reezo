"use client";

import Avatar from "@/components/Avatar";
import type { Side, TalkEntry } from "@/lib/talk";
import { ChevronRight } from "lucide-react";
import { TALK } from "./texts";

/** Whom one can talk with. The last message stands under the name */
export default function TalkList({ side, entries, isBusy, onOpen }: { side: Side; entries: TalkEntry[]; isBusy?: boolean; onOpen: (entry: TalkEntry) => void }) {
  const T = TALK[side];
  return (
    <ul className="space-y-3">
      {entries.map((entry) => {
        const { partner, talk, speaker } = entry;
        const last = !talk ? null : talk.isClosed ? T.closed : talk.lastText || T.recording;
        return (
          <li key={talk?.id ?? speaker}>
            <button type="button" disabled={isBusy} onClick={() => onOpen(entry)} className="tg-card flex w-full items-center gap-3 rounded-2xl p-3 text-left active:opacity-70">
              <Avatar name={partner.name} photoUrl={partner.photoUrl} className="h-12 w-12 text-xl" />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="flex items-baseline gap-2">
                  <span className="truncate font-heading font-bold">{partner.name}</span>
                  {partner.about && last && <span className="tg-hint flex-shrink-0 truncate text-xs">{partner.about}</span>}
                </span>
                <span lang={last === talk?.lastText ? "en" : undefined} className={`mt-1 block truncate text-sm ${talk?.isNew ? "font-semibold" : "tg-hint"}`}>
                  {last ?? partner.about}
                </span>
              </span>
              {talk?.isNew ? (
                <span className="rounded-full bg-tg-main px-2 py-0.5 text-xs font-bold text-tg-main-ink">{T.isNew}</span>
              ) : (
                <ChevronRight aria-hidden className="tg-hint h-5 w-5 flex-shrink-0" />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
