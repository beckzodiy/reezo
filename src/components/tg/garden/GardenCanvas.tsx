"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Species, Supply, TreeLook } from "@/lib/garden";
import type { Beat, Celebration, Hero } from "./celebration";
import type { Garden, GardenEvents } from "./scene/garden";
import type { Look } from "./scene/sky";
import { useNewYear } from "../newyear/useNewYear";
import StagePicture from "./StagePicture";

export interface GardenHandle {
  /** Resolves when the product has reached the tree. `onTilt` is called when it begins to flow */
  care(item: Supply, onTilt: () => void): Promise<void>;
  /** Resolves when the basket is gone */
  sell(): Promise<void>;
  reset(): void;
  /** The next three only do something with `isShow`, see scene/show.ts */
  face(yaw: number, isAtOnce?: boolean): void;
  present(hero: Hero | null): void;
  celebrate(kind: Celebration, onBeat: (beat: Beat) => void): void;
}

const MAX_ZOOM = 2.3;

// There is only one garden at a time. It stays ready for a moment after its screen was closed, so that it is there at
// once when it is opened again
const KEEP_MS = 60_000;
let kept: { owner: string; canvas: HTMLCanvasElement; garden: Garden; opened: Promise<void> } | null = null;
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

async function take(owner: string, look: TreeLook, theme: Look, hasSnow: boolean, isShow?: boolean) {
  window.clearTimeout(timer);
  const [{ Garden }, { breathe, guessLevel }] = await loadScene();
  await breathe(); // the page is seen first
  // The tree of one student must not turn into the tree of another one
  if (kept && kept.owner !== owner) drop();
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
  garden.setSnow(hasSnow);
  kept = { owner, canvas, garden, opened: garden.open(look, isShow) };
  return kept;
}

/** How often the garden is built again after Android has taken its memory away */
const ATTEMPTS = 3;

/**
 * The garden in 3D. A picture of the tree stands in its place while it loads, and stays there
 * on phones that cannot draw it.
 */
export default function GardenCanvas({
  owner = "",
  look,
  stage,
  theme,
  pad,
  paused,
  isCard,
  isFlat,
  isShow,
  handle,
  onReady,
  ...events
}: {
  /** The public id of another student. Without it, it is the own garden */
  owner?: string;
  look: TreeLook;
  /** Stage of the tree for the picture */
  stage: number;
  theme: Look;
  /** Pixels at the top and at the bottom that other things cover */
  pad: { top: number; bottom: number };
  /** While something else is drawn in 3D, or nobody can see it */
  paused: boolean;
  /** A small one on a page. It can be turned, but not zoomed, because then a finger could not scroll the page any more */
  isCard?: boolean;
  /** Only the picture of the tree, for now */
  isFlat?: boolean;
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
  /** The garden as long as its canvas is here. Another screen can take it while this one is on its way out. */
  const mine = () => (host.current?.hasChildNodes() ? garden.current : null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(1);
  const hasSnow = useNewYear();
  const latest = useRef({ owner, look, theme, hasSnow, pad, paused, isCard, isShow, onReady });

  useEffect(() => {
    latest.current = { owner, look, theme, hasSnow, pad, paused, isCard, isShow, onReady };
    if (isFlat) return; // somebody else may have the garden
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
    if (isFlat) return;
    setState("loading");
    let isGone = false;
    let size: ResizeObserver | undefined;
    const box = host.current!;
    void (async () => {
      try {
        const { owner, look, theme, hasSnow, isShow, isCard } = latest.current;
        const { canvas, garden: scene, opened } = await take(owner, look, theme, hasSnow, isShow);
        if (isGone) return dropLater();
        box.append(canvas);
        size = new ResizeObserver(() => scene.resize(box.clientWidth, box.clientHeight));
        size.observe(box);
        scene.resize(box.clientWidth, box.clientHeight);
        scene.setPad(latest.current.pad.top, latest.current.pad.bottom);
        scene.table.maxZoom = isCard ? 1 : MAX_ZOOM;
        if (isCard) scene.reset();
        await opened;
        // One that was kept knows nothing of the introduction yet
        if (latest.current.isShow) await scene.openShow();
        if (isGone) {
          if (!canvas.isConnected) scene.stop(); // it starts by itself when it is open
          return;
        }
        garden.current = scene;
        scene.setLook(latest.current.theme);
        scene.setSnow(latest.current.hasSnow);
        scene.show(latest.current.look).catch(() => {});
        if (latest.current.paused) scene.rest();
        else scene.start();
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
      garden.current = null;
      if (!kept || kept.canvas.parentNode !== box) return;
      listeners = {};
      if (latest.current.isShow) return drop();
      kept.garden.stop();
      kept.canvas.remove();
      dropLater();
    };
  }, [attempt, isFlat]);

  useEffect(() => {
    if (state !== "loading") latest.current.onReady?.(state === "ready");
  }, [state]);

  const key = JSON.stringify(look);
  useEffect(() => {
    mine()?.show(latest.current.look).catch(() => {}); // no connection: the old tree stays
  }, [key]);
  useEffect(() => mine()?.setLook(theme), [theme]);
  useEffect(() => mine()?.setSnow(hasSnow), [hasSnow]);
  useEffect(() => mine()?.setPad(pad.top, pad.bottom), [pad.top, pad.bottom]);
  useEffect(() => {
    if (paused) mine()?.rest();
    else mine()?.start();
  }, [paused]);

  useImperativeHandle(handle, () => ({
    care: async (item, onTilt) => mine()?.care(item, onTilt),
    sell: async () => mine()?.sell(),
    reset: () => mine()?.reset(),
    face: (yaw, isAtOnce) => mine()?.face(yaw, isAtOnce),
    present: (hero) => mine()?.present(hero),
    celebrate: (kind, onBeat) => mine()?.celebrate(kind, onBeat),
  }));

  const is3D = state === "ready" && !isFlat;
  return (
    <div className={`absolute inset-0 ${isShow ? "" : "tg-sky"}`} onClick={is3D ? undefined : events.onTap}>
      <AnimatePresence initial={false}>
        {!is3D && !isShow && (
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
              className={`max-h-full w-[min(100%,24rem)] ${state === "loading" && !isFlat ? "animate-pulse" : ""}`}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <div ref={host} className={`absolute inset-0 transition-opacity duration-700 ${is3D ? "" : "opacity-0"}`} />
    </div>
  );
}
