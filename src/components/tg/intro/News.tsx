"use client";

import { useBackButton } from "@/lib/telegramWebApp";
import Bota from "../bota/Bota";
import Sheet from "../Sheet";
import { Art } from "../ui";
import { I } from "./texts";

const N = I.news;

/** Tells once that no hearts are needed any more, and asks for friends, see src/lib/appNews.ts */
export default function News({ onInvite, onClose }: { onInvite: () => void; onClose: () => void }) {
  useBackButton(onClose);
  return (
    <Sheet label={N.title} onClose={onClose}>
      <Bota move="cheer" className="mx-auto mt-2 w-24 [@media(max-height:600px)]:hidden" />
      <h2 className="mt-3 font-heading text-2xl font-bold leading-tight">{N.title}</h2>
      <p className="tg-hint mt-2">{N.text}</p>
      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-tg-soft px-4 py-3 text-left text-sm">
        <Art name="gift" className="h-10 w-10 flex-shrink-0" />
        <div>
          <p className="font-bold">{N.ask}</p>
          <p className="tg-hint mt-0.5">{N.gifts}</p>
        </div>
      </div>
      <button type="button" onClick={onInvite} className="tg-button mt-5 w-full rounded-full py-3.5 font-heading font-bold low:mt-4 low:py-3">
        {N.invite}
      </button>
      <button type="button" onClick={onClose} className="mt-2 w-full rounded-full py-3 font-heading font-bold low:mt-1 low:pb-0 low:pt-2">
        {N.later}
      </button>
    </Sheet>
  );
}
