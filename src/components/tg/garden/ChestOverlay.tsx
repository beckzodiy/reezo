"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { getChances, SUPPLIES, type GardenState, type Supply } from "@/lib/garden";
import type { GardenReply } from "@/lib/gardenStore";
import { vibrate } from "@/lib/haptics";
import { playEffect } from "@/lib/sound";
import { Dots } from "../ui";
import type { ChestScene } from "./scene/chest";
import { SUPPLY_TEXTS, T } from "./texts";

const BUTTON = "w-full rounded-full py-3.5 font-heading font-bold";
const percent = (share: number) => `${Math.round(share * 100)}%`;

/** The reward after a lesson. The server decides what is in the chest at the moment it is opened. */
export default function ChestOverlay({
  garden,
  onOpen,
  onTree,
  onClose,
}: {
  garden: GardenState;
  onOpen: () => Promise<GardenReply>;
  /** Shows the tree. Missing when it is already behind the chest. */
  onTree?: () => void;
  onClose: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<ChestScene | null>(null);
  /** Goes on with pictures if the scene cannot */
  const giveUp = useRef<(problem: unknown) => void>(() => {});
  const [has3D, setHas3D] = useState<boolean | null>(null);
  const [state, setState] = useState<"closed" | "opening" | "open">("closed");
  const [item, setItem] = useState<Supply | null>(null);
  const [error, setError] = useState("");
  /** Goes up with every chest, so that each one gets its own scene */
  const [round, setRound] = useState(0);
  const [chances, setChances] = useState(() => getChances(garden, garden.supplies));

  const open = async () => {
    if (state !== "closed") return;
    setState("opening");
    setError("");
    scene.current?.shake(true);
    const calm = vibrate("rattle");
    try {
      const { item: found } = await onOpen();
      if (found) await scene.current?.fill(found).catch(giveUp.current);
      calm();
      // As the scene shows it: the hasp, then the lid, then what was in there
      playEffect("unlock");
      playEffect("lid", { delay: 0.15 });
      if (scene.current) playEffect("reveal", { delay: 1.15 });
      await scene.current?.open();
      setItem(found ?? null);
      setState("open");
      if (!scene.current) playEffect("reveal", { delay: 0.6 });
    } catch (problem) {
      scene.current?.shake(false);
      calm();
      vibrate("error");
      setError(problem instanceof Error ? problem.message : T.failed);
      setState("closed");
    }
  };
  const latest = useRef(open);
  useEffect(() => {
    latest.current = open;
  });

  useEffect(() => {
    let isGone = false;
    let dispose = () => {};
    const box = host.current!;
    giveUp.current = (problem) => {
      console.error("The chest cannot be drawn in 3D:", problem);
      scene.current = null;
      dispose();
      dispose = () => {};
      if (!isGone) setHas3D(false);
    };
    void (async () => {
      try {
        const [{ ChestScene }, { guessLevel }] = await Promise.all([
          import("./scene/chest"),
          import("./scene/stage"),
          // Making a scene takes a moment in which nothing else can move, so the page comes in first
          new Promise((done) => setTimeout(done, 320)),
        ]);
        if (isGone) return;
        const canvas = document.createElement("canvas");
        canvas.className = "h-full w-full";
        const chest = new ChestScene(canvas, guessLevel(), () => void latest.current());
        const size = new ResizeObserver(() => chest.resize(box.clientWidth, box.clientHeight));
        dispose = () => {
          size.disconnect();
          chest.dispose();
          canvas.remove();
        };
        box.append(canvas);
        size.observe(box);
        chest.resize(box.clientWidth, box.clientHeight);
        await chest.load();
        if (isGone) return;
        scene.current = chest;
        setHas3D(true);
      } catch (problem) {
        giveUp.current(problem);
      }
    })();
    return () => {
      isGone = true;
      scene.current = null;
      dispose();
    };
  }, [round]);

  const again = () => {
    setHas3D(null);
    setItem(null);
    setState("closed");
    setChances(getChances(garden, garden.supplies));
    setRound(round + 1);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={T.chest.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="tg-veil fixed inset-0 z-50 flex flex-col items-center justify-center text-center text-white"
    >
      <div className="flex min-h-[4.5rem] flex-col justify-end px-6">
        {state === "open" && item ? (
          <motion.div key="product" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-xs font-bold tracking-widest text-[#ffd54a]">{SUPPLY_TEXTS[item].brand}</p>
            <h2 className="mt-1 font-heading text-2xl font-bold">{SUPPLY_TEXTS[item].name}</h2>
          </motion.div>
        ) : (
          <h2 className="font-heading text-2xl font-bold">{T.chest.title}</h2>
        )}
      </div>

      <div className="relative h-[min(26rem,52vh)] w-full max-w-md">
        {has3D === false && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={item ?? "chest"}
            src={item ? `/garden/supply-${item}.webp` : "/garden/chest.webp"}
            alt=""
            className={`absolute inset-0 m-auto w-48 ${state === "opening" ? "animate-pulse" : "tg-pop"}`}
          />
        )}
        <div ref={host} className={`h-full w-full transition-opacity duration-300 ${has3D ? "" : "opacity-0"}`} />
      </div>

      <div aria-live="polite" className="min-h-[12.5rem] w-full max-w-sm px-6" style={{ paddingBottom: "var(--tg-bottom)" }}>
        {state === "open" && item ? (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-sm text-white/80">{SUPPLY_TEXTS[item].about}</p>
            <p className="mt-2 text-sm font-bold text-[#a6e667]">✓ {T.chest.added(garden.supplies[item])}</p>
            <button type="button" onClick={garden.chests ? again : onClose} className={`tg-button mt-4 ${BUTTON}`}>
              {garden.chests ? T.chest.more(garden.chests) : T.chest.done}
            </button>
            {(garden.chests > 0 || onTree) && (
              <button type="button" onClick={onTree ?? onClose} className={`mt-1 ${BUTTON}`}>
                {onTree ? T.chest.toTree : T.chest.later}
              </button>
            )}
          </motion.div>
        ) : (
          <>
            <p role={error ? "alert" : undefined} className={`text-sm ${error ? "font-bold text-[#ffb3b5]" : "text-white/80"}`}>
              {error || T.chest.tap}
            </p>
            <button type="button" disabled={state === "opening"} onClick={open} className={`tg-button-gold mt-4 ${BUTTON}`}>
              {state === "opening" ? <Dots /> : T.chest.open}
            </button>
            <button type="button" disabled={state === "opening"} onClick={onClose} className="w-full py-3 text-sm font-bold text-white/80">
              {T.chest.later}
            </button>
            {chances && (
              <p className="text-xs leading-relaxed text-white/70">
                {T.chest.chances}: {SUPPLIES.map((s) => `${T.chest.short[s]} ${percent(chances[s])}`).join(" · ")}
                <br />
                {T.chest.need}
              </p>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
