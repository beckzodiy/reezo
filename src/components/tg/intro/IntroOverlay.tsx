"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getModelLook, type Species } from "@/lib/garden";
import type { TreeIntro } from "@/lib/gifts";
import { vibrate } from "@/lib/haptics";
import { playEffect } from "@/lib/sound";
import { useBackButton, useSwipeLock } from "@/lib/telegramWebApp";
import Bota from "../bota/Bota";
import { BEATS, type Beat } from "../garden/celebration";
import GardenCanvas, { type GardenHandle } from "../garden/GardenCanvas";
import { useTheme } from "../garden/useTheme";
import FlatScene from "./FlatScene";
import { getPages, type TreeState } from "./pages";
import { I } from "./texts";
import { canTry, endTry, startTry } from "./tries";

/** A celebration does not wait longer than this for the 3D garden */
const PATIENCE_MS = 7000;
/** A finger that moves further than this turns the page */
const SWIPE = 45;
const FADE_MS = 250;

/**
 * An introduction over the whole app: the welcome, Premium that was bought, or Premium as a gift. The island of the
 * life tree stands in the middle and turns to another side on every page. `onClose` is called when it is over or skipped.
 * A new student sees only one page of the welcome, with pictures, because the 3D garden would take too long to load.
 */
export default function IntroOverlay({
  intro,
  isAgain,
  species: own,
  until,
  onClose,
}: {
  intro: TreeIntro;
  /** The student has opened it from the profile */
  isAgain: boolean;
  /** The tree of the student */
  species: Species;
  /** The day on which Premium ends */
  until: string | null;
  onClose: () => void;
}) {
  const celebration = intro.kind === "welcome" ? null : intro.kind;
  const isFirst = !celebration && !isAgain;
  const theme = useTheme();
  const scene = useRef<GardenHandle>(null);
  const [mode, setMode] = useState<"waiting" | "3d" | "flat">(() => (!isFirst && canTry() ? "waiting" : "flat"));
  /** Goes up when the garden is there, also when it had to be built again */
  const [round, setRound] = useState(0);
  const [page, setPage] = useState(0);
  const [isOpen, setOpen] = useState(!celebration);
  const [isLeaving, setLeaving] = useState(false);
  const pages = getPages(intro, until, isOpen, isAgain);
  const { title, text, quote, yaw, hero = null, trees, flatTrees } = pages[page];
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

  // ─── The tree ───

  const [tree, setTree] = useState<Required<Omit<TreeState, "seconds">>>({ species: own, stage: 6, basket: 0 });
  useEffect(() => {
    const states = (mode === "flat" && flatTrees) || trees || [{}];
    let timer = 0;
    const show = (i: number) => {
      const { seconds = 0, ...state } = states[i];
      // Another kind stays for the other pages, because a new tree would have to grow first
      setTree((old) => ({ species: old.species, stage: 6, basket: 0, ...state }));
      if (i + 1 < states.length) timer = window.setTimeout(show, seconds * 1000, i + 1);
    };
    show(0);
    return () => clearTimeout(timer);
  }, [trees, flatTrees, mode]);

  // ─── The celebration ───

  const onBeat = useCallback((beat: Beat) => {
    if (beat === "land") vibrate("light");
    else if (beat === "burst") {
      playEffect("reveal");
      setOpen(true);
    } else if (beat === "end") playEffect("reward");
  }, []);

  const hasCelebrated = useRef(false);
  useEffect(() => {
    const garden = scene.current;
    if (mode !== "3d" || !garden) return;
    if (celebration && !hasCelebrated.current) {
      hasCelebrated.current = true;
      garden.face(yaw, true);
      garden.celebrate(celebration, onBeat);
    } else {
      setOpen(true); // the garden had to be built again in the middle of the celebration
      garden.face(yaw);
      garden.present(hero);
    }
  }, [mode, round, celebration, yaw, hero, onBeat]);

  useEffect(() => {
    if (mode !== "flat" || !celebration) return;
    if (hasCelebrated.current) return setOpen(true); // it was lost in the middle of the celebration
    hasCelebrated.current = true;
    const timers = BEATS[celebration].map(([second, beat]) => setTimeout(onBeat, second * 1000, beat));
    return () => {
      timers.forEach(clearTimeout);
      hasCelebrated.current = false;
    };
  }, [mode, celebration, onBeat]);

  useEffect(() => {
    if (mode !== "waiting" || !celebration) return;
    const timer = setTimeout(() => setMode("flat"), PATIENCE_MS);
    return () => clearTimeout(timer);
  }, [mode, celebration]);

  useEffect(() => {
    if (mode === "flat") return;
    if (mode === "waiting") startTry();
    // After a while it is clear that this phone can draw the garden
    const timer = mode === "3d" ? setTimeout(endTry, 3000) : undefined;
    window.addEventListener("pagehide", endTry);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", endTry);
    };
  }, [mode]);
  useEffect(() => endTry, []);

  // ─── Room for the island ───

  const root = useRef<HTMLDivElement>(null);
  /** From the skip button to the card. Its size also changes with the edges that Telegram covers. */
  const space = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ top: 100, bottom: 260, free: 400 });
  useLayoutEffect(() => {
    const measure = () => {
      const { offsetTop: top, offsetHeight: free } = space.current!;
      setRoom({ top, bottom: root.current!.clientHeight - top - free, free });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root.current!);
    observer.observe(space.current!);
    root.current!.focus({ preventScroll: true });
    return () => observer.disconnect();
  }, []);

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
    // The finger has turned the island a little: it goes back to its side
    else if (Math.abs(dx) > 8) scene.current?.reset();
  };
  const onTap = () => void turnTo(page + 1);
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
      {mode !== "flat" && (
        <GardenCanvas
          look={getModelLook(tree.species, tree.stage, tree.basket)}
          stage={tree.stage}
          theme={theme}
          pad={room}
          paused={false}
          isShow
          handle={scene}
          onReady={(has3D) => {
            setMode(has3D ? "3d" : "flat");
            setRound((old) => old + 1);
          }}
          onTap={onTap}
        />
      )}
      <AnimatePresence initial={false}>
        {mode !== "3d" && (
          <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="absolute inset-0">
            <FlatScene
              species={tree.species}
              stage={tree.stage}
              hero={isOpen ? hero : null}
              box={mode === "flat" && intro.kind === "gift" && page === 0 ? (isOpen ? "open" : "closed") : null}
              isParty={celebration !== null && page === 0 && isOpen}
              isWaiting={mode === "waiting"}
              pad={room}
              free={room.free}
              onTap={onTap}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={close}
        className={`tg-over tg-press relative z-10 -mb-4 min-h-[2.75rem] self-end rounded-full px-4 text-sm font-bold ${isFirst ? "invisible" : ""}`}
        style={{ marginTop: "calc(var(--tg-top) + 0.75rem)" }}
      >
        {I.skip}
      </button>
      <div ref={space} className="pointer-events-none min-h-[6rem] flex-1" />

      <div
        className="tg-over relative z-10 mx-auto flex min-h-0 w-full max-w-md flex-col rounded-[2rem] px-5 pb-5 pt-6 text-center"
        style={{ marginBottom: "max(0.75rem, var(--tg-bottom))" }}
      >
        {isFirst && <Bota move="hello" className="pointer-events-none absolute bottom-full right-5 -mb-3 w-[clamp(5rem,17vh,8rem)]" />}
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
