import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { formatBand } from "@/lib/bands";

const LOW = 4;
const HIGH = 9;
/** Degrees from the top to either end of the scale */
const SWING = 112;
const toAngle = (band: number) => -SWING + ((Math.min(HIGH, Math.max(LOW, band)) - LOW) / (HIGH - LOW)) * SWING * 2;

const SIZE = 340;
const HEIGHT = 246;
const CENTER = SIZE / 2;
const toPoint = (band: number, radius: number) => {
  const angle = ((toAngle(band) - 90) * Math.PI) / 180;
  return [CENTER + radius * Math.cos(angle), CENTER + radius * Math.sin(angle)].map((n) => Math.round(n * 100) / 100);
};
const arc = (from: number, to: number, radius: number) => {
  const [[x1, y1], [x2, y2]] = [toPoint(from, radius), toPoint(to, radius)];
  return `M${x1} ${y1}A${radius} ${radius} 0 ${toAngle(to) - toAngle(from) > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};

/** Every tenth of a band has a line */
const TICKS = Array.from({ length: (HIGH - LOW) * 10 + 1 }, (_, i) => LOW + i / 10);
const WHOLE = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i);

/**
 * The instrument of the app: bands from 4 to 9, a needle at what the student has, and a mark at what the student wants.
 * With `onChange` the finger sets the target on it.
 */
export default function Dial({ band, target, sweeps, onChange, children }: { band: number | null; target: number | null; /** The needle runs over the whole scale first */ sweeps?: boolean; onChange?: (target: number) => void; children: ReactNode }) {
  const isDragged = useRef(false);
  const shown = band ?? (onChange ? target : null);
  const set = ({ clientX, clientY, currentTarget }: PointerEvent<SVGSVGElement>) => {
    const box = currentTarget.getBoundingClientRect();
    const scale = SIZE / box.width;
    const angle = (Math.atan2((clientX - box.left) * scale - CENTER, CENTER - (clientY - box.top) * scale) * 180) / Math.PI;
    const next = LOW + ((angle + SWING) / (SWING * 2)) * (HIGH - LOW);
    onChange?.(Math.min(HIGH, Math.max(LOW, Math.round(next * 2) / 2)));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[event.key];
    if (!step || !target) return;
    event.preventDefault();
    onChange?.(Math.min(HIGH, Math.max(LOW, target + step)));
  };
  const edits = onChange && {
    role: "slider",
    tabIndex: 0,
    "aria-valuemin": LOW,
    "aria-valuemax": HIGH,
    "aria-valuenow": target ?? undefined,
    "aria-label": "Band",
    onKeyDown,
    onPointerDown: (event: PointerEvent<SVGSVGElement>) => {
      isDragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      set(event);
    },
    onPointerMove: (event: PointerEvent<SVGSVGElement>) => isDragged.current && set(event),
    onPointerUp: () => void (isDragged.current = false),
    onPointerCancel: () => void (isDragged.current = false),
  };
  return (
    <div className="ie-dial" data-edits={onChange ? true : undefined}>
      <svg viewBox={`0 0 ${SIZE} ${HEIGHT}`} {...(edits ?? { role: "img", "aria-label": band === null ? "Band: –" : `Band: ${formatBand(band)}` })}>
        <path d={arc(LOW, HIGH, 128)} className="ie-dial-rim" />
        {target !== null && band !== null && target > band && <path d={arc(band, target, 128)} className="ie-dial-gap" />}
        {TICKS.map((tick) => {
          const isWhole = Number.isInteger(tick);
          const isHalf = Number.isInteger(tick * 2);
          const [[x1, y1], [x2, y2]] = [toPoint(tick, 128), toPoint(tick, isWhole ? 108 : isHalf ? 114 : 121)];
          return <line key={tick} x1={x1} y1={y1} x2={x2} y2={y2} className="ie-dial-tick" data-kind={isWhole ? "whole" : isHalf ? "half" : undefined} />;
        })}
        {WHOLE.map((number) => {
          const [x, y] = toPoint(number, 153);
          return (
            <text key={number} x={x} y={y} className="ie-dial-number" data-on={number === target || undefined}>
              {number}
            </text>
          );
        })}
        {target !== null && (
          <g className="ie-dial-turn" style={{ "--to": `${toAngle(target)}deg` } as CSSProperties}>
            <path d={`M${CENTER} ${CENTER - 125}l-6.5 -12h13z`} className="ie-dial-target" />
          </g>
        )}
        {shown !== null && !onChange && (
          <g className="ie-dial-turn" data-sweeps={sweeps || undefined} style={{ "--to": `${toAngle(shown)}deg`, "--low": `${-SWING}deg`, "--high": `${SWING}deg` } as CSSProperties}>
            <path d={`M${CENTER} ${CENTER - 124}l2.25 36h-4.5z`} className="ie-dial-needle" />
          </g>
        )}
      </svg>
      <div className="ie-dial-middle">{children}</div>
    </div>
  );
}

/** The same scale as a line, for one skill */
export function Scale({ band, target }: { band: number | null; target?: number | null }) {
  const toPart = (value: number) => (Math.min(HIGH, Math.max(LOW, value)) - LOW) / (HIGH - LOW);
  return (
    <span aria-hidden className="ie-scale">
      {band !== null && <i style={{ width: `${toPart(band) * 100}%` }} />}
      {target != null && <b style={{ left: `${toPart(target) * 100}%` }} />}
    </span>
  );
}
