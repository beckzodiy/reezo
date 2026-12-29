"use client";

import { useBackButton } from "@/lib/telegramWebApp";
import Sheet from "../Sheet";
import { Dots } from "../ui";
import { P } from "./texts";

/** Asks once more before something is bought or cannot be undone. */
export default function Question({
  title,
  text,
  yes,
  no = P.cancel,
  isRisky,
  isBusy,
  onYes,
  onClose,
}: {
  title: string;
  text?: string;
  /** Words on the button that does it */
  yes: string;
  no?: string;
  /** Something gets lost, so the button is red */
  isRisky?: boolean;
  isBusy?: boolean;
  onYes: () => void;
  onClose: () => void;
}) {
  useBackButton(onClose);
  return (
    <Sheet label={title} onClose={onClose}>
      <h2 className="font-heading text-xl font-bold [overflow-wrap:anywhere]">{title}</h2>
      {text && <p className="mt-2 text-[var(--pf-soft)] [overflow-wrap:anywhere]">{text}</p>}
      <button type="button" onClick={onYes} disabled={isBusy} className={`pf-main mt-5 ${isRisky ? "!bg-[#c2362e] !text-white !shadow-none" : ""}`}>
        {isBusy ? <Dots /> : yes}
      </button>
      <button type="button" onClick={onClose} className="mt-1 h-12 w-full rounded-full font-semibold text-[var(--pf-blue)]">
        {no}
      </button>
    </Sheet>
  );
}
