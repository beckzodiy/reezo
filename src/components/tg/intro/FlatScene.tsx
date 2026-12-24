import { AnimatePresence, motion } from "framer-motion";
import type { Species } from "@/lib/garden";
import { LAND, SHAKES, type Hero } from "../garden/celebration";
import StagePicture from "../garden/StagePicture";
import { Confetti } from "../player/parts";

const SPRING = { type: "spring", stiffness: 240, damping: 17 } as const;

/**
 * Pictures instead of the 3D garden: while it loads, and for phones that cannot draw it, that save data, or whose owner
 * wants no movement.
 */
export default function FlatScene({
  species,
  stage,
  hero,
  box,
  isParty,
  isWaiting,
  pad,
  free,
  onTap,
}: {
  species: Species;
  stage: number;
  hero: Hero | null;
  /** The gift box, if there is one */
  box: "closed" | "open" | null;
  /** Premium has just come */
  isParty: boolean;
  /** The 3D garden is on its way */
  isWaiting: boolean;
  pad: { top: number; bottom: number };
  /** Pixels between the two */
  free: number;
  onTap: () => void;
}) {
  return (
    <div className="tg-sky absolute inset-0 overflow-hidden" onClick={onTap}>
      <div className="absolute inset-x-0 flex items-end justify-center" style={{ top: pad.top, bottom: pad.bottom }}>
        <div className={`relative ${isWaiting ? "animate-pulse" : ""}`} style={{ width: `min(100%, 24rem, ${Math.round(free * 0.9)}px)` }}>
          <AnimatePresence initial={false}>
            <motion.div
              key={`${species}${stage}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { delay: 0.15 } }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <StagePicture
                species={species}
                stage={stage}
                className="w-full transition-[filter] duration-700"
                style={{ filter: isParty ? "sepia(0.85) saturate(3) brightness(1.12)" : undefined }}
              />
            </motion.div>
          </AnimatePresence>
          {/* Keeps the room of the tree */}
          <StagePicture species={species} stage={stage} className="invisible w-full" />
          {box && (
            <motion.div
              initial={{ y: "-260%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ y: { duration: LAND, ease: "easeIn" }, opacity: { duration: 0.2 } }}
              className="absolute bottom-[14%] left-[34%] w-[32%]"
            >
              <motion.img
                key={box}
                src={`/garden/gift${box === "open" ? "-open" : ""}.webp`}
                alt=""
                animate={box === "closed" ? { rotate: [0, 0, 6, -6, 0, 0, 7, -7, 0, 0, 9, -9, 0] } : undefined}
                transition={{
                  duration: SHAKES[2] + 0.5,
                  times: [0, ...SHAKES.flatMap((at) => [at, at + 0.1, at + 0.25, at + 0.45])].map((at) => at / (SHAKES[2] + 0.5)),
                }}
                className="w-full"
              />
            </motion.div>
          )}
          <AnimatePresence>
            {hero && (
              <motion.div
                key={hero}
                initial={{ opacity: 0, scale: 0.2, y: "40%" }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }}
                transition={{ ...SPRING, opacity: { duration: 0.3 } }}
                className="absolute left-[27%] top-[21%] w-[46%]"
              >
                {isParty && <span aria-hidden className="tg-rays absolute -inset-[70%]" />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/garden/hero-${hero}.webp`} alt="" className="relative w-full" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {isParty && <Confetti />}
    </div>
  );
}
