"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Species, Supply, TreeLook } from "@/lib/garden";
import type { Beat, Celebration, Hero } from "./celebration";
import type { Garden, GardenEvents } from "./scene/garden";
import type { Look } from "./scene/sky";
import StagePicture from "./StagePicture";

export interface GardenHandle {
  /** Resolves when the product has reached the tree */
  care(item: Supply): Promise<void>;
  /** Resolves when the basket is gone */
  sell(): Promise<void>;
  reset(): void;
  /** The next three only do something with `isShow`, see scene/show.ts */
  face(yaw: number, isAtOnce?: boolean): void;
  present(hero: Hero | null): void;
  celebrate(kind: Celebration, onBeat: (beat: Beat) => void): void;
}

// The garden stays ready for a moment after its screen was closed, so that it is there at once when it is opened again
const KEEP_MS = 60_000;
let kept: { canvas: HTMLCanvasElement; garden: Garden; opened: Promise<void> } | null = null;
let timer = 0;
/** What the screen with the garden wants to know */
let listeners: GardenEvents & { onLost?: () => void } = {};

function drop() {
  kept?.garden.dispose();
  kept?.canvas.remove();
  kept = null;
}

function dropLater() {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    if (!kept?.canvas.isConnected) drop();
  }, KEEP_MS);
}

const loadScene = () => Promise.all([import("./scene/garden"), import("./scene/stage")]);

/** Loads the files of the garden while nothing else happens, so that it opens quickly later */
export async function preloadGarden(species: Species) {
  const [{ preload }, { guessLevel }] = await loadScene();
  await preload(species, guessLevel());
}

async function take(look: TreeLook, theme: Look, isShow?: boolean) {
  window.clearTimeout(timer);
  if (kept) return kept;
  const [{ Garden }, { guessLevel }] = await loadScene();
  if (kept) return kept;
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 h-full w-full";
  const lose = () => {
    if (kept?.canvas !== canvas) return;
    drop();
    listeners.onLost?.();
  };
  // Android takes the memory of the graphics away when it needs it
  canvas.addEventListener("webglcontextlost", lose);
  const garden = new Garden(canvas, guessLevel(), theme, {
    onBasket: (...place) => listeners.onBasket?.(...place),
    onAway: (away) => listeners.onAway?.(away),
    onTap: () => listeners.onTap?.(),
    onTapBasket: () => listeners.onTapBasket?.(),
  });
  garden.onTooSlow = lose;
  kept = { canvas, garden, opened: garden.open(look, isShow) };
  return kept;
}

/** How often the garden is built again after Android has taken its memory away */
const ATTEMPTS = 3;

/**
 * The garden in 3D. A picture of the tree stands in its place while it loads, and stays there
 * on phones that cannot draw it.
 */
export default function GardenCanvas({
  look,
  stage,
  theme,
  pad,
  paused,
  isShow,
  handle,
  onReady,
  ...events
}: {
  look: TreeLook;
  /** Stage of the tree for the picture */
  stage: number;
  theme: Look;
  /** Pixels at the top and at the bottom that other things cover */
  pad: { top: number; bottom: number };
  /** While something else is drawn in 3D */
  paused: boolean;
  /**
   * It belongs to an introduction, which draws the picture by itself. Such a garden is thrown away afterwards, so that
   * nothing of it is left on the island.
   */
  isShow?: boolean;
  handle?: Ref<GardenHandle>;
  /** The garden is seen: in 3D, or as a picture only */
  onReady?: (has3D: boolean) => void;
} & GardenEvents) {
  const host = useRef<HTMLDivElement>(null);
  const garden = useRef<Garden | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(1);
  const latest = useRef({ look, theme, pad, paused, isShow, onReady });

  useEffect(() => {
    latest.current = { look, theme, pad, paused, isShow, onReady };
    listeners = {
      ...events,
      onLost: () => {
        garden.current = null;
        setState(attempt < ATTEMPTS ? "loading" : "failed");
        if (attempt < ATTEMPTS) setAttempt(attempt + 1);
      },
    };
  });

  useEffect(() => {
    let isGone = false;
    let size: ResizeObserver | undefined;
    const box = host.current!;
    void (async () => {
      try {
        const { canvas, garden: scene, opened } = await take(latest.current.look, latest.current.theme, latest.current.isShow);
        if (isGone) return dropLater();
        box.append(canvas);
        size = new ResizeObserver(() => scene.resize(box.clientWidth, box.clientHeight));
        size.observe(box);
        scene.resize(box.clientWidth, box.clientHeight);
        scene.setPad(latest.current.pad.top, latest.current.pad.bottom);
        await opened;
        // One that was kept knows nothing of the introduction yet
        if (latest.current.isShow) await scene.openShow();
        if (isGone) return;
        garden.current = scene;
        scene.setLook(latest.current.theme);
        scene.show(latest.current.look).catch(() => {});
        if (!latest.current.paused) scene.start();
        setState("ready");
      } catch (error) {
        console.error("The garden cannot be drawn in 3D:", error);
        drop();
        if (!isGone) setState("failed");
      }
    })();
    return () => {
      isGone = true;
      size?.disconnect();
      listeners = {};
      garden.current = null;
      if (latest.current.isShow) return drop();
      kept?.garden.stop();
      kept?.canvas.remove();
      dropLater();
    };
  }, [attempt]);

  useEffect(() => {
    if (state !== "loading") latest.current.onReady?.(state === "ready");
  }, [state]);

  const key = JSON.stringify(look);
  useEffect(() => {
    garden.current?.show(latest.current.look).catch(() => {}); // no connection: the old tree stays
  }, [key]);
  useEffect(() => garden.current?.setLook(theme), [theme]);
  useEffect(() => garden.current?.setPad(pad.top, pad.bottom), [pad.top, pad.bottom]);
  useEffect(() => {
    if (paused) garden.current?.rest();
    else garden.current?.start();
  }, [paused]);

  useImperativeHandle(handle, () => ({
    care: async (item) => garden.current?.care(item),
    sell: async () => garden.current?.sell(),
    reset: () => garden.current?.reset(),
    face: (yaw, isAtOnce) => garden.current?.face(yaw, isAtOnce),
    present: (hero) => garden.current?.present(hero),
    celebrate: (kind, onBeat) => garden.current?.celebrate(kind, onBeat),
  }));

  return (
    <div className={`absolute inset-0 ${isShow ? "" : "tg-sky"}`} onClick={state === "ready" ? undefined : events.onTap}>
      <AnimatePresence initial={false}>
        {state !== "ready" && !isShow && (
          <motion.div
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-x-0 flex items-end justify-center transition-[top,bottom] duration-500"
            style={{ top: pad.top, bottom: pad.bottom }}
          >
            <StagePicture
              species={look.species}
              stage={stage}
              // Without 3D the colours tell how the tree is
              style={{ filter: `saturate(${0.35 + look.health * 0.65}) sepia(${(1 - look.health) * 0.6})` }}
              className={`max-h-full w-[min(100%,24rem)] ${state === "loading" ? "animate-pulse" : ""}`}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <div ref={host} className={`absolute inset-0 transition-opacity duration-700 ${state === "ready" ? "" : "opacity-0"}`} />
    </div>
  );
}
