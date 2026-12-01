"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";

const chapters = [
  {
    emoji: "☕",
    kicker: "1-sabab",
    title: "Bir chashka kofedan arzon",
    text: "Oddiy o'quv markazlari oyiga 400 ming so'mdan ko'p so'raydi. Qooduq'da esa oyiga 9,900 so'mdan boshlaysiz — tejagan pulingiz o'zingizda qoladi.",
    bg: "from-amber-400 to-orange-600",
  },
  {
    emoji: "📱",
    kicker: "2-sabab",
    title: "Telefoningiz — sinfxonangiz",
    text: "Yo'lga, avtobusga, tirbandlikka vaqt sarflamaysiz. Tushlik paytida, metroda yoki uxlashdan oldin 15 daqiqa — shu yetarli.",
    bg: "from-sky-400 to-indigo-600",
  },
  {
    emoji: "🎯",
    kicker: "3-sabab",
    title: "Natijaga yo'naltirilgan",
    text: "Har bir dars aniq maqsadga ega: gapirish, tushunish, yozish. Progressingizni kabinetda ko'rib borasiz — qayerdasiz, qancha qoldi.",
    bg: "from-primary-400 to-primary-800",
  },
  {
    emoji: "💸",
    kicker: "4-sabab",
    title: "Ingliz tili — eng yaxshi side hustle",
    text: "Ingliz tilini bilgan odam repetitorlik, tarjima, frilans va xorijiy masofaviy ishlar orqali qo'shimcha daromad topa oladi. Bu — o'zingizga qilingan sarmoya.",
    bg: "from-accent-400 to-emerald-700",
  },
];

function Chapter({
  c,
  i,
  n,
  progress,
}: {
  c: (typeof chapters)[number];
  i: number;
  n: number;
  progress: MotionValue<number>;
}) {
  const step = 1 / n;
  const start = i * step;
  const mid = start + step / 2;
  const end = start + step;
  const first = i === 0;
  const last = i === n - 1;

  // Each card flips in from below, faces the viewer, then flips away upward.
  const rotateX = useTransform(
    progress,
    [start - step * 0.3, mid, end + step * 0.3],
    [first ? 0 : -75, 0, last ? 0 : 75]
  );
  const z = useTransform(progress, [start, mid, end], [first ? 0 : -300, 0, last ? 0 : -300]);
  const opacity = useTransform(
    progress,
    [start - step * 0.2, start + step * 0.15, end - step * 0.15, end + step * 0.2],
    [first ? 1 : 0, 1, 1, last ? 1 : 0]
  );
  const iconRotate = useTransform(progress, [start, end], [-180, 180]);

  return (
    <motion.article
      style={{ rotateX, z, opacity, transformStyle: "preserve-3d" }}
      className={`absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] bg-gradient-to-br ${c.bg} p-8 text-center text-white shadow-2xl sm:p-12`}
    >
      <motion.div
        style={{ rotateY: iconRotate, z: 80 }}
        className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-white/20 text-5xl shadow-xl backdrop-blur"
      >
        {c.emoji}
      </motion.div>
      <span className="mb-5 text-xs font-bold uppercase tracking-[0.3em] text-white/75">
        {c.kicker}
      </span>
      <h3
        className="mb-4 font-heading text-3xl font-extrabold leading-tight sm:text-4xl"
        style={{ transform: "translateZ(60px)" }}
      >
        {c.title}
      </h3>
      <p className="max-w-xl text-base leading-relaxed text-white/90 sm:text-lg" style={{ transform: "translateZ(30px)" }}>
        {c.text}
      </p>
    </motion.article>
  );
}

function Dot({ i, n, progress }: { i: number; n: number; progress: MotionValue<number> }) {
  const scale = useTransform(progress, [i / n - 0.05, (i + 0.5) / n, (i + 1) / n + 0.05], [1, 1.8, 1]);
  return <motion.span style={{ scale }} className="h-2.5 w-2.5 rounded-full bg-primary/60" />;
}

/** Scroll-pinned story: four 3D cards flip one after another as the user scrolls. */
export default function WhyStory3D() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  if (reduce) {
    return (
      <section className="py-20">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 sm:grid-cols-2">
          {chapters.map((c) => (
            <div key={c.title} className={`rounded-3xl bg-gradient-to-br ${c.bg} p-8 text-white`}>
              <div className="mb-3 text-4xl">{c.emoji}</div>
              <h3 className="mb-2 font-heading text-2xl font-bold">{c.title}</h3>
              <p className="text-white/90">{c.text}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative" style={{ height: `${chapters.length * 90 + 40}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden px-4 pt-16">
        <h2 className="mb-8 text-center font-heading text-3xl font-bold text-gray-900 sm:text-4xl">
          Nega aynan <span className="text-gradient">Qooduq</span>?
        </h2>
        <div className="relative h-[60vh] max-h-[480px] w-full max-w-3xl" style={{ perspective: 1400 }}>
          {chapters.map((c, i) => (
            <Chapter key={c.title} c={c} i={i} n={chapters.length} progress={scrollYProgress} />
          ))}
        </div>
        <div className="mt-8 flex gap-3">
          {chapters.map((c, i) => (
            <Dot key={c.title} i={i} n={chapters.length} progress={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  );
}
