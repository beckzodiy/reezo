"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { motion, useReducedMotion, useSpring, useTransform, useVelocity, type MotionValue } from "framer-motion";
import Glass from "./glass/Glass";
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
const LAST = TABS.length - 1;

/** A bar of glass over the page. A drop of glass lies on the open tab, follows the mouse, and can be pulled with a finger */
export default function TabBar({ active, onSelect }: { active: Tab; onSelect: (tab: Tab) => void }) {
  const index = TABS.findIndex((tab) => tab.id === active);
  const reduceMotion = useReducedMotion();
  const bar = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const position = useSpring(index, { stiffness: 380, damping: 30 });
  const lift = useSpring(0, { stiffness: 420, damping: 24 });
  const speed = useVelocity(position);
  const x = useTransform(position, (p) => `${p * 100}%`);
  // It gets longer while it runs, and bigger while it is held
  const scaleX = useTransform(() => 1 + lift.get() * 0.1 + Math.min(Math.abs(speed.get()) * 0.012, 0.16));
  const scaleY = useTransform(() => 1 + lift.get() * 0.1 - Math.min(Math.abs(speed.get()) * 0.008, 0.1));

  const moveTo = (place: number) => (reduceMotion ? position.jump(place) : position.set(place));
  const raise = (to: number) => (reduceMotion ? lift.jump(0) : lift.set(to));

  useEffect(() => {
    if (reduceMotion) position.jump(index);
    else position.set(index);
  }, [index, position, reduceMotion]);

  // ─── The finger and the mouse ───

  const held = useRef<{ pointer: number; from: number; isPulled: boolean } | null>(null);
  /** The tab is opened when the finger goes up. The click that follows comes too late, and after a long press never */
  const ignoresClick = useRef(false);

  /** Where a pointer is, counted in tabs. Also moves the light on the edge there */
  const placeOf = (event: PointerEvent) => {
    const outer = bar.current!.getBoundingClientRect();
    bar.current!.style.setProperty("--glass-x", `${event.clientX - outer.left}px`);
    const { left, width } = row.current!.getBoundingClientRect();
    return Math.min(LAST, Math.max(0, ((event.clientX - left) / width) * TABS.length - 0.5));
  };
  const light = (isOn: boolean) => bar.current?.style.setProperty("--glass-lit", isOn ? "1" : "0");

  const press = (event: PointerEvent) => {
    if (!event.isPrimary || event.button) return;
    held.current = { pointer: event.pointerId, from: event.clientX, isPulled: false };
    moveTo(Math.round(placeOf(event)));
    light(true);
    raise(1);
  };
  const move = (event: PointerEvent) => {
    const place = placeOf(event);
    const hold = held.current;
    if (hold?.pointer === event.pointerId) {
      if (!hold.isPulled && Math.abs(event.clientX - hold.from) > 8) {
        hold.isPulled = true;
        bar.current!.setPointerCapture(event.pointerId);
      }
      if (hold.isPulled) moveTo(place);
    } else if (event.pointerType === "mouse") {
      light(true);
      moveTo(Math.round(place));
    }
  };
  const release = (event: PointerEvent) => {
    const hold = held.current;
    if (hold?.pointer !== event.pointerId) return;
    held.current = null;
    raise(0);
    if (event.pointerType !== "mouse") light(false);
    ignoresClick.current = true;
    setTimeout(() => (ignoresClick.current = false), 400);
    const chosen = Math.round(placeOf(event));
    moveTo(chosen);
    onSelect(TABS[chosen].id);
  };
  /** The page is scrolled instead, or the mouse has left */
  const letGo = () => {
    if (held.current?.isPulled) return;
    held.current = null;
    raise(0);
    light(false);
    moveTo(index);
  };
  const cancel = () => {
    held.current = null;
    letGo();
  };

  const drop = { scaleX, scaleY };
  return (
    <>
      <div aria-hidden className={`tg-edge tg-edge-bottom z-30 ${active === "profile" ? "pf" : ""}`} />
      <nav
        ref={bar}
        aria-label="Bo'limlar"
        className="tg-tabbar z-40"
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={cancel}
        onPointerLeave={(event) => event.pointerType === "mouse" && letGo()}
      >
        {/* The garden behind the bar moves all the time, so there the glass is simpler */}
        <Glass edge={18} thickness={40} blur={1.3} isPlain={active === "tree"} />
        <span aria-hidden className="tg-tabbar-milk" />
        <div ref={row} className="tg-tabbar-row">
          <motion.span aria-hidden style={{ x }} className="tg-tabbar-place">
            <motion.span data-tint style={drop} className="tg-tabbar-drop" />
          </motion.span>
          <div className="relative grid h-full grid-cols-5">
            {TABS.map(({ id, label }, i) => (
              <button
                key={id}
                type="button"
                aria-current={id === active ? "page" : undefined}
                onClick={() => ignoresClick.current || onSelect(id)}
                className="relative flex flex-col items-center justify-center gap-0.5 rounded-[1.75rem] text-[11px] font-semibold leading-[13px]"
              >
                <Icon place={i} position={position} path={TAB_ICONS[id][id === active ? 1 : 0]} />
                {label}
              </button>
            ))}
          </div>
          {/* Over the icons, so that its edge bends them when it passes */}
          <motion.span aria-hidden style={{ x }} className="tg-tabbar-place">
            <motion.span style={drop} className="tg-tabbar-drop">
              <Glass edge={7} thickness={6} isPlain />
            </motion.span>
          </motion.span>
        </div>
      </nav>
    </>
  );
}

/** Gets bigger under the drop */
function Icon({ place, position, path }: { place: number; position: MotionValue<number>; path: string }) {
  const scale = useTransform(position, (p) => 1 + 0.12 * Math.max(0, 1 - Math.abs(p - place)));
  return (
    <motion.svg aria-hidden viewBox="0 0 256 256" fill="currentColor" style={{ scale }} className="h-[25px] w-[25px]">
      <path d={path} />
    </motion.svg>
  );
}
