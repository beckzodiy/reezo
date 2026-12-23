// Flowers of the fruit trees, each kind with its own petals
import {
  BufferAttribute,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Color,
  Mesh,
  MeshLambertMaterial,
  Quaternion,
  Sphere,
  Vector3,
} from "three";
import { lerp, random } from "./math";
import { patch, SWAY, TURN, type Shared } from "./shaders";
import type { TreeSpecies } from "./species";

interface BlossomLook {
  petals: number;
  size: number;
  /** Width of a petal, how deep its tip is cut, how far the flower is open (0 closed, 1 flat) */
  wide: number;
  notch: number;
  open: number;
  inner: string;
  outer: string;
  heart: string;
  dust: string;
  /** Flowers in one bunch, and how long they hang from it */
  bunch: number;
  stalk: number;
  /** A fleshy cup under the petals */
  cup?: string;
}

const BLOSSOMS: Record<TreeSpecies, BlossomLook> = {
  apple: { petals: 5, size: 0.085, wide: 0.72, notch: 0, open: 0.72, inner: "#ffffff", outer: "#f8cdd8", heart: "#c9d27a", dust: "#f0d45c", bunch: 5, stalk: 0.1 },
  cherry: { petals: 5, size: 0.075, wide: 0.8, notch: 0.16, open: 0.8, inner: "#f9d3dd", outer: "#fff6f8", heart: "#b0486a", dust: "#f1d98a", bunch: 6, stalk: 0.15 },
  pomegranate: { petals: 6, size: 0.1, wide: 0.7, notch: 0.05, open: 0.42, inner: "#d6260f", outer: "#ff5a26", heart: "#f2b01e", dust: "#ffd84a", bunch: 2, stalk: 0.04, cup: "#c2200e" },
  apricot: { petals: 5, size: 0.075, wide: 0.86, notch: 0, open: 0.85, inner: "#f6b9c6", outer: "#fdf0f0", heart: "#a13a50", dust: "#f2d47c", bunch: 4, stalk: 0.03 },
  peach: { petals: 5, size: 0.092, wide: 0.66, notch: 0.04, open: 0.82, inner: "#d94a7c", outer: "#f49ab8", heart: "#a81f4c", dust: "#e8a24a", bunch: 3, stalk: 0.03 },
  pear: { petals: 5, size: 0.08, wide: 0.68, notch: 0, open: 0.88, inner: "#ffffff", outer: "#fdfdf8", heart: "#c4d68c", dust: "#a8324e", bunch: 7, stalk: 0.1 },
  lemon: { petals: 5, size: 0.085, wide: 0.42, notch: 0, open: 0.95, inner: "#ffffff", outer: "#f6e9f2", heart: "#d9dc8e", dust: "#f5c62e", bunch: 3, stalk: 0.05 },
  mandarin: { petals: 5, size: 0.07, wide: 0.44, notch: 0, open: 0.9, inner: "#ffffff", outer: "#fffdf5", heart: "#dfe39a", dust: "#f7c93a", bunch: 4, stalk: 0.04 },
};

function flower(look: BlossomLook) {
  const position: number[] = [];
  const normal: number[] = [];
  const color: number[] = [];
  const index: number[] = [];
  const [inner, outer, heart, dust] = [look.inner, look.outer, look.heart, look.dust].map((c) => new Color(c));
  const c = new Color();
  const n = new Vector3();
  const push = (x: number, y: number, z: number, nx: number, ny: number, nz: number, tint: Color) => {
    n.set(nx, ny, nz).normalize();
    position.push(x, y, z);
    normal.push(n.x, n.y, n.z);
    color.push(tint.r, tint.g, tint.b);
    return position.length / 3 - 1;
  };
  for (let i = 0; i < look.petals; i++) {
    const a = (i / look.petals) * Math.PI * 2;
    const tilt = (1 - look.open) * 1.25;
    // Along the petal: distance, half width, rise at its edge
    const put = (t: number, side: number, wide: number, back = 0) => {
      const bend = tilt + t * t * 0.25 - t * 0.12;
      const out = (t - back) * Math.cos(bend) * 0.5 + 0.03;
      const up = (t - back) * Math.sin(bend) * 0.5 + Math.abs(side) * 0.05 + (i % 2) * 0.006;
      const w = side * wide * 0.5;
      const x = Math.cos(a) * out - Math.sin(a) * w;
      const z = Math.sin(a) * out + Math.cos(a) * w;
      return push(x, up, z, -Math.cos(a) * Math.sin(bend) + Math.sin(a) * side * 0.3, 1, -Math.sin(a) * Math.sin(bend) - Math.cos(a) * side * 0.3, c.copy(inner).lerp(outer, Math.min(1, t * 1.25)));
    };
    const w = look.wide;
    const [b, l1, m1, r1, l2, m2, r2] = [put(0, 0, 0), put(0.45, -1, w * 0.42), put(0.45, 0, 0), put(0.45, 1, w * 0.42), put(0.88, -1, w * 0.36), put(1, 0, 0, look.notch), put(0.88, 1, w * 0.36)];
    index.push(b, l1, m1, b, m1, r1, l1, l2, m1, l2, m2, m1, m1, m2, r2, m1, r2, r1);
  }
  // The heart of the flower and its yellow dust
  const middle = push(0, 0.05, 0, 0, 1, 0, heart);
  const ring = Array.from({ length: 6 }, (_, i) => push(Math.cos(i * 1.047) * 0.055, 0.02, Math.sin(i * 1.047) * 0.055, Math.cos(i * 1.047), 1, Math.sin(i * 1.047), heart));
  ring.forEach((r, i) => index.push(middle, r, ring[(i + 1) % 6]));
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const r = 0.07 + 0.06 * ((i * 0.37) % 1);
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    const s = 0.017;
    const y = 0.13 + 0.05 * ((i * 0.61) % 1);
    index.push(push(x - s, y, z, 0, 1, 0, dust), push(x + s, y, z, 0, 1, 0, dust), push(x, y + s * 1.8, z + s, 0, 1, 0, dust));
    index.push(push(x * 0.3, 0.03, z * 0.3 - 0.004, 0, 1, 0, inner), push(x * 0.3, 0.03, z * 0.3 + 0.004, 0, 1, 0, inner), push(x, y, z, 0, 1, 0, inner));
  }
  if (look.cup) {
    const cup = new Color(look.cup);
    const rows = [[0.03, -0.42], [0.13, -0.2], [0.12, -0.05], [0.2, 0.1]].map(([r, y]) =>
      Array.from({ length: 7 }, (_, i) => push(Math.cos(i * 1.047) * r, y, Math.sin(i * 1.047) * r, Math.cos(i * 1.047), 0.1, Math.sin(i * 1.047), cup)),
    );
    for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) index.push(rows[k][i], rows[k + 1][i], rows[k][i + 1], rows[k][i + 1], rows[k + 1][i], rows[k + 1][i + 1]);
  }
  return { position, normal, color, index };
}

