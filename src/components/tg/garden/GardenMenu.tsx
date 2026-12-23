"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TreeDeciduous, Warehouse, X } from "lucide-react";
import { T } from "./texts";

export type Panel = "trees" | "warehouse";

/** Diameter of the closed menu */
const CLOSED = 72;
const WIDEST = 384;
const SPRING = { type: "spring", stiffness: 380, damping: 34 } as const;

const ICONS = [
  { panel: "trees", label: T.trees.open, icon: TreeDeciduous },
  { panel: "warehouse", label: T.warehouse.open, icon: Warehouse },
] as const;

/**
 * One round button with two icons over the garden. A tap on an icon lets the circle grow into its
 * panel, and the panel shrinks back into the same circle.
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
  const [height, setHeight] = useState(CLOSED);
  const content = useRef<HTMLDivElement>(null);
  const isOpen = open !== null;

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
      <motion.div
        initial={false}
        animate={{ width: isOpen ? width : CLOSED, height: isOpen ? height : CLOSED, borderRadius: isOpen ? 28 : CLOSED / 2 }}
        transition={SPRING}
        className="tg-glass tg-glass-regular relative overflow-hidden"
      >
        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              key={open}
              ref={content}
              role="dialog"
              tabIndex={-1}
              aria-label={ICONS.find((i) => i.panel === open)!.label}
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
            <motion.div
              key="icons"
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2"
            >
              {ICONS.map(({ panel, icon: Icon }) => (
                <Icon key={panel} className="h-6 w-6" />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      {!open && (
        // A little bigger than the circle, so that each half is easy to hit
        <div className="absolute -inset-2 flex flex-col">
          {ICONS.map(({ panel, label }, i) => (
            <button
              key={panel}
              type="button"
              aria-label={label}
              aria-expanded={false}
              onClick={() => onOpen(panel)}
              className={`flex-1 ${i ? "rounded-b-full" : "rounded-t-full"}`}
            />
          ))}
        </div>
      )}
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
