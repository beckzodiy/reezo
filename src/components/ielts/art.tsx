// What ELEVEL is drawn with. The idea behind all of it: every level is a layer. The badge of a league has one slab more than
// the one before, and the rings behind the pages are the same layers from above.

import type { CSSProperties } from "react";
import { LEAGUES } from "@/lib/ielts";

/** Values for the styles, for example how late something comes in */
export const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

const PATHS = {
  home: "M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19z",
  stats: "M5 20v-7M12 20V4M19 20v-11",
  rating: "M12 4 20 8l-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0",
  reading: "M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20",
  listening: "M4 15v-2.5a8 8 0 0 1 16 0V15M4 14.5h2.5v6H5a1 1 0 0 1-1-1zM20 14.5h-2.5v6H19a1 1 0 0 0 1-1z",
  writing: "M4 20l1.2-4.8L16 4.4a1.7 1.7 0 0 1 2.4 0l1.2 1.2a1.7 1.7 0 0 1 0 2.4L8.8 18.8zM14 6.5l3.5 3.5",
  speaking: "M12 14.5a3.2 3.2 0 0 0 3.2-3.2V6.2a3.2 3.2 0 0 0-6.4 0v5.1a3.2 3.2 0 0 0 3.2 3.2zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21",
  next: "M9 5.5 15.5 12 9 18.5",
  close: "M6 6l12 12M18 6 6 18",
  check: "M5 12.5 10 17.5 19.5 7",
  goal: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  day: "M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4",
  certificate: "M6 3.5h12v11H6zM9 7.5h6M9 10.5h4M10 14.5v6l2-1.5 2 1.5v-6",
  bell: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4",
  vibration: "M8 7v10M4.5 10v4M12 4.5v15M15.5 7v10M19 10v4",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 16.7v.1",
  freeze: "M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9",
  premium: "M4 18.5 3 7.5l5 4 4-6.5 4 6.5 5-4-1 11z",
  exam: "M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h3",
  share: "M12 15V4M8 7.5 12 3.5l4 4M5 12v7.5h14V12",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.5v.1",
  play: "M8 5l11 7-11 7z",
};
export type IconName = keyof typeof PATHS;

export const Icon = ({ name, size = 24, width = 1.9 }: { name: IconName; size?: number; width?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={PATHS[name]} />
  </svg>
);

/** Telegram Stars, behind a price */
export const Star = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="Stars">
    <path d="M12 2.8 14.9 8.9l6.6.9-4.8 4.6 1.2 6.6L12 17.8 6.1 21l1.2-6.6L2.5 9.8l6.6-.9z" fill="#f7a91d" stroke="#e28a0c" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

export const Flame = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path d="M12.5 2c.6 3.6 6.5 6 6.5 12a7 7 0 0 1-14 0c0-3 1.6-4.9 2.9-6 .2 1.7 1 2.7 2 3.1C9.4 8 10.3 4.3 12.5 2z" fill="#e8453c" />
    <path d="M12.2 11.5c.3 1.9 2.8 2.9 2.8 5.5a3 3 0 0 1-6 0c0-1.5.8-2.5 1.5-3 .1.8.5 1.2 1 1.4-.2-1.4 0-2.9.7-3.9z" fill="#ffc25e" />
  </svg>
);

/** Bronze, Silver, Gold, Platinum and Diamond */
export const LEAGUE_COLORS = ["#b9693a", "#8b95a3", "#e0a11b", "#3fa79a", "#3c8ee0"];

/** One layer. `at` counts from below, and the higher ones are lighter on top */
function Slab({ at, color, isNew }: { at: number; color: string; isNew?: boolean }) {
  const y = 100 - at * 17;
  // Phones that can't mix colours show the plain one
  const top: CSSProperties = { fill: `color-mix(in oklab, ${color} ${84 - at * 4}%, #fff)`, stroke: `color-mix(in oklab, ${color} ${84 - at * 4}%, #fff)` };
  return (
    <g className={isNew ? "el-slab" : undefined}>
      <path d={`M16 ${y}v9l44 21 44-21v-9l-44 21z`} style={{ fill: color, stroke: color }} strokeWidth="6" strokeLinejoin="round" />
      <path d={`M13 ${y}v9.5q0 1.7 1.7 2.5l45.3 21.5v-9z`} fill="#3b1a14" opacity=".22" />
      <path d={`M60 ${y - 21}l44 21-44 21-44-21z`} fill="#fff3e8" stroke="#fff3e8" style={top} strokeWidth="6" strokeLinejoin="round" />
      <path d={`M15 ${y - 1.5}l45-21.5 45 21.5`} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
    </g>
  );
}

/** With `drops` the highest slab falls onto the others */
export const Badge = ({ league, color = LEAGUE_COLORS[league], drops }: { league: number; color?: string; drops?: boolean }) => (
  <svg viewBox="0 0 120 142" aria-hidden>
    {LEAGUES.slice(0, league + 1).map((name, at) => (
      <Slab key={name} at={at} color={color} isNew={drops && at === league} />
    ))}
  </svg>
);

const MARK = ["#f7a35c", "#f2705a", "#d93a31"];
export const Mark = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="6 38 108 100" aria-hidden>
    {MARK.map((color, at) => (
      <Slab key={color} at={at} color={color} />
    ))}
  </svg>
);

// ─── The rings behind the pages ───

const RINGS: [radius: number, tint: number, plain: string][] = [
  [950, 80, "#ffa582"],
  [760, 72, "#ffaf90"],
  [620, 62, "#ffbd9f"],
  [500, 50, "#ffc9b0"],
  [395, 38, "#ffd6c1"],
  [300, 27, "#ffe1d0"],
  [220, 17, "#ffead9"],
  [152, 8, "#fff3e7"],
];
const HALF = RINGS[0][0];
const RINGS_ID = "el-rings";
export const WARM = "#ff8a5c";

/** One picture that only moves as a whole, so that a phone does not have to paint it again */
export const Rings = () => (
  <div aria-hidden id={RINGS_ID} className="el-rings">
    <svg viewBox={`${-HALF} ${-HALF} ${HALF * 2} ${HALF * 2}`} width={HALF * 2} height={HALF * 2} style={{ margin: -HALF }}>
      {RINGS.map(([radius, tint, plain]) => (
        <circle key={radius} r={radius} fill={plain} style={{ fill: `color-mix(in oklab, var(--tint) ${tint}%, #fffaf3)` }} stroke="#fff" strokeOpacity=".75" strokeWidth="1.5" />
      ))}
    </svg>
  </div>
);

/** Leads the middle of the rings to another place, in points from the top left */
export function moveRings(x: number, y: number, tint = WARM) {
  const rings = document.getElementById(RINGS_ID);
  const picture = rings?.firstElementChild as SVGElement | null | undefined;
  if (!rings || !picture) return;
  picture.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  picture.style.setProperty("--tint", tint);
  rings.style.transform = "";
}
/** They go along when a page is scrolled */
export function scrollRings(by: number) {
  const rings = document.getElementById(RINGS_ID);
  if (rings) rings.style.transform = `translateY(${-by}px)`;
}