export class Blossoms {
  readonly mesh: Mesh<InstancedBufferGeometry, MeshLambertMaterial>;
  private bunch: number;
  private look: BlossomLook;
  /** Where the flowers are: for the bees */
  readonly places: Vector3[] = [];

  constructor(species: TreeSpecies, private spots: number, shared: Shared) {
    const look = (this.look = BLOSSOMS[species]);
    this.bunch = look.bunch;
    const total = spots * look.bunch;
    const g = flower(look);
    const geometry = new InstancedBufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(g.position), 3));
    geometry.setAttribute("normal", new BufferAttribute(new Float32Array(g.normal), 3));
    geometry.setAttribute("color", new BufferAttribute(new Float32Array(g.color), 3));
    geometry.setIndex(g.index);
    geometry.setAttribute("iPlace", new InstancedBufferAttribute(new Float32Array(total * 3), 3));
    geometry.setAttribute("iTurn", new InstancedBufferAttribute(new Float32Array(total * 4), 4));
    geometry.setAttribute("iData", new InstancedBufferAttribute(new Float32Array(total * 2), 2));
    geometry.instanceCount = total;
    geometry.boundingSphere = new Sphere(new Vector3(0, 2.2, 0), 6);
    const material = patch(new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), "blossom", {
      uniforms: shared,
      vertex: `
attribute vec3 iPlace;
attribute vec4 iTurn;
attribute vec2 iData;
uniform float uBloom;
varying float vTone;
${SWAY}
${TURN}`,
      normal: "objectNormal = turn(iTurn, normal);",
      place: `
  float bloom = smoothstep(iData.y * 0.7, iData.y * 0.7 + 0.3, uBloom);
  vec3 b = position * iData.x * bloom;
  // A bud is closed
  b.xz *= 0.35 + 0.65 * bloom;
  transformed = iPlace + turn(iTurn, b) + sway(iPlace);
  vTone = iData.y;`,
      fragment: "varying float vTone;",
      color: "diffuseColor.rgb *= 0.9 + 0.16 * vTone;",
      light: `
/** Petals are thin: they are bright on both sides */
void RE_Direct_Petal(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  float d = dot(geometryNormal, directLight.direction);
  reflectedLight.directDiffuse += directLight.color * material.diffuseColor * (saturate(d * 0.7 + 0.3) + saturate(-d) * 0.35) * RECIPROCAL_PI;
}
#undef RE_Direct
#define RE_Direct RE_Direct_Petal`,
    });
    this.mesh = new Mesh(geometry, material);
    this.mesh.receiveShadow = true;
  }

  /** Puts a bunch on every spot of the wood */
  set(spots: Float32Array) {
    const { iPlace, iTurn, iData } = this.mesh.geometry.attributes as Record<string, InstancedBufferAttribute>;
    const rnd = random(77);
    const q = new Quaternion();
    const up = new Vector3(0, 1, 0);
    const [p, way] = [new Vector3(), new Vector3()];
    this.places.length = 0;
    for (let i = 0; i < this.spots; i++) {
      const at = i * 6;
      for (let k = 0; k < this.bunch; k++) {
        const n = i * this.bunch + k;
        way.set(spots[at + 3] + (rnd() - 0.5) * 1.3, spots[at + 4] + 0.35 + (rnd() - 0.5) * 1.2, spots[at + 5] + (rnd() - 0.5) * 1.3).normalize();
        const off = this.look.size * 0.9 + 0.05 + this.look.stalk * (0.6 + 0.5 * rnd());
        p.set(spots[at], spots[at + 1], spots[at + 2]).addScaledVector(way, off);
        if (!k) this.places.push(p.clone());
        q.setFromUnitVectors(up, way);
        p.toArray(iPlace.array, n * 3);
        q.toArray(iTurn.array, n * 4);
        iData.array.set([this.look.size * lerp(1.45, 1.8, rnd()), rnd()], n * 2);
      }
    }
    iPlace.needsUpdate = iTurn.needsUpdate = iData.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
