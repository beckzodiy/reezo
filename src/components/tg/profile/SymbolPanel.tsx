"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useBackButton } from "@/lib/telegramWebApp";
import { BADGE_GROUPS, EMOJI_GROUPS, type Sign } from "@/lib/symbols";
import type { PanelKind } from "./context";
import { Badge, Icon, SearchField } from "./parts";
import { P, simplify } from "./texts";

const GROUPS = { badge: BADGE_GROUPS, emoji: EMOJI_GROUPS };
/** The panel begins this far under the top of the name */
const DISTANCE = 36;

const POP = {
  initial: { opacity: 0, scale: 0.12 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.3, transition: { duration: 0.18 } },
  transition: { type: "spring", stiffness: 420, damping: 32 },
} as const;

/** Floats under the name on the profile and shows everything that can stand next to it. */
export default function SymbolPanel({
  kind,
  anchor,
  chosen,
  onPick,
  onClose,
}: {
  kind: PanelKind;
  /** The top right corner of the name, on the page */
  anchor: { x: number; y: number };
  chosen: string | null;
  /** Null takes the emoji away */
  onPick: (id: string | null) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [current, setCurrent] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const kinds = useRef<HTMLDivElement>(null);
  const cells = useRef<HTMLDivElement>(null);
  /** Until when the list is on its way to a group that was chosen */
  const movingUntil = useRef(0);
  const behavior = useReducedMotion() ? "auto" : "smooth";
  const groups = GROUPS[kind];
  const sought = simplify(query.trim());
  const found = groups.flatMap((g) => g.signs).filter(([, name, english]) => simplify(`${name} ${english}`).includes(sought));

  useBackButton(onClose);
  useEffect(() => panel.current?.focus({ preventScroll: true }), []);

  // The symbol of the current group stays in sight
  useEffect(() => {
    const strip = kinds.current!;
    const button = strip.children[current] as HTMLElement;
    strip.scrollTo({ left: button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2, behavior });
  }, [current, behavior]);

  const showGroup = (index: number) => {
    setQuery("");
    setCurrent(index);
    movingUntil.current = Date.now() + 800;
    // After the search all groups have to be drawn again first
    requestAnimationFrame(() => {
      const section = cells.current?.querySelectorAll("section")[index];
      if (section) cells.current?.scrollTo({ top: section.offsetTop - 2, behavior });
    });
  };

  const followScroll = () => {
    const list = cells.current!;
    if (sought || Date.now() < movingUntil.current) return;
    const isAtEnd = list.scrollTop + list.clientHeight >= list.scrollHeight - 2;
    const passed = Array.from(list.querySelectorAll("section")).filter((s) => s.offsetTop <= list.scrollTop + 40).length;
    setCurrent(isAtEnd ? groups.length - 1 : Math.max(0, passed - 1));
  };

  const drawSigns = (signs: readonly Sign[]) => (
    <div>
      {signs.map(([id, name]) => (
        <button
          key={id}
          type="button"
          aria-label={name}
          aria-pressed={id === chosen}
          onClick={() => onPick(kind === "emoji" && id === chosen ? null : id)}
          className="pf-cell"
        >
          {kind === "emoji" ? id : <Badge id={id} size={28} />}
        </button>
      ))}
    </div>
  );

  // The dots do not leave the window next to a very long name
  const x = Math.min(anchor.x, window.innerWidth - 48);
  const left = Math.max(16, window.innerWidth / 2 - 272);
  return (
    <div className="pf fixed inset-0 z-[42]" onKeyDown={(event) => event.key === "Escape" && onClose()}>
      <button type="button" tabIndex={-1} aria-label={P.back} onClick={onClose} className="absolute inset-0 cursor-default" />
      <motion.span {...POP} className="pf-dot" style={{ left: x + 12, top: anchor.y + 17 }} />
      <motion.div
        {...POP}
        ref={panel}
        role="dialog"
        aria-modal
        aria-label={P.panel[kind]}
        tabIndex={-1}
        className="pf-panel inset-x-4 mx-auto max-h-[21.25rem] max-w-[34rem] outline-none"
        style={{
          originX: `${x + 25 - left}px`, // it grows out of the dots
          originY: 0,
          // It moves up if the keyboard leaves no room for it
          top: `clamp(var(--pf-top), 100% - 14rem, ${anchor.y + DISTANCE}px)`,
          bottom: "max(0.75rem, var(--tg-bottom))",
        }}
      >
        <div ref={kinds} className="pf-kinds">
          {groups.map(({ name, icon }, i) => (
            <button key={name} type="button" aria-label={name} aria-pressed={!sought && i === current} onClick={() => showGroup(i)} className="pf-kind">
              <Icon name={icon} size={24} className="relative" />
            </button>
          ))}
        </div>
        <SearchField value={query} label={kind === "emoji" ? P.panel.findEmoji : P.panel.findBadge} onChange={setQuery} />
        <div ref={cells} onScroll={followScroll} className="pf-cells">
          {!sought ? (
            groups.map(({ name, signs }) => (
              <section key={name}>
                <h3>{name}</h3>
                {drawSigns(signs)}
              </section>
            ))
          ) : found.length > 0 ? (
            <section>
              <h3>{P.panel.found}</h3>
              {drawSigns(found)}
            </section>
          ) : (
            <p className="px-5 py-14 text-center text-[var(--pf-soft)]">{P.nothingFound}</p>
          )}
        </div>
        {kind === "emoji" && chosen && (
          <button type="button" onClick={() => onPick(null)} className="h-12 flex-shrink-0 border-t border-[var(--pf-line)] text-[var(--pf-red)]">
            {P.panel.removeEmoji}
          </button>
        )}
      </motion.div>
      <motion.span {...POP} className="pf-dot pf-dot-big" style={{ left: x + 17, top: anchor.y + 27.5 }} />
    </div>
  );
}
