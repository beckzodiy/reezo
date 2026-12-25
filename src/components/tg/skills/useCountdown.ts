import { useEffect, useState } from "react";
import { vibrate } from "@/lib/haptics";

/** Seconds that are left. Goes by the clock, because the timers of a phone stop while its screen is off. */
export function useCountdown(endsAt: number | null, warnAt: number, onEnd: () => void) {
  const getLeft = () => (endsAt === null ? Infinity : Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
  const [left, setLeft] = useState(getLeft);
  useEffect(() => {
    if (endsAt === null) return;
    setLeft(getLeft());
    const timer = setInterval(() => setLeft(getLeft()), 500);
    return () => clearInterval(timer);
  }, [endsAt]);
  const isLate = left <= warnAt;
  const isOver = left === 0;
  useEffect(() => {
    if (isOver) onEnd();
    else if (isLate) vibrate("warning");
  }, [isLate, isOver]);
  useLastSeconds(left);
  return { left, isLate };
}

/** The last five seconds can be felt, one by one */
export function useLastSeconds(left: number) {
  useEffect(() => {
    if (left > 0 && left <= 5) vibrate("tap");
  }, [left]);
}
