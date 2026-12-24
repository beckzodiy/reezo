// What the garden can show for an introduction (see components/tg/intro), and when it happens.
// The 3D scene, the pictures that stand in for it, the sounds and the vibration all follow these numbers.

/** What floats in front of the tree */
export type Hero = "coins" | "cup" | "heart" | "badge";

/** Premium that was bought, or that somebody has given */
export type Celebration = "premium" | "gift";

/** The box lands, it shakes, the badge is there, small moments after that, and the end */
export type Beat = "land" | "shake" | "burst" | "tick" | "end";

/** The big moment, in seconds after the start */
export const BURST: Record<Celebration, number> = { premium: 1.5, gift: 3 };
export const LAND = 0.6;
export const SHAKES = [1.2, 1.75, 2.3];
/** Seconds after the big moment */
export const TICKS = [0.4, 0.6, 0.85, 1.05, 1.35];
const END = 1.7;

const after = (burst: number): [second: number, beat: Beat][] => [
  [burst, "burst"],
  ...TICKS.map((t): [number, Beat] => [burst + t, "tick"]),
  [burst + END, "end"],
];

export const BEATS: Record<Celebration, [second: number, beat: Beat][]> = {
  premium: after(BURST.premium),
  gift: [[LAND, "land"], ...SHAKES.map((t): [number, Beat] => [t, "shake"]), ...after(BURST.gift)],
};
