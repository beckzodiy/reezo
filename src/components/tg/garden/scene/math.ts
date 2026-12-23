/** Repeatable random numbers from 0 to 1: the same seed always gives the same tree. */
export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
/** Rises softly from 0 at `lo` to 1 at `hi` */
export const smooth = (lo: number, hi: number, x: number) => {
  const t = clamp((x - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};

const hash = (x: number, y: number, z: number) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
};

/** Smooth noise from -1 to 1 */
export function noise(x: number, y: number, z = 0) {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [u, v, w] = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t));
  const side = (c: number) =>
    lerp(
      lerp(hash(i, j, c), hash(i + 1, j, c), u),
      lerp(hash(i, j + 1, c), hash(i + 1, j + 1, c), u),
      v,
    );
  return lerp(side(k), side(k + 1), w);
}

/** Several layers of noise, each one finer and weaker */
export function fbm(x: number, y: number, z = 0, layers = 4) {
  let sum = 0;
  let size = 0.5;
  for (let i = 0; i < layers; i++) {
    sum += noise(x, y, z) * size;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 5.7;
    z = z * 2.03 + 9.3;
    size /= 2;
  }
  return sum;
}
