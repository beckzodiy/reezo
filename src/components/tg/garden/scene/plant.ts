// The skeleton of a tree. It is made once from a seed; pose() then works out how it looks at any
// moment of its growth, always with the same number of points, so that one pose can turn into another.
import { Quaternion, Vector3 } from "three";
import { clamp, lerp, noise, random, smooth } from "./math";

export interface Habit {
  /** Height of the grown tree and radius of its crown */
  height: number;
  width: number;
  /** Where the crown starts, as a share of the height */
  base: number;
  /** Outline of the crown: its width (0 to 1) from the bottom (0) to the top (1) */
  outline: (u: number) => number;
  /** How uneven the outline is */
  lumps: number;
  /** Stems from the ground, limbs per stem, twigs per limb, shoots per twig */
  stems: number;
  limbs: number;
  twigs: number;
  shoots: number;
  /** Share of the height at which the trunk ends, and the part of it that carries limbs */
  trunk: number;
  fork: [number, number];
  /** Radius of the trunk at the ground */
  girth: number;
  /** Angle between the trunk and its lowest and highest limbs */
  angle: [number, number];
  /** How much limbs bend up, how much thin shoots hang down, how crooked the wood is */
  rise: number;
  droop: number;
  crook: number;
  /** Size of a shoot with leaves, and how thick wood may be that still carries leaves */
  leaf: number;
  leafy?: number;
}

/** A round outline that is widest at `at` */
export const round = (at: number, foot: number, power = 2) => (u: number) => {
  const d = u < at ? (at - u) / (at + foot) : (u - at) / (1 - at);
  return Math.pow(Math.max(0, 1 - Math.pow(d, u < at ? 2 : power)), 1 / (u < at ? 2 : power));
};

interface Branch {
  parent: Branch | null;
  level: number;
  /** Where it leaves its parent (0 to 1) */
  at: number;
  side: number;
  /** Fixed random numbers of this branch */
  r: number[];
  born: number;
  rings: number;
  sides: number;
  /** Places of leaves along the branch */
  leaves: number[];
  first: number;
  /** Set by pose() */
  points: Vector3[];
  ways: Vector3[];
  radii: number[];
  length: number;
}

export interface Pose {
  position: Float32Array;
  normal: Float32Array;
  /** Shade (0 to 1) and how young the wood is (0 bark, 1 green shoot) of every point */
  wood: Float32Array;
  /** Shoots with leaves: place, turn, and [size, chance, youth, light] */
  leafPlace: Float32Array;
  leafTurn: Float32Array;
  leafData: Float32Array;
  /** Places for flowers and fruits on the wood: x, y, z and the way outwards */
  spots: Float32Array;
  crown: Vector3;
  height: number;
  /** Where the highest leaves end */
  top: number;
  /** Radius of the crown */
  spread: number;
}

const UP = new Vector3(0, 1, 0);
const RINGS = [15, 8, 5, 4];
const SIDES = [12, 7, 5, 3];
const GOLDEN = 2.39996;
/** Bark pictures cover this many units of wood */
const BARK_SIZE = 0.9;

export class Plant {
  readonly index: Uint16Array | Uint32Array;
  readonly uv: Float32Array;
  readonly shoots: number;
  private branches: Branch[] = [];
  private points = 0;
  /** Branch and place along it of every spot */
  private places: { branch: Branch; at: number; r: number }[] = [];

