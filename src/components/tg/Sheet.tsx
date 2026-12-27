"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";

/** Smaller changes come from the bars of the phone, and not from its keyboard */
const LEAST_KEYBOARD = 120;

/** How much of the page the keyboard covers. An iPhone lays it over the page and does not make the page smaller */
function useKeyboard(): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const screen = window.visualViewport;
    if (!screen) return;
    const measure = () => {
      const covered = Math.round(window.innerHeight - screen.height - screen.offsetTop);
      setHeight(covered > LEAST_KEYBOARD ? covered : 0);
    };
    measure();
    screen.addEventListener("resize", measure);
    screen.addEventListener("scroll", measure);
    return () => {
      screen.removeEventListener("resize", measure);
      screen.removeEventListener("scroll", measure);
    };
  }, []);
  return height;
}

/** A panel that slides up over the screen. A tap beside it closes it. */
export default function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const keyboard = useKeyboard();
  const bottom = keyboard ? `${keyboard}px` : "var(--tg-bottom)";
  // What had the focus gets it back afterwards
  useEffect(() => {
    const before = document.activeElement;
    ref.current?.focus({ preventScroll: true });
    return () => {
      if (before instanceof HTMLElement) before.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div className="tg-sheet fixed inset-0 z-50 flex flex-col justify-end bg-[var(--tg-dim)] p-3" onClick={onClose}>
      <motion.div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal
        aria-label={label}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          // Only the sheet closes, and not the screen under it
          event.stopPropagation();
          onClose();
        }}
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 36 }}
        onClick={(event) => event.stopPropagation()}
        className="mx-auto w-full max-w-md focus:outline-none"
        style={{ paddingBottom: bottom }}
      >
        <div className="tg-float-card rounded-[1.75rem]">
          {/* Scrolls on very small phones and with very large letters */}
          <div
            data-scroll
            className="overflow-y-auto rounded-[inherit] p-5 text-center"
            style={{ maxHeight: `calc(100vh - var(--tg-top) - ${bottom} - 1.5rem)` }}
          >
            {children}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
