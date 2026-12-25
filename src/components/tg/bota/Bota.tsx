"use client";

import { useEffect, useRef, useState } from "react";
import { vibrate } from "@/lib/haptics";
import { createStage, type Stage } from "./films";
import { KNOCKS } from "./knocks";
import { getAddress, getPlace, type Move } from "./moves";
import { playSound, preloadSound, stopSound } from "./sounds";

const POP: Keyframe[] = [{ transform: "scale(0.6)", opacity: 0 }, { transform: "scale(1.05)", opacity: 1, offset: 0.6 }, { transform: "none" }];
/** Hides that a movement does not begin where the one before has stopped */
const HOP: Keyframe[] = [{ transform: "scale(1.07, 0.9)" }, { transform: "scale(0.97, 1.04)", offset: 0.5 }, { transform: "none" }];

/**
 * Bo'ta, the baby camel. It never talks, but it moves and makes sounds. `className` sets the width, and the height
 * is a little more than that.
 */
export default function Bota({
  move,
  isLoud = false,
  onEnd,
  className = "",
}: {
  move: Move;
  /** The movement is heard and felt too, once when it begins */
  isLoud?: boolean;
  /** Called when the movement is over for the first time. It repeats itself until there is another one */
  onEnd?: () => void;
  className?: string;
}) {
  const still = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage>();
  const [isMoving, setMoving] = useState(false);
  const latest = useRef({ move, isLoud, onEnd });
  useEffect(() => {
    latest.current = { move, isLoud, onEnd };
  });

  useEffect(() => {
    const it = canvas.current;
    if (!it) return;
    let calm = () => {};
    const onStart = (isFilm: boolean) => {
      const { move, isLoud } = latest.current;
      const knocks = KNOCKS[move];
      calm();
      if (isLoud) void playSound(move);
      if (isLoud && knocks) calm = vibrate(knocks);
      if (!isFilm) return; // the single picture stays, or the movement before
      const isThere = !still.current || getComputedStyle(still.current).opacity !== "0";
      it.animate(isThere ? HOP : POP, { duration: isThere ? 240 : 320, easing: "ease-out" });
      setMoving(true);
    };
    stage.current = createStage(it, onStart, () => latest.current.onEnd?.());
    return () => {
      stage.current?.leave();
      calm();
      if (latest.current.isLoud) stopSound();
    };
  }, []);
  useEffect(() => {
    if (isLoud) preloadSound(move);
    stage.current?.perform(move);
  }, [move, isLoud]);

  return (
    <span aria-hidden className={`tg-bota ${className}`}>
      {/* Can be seen after a moment, if there is no film by then */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {!isMoving && <img ref={still} src={getAddress(move, ".webp")} alt="" style={getPlace(move)} />}
      <canvas ref={canvas} hidden={!isMoving} />
    </span>
  );
}
