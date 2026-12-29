// When the parts of a celebration happen. The pictures, the sounds and the vibration all follow these numbers.

/** Premium that was bought, or that somebody has given */
export type Celebration = "premium" | "gift";

/** The box lands, the badge is there, and the end */
export type Beat = "land" | "burst" | "end";

/** The big moment, in seconds after the start */
const BURST: Record<Celebration, number> = { premium: 1, gift: 3 };
export const LAND = 0.6;
export const SHAKES = [1.2, 1.75, 2.3];
/** Seconds after the big moment */
const END = 1.7;

const after = (burst: number): [second: number, beat: Beat][] => [
  [burst, "burst"],
  [burst + END, "end"],
];

export const BEATS: Record<Celebration, [second: number, beat: Beat][]> = {
  premium: after(BURST.premium),
  gift: [[LAND, "land"], ...after(BURST.gift)],
};