  constructor(
    readonly habit: Habit,
    private seed: number,
    spots = 0,
  ) {
    const rnd = random(seed);
    const add = (parent: Branch | null, level: number, at: number, side: number, born: number) => {
      const count = [14, 8, 5, 4][level];
      const branch: Branch = {
        parent,
        level,
        at,
        side,
        born,
        r: Array.from({ length: 8 }, rnd),
        rings: RINGS[level],
        sides: SIDES[level],
        leaves: Array.from({ length: count }, (_, i) => (i === count - 1 ? 1 : lerp(0.18, 1, (i + rnd() * 0.7) / count))),
        first: this.points,
        points: Array.from({ length: RINGS[level] }, () => new Vector3()),
        ways: Array.from({ length: RINGS[level] }, () => new Vector3()),
        radii: [],
        length: 0,
      };
      this.points += branch.rings * (branch.sides + 1);
      this.branches.push(branch);
      return branch;
    };
    const { stems, limbs, twigs, shoots: tips, fork } = habit;
    for (let s = 0; s < stems; s++) {
      const stem = add(null, 0, 0, s, 0);
      for (let i = 0; i < limbs; i++) {
        const u = (i + rnd() * 0.5) / limbs;
        const limb = add(stem, 1, i === limbs - 1 ? 1 : lerp(fork[0], fork[1], u), i * GOLDEN + rnd() * 0.7, 0.06 + 0.24 * (i / limbs));
        for (let j = 0; j < twigs; j++) {
          const twig = add(limb, 2, j === twigs - 1 ? 1 : lerp(0.2, 1, (j + rnd() * 0.6) / twigs), j % 2 ? 1 : -1, limb.born + 0.1 + 0.12 * rnd());
          for (let k = 0; k < tips; k++)
            add(twig, 3, k === tips - 1 ? 1 : lerp(0.15, 1, (k + rnd() * 0.6) / tips), k % 2 ? 1 : -1, twig.born + 0.08 + 0.12 * rnd());
        }
      }
    }
    this.shoots = this.branches.reduce((sum, b) => sum + b.leaves.length, 0);

    const index: number[] = [];
    this.uv = new Float32Array(this.points * 2);
    for (const { first, rings, sides } of this.branches)
      for (let i = 0; i < rings - 1; i++)
        for (let j = 0; j < sides; j++) {
          const a = first + i * (sides + 1) + j;
          const b = a + sides + 1;
          index.push(a, a + 1, b, a + 1, b + 1, b);
        }
    this.index = this.points > 65535 ? new Uint32Array(index) : new Uint16Array(index);
    this.pose(1);
    if (spots) this.chooseSpots(spots, rnd);
  }

  /** Spreads the places of flowers and fruits evenly over the outer crown of the grown tree */
  private chooseSpots(count: number, rnd: () => number) {
    const { crown, spread, height } = this.pose(1);
    const all = this.branches
      .filter((b) => b.level >= 2)
      .flatMap((branch) => [0.45, 0.8, 1].map((at) => ({ branch, at, r: rnd(), p: this.at(branch, at, new Vector3()) })))
      .filter(({ p }) => {
        const d = Math.hypot((p.x - crown.x) / spread, ((p.y - crown.y) / (height - crown.y)) * 0.95, (p.z - crown.z) / spread);
        return d > 0.5;
      });
    const far = all.map(() => Infinity);
    let next = Math.floor(rnd() * all.length);
    for (let n = 0; n < Math.min(count, all.length); n++) {
      const chosen = all[next];
      this.places.push(chosen);
      far[next] = -1;
      let best = -1;
      all.forEach((c, i) => {
        if (far[i] < 0) return;
        far[i] = Math.min(far[i], c.p.distanceTo(chosen.p) * (0.8 + 0.4 * c.r));
        if (far[i] > best) [best, next] = [far[i], i];
      });
    }
  }

  private at(b: Branch, t: number, out: Vector3, way?: Vector3) {
    const x = clamp(t) * (b.rings - 1);
    const i = Math.min(b.rings - 2, Math.floor(x));
    way?.copy(b.ways[i]).lerp(b.ways[i + 1], x - i).normalize();
    return out.copy(b.points[i]).lerp(b.points[i + 1], x - i);
  }

  private radiusAt(b: Branch, t: number) {
    const x = clamp(t) * (b.rings - 1);
    const i = Math.min(b.rings - 2, Math.floor(x));
    return lerp(b.radii[i], b.radii[i + 1], x - i);
  }

