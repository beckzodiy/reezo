"use client";

import { motion, useReducedMotion } from "framer-motion";
import TiltCard from "./TiltCard";

const stairs = [
  { level: "07:30", emoji: "☕", title: "Ertalabki kofe bilan", text: "Nonushta paytida 5 ta yangi so'z — kun shu bilan boshlanadi." },
  { level: "08:15", emoji: "🚌", title: "Yo'lda, avtobusda", text: "Ishga yoki o'qishga ketayotib qisqa video darsni ko'ring." },
  { level: "13:00", emoji: "🍽️", title: "Tushlik tanaffusida", text: "10 daqiqalik mashq — miyangiz ham dam oladi, ham o'sadi." },
  { level: "19:00", emoji: "🛋️", title: "Kechqurun uyda", text: "Serial yoki qo'shiq bilan tinglab tushunishni mashq qiling." },
  { level: "22:30", emoji: "🌙", title: "Uxlashdan oldin", text: "Kun davomida o'rganganlaringizni 5 daqiqada takrorlang." },
];

const compare = [
  { label: "Narxi", them: "400,000+ so'm/oy", us: "9,900 so'mdan" },
  { label: "Yo'l", them: "Har kuni 1–2 soat", us: "0 daqiqa" },
  { label: "Jadval", them: "Qat'iy vaqt", us: "Istalgan vaqt" },
  { label: "Dars qayta ko'rish", them: "Imkonsiz", us: "Cheksiz" },
  { label: "Native speaker", them: "Kamdan-kam", us: "Humo tarifida 🇺🇸🇬🇧🇦🇺" },
];

/** "English as a side hustle": a 3D staircase of opportunities + flip comparison cards. */
export default function SideHustle3D() {
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden bg-gray-950 py-24 text-white">
      {/* animated 3D grid floor */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2" style={{ perspective: 600 }}>
        <div
          className={`absolute inset-x-[-50%] bottom-[-20%] h-[200%] ${reduce ? "" : "animate-grid-move"}`}
          style={{
            transform: "rotateX(70deg)",
            backgroundImage:
              "linear-gradient(rgba(108,60,225,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(108,60,225,0.35) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            maskImage: "linear-gradient(to top, black 20%, transparent 80%)",
            WebkitMaskImage: "linear-gradient(to top, black 20%, transparent 80%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <span className="mb-4 inline-block rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-accent-300">
            Side hustle sifatida 🌱
          </span>
          <h2 className="font-heading text-3xl font-extrabold sm:text-5xl">
            Ingliz tilini <span className="text-gradient">asosiy ishingiz yonida</span> o&apos;rganing
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-white/70">
            Ishingizni, o&apos;qishingizni yoki oilangizni tashlab ketish shart emas. Kun
            davomidagi bo&apos;sh daqiqalar — sizning sinfxonangiz.
          </p>
        </div>

        {/* 3D staircase */}
        <div className="mx-auto mb-24 max-w-5xl" style={{ perspective: 1600 }}>
          <div
            className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-3"
            style={{ transformStyle: "preserve-3d", transform: reduce ? undefined : "rotateX(8deg)" }}
          >
            {stairs.map((s, i) => (
              <motion.div
                key={s.level}
                initial={reduce ? false : { opacity: 0, y: 120, rotateX: -60, z: -200 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0, z: 0 }}
                viewport={{ once: true, amount: 0, margin: "0px 0px 150px 0px" }}
                transition={{ delay: i * 0.15, duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
                className="flex-1"
                style={{ marginTop: 0 }}
              >
                <div className="lg:block" style={{ height: undefined }}>
                  <TiltCard
                    max={14}
                    className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/15 to-white/5 p-5 shadow-2xl backdrop-blur"
                  >
                    <div className="flex items-center justify-between lg:block" style={{ transform: "translateZ(40px)" }}>
                      <span className="text-4xl">{s.emoji}</span>
                      <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold lg:mt-3 lg:inline-block">
                        {s.level}
                      </span>
                    </div>
                    <h3 className="mt-3 font-heading text-lg font-bold" style={{ transform: "translateZ(30px)" }}>
                      {s.title}
                    </h3>
                    <p className="mt-1 text-sm text-white/70">{s.text}</p>
                    {/* step riser so the cards read as stairs on desktop */}
                    <div aria-hidden className="hidden lg:block" style={{ height: `${i * 36}px` }} />
                  </TiltCard>
                </div>
              </motion.div>
            ))}
          </div>
          <p className="mt-8 text-center font-heading text-lg font-bold text-accent-300 sm:text-xl">
            Kuniga atigi 15 daqiqa = yiliga 90+ soat ingliz tili. ⏱️
          </p>
        </div>

        {/* Flip comparison */}
        <h3 className="mb-10 text-center font-heading text-2xl font-bold sm:text-3xl">
          Oddiy o&apos;quv markazi <span className="text-white/40">vs</span>{" "}
          <span className="text-gradient">Qooduq</span>
        </h3>
        <p className="mb-8 text-center text-sm text-white/50">Kartani bosing yoki ustiga olib boring 👆</p>
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-5">
          {compare.map((c, i) => (
            <motion.div
              key={c.label}
              initial={reduce ? false : { opacity: 0, rotateY: -90 }}
              whileInView={{ opacity: 1, rotateY: 0 }}
              viewport={{ once: true, amount: 0, margin: "0px 0px 150px 0px" }}
              transition={{ delay: i * 0.1, duration: 0.7 }}
              className="group h-44 cursor-pointer [perspective:1000px]"
              tabIndex={0}
            >
              <div className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)] group-focus:[transform:rotateY(180deg)]">
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-4 text-center [backface-visibility:hidden]">
                  <span className="text-xs font-bold uppercase tracking-widest text-white/50">{c.label}</span>
                  <span className="mt-2 text-sm text-white/50">O&apos;quv markazi</span>
                  <span className="mt-1 font-heading text-lg font-bold text-red-300 line-through decoration-2">{c.them}</span>
                </div>
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent-600 p-4 text-center shadow-xl shadow-primary/30 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <span className="text-xs font-bold uppercase tracking-widest text-white/70">{c.label}</span>
                  <span className="mt-2 text-sm text-white/80">Qooduq</span>
                  <span className="mt-1 font-heading text-xl font-extrabold">{c.us} ✓</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
