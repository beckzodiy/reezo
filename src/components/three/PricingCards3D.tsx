"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Minus, Send } from "lucide-react";
import TiltCard from "./TiltCard";
import { plans } from "@/lib/plans";

/** Spinning 3D coin with the plan emoji on both faces. */
function Coin({ emoji, accent }: { emoji: string; accent: string }) {
  const reduce = useReducedMotion();
  const face = (back = false) => (
    <div
      className="absolute inset-0 flex items-center justify-center rounded-full text-3xl"
      style={{
        background: `radial-gradient(circle at 30% 30%, #fff8, transparent 60%), ${accent}`,
        boxShadow: `inset 0 0 0 4px #ffffff66, 0 10px 30px ${accent}66`,
        transform: back ? "rotateY(180deg) translateZ(4px)" : "translateZ(4px)",
        backfaceVisibility: "hidden",
      }}
    >
      {emoji}
    </div>
  );
  return (
    <div className="h-16 w-16" style={{ perspective: 400 }}>
      <div
        className={`relative h-full w-full ${reduce ? "" : "animate-coin-spin"}`}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* coin edge */}
        <div
          className="absolute inset-0 rounded-full"
          style={{ background: accent, filter: "brightness(0.7)" }}
        />
        {face()}
        {face(true)}
      </div>
    </div>
  );
}

export default function PricingCards3D({ showAllFeatures = false }: { showAllFeatures?: boolean }) {
  return (
    <>
      <div className="mx-auto grid max-w-6xl items-stretch gap-8 md:grid-cols-3">
        {plans.map((p, i) => {
          const features = showAllFeatures ? p.features : p.features.filter((f) => f.included);
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 60, rotateX: -25 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0, margin: "0px 0px 150px 0px" }}
              transition={{ delay: i * 0.12, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              style={{ transformPerspective: 1000 }}
              className={p.popular ? "md:-mt-4 md:mb-4" : ""}
            >
              <TiltCard
                className={`flex flex-col rounded-3xl border-2 bg-white p-8 ${
                  p.popular
                    ? "border-primary shadow-2xl shadow-primary/25"
                    : "border-gray-100 shadow-lg"
                }`}
              >
                {/* coloured glow behind the card */}
                <div
                  aria-hidden
                  className={`absolute -inset-px -z-10 rounded-3xl bg-gradient-to-br ${p.gradient} opacity-30 blur-2xl`}
                  style={{ transform: "translateZ(-40px)" }}
                />

                {p.popular && (
                  <span
                    className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-5 py-1.5 text-xs font-bold text-white shadow-lg"
                    style={{ transform: "translateZ(60px)" }}
                  >
                    ⭐ Eng mashhur
                  </span>
                )}

                <div className="flex items-start justify-between gap-4" style={{ transform: "translateZ(50px)" }}>
                  <div>
                    <h3 className="font-heading text-2xl font-extrabold text-gray-900">{p.name}</h3>
                    <p className="mt-1 text-xs font-semibold text-gray-500">{p.tagline}</p>
                  </div>
                  <Coin emoji={p.emoji} accent={p.accent} />
                </div>

                <div className="my-6" style={{ transform: "translateZ(40px)" }}>
                  <span
                    className={`bg-gradient-to-br ${p.gradient} bg-clip-text font-heading text-4xl font-extrabold text-transparent sm:text-5xl`}
                  >
                    {p.price}
                  </span>
                  <span className="ml-2 text-xs font-semibold text-gray-500">{p.period}</span>
                  <p className="mt-2 text-xs text-gray-500">{p.desc}</p>
                </div>

                <ul className="mb-8 flex-1 space-y-3" style={{ transform: "translateZ(25px)" }}>
                  {features.map((f) => (
                    <li key={f.text} className="flex items-center gap-3 text-sm">
                      {f.included ? (
                        <Check className="h-4 w-4 flex-shrink-0 text-accent" />
                      ) : (
                        <Minus className="h-4 w-4 flex-shrink-0 text-gray-300" />
                      )}
                      <span className={f.included ? "text-gray-700" : "text-gray-400"}>{f.text}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/login"
                  style={{ transform: "translateZ(45px)" }}
                  className={`block w-full rounded-2xl py-3.5 text-center text-sm font-bold transition-all ${
                    p.popular
                      ? "bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary-600"
                      : "bg-gray-100 text-gray-800 hover:bg-primary hover:text-white"
                  }`}
                >
                  {p.cta} →
                </Link>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-12 text-center text-sm text-gray-500">
        Hali tayyor emasmisiz?{" "}
        <a
          href="https://t.me/qooduq"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
        >
          <Send className="h-3.5 w-3.5" /> @qooduq kanalida bepul o&apos;rganing
        </a>
      </p>
    </>
  );
}
