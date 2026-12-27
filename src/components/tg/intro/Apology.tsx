"use client";

import type { Apology as Props } from "@/lib/apology";
import { useBackButton } from "@/lib/telegramWebApp";
import Bota from "../bota/Bota";
import Sheet from "../Sheet";
import { Art } from "../ui";
import { I } from "./texts";

/** Says once that we are sorry about the day on which the app did not open, see src/lib/apology.ts */
export default function Apology({ isYesterday, isStreakSaved, onClose }: Omit<Props, "kind"> & { onClose: () => void }) {
  useBackButton(onClose);
  return (
    <Sheet label={I.sorry.title} onClose={onClose}>
      <Bota move="please" className="mx-auto w-28" />
      <h2 className="mt-3 font-heading text-2xl font-bold leading-tight">{I.sorry.title}</h2>
      <p className="tg-hint mt-2">{I.sorry.text(isYesterday)}</p>
      {isStreakSaved && (
        <p className="mt-4 flex items-center gap-3 rounded-2xl bg-tg-soft px-4 py-3 text-left text-sm font-semibold">
          <Art name="shield" className="h-9 w-9 flex-shrink-0" />
          {I.sorry.saved}
        </p>
      )}
      <button type="button" onClick={onClose} className="tg-button mt-5 w-full rounded-full py-3.5 font-heading font-bold">
        {I.go}
      </button>
    </Sheet>
  );
}
