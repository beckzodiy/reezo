import type { MouseEvent, ReactNode } from "react";
import { ChevronRight, Lock } from "lucide-react";
import { N } from "./texts";

const SHAKE = ["none", "translateX(-5px)", "translateX(4px)", "translateX(-2px)", "none"];

/** A way to talk. With `onLocked` in place of `onOpen` it has a lock: it does not open but shakes, and `onLocked` tells why */
export default function SpeakRow({
  picture,
  title,
  text,
  note,
  onLocked,
  onOpen,
}: {
  picture: ReactNode;
  title: string;
  text: string;
  /** Stands in gold beside the title */
  note?: string | false;
  onLocked?: () => void;
  onOpen?: () => void;
}) {
  const isLocked = onLocked !== undefined;
  const refuse = ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) currentTarget.animate({ transform: SHAKE }, 320);
    onLocked?.();
  };
  return (
    <button type="button" aria-disabled={isLocked || undefined} onClick={isLocked ? refuse : onOpen} className="tg-card flex w-full items-center gap-3 rounded-2xl p-3 text-left active:opacity-70">
      <span aria-hidden className={`flex h-14 w-14 flex-shrink-0 items-center justify-center ${isLocked ? "opacity-60" : ""}`}>{picture}</span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-heading font-bold">{title}</span>
          {note && <span className="rounded-full bg-tg-gold-tint px-2 py-0.5 text-xs font-bold text-tg-gold-text">{note}</span>}
        </span>
        <span className="tg-hint mt-0.5 block text-[13px] leading-snug">{text}</span>
      </span>
      {isLocked ? (
        <Lock aria-label={N.lock} className="tg-hint mr-0.5 h-5 w-5 flex-shrink-0" strokeWidth={2.5} />
      ) : (
        <ChevronRight aria-hidden className="tg-hint h-5 w-5 flex-shrink-0" />
      )}
    </button>
  );
}
