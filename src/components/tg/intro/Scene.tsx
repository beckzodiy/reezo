import { AnimatePresence, motion } from "framer-motion";
import Bota from "../bota/Bota";
import type { Move } from "../bota/moves";
import { Confetti } from "../player/parts";
import { useTheme } from "../useTheme";
import { LAND, SHAKES } from "./celebration";
import type { Hero } from "./pages";

const SPRING = { type: "spring", stiffness: 240, damping: 17 } as const;

/** The town, and in front of it Bo'ta, a present or a picture. It fills the box around it */
export default function Scene({
  move,
  hero,
  box,
  isParty,
}: {
  move?: Move;
  hero?: Hero;
  /** The present, if there is one */
  box: "closed" | "open" | null;
  /** Premium has just come */
  isParty: boolean;
}) {
  const isDark = useTheme() === "dark";
  return (
    <>
      <div aria-hidden className="tg-intro-town">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/map/home${isDark ? "-night" : ""}.webp`} alt="" />
      </div>
      <div className="absolute inset-x-0 bottom-0 mx-auto aspect-square h-full max-h-[21rem] max-w-full">
        {move && <Bota key={move} move={move} className="absolute inset-x-0 bottom-[4%] mx-auto w-[min(62%,11rem)]" />}
        {box && (
          <motion.div
            initial={{ y: "-260%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ y: { duration: LAND, ease: "easeIn" }, opacity: { duration: 0.2 } }}
            className="absolute bottom-[4%] left-[31%] w-[38%]"
          >
            <motion.img
              key={box}
              src={`/intro/gift${box === "open" ? "-open" : ""}.webp`}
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
              className={`absolute left-[25%] w-[50%] ${box ? "top-[2%]" : "top-[22%]"}`}
            >
              {isParty && <span aria-hidden className="tg-rays absolute -inset-[70%]" />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/intro/${hero}.webp`} alt="" className="relative w-full" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {isParty && <Confetti />}
    </>
  );
}
