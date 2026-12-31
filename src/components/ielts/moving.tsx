// What moves in ELEVEL, in the manner of React Bits: letters that come up, figures that count, and light under the finger.
// All of it is our own and small, because the phone has to do it: only transforms and opacity move, and nothing draws in a loop.

import { useEffect, useRef, type PointerEvent } from "react";
import { vars } from "./art";

const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden;

/** The letters come up one after another. Who listens hears the word once */
export const Letters = ({ text, className = "" }: { text: string; className?: string }) => (
  <h1 aria-label={text} className={`el-letters ${className}`}>
    {Array.from(text).map((letter, i) => (
      <span key={i} aria-hidden style={vars({ "--n": i })}>
        {letter === " " ? "\u00a0" : letter}
      </span>
    ))}
  </h1>
);

const COUNT_MS = 1100;
const plain = (value: number) => String(Math.round(value));

/** Counts up to its value, and later on from the old one to the new */
export function Count({ to, write = plain }: { to: number; write?: (value: number) => string }) {
  const root = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const latest = useRef(write);
  latest.current = write;
  useEffect(() => {
    const show = (value: number) => {
      shown.current = value;
      if (root.current) root.current.textContent = latest.current(value);
    };
    const from = shown.current;
    if (from === to || isStill()) return show(to);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const part = Math.min(1, Math.max(0, now - start) / COUNT_MS);
      show(from + (to - from) * (1 - (1 - part) ** 4));
      if (part < 1) frame = requestAnimationFrame(step);
      else show(to);
    });
    return () => cancelAnimationFrame(frame);
  }, [to]);
  // React must not write here again: the effect does
  const first = useRef(write(to));
  return <span ref={root}>{first.current}</span>;
}

/** The card under the finger lights up where it is touched. For the element around all cards */
export const light = {
  onPointerDown: shine,
  onPointerMove: shine,
  onPointerUp: darken,
  onPointerCancel: darken,
  onPointerLeave: darken,
};
let lit: HTMLElement | null = null;
function shine({ target, clientX, clientY }: PointerEvent) {
  const card = (target as Element).closest?.<HTMLElement>(".el-glass") ?? null;
  if (card !== lit) darken();
  if (!card) return;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--x", `${clientX - box.left}px`);
  card.style.setProperty("--y", `${clientY - box.top}px`);
  card.dataset.lit = "";
  lit = card;
}
function darken() {
  if (lit) delete lit.dataset.lit;
  lit = null;
}
