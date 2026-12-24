"use client";

import { useEffect } from "react";
import { motion, useReducedMotion, useSpring, useTransform, useVelocity } from "framer-motion";
import Glass from "./Glass";
import { TAB_ICONS } from "./tabIcons";
import type { Tab } from "./types";

// Short names, so that they fit inside the pill on small phones
const TABS: { id: Tab; label: string }[] = [
  { id: "home", label: "Asosiy" },
  { id: "rating", label: "Reyting" },
  { id: "tree", label: "Daraxt" },
  { id: "collection", label: "Market" },
  { id: "profile", label: "Profil" },
];

/** Floating capsule with a pill that slides to the open tab. */
export default function TabBar({ active, onSelect }: { active: Tab; onSelect: (tab: Tab) => void }) {
  const index = TABS.findIndex((tab) => tab.id === active);
  const reduceMotion = useReducedMotion();
  const position = useSpring(index, { stiffness: 420, damping: 34 });
  const speed = useVelocity(position); // tabs per second
  const x = useTransform(position, (p) => `${p * 100}%`);
  // Stretches while it moves, like a drop of water
  const scaleX = useTransform(speed, (v) => 1 + Math.min(Math.abs(v) / 40, 0.35));
  const scaleY = useTransform(speed, (v) => 1 - Math.min(Math.abs(v) / 120, 0.1));

  useEffect(() => {
    if (reduceMotion) position.jump(index);
    else position.set(index);
  }, [index, position, reduceMotion]);

  return (
    <>
      <div aria-hidden className={`tg-edge tg-edge-bottom z-30 ${active === "profile" ? "pf" : ""}`} />
      <Glass as="nav" variant="clear" aria-label="Bo'limlar" className="tg-tabbar z-40 rounded-full p-1">
        <div className="relative grid h-full grid-cols-5">
          {/* Not blurred itself, because glass must not lie on glass */}
          <motion.span
            aria-hidden
            style={{ x, scaleX, scaleY }}
            className="tg-glass-pill absolute inset-y-0 left-0 w-1/5 rounded-full"
          />
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-current={id === active ? "page" : undefined}
              onClick={() => onSelect(id)}
              className="tg-press relative flex flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium leading-[14px]"
            >
              <svg aria-hidden viewBox="0 0 256 256" fill="currentColor" className="h-[26px] w-[26px]">
                <path d={TAB_ICONS[id][id === active ? 1 : 0]} />
              </svg>
              {label}
            </button>
          ))}
        </div>
      </Glass>
    </>
  );
}
