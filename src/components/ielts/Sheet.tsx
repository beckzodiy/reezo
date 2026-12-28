import { useCallback, useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { useBackButton } from "@/lib/telegramWebApp";
import { T } from "./texts";

/** As long as the movement in elevel.css */
const LEAVE_MS = 260;
/** Pulled down further than this, it closes */
const FAR = 90;

/** Glass that comes up from below. It closes with a tap beside it, a pull at its handle, or Telegram's button */
export default function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const isLeaving = useRef(false);
  const latest = useRef(onClose);
  useEffect(() => {
    latest.current = onClose;
  });
  const close = useCallback(() => {
    if (isLeaving.current || !root.current) return;
    isLeaving.current = true;
    root.current.dataset.leaves = "";
    setTimeout(() => latest.current(), LEAVE_MS);
  }, []);
  useBackButton(close);
  useEffect(() => {
    sheet.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [close]);

  const pull = useRef<{ from: number; by: number } | null>(null);
  const onDown = (event: PointerEvent) => {
    pull.current = { from: event.clientY, by: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    sheet.current!.style.transition = "none";
  };
  const onMove = (event: PointerEvent) => {
    if (!pull.current) return;
    pull.current.by = Math.max(0, event.clientY - pull.current.from);
    sheet.current!.style.translate = `0 ${pull.current.by}px`;
  };
  const onUp = () => {
    if (!pull.current) return;
    const { by } = pull.current;
    pull.current = null;
    sheet.current!.style.transition = "";
    if (by > FAR || by < 4) close();
    else sheet.current!.style.translate = "";
  };
  return (
    <div ref={root} className="el-over">
      <div className="el-dim" onClick={close} />
      <div ref={sheet} role="dialog" aria-modal aria-label={label} tabIndex={-1} className="el-sheet">
        <button type="button" aria-label={T.close} className="el-grab" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && close()} />
        {children}
      </div>
    </div>
  );
}
