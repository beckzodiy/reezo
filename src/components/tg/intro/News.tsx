"use client";

import { useBackButton } from "@/lib/telegramWebApp";
import Bota from "../bota/Bota";
import Sheet from "../Sheet";
import { Art } from "../ui";
import { I } from "./texts";

const N = I.news;

/** Tells once that the app has become simpler, and what became of the QCOIN, see src/lib/appNews.ts */
export default function News({ shields, hasThings, onClose }: { shields: number; hasThings: boolean; onClose: () => void }) {
  useBackButton(onClose);
  return (
    <Sheet label={N.title} onClose={onClose}>
      <Bota move="ok" className="mx-auto w-28" />
      <h2 className="mt-3 font-heading text-2xl font-bold leading-tight">{N.title}</h2>
      <p className="tg-hint mt-2">{N.text}</p>
      {shields > 0 && (
        <p className="mt-4 flex items-center gap-3 rounded-2xl bg-tg-soft px-4 py-3 text-left text-sm font-semibold">
          <Art name="shield" className="h-10 w-10 flex-shrink-0" />
          {N.shields(shields)}
        </p>
      )}
      {hasThings && <p className="tg-hint mt-3 text-sm">{N.things}</p>}
      <button type="button" onClick={onClose} className="tg-button mt-5 w-full rounded-full py-3.5 font-heading font-bold">
        {I.go}
      </button>
    </Sheet>
  );
}
