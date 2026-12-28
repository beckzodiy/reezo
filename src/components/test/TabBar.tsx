"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition, type PointerEvent } from "react";
import { vibrate } from "@/lib/haptics";
import { Drop } from "@/components/tg/glass/drop";
import Glass from "@/components/tg/glass/Glass";
import { TAB_ICONS } from "@/components/tg/tabIcons";

export type Tab = "home" | "practice" | "rating" | "profile";

// "book-open" of Phosphor Icons, like the others in tabIcons.ts
const BOOK: [outlined: string, filled: string] = [
  "M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64Z",
  "M240,56V200a8,8,0,0,1-8,8H160a24,24,0,0,0-24,23.94,7.9,7.9,0,0,1-5.12,7.55A8,8,0,0,1,120,232a24,24,0,0,0-24-24H24a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H88a32,32,0,0,1,32,32v87.73a8.17,8.17,0,0,0,7.47,8.25,8,8,0,0,0,8.53-8V80a32,32,0,0,1,32-32h64A8,8,0,0,1,240,56Z",
];
const TABS: { id: Tab; label: string; icon: [outlined: string, filled: string] }[] = [
  { id: "home", label: "Asosiy", icon: TAB_ICONS.home },
  { id: "practice", label: "Mashqlar", icon: BOOK },
  { id: "rating", label: "Reyting", icon: TAB_ICONS.rating },
  { id: "profile", label: "Profil", icon: TAB_ICONS.profile },
];
/** Like in glass.css, but for four tabs */
const WIDTH = { width: `${100 / TABS.length}%` };
const LAST = TABS.length - 1;

/** How far beside the bar a finger can go up and still open a tab, in points */
const NEAR = 40;

/** A bar of glass over the page. A drop of glass lies on the open tab, follows the mouse, and can be pulled with a finger */
export default function TabBar({ active, onSelect }: { active: Tab; onSelect: (tab: Tab) => void }) {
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

  const select = (tab: Tab) => {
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
          <span aria-hidden data-pane className="tg-tabbar-place" style={WIDTH}>
            <span data-tint className="tg-tabbar-drop" />
          </span>
          <div className="relative grid h-full grid-cols-4">
            {TABS.map(({ id, label, icon }) => (
              <button
                key={id}
                type="button"
                aria-current={id === shown ? "page" : undefined}
                onClick={() => ignoresClick.current || select(id)}
                className="relative flex flex-col items-center justify-center gap-0.5 rounded-[1.75rem] text-[11px] font-semibold leading-[13px]"
              >
                <svg aria-hidden data-icon viewBox="0 0 256 256" fill="currentColor" className="h-[25px] w-[25px]">
                  <path d={icon[id === shown ? 1 : 0]} />
                </svg>
                {label}
              </button>
            ))}
          </div>
          {/* Over the icons, so that its edge bends them when it passes */}
          <span aria-hidden data-pane className="tg-tabbar-place" style={WIDTH}>
            <span className="tg-tabbar-drop">
              <Glass edge={7} thickness={6} isPlain />
            </span>
          </span>
        </div>
      </nav>
    </>
  );
}
