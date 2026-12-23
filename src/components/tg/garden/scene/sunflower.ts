// Three sunflowers in place of a tree: green stems with big leaves, and heads that open, ripen and bow
import {
  BufferAttribute,
  Color,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshDepthMaterial,
  MeshStandardMaterial,
  Quaternion,
  RGBADepthPacking,
  Sphere,
  Vector3,
  type IUniform,
  type Texture,
} from "three";
import type { LeafLook } from "./foliage";
import { clamp, lerp, noise, random, smooth } from "./math";
import type { Pose } from "./plant";
import { patch, SWAY, TURN, type Shared } from "./shaders";

const RINGS = 18;
const SIDES = 8;
const LEAVES = 16;
const UP = new Vector3(0, 1, 0);

/** Height, place on the ground, way it leans, size of the head */
const STEMS = [
  { high: 3.3, at: [0, 0], lean: [0.05, 0.1], head: 0.98, turn: 0.1 },
  { high: 2.35, at: [-0.34, 0.2], lean: [-0.34, 0.12], head: 0.78, turn: -0.5 },
  { high: 1.8, at: [0.36, 0.12], lean: [0.34, 0.16], head: 0.68, turn: 0.6 },
] as const;

export const SUNFLOWER_LEAF: LeafLook = {
  count: 1,
  half: 0.42,
  from: 0.15,
  to: 0.56,
  gap: 0.001,
  hang: 0.25,
  fold: 0.24,
  curl: 0.62,
  fine: true,
  gloss: 0.35,
  tint: [0.62, 0.74, 0.6],
  young: [0.95, 1.05, 0.7],
};

export class Sunflowers {
  readonly index: Uint16Array;
  readonly uv: Float32Array;
  readonly shoots = STEMS.length * LEAVES;
  /** Set by pose(): places and turns of the heads, and how far they bow */
  readonly heads = STEMS.map(() => ({ at: new Vector3(), way: new Vector3(), size: 0 }));
  private r = Array.from({ length: 200 }, random(9));

  constructor() {
    const index: number[] = [];
    const points = STEMS.length * RINGS * (SIDES + 1);
    this.uv = new Float32Array(points * 2);
    for (let s = 0; s < STEMS.length; s++)
      for (let i = 0; i < RINGS; i++)
        for (let j = 0; j <= SIDES; j++) {
          const k = (s * RINGS + i) * (SIDES + 1) + j;
          this.uv.set([j / SIDES, i * 0.3], k * 2);
          if (i < RINGS - 1 && j < SIDES) index.push(k, k + 1, k + SIDES + 1, k + 1, k + SIDES + 2, k + SIDES + 1);
        }
    this.index = new Uint16Array(index);
  }