  /** The tree at a moment of its growth: 0 is a seedling, 1 the grown tree */
  pose(growth: number): Pose {
    const h = this.habit;
    const g = clamp(growth, 0.001);
    const height = lerp(0.62, h.height, Math.pow(g, 0.82));
    const width = h.width * lerp(0.13, 1, smooth(-0.1, 1.05, g));
    const foot = height * h.base * lerp(0.75, 1, g);
    const girth = lerp(0.016, h.girth, Math.pow(g, 1.45));
    const leafy = h.leafy ?? 0.03;

    /** How far out a point is: below 1 it is inside of the crown */
    const depth = (p: Vector3) => {
      const u = (p.y - foot) / (height - foot);
      if (u >= 1) return 9;
      const r = Math.hypot(p.x, p.z);
      const lump = 1 + h.lumps * noise((p.x / (r + 0.01)) * 1.5 + 7, u * 2.6, (p.z / (r + 0.01)) * 1.5 + this.seed);
      return r / (width * Math.max(0.06, h.outline(clamp(u))) * lump);
    };
    const probe = new Vector3();
    const reach = (from: Vector3, way: Vector3) => {
      const step = height * 0.035;
      let d = step;
      while (d < height && depth(probe.copy(from).addScaledVector(way, d)) < 1) d += step;
      return d;
    };

    const start = new Vector3();
    const way = new Vector3();
    const flat = new Vector3();
    const twist = new Vector3();
    for (const b of this.branches) {
      const [r0, r1, r2, r3, r4, r5] = b.r;
      let bend = 0;
      let radius: number;
      let thin: number;
      const there = smooth(b.born, b.born + 0.3, g);
      if (!b.parent) {
        const lean = h.stems > 1 ? 0.2 + 0.24 * r0 : 0.05;
        const a = (b.side / h.stems) * Math.PI * 2 + r1 * (h.stems > 1 ? 0.8 : 6);
        start.set(Math.cos(a), 0, Math.sin(a)).multiplyScalar(h.stems > 1 ? girth * 1.1 : 0).setY(-0.12);
        way.set(Math.cos(a) * lean, 1, Math.sin(a) * lean).normalize();
        b.length = height * lerp(0.97, h.trunk, smooth(0.05, 0.6, g)) * (h.stems > 1 ? 0.85 + 0.25 * r2 : 1) + 0.12;
        radius = girth * (h.stems > 1 ? 0.6 + 0.3 * r3 : 1);
        thin = h.trunk > 0.8 ? 0.16 : 0.42;
        bend = h.stems > 1 ? 0.25 : 0;
      } else {
        this.at(b.parent, b.at, start, way);
        const parentRadius = this.radiusAt(b.parent, b.at);
        if (b.level === 1) {
          const u = clamp((b.at - h.fork[0]) / (h.fork[1] - h.fork[0]));
          const angle = lerp(h.angle[0], h.angle[1], u) * (0.88 + 0.24 * r0);
          flat.set(Math.cos(b.side), 0, Math.sin(b.side)).addScaledVector(way, -flat.dot(way)).normalize();
          way.multiplyScalar(Math.cos(angle)).addScaledVector(flat, Math.sin(angle)).normalize();
          b.length = reach(start, way) * (0.84 + 0.14 * r1) * there;
          radius = Math.min(parentRadius * (b.at > 0.97 ? 0.95 : 0.72), girth * (0.36 + 0.2 * r2) * (0.35 + 0.65 * there));
          bend = h.rise;
          thin = 0.3;
        } else {
          const last = b.at > 0.97;
          const angle = (last ? 0.12 : b.level === 2 ? 0.92 : 0.9) * (0.8 + 0.45 * r0);
          flat.crossVectors(way, UP);
          if (flat.lengthSq() < 0.02) flat.set(Math.cos(r3 * 6.28), 0, Math.sin(r3 * 6.28));
          flat.normalize().multiplyScalar(b.side).addScaledVector(UP, lerp(-0.25, 0.85, r3)).normalize();
          way.multiplyScalar(Math.cos(angle)).addScaledVector(flat, Math.sin(angle)).normalize();
          const cap = b.level === 2 ? b.parent.length * (0.66 - 0.3 * b.at) * (0.8 + 0.4 * r1) : height * 0.085 * (0.75 + 0.5 * r1);
          b.length = Math.min(reach(start, way) * 0.98, Math.max(cap, height * 0.05)) * there;
          radius = Math.max(0.0035, Math.min(parentRadius * 0.78, b.level === 2 ? girth * 0.17 : 0.011)) * (0.3 + 0.7 * there);
          bend = b.level === 2 ? h.rise * 0.35 : -h.droop;
          thin = 0.4;
        }
      }
      // Walks along the branch: it bends up or down, and wanders a little
      const n = b.rings - 1;
      const p = start;
      const wander = h.crook * (b.level === 0 ? 0.55 : 1);
      let before = 0;
      for (let i = 0; i <= n; i++) {
        // The trunk has more rings near the ground, where its foot is
        const t = b.level ? i / n : Math.pow(i / n, 1.5);
        const step = (t - before) * b.length;
        before = t;
        if (i) {
          p.addScaledVector(way, step);
          twist.set(noise(t * 3.1 + r4 * 40, r5 * 30), noise(t * 3.1 + r4 * 40, r5 * 30 + 9) * 0.5, noise(t * 3.1 + r4 * 40, r5 * 30 + 19));
          way.addScaledVector(UP, (bend * step) / Math.max(0.05, b.length)).addScaledVector(twist, (wander * step) / Math.max(0.05, b.length)).normalize();
        }
        b.points[i].copy(p);
        b.ways[i].copy(way);
        b.radii[i] = radius * lerp(1, thin, Math.pow(t, b.level ? 1 : 0.8));
      }
    }

    // The surface of the wood
    const position = new Float32Array(this.points * 3);
    const normal = new Float32Array(this.points * 3);
    const wood = new Float32Array(this.points * 2);
    const nx = new Vector3();
    const nz = new Vector3();
    const v = new Vector3();
    for (const b of this.branches) {
      nx.crossVectors(b.ways[0], Math.abs(b.ways[0].y) > 0.9 ? v.set(1, 0, 0) : UP).normalize();
      const around = b.level === 0 ? 2 : 1;
      let along = b.r[5];
      for (let i = 0; i < b.rings; i++) {
        const w = b.ways[i];
        const p = b.points[i];
        nx.addScaledVector(w, -nx.dot(w)).normalize();
        nz.crossVectors(w, nx);
        if (i) along += p.distanceTo(b.points[i - 1]) / BARK_SIZE;
        const inside = clamp(1 - depth(p));
        const shade = b.level ? lerp(1, 0.55, inside * smooth(0.3, 0.7, g)) : lerp(0.62, 1, smooth(0, 0.35, p.y));
        const youth = 1 - smooth(0.007, 0.034, b.radii[i]);
        for (let j = 0; j <= b.sides; j++) {
          const a = (j / b.sides) * Math.PI * 2;
          const k = b.first + i * (b.sides + 1) + j;
          // The foot of the trunk spreads into roots
          const root = b.level ? 0 : Math.exp(-Math.max(0, p.y) / (girth * 1.15)) * (0.5 + 0.5 * Math.cos(a * 5 + b.r[4] * 6)) * 0.95 * smooth(0.1, 0.6, g);
          const knob = b.level > 1 ? 0 : 0.12 * noise(Math.cos(a) * 1.6 + b.first, p.y * 3.4, Math.sin(a) * 1.6);
          v.copy(nx).multiplyScalar(Math.cos(a)).addScaledVector(nz, Math.sin(a));
          const r = b.radii[i] * (1 + root + knob);
          position.set([p.x + v.x * r, p.y + v.y * r, p.z + v.z * r], k * 3);
          v.addScaledVector(UP, root * 0.6).normalize();
          normal.set([v.x, v.y, v.z], k * 3);
          this.uv[k * 2] = (j / b.sides) * around;
          this.uv[k * 2 + 1] = along;
          wood[k * 2] = shade;
          wood[k * 2 + 1] = youth;
        }
      }
    }

    // Shoots with leaves
    const leafPlace = new Float32Array(this.shoots * 3);
    const leafTurn = new Float32Array(this.shoots * 4);
    const leafData = new Float32Array(this.shoots * 4);
    const crown = new Vector3(0, lerp(foot, height, 0.42), 0);
    const x = new Vector3();
    const y = new Vector3();
    const z = new Vector3();
    const q = new Quaternion();
    let top = 0;
    let n = 0;
    for (const b of this.branches)
      for (let i = 0; i < b.leaves.length; i++, n++) {
        const t = b.leaves[i];
        const r = (k: number) => (Math.abs(Math.sin((n + 1) * 12.9898 + k * 78.233)) * 43758.5453) % 1;
        this.at(b, t, v, way);
        const tip = t === 1;
        const spin = i * GOLDEN + b.r[4] * 6.28;
        flat.crossVectors(way, Math.abs(way.y) > 0.92 ? twist.set(1, 0, 0) : UP).normalize();
        nz.crossVectors(flat, way);
        y.copy(way)
          .multiplyScalar(tip ? 1 : 0.55)
          .addScaledVector(flat, Math.cos(spin) * (tip ? 0.15 : 0.85))
          .addScaledVector(nz, Math.sin(spin) * (tip ? 0.15 : 0.6))
          .addScaledVector(UP, 0.16 - h.droop * 0.9)
          .normalize();
        // The upper side of the leaves turns to the light
        z.copy(UP).addScaledVector(probe.set(v.x - crown.x, 0, v.z - crown.z), 0.35 / Math.max(0.3, width));
        z.addScaledVector(y, -z.dot(y)).normalize();
        x.crossVectors(y, z);
        const roll = (r(1) - 0.5) * 1.1;
        x.applyAxisAngle(y, roll);
        z.applyAxisAngle(y, roll);
        basis(q, x, y, z);
        const d = depth(v);
        const wide = this.radiusAt(b, t);
        const born = b.level ? smooth(b.born, b.born + 0.3, g) : 1;
        // Leaves stay longer on a young trunk than on old limbs
        const most = leafy * (b.level ? 1 : 1.8);
        const hidden = smooth(most, most * 0.55, wide) * (b.level === 0 && v.y < height * 0.3 ? 0 : 1);
        const u = clamp((v.y - foot) / (height - foot));
        const size = h.leaf * (0.8 + 0.4 * r(2)) * hidden * smooth(0, 0.5, born) * lerp(0.82, 1, g);
        // A shoot is about twice as long as one of its leaves
        top = Math.max(top, v.y + Math.max(0, y.y) * size * 2);
        leafPlace.set([v.x, v.y, v.z], n * 3);
        leafTurn.set([q.x, q.y, q.z, q.w], n * 4);
        leafData.set(
          [
            size,
            r(3),
            clamp((tip ? 0.55 : 0.15) + (d - 0.75) * 1.2) * r(4),
            lerp(lerp(0.4, 1, smooth(0.25, 0.95, d)) * lerp(0.72, 1, u), 1, 1 - smooth(0.25, 0.7, g)),
          ],
          n * 4,
        );
      }

    const spots = new Float32Array(this.places.length * 6);
    this.places.forEach(({ branch, at }, i) => {
      this.at(branch, at, v);
      x.set(v.x - crown.x, (v.y - crown.y) * 0.7, v.z - crown.z).normalize();
      spots.set([v.x, v.y, v.z, x.x, x.y, x.z], i * 6);
    });
    return { position, normal, wood, leafPlace, leafTurn, leafData, spots, crown, height, top, spread: width };
  }
}

/** The turn that brings the axes to x, y and z */
function basis(q: Quaternion, x: Vector3, y: Vector3, z: Vector3) {
  const t = x.x + y.y + z.z;
  if (t > 0) {
    const s = 0.5 / Math.sqrt(t + 1);
    q.set((y.z - z.y) * s, (z.x - x.z) * s, (x.y - y.x) * s, 0.25 / s);
  } else if (x.x > y.y && x.x > z.z) {
    const s = 2 * Math.sqrt(1 + x.x - y.y - z.z);
    q.set(0.25 * s, (y.x + x.y) / s, (z.x + x.z) / s, (y.z - z.y) / s);
  } else if (y.y > z.z) {
    const s = 2 * Math.sqrt(1 + y.y - x.x - z.z);
    q.set((y.x + x.y) / s, 0.25 * s, (z.y + y.z) / s, (z.x - x.z) / s);
  } else {
    const s = 2 * Math.sqrt(1 + z.z - x.x - y.y);
    q.set((z.x + x.z) / s, (z.y + y.z) / s, 0.25 * s, (x.y - y.x) / s);
  }
  return q.normalize();
}
