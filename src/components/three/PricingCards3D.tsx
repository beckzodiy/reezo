"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import TiltCard from "./TiltCard";
import type { Plan } from "@/lib/site";

const LOOKS = {
  free: { emoji: "📚", gradient: "from-teal-500 to-teal-700", accent: "#0b7a80", button: "bg-gray-100 text-gray-800 hover:bg-gray-200" },
  premium: { emoji: "👑", gradient: "from-amber-500 to-amber-700", accent: "#f2b134", button: "bg-[#0b7a80] text-white shadow-lg hover:bg-[#096a70]" },
};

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

export default function PricingCards3D({ plans, link }: { plans: Plan[]; link: string }) {
  return (
    <div className="mx-auto grid max-w-4xl items-stretch gap-8 md:grid-cols-2">
      {plans.map((plan, i) => {
        const look = plan.isPremium ? LOOKS.premium : LOOKS.free;
        return (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 60, rotateX: -25 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0, margin: "0px 0px 150px 0px" }}
            transition={{ delay: i * 0.12, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ transformPerspective: 1000 }}
          >
            <TiltCard
              className={`flex flex-col rounded-3xl border-2 bg-white p-8 ${plan.isPremium ? "border-amber-400 shadow-2xl" : "border-gray-100 shadow-lg"}`}
            >
              <div className="flex items-start justify-between gap-4" style={{ transform: "translateZ(50px)" }}>
                <h2 className="font-heading text-2xl font-extrabold text-gray-900">{plan.name}</h2>
                <Coin emoji={look.emoji} accent={look.accent} />
              </div>

              <div className="my-6" style={{ transform: "translateZ(40px)" }}>
                <p className={`bg-gradient-to-br ${look.gradient} bg-clip-text pb-1.5 font-heading text-4xl font-extrabold text-transparent`}>{plan.price}</p>
                {plan.about && <p className="mt-2 text-sm text-gray-500">{plan.about}</p>}
              </div>

              <ul className="mb-8 flex-1 space-y-3" style={{ transform: "translateZ(25px)" }}>
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm text-gray-700">
                    <Check className="h-4 w-4 flex-shrink-0 text-[#0b7a80]" />
                    {feature}
                  </li>
                ))}
              </ul>

              <a
                href={link}
                style={{ transform: "translateZ(45px)" }}
                className={`block w-full rounded-2xl py-3.5 text-center text-sm font-bold transition-all ${look.button}`}
              >
                Telegramda ochish
              </a>
            </TiltCard>
          </motion.div>
        );
      })}
    </div>
  );
}