  /** `bow` is how far the ripe heads hang down (0 to 1) */
  pose(growth: number, bow = 0): Pose {
    const g = clamp(growth, 0.001);
    const points = this.uv.length / 2;
    const position = new Float32Array(points * 3);
    const normal = new Float32Array(points * 3);
    const wood = new Float32Array(points * 2);
    const leafPlace = new Float32Array(this.shoots * 3);
    const leafTurn = new Float32Array(this.shoots * 4);
    const leafData = new Float32Array(this.shoots * 4);
    const [p, way, x, z, v, y] = Array.from({ length: 6 }, () => new Vector3());
    const q = new Quaternion();
    const m = { x: new Vector3(), y: new Vector3(), z: new Vector3() };
    let top = 0;
    STEMS.forEach((stem, s) => {
      const r = (k: number) => this.r[(s * 40 + k) % 200];
      // The two smaller ones come up later
      const own = clamp((g - s * 0.12) / (1 - s * 0.12), 0.001);
      const high = stem.high * lerp(0.15, 1, Math.pow(own, 0.85)) * (own > 0.002 ? 1 : 0.02);
      const thick = lerp(0.014, 0.052, own) * (0.7 + stem.head * 0.34);
      p.set(stem.at[0], -0.08, stem.at[1]);
      way.set(stem.lean[0] * 0.8, 1, stem.lean[1] * 0.5).normalize();
      const step = (high + 0.08) / (RINGS - 1);
      const line: Vector3[] = [];
      const ways: Vector3[] = [];
      for (let i = 0; i < RINGS; i++) {
        const t = i / (RINGS - 1);
        if (i) {
          p.addScaledVector(way, step);
          // The neck bends to the sun, and down under a ripe head
          const neck = smooth(0.8, 1, t) * smooth(0.35, 0.8, own);
          way.x += (noise(t * 3 + s * 9, 1) * 0.028 - stem.lean[0] * 0.035 + Math.sin(stem.turn) * neck * (0.22 + bow * 0.3)) * 1;
          way.z += noise(t * 3 + s * 9, 7) * 0.028 - stem.lean[1] * 0.02 + Math.cos(stem.turn) * neck * (0.26 + bow * 0.4);
          way.y -= neck * bow * 0.62;
          way.normalize();
        }
        line.push(p.clone());
        ways.push(way.clone());
        x.crossVectors(way, v.set(0, 0, 1)).normalize();
        z.crossVectors(way, x);
        const wide = thick * lerp(1.15, 0.72, t) * (1 + 0.5 * Math.exp(-t * 22));
        for (let j = 0; j <= SIDES; j++) {
          const a = (j / SIDES) * Math.PI * 2;
          const k = (s * RINGS + i) * (SIDES + 1) + j;
          v.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(z, Math.sin(a));
          position.set([p.x + v.x * wide, p.y + v.y * wide, p.z + v.z * wide], k * 3);
          normal.set([v.x, v.y, v.z], k * 3);
          wood.set([lerp(0.75, 1.25, t), 1], k * 2);
        }
      }
      top = Math.max(top, p.y);
      const head = this.heads[s];
      head.at.copy(p).addScaledVector(way, 0.02);
      head.way.copy(way).add(v.set(Math.sin(stem.turn) * 0.75, lerp(0.05, -1.1, bow), Math.cos(stem.turn) * 0.85)).normalize();
      head.size = stem.head * smooth(0.42, 0.95, own) * lerp(0.75, 1, own);

      for (let i = 0; i < LEAVES; i++) {
        const n = s * LEAVES + i;
        // Leaves appear one after another; the lowest ones of a tall plant are gone
        const t = (i + 0.7) / lerp(5, LEAVES + 0.9, own);
        const at = clamp(t) * (RINGS - 1);
        const k = Math.min(RINGS - 2, Math.floor(at));
        v.copy(line[k]).lerp(line[k + 1], at - k);
        way.copy(ways[k]);
        const a = i * 2.4 + s * 1.9 + r(i) * 0.5;
        // The leaf leans out from the stem; its upper side looks up
        m.y.set(Math.cos(a), 0.42 - 0.5 * (1 - t) + 0.2 * (r(i + 3) - 0.5), Math.sin(a)).normalize();
        m.z.copy(UP).addScaledVector(m.y, -m.y.y).normalize();
        m.x.crossVectors(m.y, m.z);
        v.addScaledVector(m.y, thick * 0.6);
        q.setFromUnitVectors(y.set(0, 1, 0), m.y);
        // Turns around its own axis until the upper side looks up
        z.set(0, 0, 1).applyQuaternion(q);
        q.premultiply(new Quaternion().setFromUnitVectors(z, m.z));
        const shape = Math.sin(Math.PI * clamp(0.2 + t * 0.7, 0, 0.93)) ** 0.8;
        const few = t > 0.99 ? 0 : smooth(1, 0.9, t) * 0.75 + 0.25;
        leafPlace.set([v.x, v.y, v.z], n * 3);
        leafTurn.set([q.x, q.y, q.z, q.w], n * 4);
        leafData.set([lerp(0.34, 0.86, own) * shape * few * (0.7 + 0.3 * stem.head) * (0.85 + 0.3 * r(i + 9)), r(i + 5), t * 0.6, lerp(0.72, 1, t)], n * 4);
      }
    });
    const height = Math.max(0.6, top + 0.35);
    return { position, normal, wood, leafPlace, leafTurn, leafData, spots: new Float32Array(0), crown: new Vector3(0, top * 0.55, 0), height, top: height, spread: 0.9 };
  }
}

const PETALS = 38;

export class Heads {
  readonly mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  /** How far the petals are open, how ripe the seeds are */
  readonly open: IUniform<number> = { value: 0 };
  readonly ripe: IUniform<number> = { value: 0 };
  /** Share of the seeds that is already in the basket */
  readonly empty: IUniform<number> = { value: 0 };

