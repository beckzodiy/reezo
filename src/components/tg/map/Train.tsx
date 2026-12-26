import { useEffect, useRef } from "react";
import { PICTURE } from "./places";
import { getLine, runTrains } from "./trains";

/** Trains that drive on the rails of a unit, if it has any. `unit` is its number in the pictures */
export default function Train({ unit, isDark }: { unit: number; isDark: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const line = getLine(unit);
  useEffect(() => {
    if (line && canvas.current) return runTrains(canvas.current, line, unit, isDark);
  }, [line, unit, isDark]);
  if (!line) return null;

  const [left, top, width, height] = line.box;
  return (
    <canvas
      key={String(isDark)}
      ref={canvas}
      aria-hidden
      className="tg-train"
      style={{
        left: `${(left / PICTURE.width) * 100}%`,
        top: `${(top / PICTURE.height) * 100}%`,
        width: `${(width / PICTURE.width) * 100}%`,
        height: `${(height / PICTURE.height) * 100}%`,
      }}
    />
  );
}
