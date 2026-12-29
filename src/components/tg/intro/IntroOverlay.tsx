"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { vibrate } from "@/lib/haptics";
import { playEffect } from "@/lib/sound";
import { useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import { BEATS, type Beat } from "./celebration";
import { getPages, type PagedIntro } from "./pages";
import Scene from "./Scene";
import { I } from "./texts";
import "./intro.css";

/** A finger that moves further than this turns the page */
const SWIPE = 45;
const FADE_MS = 250;

/**
 * An introduction over the whole app: the welcome, Premium that was bought, or Premium as a gift. `onClose` is called when it
 * is over or skipped. A new student sees only one page of the welcome.
 */
export default function IntroOverlay({
  intro,
  isAgain,
  until,
  onClose,
}: {
  intro: PagedIntro;
  /** The student has opened it from the profile */
  isAgain: boolean;
  /** The day on which Premium ends */
  until: string | null;
  onClose: () => void;
}) {
  const celebration = intro.kind === "welcome" ? null : intro.kind;
  const isFirst = !celebration && !isAgain;
  const [page, setPage] = useState(0);
  const [isOpen, setOpen] = useState(!celebration);
  const [isLeaving, setLeaving] = useState(false);
  const pages = getPages(intro, until, isOpen, isAgain);
  const { title, text, quote, move, hero } = pages[page];
  const isLast = page === pages.length - 1;

  const close = () => {
    if (isLeaving) return;
    setLeaving(true);
    setTimeout(onClose, FADE_MS);
  };
  /** Nothing can be turned while the celebration has not come to its big moment. Returns whether there is such a page. */
  const turnTo = (next: number) => {
    const isPage = isOpen && next >= 0 && next < pages.length && next !== page;
    if (isPage) setPage(next);
    return isPage;
  };
  useSwipeLock();
  useBackButton(() => void (turnTo(page - 1) || close()));
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => root.current?.focus({ preventScroll: true }), []);

  // ─── The celebration ───

  const onBeat = useCallback((beat: Beat) => {
    if (beat === "land") vibrate("light");
    else if (beat === "burst") {
      playEffect("reveal");
      setOpen(true);
    } else if (beat === "end") playEffect("reward");
  }, []);
  useEffect(() => {
    if (!celebration) return;
    ["badge", "heart", "gift-open"].forEach((name) => (new Image().src = `/intro/${name}.webp`)); // nothing should come too late
    const timers = BEATS[celebration].map(([second, beat]) => setTimeout(onBeat, second * 1000, beat));
    return () => timers.forEach(clearTimeout);
  }, [celebration, onBeat]);

  // ─── Swipes and taps ───

  const finger = useRef<{ x: number; y: number } | null>(null);
  const onDown = ({ target, clientX: x, clientY: y, isPrimary }: PointerEvent) => {
    finger.current = isPrimary && !(target as Element).closest("button") ? { x, y } : null;
  };
  const onUp = ({ clientX, clientY }: PointerEvent) => {
    const from = finger.current;
    finger.current = null;
    if (!from) return;
    const [dx, dy] = [clientX - from.x, clientY - from.y];
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.3) turnTo(page + (dx < 0 ? 1 : -1));
  };
  const onKeyDown = ({ key }: KeyboardEvent) => {
    if (key === "Escape") close();
    if (key === "ArrowRight") turnTo(page + 1);
    if (key === "ArrowLeft") turnTo(page - 1);
  };

  return (
    <motion.div
      ref={root}
      role="dialog"
      aria-modal
      aria-label={pages[0].title}
      tabIndex={-1}
      initial={false}
      animate={{ opacity: isLeaving ? 0 : 1 }}
      transition={{ duration: FADE_MS / 1000 }}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={() => (finger.current = null)}
      onKeyDown={onKeyDown}
      className="tg-sky fixed inset-0 z-50 flex touch-none select-none flex-col overflow-hidden px-3 focus:outline-none"
    >
      <button
        type="button"
        onClick={close}
        className={`tg-over tg-press relative z-10 -mb-4 min-h-[2.75rem] self-end rounded-full px-4 text-sm font-bold ${isFirst ? "invisible" : ""}`}
        style={{ marginTop: "calc(var(--tg-top) + 0.75rem)" }}
      >
        {I.skip}
      </button>
      <div className="relative min-h-[6rem] flex-1" onClick={() => void turnTo(page + 1)}>
        <Scene
          move={move}
          hero={hero}
          box={intro.kind === "gift" && page === 0 ? (isOpen ? "open" : "closed") : null}
          isParty={celebration !== null && page === 0 && isOpen}
        />
      </div>

      <div
        className="relative z-10 mx-auto flex min-h-0 w-full max-w-md flex-col rounded-[2rem] bg-tg-card px-5 pb-5 pt-6 text-center shadow-lg"
        style={{ marginBottom: "max(0.75rem, var(--tg-bottom))" }}
      >
        <div aria-live="polite" className="flex min-h-[5.75rem] touch-pan-y flex-col overflow-y-auto overscroll-contain [justify-content:safe_center]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={title} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }}>
              <h2 className="font-heading text-xl font-bold leading-tight [overflow-wrap:anywhere] min-[360px]:text-2xl">{title}</h2>
              {quote && <p className="mt-3 rounded-2xl bg-tg-soft px-4 py-2.5 font-semibold [overflow-wrap:anywhere]">{quote}</p>}
              <p className="tg-hint mt-2">{text}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        {isFirst ? (
          <div className="h-4 flex-shrink-0" />
        ) : (
          <div role="group" aria-label={I.pages} className="my-1 flex flex-shrink-0 justify-center">
            {pages.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={I.page(i + 1)}
                aria-current={i === page ? "step" : undefined}
                disabled={!isOpen}
                onClick={() => turnTo(i)}
                className="grid h-11 w-9 place-items-center"
              >
                <span className={`block h-2 rounded-full transition-all duration-300 ${i === page ? "w-6 bg-tg-main" : "w-2 bg-tg-line"}`} />
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          disabled={!isOpen}
          onClick={() => {
            if (turnTo(page + 1)) return;
            playEffect("right");
            close();
          }}
          className="tg-button w-full flex-shrink-0 rounded-full py-3.5 font-heading font-bold"
        >
          {!isLast ? I.next : intro.kind === "welcome" ? I.start : I.go}
        </button>
      </div>
    </motion.div>
  );
}
