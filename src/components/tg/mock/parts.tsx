import { useEffect, useRef, useState, type ReactNode } from "react";

/** Runs something a few times in a second, for what follows the clock */
export function useTick(run: () => void, ms = 250) {
  const latest = useRef(run);
  useEffect(() => {
    latest.current = run;
  });
  useEffect(() => {
    const timer = setInterval(() => latest.current(), ms);
    return () => clearInterval(timer);
  }, [ms]);
}

const pad = (n: number) => String(n).padStart(2, "0");
export const formatTime = (ms: number) => {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;
};

/** The minutes at which the clock of the real exam blinks */
const WARNINGS = [10, 5];

/**
 * The time that is left. As in the real exam it only shows minutes, until the last one. It blinks when 10 and 5 minutes
 * are left. `isExact` shows the seconds too.
 */
export function Clock({ endsAt, now, isExact }: { endsAt: number; now: () => number; isExact?: boolean }) {
  const [left, setLeft] = useState(() => endsAt - now());
  useTick(() => setLeft(Math.max(0, endsAt - now())));
  const minutes = Math.ceil(left / 60_000);
  const isWarning = WARNINGS.some((at) => left <= at * 60_000 && left > at * 60_000 - 15_000);
  const text = isExact || left < 60_000 ? `${formatTime(left)} left` : `${minutes} minutes left`;
  return (
    <span role="timer" data-warning={isWarning || undefined} data-late={left < 5 * 60_000 || undefined} className="mk-clock">
      {text}
    </span>
  );
}

/** A page of a few words, for everything that is not a paper */
export function Notice({ icon, title, children, footer }: { icon?: ReactNode; title: ReactNode; children?: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mk-notice">
      <div className="mk-notice-body">
        {icon}
        <h1>{title}</h1>
        {children}
      </div>
      {footer && <div className="mk-notice-foot">{footer}</div>}
    </div>
  );
}

/** A window over the exam. The clock goes on behind it */
export function Dialog({ label, children, onClose }: { label: string; children: ReactNode; onClose?: () => void }) {
  return (
    <div className="mk-dim" onClick={onClose}>
      <div role="alertdialog" aria-modal aria-label={label} onClick={(event) => event.stopPropagation()} className="mk-dialog">
        {children}
      </div>
    </div>
  );
}