  constructor(seeds: Texture, shared: Shared) {
    const position: number[] = [];
    const color: number[] = [];
    const normal: number[] = [];
    const uv: number[] = [];
    /** Which part a point belongs to: 0 disc, 1 petal, 2 green leaf behind; and place along and across it */
    const part: number[] = [];
    const index: number[] = [];
    const c = new Color();
    const push = (p: number[], n: number[], t: number[], k: number[], tint: Color) => {
      position.push(...p);
      normal.push(...n);
      uv.push(...t);
      part.push(...k);
      color.push(tint.r, tint.g, tint.b);
      return position.length / 3 - 1;
    };
    // The disc is a flat cushion, its middle a little lower
    const [rings, sides] = [7, 30];
    const white = new Color("#ffffff");
    for (let i = 0; i <= rings; i++)
      for (let j = 0; j <= sides; j++) {
        const a = (j / sides) * Math.PI * 2;
        const r = (i / rings) * 0.27;
        const u = i / rings;
        const h = 0.075 + 0.035 * Math.sin(u * 2.6) - 0.09 * u ** 6;
        const k = push([Math.cos(a) * r, h, Math.sin(a) * r], [Math.cos(a) * u * u * 0.9, 1, Math.sin(a) * u * u * 0.9], [0.5 + Math.cos(a) * u * 0.49, 0.5 + Math.sin(a) * u * 0.49], [0, u, 0, 0], white);
        if (i < rings && j < sides) index.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1);
      }
    // The back of the head
    const green = new Color("#5c7a2c");
    const back = push([0, -0.07, 0], [0, -1, 0], [0, 0], [3, 0, 0, 0], green);
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const k = push([Math.cos(a) * 0.275, 0.05, Math.sin(a) * 0.275], [Math.cos(a), -0.8, Math.sin(a)], [0, 0], [3, 0, 0, 0], green);
      if (j) index.push(back, k - 1, k);
    }
    const rnd = random(31);
    const petal = (a: number, long: number, wide: number, kind: number, layer: number, from: string, to: string) => {
      const rows = [0, 0.33, 0.7, 1];
      const width = [0.34, 0.95, 0.85, 0.06];
      const turn = rnd() - 0.5;
      const first = position.length / 3;
      rows.forEach((t, i) => {
        for (const side of [-1, 0, 1]) {
          c.set(from).lerp(new Color(to), Math.min(1, t * 1.5)).multiplyScalar(side ? 1 : 0.86);
          // The shader folds the petal out from the edge of the disc
          push([a, t * long, side * width[i] * wide * 0.5], [turn, side, layer], [rnd(), rnd()], [kind, t, side, long], c);
        }
        if (i) for (const s of [0, 1]) {
          const k = first + (i - 1) * 3 + s;
          index.push(k, k + 1, k + 3, k + 1, k + 4, k + 3);
        }
      });
    };
    for (let i = 0; i < PETALS; i++) petal((i / PETALS) * Math.PI * 2 + (rnd() - 0.5) * 0.12, 0.27 * (0.85 + 0.3 * rnd()), 0.085, 1, i % 2, "#c96f00", "#f0a400");
    for (let i = 0; i < 20; i++) petal((i / 20) * Math.PI * 2 + rnd() * 0.1, 0.15, 0.075, 2, 0, "#5c7f2a", "#7da33a");

    const geometry = new InstancedBufferGeometry();
    for (const [name, values, size] of [["position", position, 3], ["normal", normal, 3], ["uv", uv, 2], ["color", color, 3], ["aPart", part, 4]] as const)
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(values), size));
    geometry.setIndex(index);
    const n = STEMS.length;
    geometry.setAttribute("iPlace", new InstancedBufferAttribute(new Float32Array(n * 3), 3));
    geometry.setAttribute("iTurn", new InstancedBufferAttribute(new Float32Array(n * 4), 4));
    geometry.setAttribute("iSize", new InstancedBufferAttribute(new Float32Array(n), 1));
    geometry.instanceCount = n;
    geometry.boundingSphere = new Sphere(new Vector3(0, 2, 0), 5);

    const uniforms = { ...shared, uOpen: this.open, uRipe: this.ripe, uEmpty: this.empty };
    const vertex = `
attribute vec4 aPart;
attribute vec3 iPlace;
attribute vec4 iTurn;
attribute float iSize;
uniform float uOpen;
uniform float uRipe;
uniform float uWilt;
${SWAY}
${TURN}
/** Folds a petal out from the edge of the disc */
void fold(inout vec3 p, inout vec3 n) {
  if (aPart.x < 0.5 || aPart.x > 2.5) return;
  float a = position.x, t = aPart.y, len = position.y, w = position.z;
  float chance = fract(a * 7.77 + 0.3);
  float dry = aPart.x < 1.5 ? smoothstep(chance * 0.5, chance * 0.5 + 0.5, max(uRipe * 1.1, uWilt * 0.9)) : 0.0;
  float open = aPart.x < 1.5 ? smoothstep(0.0, 1.0, uOpen * 1.25 - chance * 0.25) : 0.35 + 0.65 * uOpen;
  // The angle to the disc: folded over it, then open, then hanging
  float lift = mix(1.95, normal.z * 0.2 + 0.08 + normal.x * 0.22, open) - dry * 1.5 - (aPart.x > 1.5 ? 0.35 : 0.0);
  float curl = (aPart.x < 1.5 ? -0.55 : -1.1) * open - dry * 1.2;
  float b = lift + curl * t;
  len *= (0.45 + 0.55 * open) * (1.0 - 0.4 * dry);
  w *= (0.5 + 0.5 * open) * (1.0 - 0.6 * dry);
  vec3 out3 = vec3(cos(a), 0.0, sin(a)), side = vec3(-sin(a), 0.0, cos(a));
  float r0 = aPart.x < 1.5 ? 0.255 : 0.265;
  p = out3 * (r0 + cos(b) * len) + vec3(0.0, 0.03 + sin(b) * len + abs(aPart.z) * 0.012, 0.0) + side * w;
  n = normalize(-out3 * sin(b) + vec3(0.0, cos(b), 0.0) + side * aPart.z * -0.35);
}`;
    const place = "vec3 p = position, n = vec3(0.0);\n  fold(p, n);\n  transformed = iPlace + turn(iTurn, p * iSize) + sway(iPlace);";
    this.mesh = new Mesh(
      geometry,
      patch(new MeshStandardMaterial({ map: seeds, vertexColors: true, roughness: 0.78, side: DoubleSide, envMapIntensity: 0.4 }), "sunflower", {
        uniforms,
        vertex: `${vertex}\nvarying vec4 vPart;`,
        normal: "vec3 pp = position;\n  fold(pp, objectNormal);\n  objectNormal = turn(iTurn, objectNormal);",
        place: `${place}\n  vPart = vec4(aPart.x, aPart.y, fract(position.x * 7.77 + 0.3), aPart.z);`,
        fragment: "varying vec4 vPart;\nuniform float uRipe;\nuniform float uEmpty;\nuniform float uDull;\nuniform float uYellow;\nuniform float uBrown;",
        color: `
  if (vPart.x > 0.5) diffuseColor.rgb = vec3(1.0);
  else {
    // Yellow dust at the edge of a young disc; dark seeds in a ripe one; pale holes where they fell out
    vec3 young = mix(vec3(0.24, 0.27, 0.05), vec3(0.62, 0.3, 0.03), smoothstep(0.35, 0.95, vPart.y)) * (0.45 + diffuseColor.r * 1.5);
    vec3 ripe = diffuseColor.rgb * vec3(0.5, 0.42, 0.36);
    diffuseColor.rgb = mix(young, ripe, uRipe);
    vec2 cell = floor(vMapUv * 34.0);
    float gone = step(fract(sin(dot(cell, vec2(12.99, 78.23))) * 43758.5), uEmpty * 0.92);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.34, 0.2) * (0.5 + diffuseColor.r * 2.0), gone);
  }`,
        rough: `
  if (vPart.x > 0.5 && vPart.x < 1.5) {
    float dry = smoothstep(vPart.z * 0.5, vPart.z * 0.5 + 0.5, max(uRipe * 1.1, max(uYellow, uBrown)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.17, 0.06), dry * 0.85);
  }
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))) * vec3(1.1, 1.0, 0.75), max(uDull * 0.4, uBrown * 0.7));`,
      }),
    );
    // The colours are multiplied after the picture was read, so the drying must come later
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.customDepthMaterial = patch(new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }), "sunflower-shadow", { uniforms, vertex, place });
  }

  set(heads: Sunflowers["heads"]) {
    const { iPlace, iTurn, iSize } = this.mesh.geometry.attributes as Record<string, InstancedBufferAttribute>;
    const q = new Quaternion();
    heads.forEach((h, i) => {
      h.at.toArray(iPlace.array, i * 3);
      q.setFromUnitVectors(UP, h.way).toArray(iTurn.array, i * 4);
      iSize.array[i] = h.size;
    });
    iPlace.needsUpdate = iTurn.needsUpdate = iSize.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.customDepthMaterial?.dispose();
  }
}
