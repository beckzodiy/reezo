import { useEffect, useRef } from "react";
import { formatBand } from "@/lib/bands";

const HIGH = 9;
/** Degrees that the scale goes round */
const SWING = 240;
const [X, Y, RADIUS] = [160, 158, 126];

const toPoint = (band: number, radius: number): [number, number] => {
  const angle = ((210 - (band / HIGH) * SWING) * Math.PI) / 180;
  return [X + radius * Math.cos(angle), Y - radius * Math.sin(angle)];
};
const write = (band: number, radius: number) => toPoint(band, radius).map((n) => n.toFixed(1)).join(" ");
const arc = (from: number, to: number, radius = RADIUS) => `M${write(from, radius)}A${radius} ${radius} 0 ${((to - from) / HIGH) * SWING > 180 ? 1 : 0} 1 ${write(to, radius)}`;

const HALVES = Array.from({ length: HIGH * 2 + 1 }, (_, i) => i / 2);
const WHOLES = Array.from({ length: HIGH + 1 }, (_, i) => i);

const easeBoth = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOver = (t: number) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
/** Like the needle of a car: over the whole scale and back to where it belongs */
const UP_MS = 620;
const BACK_MS = 900;
const MOVE_MS = 700;

/** The band from 0 to 9 like the speed of a car, and what is still missing to the target */
export default function Dial({ band, target, onGoal }: { band: number | null; target: number; onGoal: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef<number | null>(null);

  useEffect(() => {
    const find = <T extends Element>(name: string) => root.current!.querySelector<T>(`[data-part="${name}"]`)!;
    const [line, tip, glow, gap, number] = [find("line"), find("tip"), find("glow"), find("gap"), find("number")];
    const ticks = Array.from(root.current!.querySelectorAll("[data-tick]"));
    const show = (value: number, isLast = false) => {
      shown.current = value;
      const [x, y] = toPoint(value, RADIUS);
      line.setAttribute("stroke-dasharray", `${value} 20`);
      for (const dot of [tip, glow]) {
        dot.setAttribute("cx", x.toFixed(1));
        dot.setAttribute("cy", y.toFixed(1));
      }
      ticks.forEach((tick, i) => tick.toggleAttribute("data-on", i / 2 <= value + 0.02));
      gap.setAttribute("d", value < target - 0.35 ? arc(value + 0.32, target - 0.12) : "");
      number.textContent = isLast && band === null ? "–" : formatBand(value);
    };
    const to = band ?? 0;
    const from = shown.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden) return show(to, true);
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
  }, [band, target]);

  return (
    <div className="el-dial" ref={root}>
      <svg viewBox="0 0 320 252" role="img" aria-label={`Band: ${band === null ? "–" : formatBand(band)}`}>
        <defs>
          <linearGradient id="el-heat" x1="0" y1="1" x2="1" y2="0">
            <stop stopColor="#ffb454" />
            <stop offset=".5" stopColor="#ff7d55" />
            <stop offset="1" stopColor="#df3038" />
          </linearGradient>
          <radialGradient id="el-glow">
            <stop stopColor="#ff6b4d" stopOpacity=".75" />
            <stop offset="1" stopColor="#ff6b4d" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g fill="none" strokeLinecap="round">
          <path d={arc(0, HIGH)} stroke="#c8593a" strokeOpacity=".16" strokeWidth="26" />
          <path d={arc(0, HIGH)} stroke="#fff" strokeOpacity=".78" strokeWidth="22" />
          <path data-part="gap" stroke="#e8453c" strokeOpacity=".5" strokeWidth="3.5" strokeDasharray=".1 8" />
          <circle data-part="glow" r="34" fill="url(#el-glow)" />
          <path data-part="line" d={arc(0, HIGH)} pathLength={HIGH} stroke="url(#el-heat)" strokeWidth="22" strokeDasharray="0 20" />
          <path d={arc(0, HIGH, RADIUS + 7.5)} stroke="#fff" strokeOpacity=".6" strokeWidth="2.2" />
          {HALVES.map((band) => (
            <path key={band} data-tick d={`M${write(band, RADIUS - 19)}L${write(band, RADIUS - (Number.isInteger(band) ? 27 : 23))}`} strokeWidth={Number.isInteger(band) ? 2.4 : 1.5} />
          ))}
          <path d={`M${write(target, RADIUS + 13)}L${write(target, RADIUS - 13)}`} stroke="#3b1a14" strokeWidth="3.5" />
        </g>
        {WHOLES.map((number) => {
          const [x, y] = toPoint(number, RADIUS - 39);
          return (
            <text key={number} x={x.toFixed(1)} y={(y + 4.5).toFixed(1)}>
              {number}
            </text>
          );
        })}
        <circle data-part="tip" r="7.5" fill="#fff" stroke="#df3038" strokeWidth="3" />
      </svg>
      <div className="el-dial-middle">
        <b data-part="number" className="el-num">
          {band === null ? "–" : formatBand(band)}
        </b>
        <button type="button" onClick={onGoal} className="el-goal el-press">
          Maqsad {formatBand(target)}
        </button>
      </div>
      {band !== null && <span className="el-tag">taxminiy</span>}
    </div>
  );
}

/** The same as a line, for one skill or one mark */
export const Bar = ({ band, target }: { band: number | null; target?: number }) => (
  <span aria-hidden className="el-bar">
    <i style={{ width: `${((band ?? 0) / HIGH) * 100}%` }} />
    {target !== undefined && <s style={{ left: `${(target / HIGH) * 100}%` }} />}
  </span>
);
