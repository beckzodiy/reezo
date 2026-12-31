import { useEffect, useRef } from "react";
import { formatBand } from "@/lib/bands";
import { vars } from "./art";

const HIGH = 9;
/** Degrees that the scale goes round */
const SWING = 240;
const [X, Y, RADIUS] = [160, 158, 126];

const toPoint = (band: number, radius: number): [number, number] => {
  const angle = ((210 - (band / HIGH) * SWING) * Math.PI) / 180;
  return [X + radius * Math.cos(angle), Y - radius * Math.sin(angle)];
};
const write = (band: number, radius: number) => toPoint(band, radius).map((n) => n.toFixed(1)).join(" ");

/** So many strokes lie between two bands */
const FINE = 8;
const STROKES = Array.from({ length: HIGH * FINE + 1 }, (_, i) => i / FINE);
/** From amber to red, as the band goes up */
const toColor = (band: number) => `color-mix(in oklab, #ff3d2e ${Math.round((band / HIGH) * 100)}%, #ffc25e)`;
const WHOLES = Array.from({ length: HIGH + 1 }, (_, i) => i);

const easeBoth = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOver = (t: number) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
/** Like the needle of a car: over the whole scale and back to where it belongs */
const UP_MS = 620;
const BACK_MS = 900;
const MOVE_MS = 700;
let hasSwung = false;

/** The band from 0 to 9 like the speed of a car, and what is still missing to the target */
export default function Dial({ band: level, target, onGoal }: { band: number | null; target: number; onGoal: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef<number | null>(null);

  useEffect(() => {
    const find = <T extends Element>(name: string) => root.current!.querySelector<T>(`[data-part="${name}"]`)!;
    const number = find("number");
    const ticks = Array.from(root.current!.querySelectorAll("[data-tick]"));
    const show = (value: number, isLast = false) => {
      shown.current = value;
      ticks.forEach((tick, i) => tick.toggleAttribute("data-on", value > 0 && i / FINE <= value + 0.02));
      number.textContent = isLast && level === null ? "–" : formatBand(value);
    };
    const to = level ?? 0;
    const from = shown.current;
    // Over the whole scale only when the app opens. Who comes back to this page wants to see the band
    if ((from === null && hasSwung) || matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden) return show(to, true);
    hasSwung = true;
    const up = from === null ? UP_MS : 0;
    const all = up + (from === null ? BACK_MS : MOVE_MS);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      // The first picture can be from before the start
      const time = Math.max(0, now - start);
      if (time >= all) return show(to, true);
      const part = (time - up) / (all - up);
      const value = time < up ? HIGH * easeBoth(time / up) : from === null ? HIGH + (to - HIGH) * easeBoth(part) : from + (to - from) * easeOver(part);
      show(Math.min(HIGH, Math.max(0, value)));
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [level]);

  return (
    <div className="el-dial" ref={root}>
      <svg viewBox="0 0 320 252" role="img" aria-label={`Band: ${level === null ? "–" : formatBand(level)}`}>
        <g strokeLinecap="round">
          {STROKES.map((band) => {
            const isWhole = Number.isInteger(band);
            return <path key={band} data-tick data-next={(band <= target && band > (level ?? 0)) || undefined} d={`M${write(band, RADIUS + 11)}L${write(band, RADIUS - (isWhole ? 15 : 9))}`} strokeWidth={isWhole ? 3.4 : 2.6} style={vars({ "--c": toColor(band) })} />;
          })}
          <path d={`M${write(target, RADIUS + 20)}L${write(target, RADIUS - 17)}`} stroke="#fff" strokeWidth="4" />
        </g>
        {WHOLES.map((number) => {
          const [x, y] = toPoint(number, RADIUS - 31);
          return (
            <text key={number} x={x.toFixed(1)} y={(y + 4.5).toFixed(1)}>
              {number}
            </text>
          );
        })}
      </svg>
      <div className="el-dial-middle">
        <b data-part="number" className="el-num">
          {level === null ? "–" : formatBand(level)}
        </b>
        <button type="button" onClick={onGoal} className="el-goal el-press">
          Maqsad {formatBand(target)}
        </button>
      </div>
      {level !== null && <span className="el-tag">taxminiy</span>}
    </div>
  );
}

/** The same strokes in a line, as on a ruler: one for every half band, and a long one for every whole band. `part` and `mark` lie
 *  between 0 and 1. Each stroke is a thing of its own, because Safari does not put the pieces of a mask where they belong */
const HALVES = Array.from({ length: HIGH * 2 + 1 }, (_, i) => i / 2);
export const Ruler = ({ part, mark }: { part: number; mark?: number }) => (
  <span aria-hidden className="el-ruler">
    {HALVES.map((band) => (
      <i key={band} data-long={Number.isInteger(band) || undefined} data-mark={(mark !== undefined && Math.round(mark * HIGH * 2) === band * 2) || undefined} style={part > 0 && band / HIGH <= part + 0.005 ? { background: toColor(band) } : undefined} />
    ))}
  </span>
);

/** For one skill or one mark */
export const Bar = ({ band, target }: { band: number | null; target?: number }) => <Ruler part={(band ?? 0) / HIGH} mark={target === undefined ? undefined : target / HIGH} />;
