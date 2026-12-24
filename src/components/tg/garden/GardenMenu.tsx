"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TreeDeciduous, Warehouse, X } from "lucide-react";
import { T } from "./texts";

export type Panel = "trees" | "warehouse";

/** Diameter of a closed button, and the space between the two */
const CLOSED = 52;
const GAP = 10;
const WIDEST = 384;
const SPRING = { type: "spring", stiffness: 380, damping: 34 } as const;

const ICONS = [
  { panel: "trees", label: T.trees.open, icon: TreeDeciduous },
  { panel: "warehouse", label: T.warehouse.open, icon: Warehouse },
] as const;

/**
 * Two round buttons over the garden, one under the other. A tap lets the circle grow into its panel,
 * and the panel shrinks back into the same circle.
 */
export default function GardenMenu({
  open,
  page,
  onOpen,
  onHeight,
  children,
}: {
  open: Panel | null;
  /** Another page of the same panel starts at its top */
  page: string | null;
  onOpen: (panel: Panel | null) => void;
  /** Tells the height of the open panel, or 0 */
  onHeight: (height: number) => void;
  children: ReactNode;
}) {
  const [width, setWidth] = useState(WIDEST);
  /** Of the open panel */
  const [height, setHeight] = useState(CLOSED);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const measure = () => setWidth(Math.min(WIDEST, window.innerWidth - 24));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    const element = content.current;
    if (!open || !element) return onHeight(0);
    const observer = new ResizeObserver(() => {
      setHeight(element.offsetHeight);
      onHeight(element.offsetHeight);
    });
    observer.observe(element);
    element.focus({ preventScroll: true });
    return () => observer.disconnect();
  }, [open, onHeight]);

  useEffect(() => {
    content.current?.scrollTo(0, 0);
  }, [page]);

  return (
    <div className="tg-garden-menu absolute right-3 z-20" style={{ top: "calc(var(--tg-top) + 0.75rem)" }}>
      {ICONS.map(({ panel, label, icon: Icon }, i) => {
        const isOpen = open === panel;
        // An open panel takes the place of both buttons
        const isAway = open !== null && !isOpen;
        return (
          <motion.div
            key={panel}
            initial={false}
            animate={{
              top: isOpen ? 0 : i * (CLOSED + GAP),
              width: isOpen ? width : CLOSED,
              height: isOpen ? height : CLOSED,
              borderRadius: isOpen ? 28 : CLOSED / 2,
              opacity: isAway ? 0 : 1,
            }}
            transition={SPRING}
            className={`tg-glass tg-glass-regular absolute right-0 overflow-hidden ${isOpen ? "z-10" : ""} ${isAway ? "pointer-events-none" : ""}`}
          >
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  key="panel"
                  ref={content}
                  role="dialog"
                  tabIndex={-1}
                  aria-label={label}
                  onKeyDown={(event) => event.key === "Escape" && onOpen(null)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { delay: 0.08 } }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  className="absolute right-0 top-0 overflow-y-auto overscroll-contain focus:outline-none"
                  style={{ width, maxHeight: "calc(100vh - var(--tg-top) - max(0.75rem, var(--tg-bottom)) - 5.75rem)" }}
                >
                  {children}
                </motion.div>
              ) : (
                <motion.button
                  key="button"
                  type="button"
                  aria-label={label}
                  aria-expanded={false}
                  disabled={isAway}
                  onClick={() => onOpen(panel)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  className="absolute inset-0 grid place-items-center rounded-full"
                >
                  <Icon className="h-6 w-6" />
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}

export function PanelHeader({ title, onClose, children }: { title: string; onClose: () => void; children?: ReactNode }) {
  return (
    <header className="flex h-14 items-center gap-1 pl-4 pr-1.5">
      {children}
      <h2 className="flex-1 truncate font-heading text-lg font-bold">{title}</h2>
      <button type="button" onClick={onClose} aria-label={T.close} className="tg-hint flex h-11 w-11 items-center justify-center rounded-full">
        <X className="h-5 w-5" />
      </button>
    </header>
  );
}
