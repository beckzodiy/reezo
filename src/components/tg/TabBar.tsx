"use client";

import { useEffect } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { TAB_ICONS } from "./tabIcons";
import type { Tab } from "./types";

// Short names, so that they fit on small phones
const TABS: { id: Tab; label: string }[] = [
  { id: "home", label: "Asosiy" },
  { id: "rating", label: "Reyting" },
  { id: "tree", label: "Daraxt" },
  { id: "collection", label: "Market" },
  { id: "profile", label: "Profil" },
];

/** A bar with a tile of a mosaic that slides to the open tab, and turns on its way. */
export default function TabBar({ active, onSelect }: { active: Tab; onSelect: (tab: Tab) => void }) {
  const index = TABS.findIndex((tab) => tab.id === active);
  const reduceMotion = useReducedMotion();
  const position = useSpring(index, { stiffness: 380, damping: 34 });
  const x = useTransform(position, (p) => `${p * 100}%`);
  // Two squares on each other look the same after every eighth of a turn
  const rotate = useTransform(position, (p) => p * 45);

  useEffect(() => {
    if (reduceMotion) position.jump(index);
    else position.set(index);
  }, [index, position, reduceMotion]);

  return (
    <>
      <div aria-hidden className={`tg-edge tg-edge-bottom z-30 ${active === "profile" ? "pf" : ""}`} />
      <nav aria-label="Bo'limlar" className="tg-tabbar tg-float-card z-40 rounded-[1.5rem] px-1">
        <div className="relative grid h-full grid-cols-5">
          <motion.span aria-hidden style={{ x }} className="absolute left-0 top-0.5 flex w-1/5 justify-center">
            <motion.svg viewBox="0 0 44 44" fill="currentColor" className="tg-tabbar-tile" style={{ rotate }}>
              <rect x="7.5" y="7.5" width="29" height="29" rx="4" />
              <rect x="7.5" y="7.5" width="29" height="29" rx="4" transform="rotate(45 22 22)" />
            </motion.svg>
          </motion.span>
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-current={id === active ? "page" : undefined}
              onClick={() => onSelect(id)}
              className="tg-press relative flex flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold leading-[13px]"
            >
              <svg aria-hidden viewBox="0 0 256 256" fill="currentColor" className="h-[25px] w-[25px]">
                <path d={TAB_ICONS[id][id === active ? 1 : 0]} />
              </svg>
              {label}
            </button>
          ))}
        </div>
      </nav>
    </>
  );
}
