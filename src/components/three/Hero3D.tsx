"use client";

import { useEffect } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

const faces = [
  { label: "Hello", sub: "Salom", bg: "from-primary-400 to-primary-700", t: "rotateY(0deg)" },
  { label: "ABC", sub: "Alifbo", bg: "from-secondary-300 to-secondary-500", t: "rotateY(90deg)" },
  { label: "IELTS", sub: "7.5+", bg: "from-accent-300 to-accent-600", t: "rotateY(180deg)" },
  { label: "Speak", sub: "Gapir", bg: "from-pink-400 to-rose-600", t: "rotateY(-90deg)" },
  { label: "★", sub: "Qooduq", bg: "from-amber-300 to-orange-500", t: "rotateX(90deg)" },
  { label: "Go!", sub: "Oldinga", bg: "from-sky-400 to-indigo-600", t: "rotateX(-90deg)" },
];

const chips = [
  { text: "Apple 🍎", x: "0%", y: "6%", z: 120, d: 0 },
  { text: "Book 📘", x: "66%", y: "2%", z: 80, d: 0.6 },
  { text: "Friend 🤝", x: "64%", y: "74%", z: 140, d: 1.2 },
  { text: "Dream ✨", x: "2%", y: "70%", z: 100, d: 1.8 },
];

/**
 * Pure CSS-3D hero scene: a spinning word cube with floating vocabulary
 * chips and orbit rings. Follows the pointer for parallax.
 */
export default function Hero3D() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [14, -14]), { stiffness: 60, damping: 15 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-18, 18]), { stiffness: 60, damping: 15 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my, reduce]);

  const size = "var(--cube)";
  const half = "calc(var(--cube) / 2)";

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[420px] [--cube:150px] sm:[--cube:190px]"
      style={{ perspective: 1100 }}
      aria-hidden
    >
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="absolute inset-0"
      >
        {/* glow floor */}
        <div
          className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/30 blur-3xl"
          style={{ transform: "translateZ(-160px)" }}
        />

        {/* orbit rings */}
        {[0, 60, 120].map((deg, i) => (
          <div
            key={deg}
            className="absolute inset-[6%] rounded-full border-2 border-dashed border-primary/25"
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateX(72deg) rotateY(${deg}deg)`,
            }}
          >
            <div
              className={`absolute inset-0 ${reduce ? "" : "animate-spin"}`}
              style={{ animationDuration: `${8 + i * 3}s`, animationDirection: i % 2 ? "reverse" : "normal" }}
            >
              <div
                className={`absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-lg ${
                  ["bg-secondary", "bg-accent", "bg-primary"][i]
                }`}
              />
            </div>
          </div>
        ))}

        {/* cube */}
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: size,
            height: size,
            marginLeft: `calc(var(--cube) / -2)`,
            marginTop: `calc(var(--cube) / -2)`,
            transformStyle: "preserve-3d",
          }}
        >
          <div
            className={`relative h-full w-full ${reduce ? "" : "animate-cube-spin"}`}
            style={{ transformStyle: "preserve-3d" }}
          >
            {faces.map((f) => (
              <div
                key={f.label}
                className={`absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-white/40 bg-gradient-to-br ${f.bg} text-white shadow-2xl`}
                style={{
                  transform: `${f.t} translateZ(${half})`,
                  backfaceVisibility: "hidden",
                }}
              >
                <span className="font-heading text-3xl font-extrabold drop-shadow sm:text-4xl">
                  {f.label}
                </span>
                <span className="mt-1 text-xs font-semibold uppercase tracking-widest text-white/80">
                  {f.sub}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* floating vocabulary chips */}
        {chips.map((c) => (
          <div
            key={c.text}
            className="absolute"
            style={{ left: c.x, top: c.y, transform: `translateZ(${c.z}px)` }}
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -14, 0], rotateZ: [-3, 3, -3] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: c.d }}
              className="glass whitespace-nowrap rounded-2xl px-4 py-2 text-sm font-bold text-gray-800 shadow-xl"
            >
              {c.text}
            </motion.div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
