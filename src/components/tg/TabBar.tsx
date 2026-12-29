"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition, type PointerEvent } from "react";
import { vibrate } from "@/lib/haptics";
import { Drop } from "./glass/drop";
import Glass from "./glass/Glass";
import { LOCK_ICON, TAB_ICONS } from "./tabIcons";
import type { Tab } from "./types";

const TABS: { id: Tab; label: string }[] = [
  { id: "map", label: "Xarita" },
  { id: "exercises", label: "Mashqlar" },
  { id: "rating", label: "Reyting" },
  { id: "native", label: "Native" },
  { id: "profile", label: "Profil" },
];
const LAST = TABS.length - 1;

/** How far beside the bar a finger can go up and still open a tab, in points */
const NEAR = 40;

/** A bar of glass over the page. A drop of glass lies on the open tab, follows the mouse, and can be pulled with a finger */
export default function TabBar({
  active,
  news,
  onLocked,
  onSelect,
}: {
  active: Tab;
  /** Gets a dot, because something is new there */
  news?: Tab | false;
  /** If it is there, the tab "Native" has a lock and does not open. Called when somebody tries */
  onLocked?: () => void;
  onSelect: (tab: Tab) => void;
}) {
  // The page of a tab may take a moment to be built. In the meantime the bar already shows the tab, and goes on answering
  const [isOpening, open] = useTransition();
  const [wanted, setWanted] = useState(active);
  const shown = isOpening ? wanted : active;
  const index = TABS.findIndex((tab) => tab.id === shown);
  const bar = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const drop = useRef<Drop>();

  const first = useRef(index);
  useLayoutEffect(() => {
    const find = (name: string) => Array.from(row.current!.querySelectorAll(name));
    const it = (drop.current = new Drop(find("[data-pane]"), find("[data-icon]"), first.current));
    return () => void it.stop();
  }, []);
  useEffect(() => drop.current!.go(index), [index]);

  const isLocked = (tab: Tab) => tab === "native" && !!onLocked;
  const select = (tab: Tab) => {
    if (isLocked(tab)) {
      drop.current!.go(index);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        row.current!.querySelector("[data-locked]")?.animate({ transform: ["none", "translateX(-5px)", "translateX(4px)", "translateX(-2px)", "none"] }, 320);
      return onLocked!();
    }
    setWanted(tab);
    open(() => onSelect(tab));
  };

  // ─── The finger and the mouse ───

  /** `over` is the tab under it, which ticks when it changes */
  const held = useRef<{ pointer: number; from: number; isPulled: boolean; over: number } | null>(null);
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
    const over = Math.round(placeOf(event));
    held.current = { pointer: event.pointerId, from: event.clientX, isPulled: false, over };
    drop.current!.go(over, true);
    light(true);
  };
  const move = (event: PointerEvent) => {
    const hold = held.current;
    if (hold?.pointer === event.pointerId) {
      const place = placeOf(event);
      if (!hold.isPulled && Math.abs(event.clientX - hold.from) > 8) {
        hold.isPulled = true;
        bar.current!.setPointerCapture(event.pointerId);
      }
      if (!hold.isPulled) return;
      drop.current!.go(place, true, true);
      const over = Math.round(place);
      if (over !== hold.over) vibrate("tick");
      hold.over = over;
    } else if (event.pointerType === "mouse") {
      light(true);
      drop.current!.go(Math.round(placeOf(event)));
    }
  };
  const release = (event: PointerEvent) => {
    if (held.current?.pointer !== event.pointerId) return;
    ignoresClick.current = true;
    setTimeout(() => (ignoresClick.current = false), 400);
    const { top, bottom } = bar.current!.getBoundingClientRect();
    if (event.clientY < top - NEAR || event.clientY > bottom + NEAR) return cancel();
    held.current = null;
    if (event.pointerType !== "mouse") light(false);
    const chosen = Math.round(placeOf(event));
    drop.current!.go(chosen);
    select(TABS[chosen].id);
  };
  /** The mouse has left */
  const leave = () => {
    if (!held.current?.isPulled) cancel();
  };
  /** The drop goes back to the open tab */
  const cancel = () => {
    held.current = null;
    light(false);
    drop.current!.go(index);
  };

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
        onPointerLeave={(event) => event.pointerType === "mouse" && leave()}
      >
        <Glass edge={18} thickness={40} blur={1.3} />
        <span aria-hidden className="tg-tabbar-milk" />
        <div ref={row} className="tg-tabbar-row">
          <span aria-hidden data-pane className="tg-tabbar-place">
            <span data-tint className="tg-tabbar-drop" />
          </span>
          <div className="relative grid h-full grid-cols-5">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-current={id === shown ? "page" : undefined}
                aria-disabled={isLocked(id) || undefined}
                data-locked={isLocked(id) || undefined}
                onClick={() => ignoresClick.current || select(id)}
                className="relative flex flex-col items-center justify-center gap-0.5 rounded-[1.75rem] text-[11px] font-semibold leading-[13px] data-[locked]:opacity-50"
              >
                <svg aria-hidden data-icon viewBox="0 0 256 256" fill="currentColor" className="h-[25px] w-[25px]">
                  <path d={isLocked(id) ? LOCK_ICON : TAB_ICONS[id][id === shown ? 1 : 0]} />
                </svg>
                {label}
                {id === news && (
                  <>
                    <span className="sr-only">, yangi xabar bor</span>
                    <span aria-hidden className="absolute left-1/2 top-1.5 ml-2 h-2.5 w-2.5 rounded-full bg-tg-red ring-2 ring-tg-card" />
                  </>
                )}
              </button>
            ))}
          </div>
          {/* Over the icons, so that its edge bends them when it passes */}
          <span aria-hidden data-pane className="tg-tabbar-place">
            <span className="tg-tabbar-drop">
              <Glass edge={7} thickness={6} isPlain />
            </span>
          </span>
        </div>
      </nav>
    </>
  );
}
