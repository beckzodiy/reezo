// What moves in ELEVEL, in the manner of React Bits: the name comes up letter by letter, once, and a card lights up under the finger.
// Pages that are opened many times a day are there at once.

import type { PointerEvent } from "react";
import { vars } from "./art";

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
