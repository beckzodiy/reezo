// Tools for movements. Times are in seconds
import { ARMS, HANDS, MOUTHS, REST } from "./bota.js";

export const TAU = Math.PI * 2;
export const clamp = (x, from = 0, to = 1) => Math.min(to, Math.max(from, x));

export const EASE = {
  line: (x) => x,
  soft: (x) => x * x * (3 - 2 * x),
  in: (x) => x * x,
  out: (x) => 1 - (1 - x) ** 2,
  fast: (x) => 1 - (1 - x) ** 4,
  // Goes a little too far, and comes back
  back: (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2,
  spring: (x) => 1 - Math.exp(-6.5 * x) * Math.cos(x * 13),
  bounce: (x) => {
    const [n, d] = [7.5625, 2.75];
    if (x < 1 / d) return n * x * x;
    if (x < 2 / d) return n * (x - 1.5 / d) ** 2 + 0.75;
    if (x < 2.5 / d) return n * (x - 2.25 / d) ** 2 + 0.9375;
    return n * (x - 2.625 / d) ** 2 + 0.984375;
  },
};

const isPlain = (x) => typeof x === "object" && x !== null && !Array.isArray(x);

/** Between two numbers, lists, or things with numbers. Words change halfway */
export function mix(a, b, k) {
  if (a === b || b === undefined) return a;
  if (a === undefined) return b;
  if (typeof a === "number" && typeof b === "number") return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((x, i) => mix(x, b[i], k));
  if (isPlain(a) && isPlain(b)) return Object.fromEntries(Object.keys({ ...a, ...b }).map((key) => [key, mix(a[key], b[key], k)]));
  return k < 0.5 ? a : b;
}

const HAND_DEFAULTS = { curl: [0, 0], spread: 0, thumb: 0, thumbCurl: 0.15 };
const ARM_DEFAULTS = { lean: 0, twist: 0, bow: 1, out: [0.85, -0.45, 0.1] };
const FOOT = { x: 0, y: 0, z: 0, yaw: 14, pitch: 0, roll: 0 };

/** Writes names out as numbers, so that everything can be mixed */
export function full(pose) {
  const arm = (value) => {
    const all = { ...ARM_DEFAULTS, ...(typeof value === "string" ? ARMS[value] : { ...ARMS[value.like], ...value }) };
    const hand = { ...HAND_DEFAULTS, ...(typeof all.hand === "string" ? HANDS[all.hand] : all.hand) };
    if (!Array.isArray(hand.curl)) hand.curl = [hand.curl, hand.curl];
    delete all.like;
    return { ...all, hand };
  };
  const p = { ...REST, ...pose };
  return {
    ...p,
    lidR: p.lidR ?? p.lid,
    lowR: p.lowR ?? p.low,
    browR: p.browR ?? p.brow,
    eyeR: p.eyeR ?? p.eyes,
    mouth: { skew: 0, cat: 0, x: 0, y: 0, ...(typeof p.mouth === "string" ? MOUTHS[p.mouth] : p.mouth) },
    armL: arm(p.armL),
    armR: arm(p.armR),
    footL: { ...FOOT, ...p.footL },
    footR: { ...FOOT, ...p.footR },
  };
}

/** A number that has certain values at certain times: [time, value, how it gets there] */
export function keys(t, ...list) {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) {
    const [end, value, ease = "soft"] = list[i];
    if (t > end) continue;
    const [start, from] = list[i - 1];
    return mix(from, value, EASE[ease]((t - start) / (end - start)));
  }
  return list[list.length - 1][1];
}

/** Whole poses at certain times. Every pose only says what is different from standing still */
export const poses = (t, ...list) => keys(t, ...list.map(([time, pose, ease]) => [time, full(pose), ease]));

/** From 0 to 1 and back, between two times */
export const bump = (t, from, to) => (t <= from || t >= to ? 0 : Math.sin(((t - from) / (to - from)) * Math.PI));
/** From 0 to 1 between two times */
export const rise = (t, from, to, ease = "soft") => EASE[ease](clamp((t - from) / (to - from)));
/** The height of something that is thrown up */
export const fly = (t, from, to, high = 1) => {
  const x = (t - from) / (to - from);
  return x <= 0 || x >= 1 ? 0 : 4 * high * x * (1 - x);
};
/** An even swing, once in `period` */
export const swing = (t, period, phase = 0) => Math.sin(TAU * (t / period + phase));
/** Where something that repeats is on its way, from 0 to 1 */
export const cycle = (t, period, phase = 0) => (((t / period + phase) % 1) + 1) % 1;
/** An eye that closes for a moment */
export const blink = (t, at) => clamp(1 - Math.abs(t - at) / 0.085) ** 0.6;
