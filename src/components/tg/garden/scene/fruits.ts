// The fruits: scanned ones (apple, pomegranate, lemon) and ones shaped here, each hanging on its stalk
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshDepthMaterial,
  MeshStandardMaterial,
  Quaternion,
  RGBADepthPacking,
  Sphere,
  Vector2,
  Vector3,
  type Texture,
} from "three";
import { HARVEST, type Species } from "@/lib/garden";
import { clamp, smooth } from "./math";
import { patch, SWAY, TURN, type Shared } from "./shaders";

/** A point of the skin: `a` goes around, `f` from the stalk (0) to the bottom (PI) */
type Shape = (a: number, f: number) => [number, number, number];

export interface FruitLook {
  /** A scanned model, or a shape and the picture of its skin */
  model?: string;
  flip?: boolean;
  shape?: Shape;
  /** Height in the garden, number on the tree, fruits on one stalk */
  size: number;
  count: number;
  per: number;
  /** Length of the stalk in heights of the fruit */
  stalk: number;
  /** Colour before it is ripe */
  unripe: string;
  /** How much single fruits differ in colour, towards this one */
  other: string;
  mix: number;
  rough: number;
  /** Fine hairs of a peach */
  fuzz: number;
}

const { sin, cos, exp, PI } = Math;
/** A ball with a dip at the stalk and a groove on one side */
const ball =
  (wide: number, high: number, dip: number, groove: number, tip = 0): Shape =>
  (a, f) => {
    const seam = 1 - groove * exp(-((((a + PI) % (2 * PI)) - PI) ** 2) / 0.09) * sin(f) ** 0.7;
    const r = wide * sin(f) * seam;
    return [cos(a) * r, high * cos(f) - dip * exp(-((f / 0.42) ** 2)) - tip * exp(-(((PI - f) / 0.22) ** 2)), sin(a) * r];
  };

export const FRUITS: Record<Species, FruitLook> = {
  apple: { model: "apple", size: 0.215, count: HARVEST.apple.fruits, per: 1, stalk: 0.3, unripe: "#8fae3a", other: "#c9b52f", mix: 0.4, rough: 0.85, fuzz: 0 },
  cherry: { shape: ball(0.5, 0.45, 0.13, 0.05), size: 0.105, count: HARVEST.cherry.fruits, per: 2, stalk: 2.1, unripe: "#a9b84a", other: "#8e0d18", mix: 0.5, rough: 0.16, fuzz: 0 },
  pomegranate: { model: "pomegranate", flip: true, size: 0.27, count: HARVEST.pomegranate.fruits, per: 1, stalk: 0.14, unripe: "#a89a3c", other: "#b8372c", mix: 0.4, rough: 0.8, fuzz: 0 },
  apricot: { shape: ball(0.48, 0.49, 0.11, 0.1), size: 0.16, count: HARVEST.apricot.fruits, per: 1, stalk: 0.12, unripe: "#9fae42", other: "#e8862e", mix: 0.35, rough: 0.62, fuzz: 0.35 },
  peach: { shape: ball(0.51, 0.47, 0.15, 0.1, 0.035), size: 0.2, count: HARVEST.peach.fruits, per: 1, stalk: 0.1, unripe: "#9db04a", other: "#e58a63", mix: 0.3, rough: 0.85, fuzz: 1 },
  pear: {
    shape: (a, f) => {
      const c = cos(f);
      const r = 0.4 * sin(f) * (1 - 0.44 * smooth(-0.15, 0.95, c)) * (1 + 0.03 * sin(a * 2 + 1));
      return [cos(a) * r + 0.05 * smooth(0, 1, c), (c > 0 ? 0.62 : 0.4) * c - 0.03 * exp(-(((PI - f) / 0.3) ** 2)) * -1, sin(a) * r];
    },
    size: 0.275, count: HARVEST.pear.fruits, per: 1, stalk: 0.28, unripe: "#7f9a35", other: "#c9b552", mix: 0.3, rough: 0.5, fuzz: 0,
  },
  lemon: { model: "lemon", size: 0.215, count: HARVEST.lemon.fruits, per: 1, stalk: 0.12, unripe: "#5f8a2c", other: "#d9b91e", mix: 0.3, rough: 1, fuzz: 0 },
  mandarin: {
    shape: (a, f) => {
      const r = 0.5 * sin(f) * (1 + 0.012 * cos(a * 10));
      return [cos(a) * r, 0.385 * cos(f) - 0.05 * exp(-((f / 0.2) ** 2)) + 0.03 * exp(-(((f - 0.42) / 0.22) ** 2)) + 0.05 * exp(-(((PI - f) / 0.3) ** 2)), sin(a) * r];
    },
    size: 0.16, count: HARVEST.mandarin.fruits, per: 1, stalk: 0.14, unripe: "#5d8a2a", other: "#e8790f", mix: 0.35, rough: 0.5, fuzz: 0,
  },
  // The seeds: flat drops
  sunflower: {
    shape: (a, f) => {
      const r = 0.3 * sin(f) * (1 - 0.34 * cos(f));
      return [cos(a) * r, 0.5 * cos(f), sin(a) * r * 0.55];
    },
    size: 0.125, count: HARVEST.sunflower.fruits, per: 1, stalk: 0, unripe: "#cfc6a4", other: "#4a4038", mix: 0.3, rough: 0.6, fuzz: 0,
  },
};

/** The surface of a shape, with the picture of the skin wrapped around it */
function skin(shape: Shape, sides: number, rings: number) {
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const [p, u, v] = [new Vector3(), new Vector3(), new Vector3()];
  for (let i = 0; i <= rings; i++)
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * PI * 2;
      const f = clamp((i / rings) * PI, 0.004, PI - 0.004);
      p.set(...shape(a, f));
      u.set(...shape(a + 0.01, f)).sub(p);
      v.set(...shape(a, f + 0.004)).sub(p);
      v.crossVectors(u, v).normalize();
      position.push(p.x, p.y, p.z);
      normal.push(v.x, v.y, v.z);
      uv.push(j / sides, 1 - i / rings);
      if (i === rings || j === sides) continue;
      const k = i * (sides + 1) + j;
      index.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1);
    }
  return { position, normal, uv, index };
}

/** Joins the fruit and its stalk; the top of the stalk is at the origin, the fruit is 1 high */
export function fruitGeometry(look: FruitLook, model: BufferGeometry | null, detail: 0 | 1 = 0) {
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const kind: number[] = [];
  const index: number[] = [];
  const add = (part: { position: ArrayLike<number>; normal: ArrayLike<number>; uv: ArrayLike<number>; index: ArrayLike<number> }, at: Vector3, isSkin: number) => {
    const first = position.length / 3;
    for (let i = 0; i < part.position.length; i += 3) {
      position.push(part.position[i] + at.x, part.position[i + 1] + at.y, part.position[i + 2] + at.z);
      normal.push(part.normal[i], part.normal[i + 1], part.normal[i + 2]);
      uv.push(part.uv[(i / 3) * 2], part.uv[(i / 3) * 2 + 1]);
      kind.push(isSkin);
    }
    for (let i = 0; i < part.index.length; i++) index.push(first + part.index[i]);
  };
  let body: Parameters<typeof add>[0];
  if (model) {
    const g = model.clone();
    if (look.flip) g.rotateX(PI);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    g.translate(-(min.x + max.x) / 2, -max.y, -(min.z + max.z) / 2).scale(1 / (max.y - min.y), 1 / (max.y - min.y), 1 / (max.y - min.y));
    body = { position: g.attributes.position.array, normal: g.attributes.normal.array, uv: g.attributes.uv.array, index: g.index!.array };
  } else body = skin(look.shape!, detail ? 48 : look.per > 1 ? 14 : 18, detail ? 36 : look.per > 1 ? 9 : 12);
  // Where the stalk meets the skin
  const top = model ? 0.06 : -(look.shape!(0, 0.01)[1] + 0.02);
  for (let i = 0; i < look.per; i++) {
    const away = look.per > 1 ? (i ? 0.62 : -0.5) : 0;
    const drop = look.stalk * (i ? 0.86 : 1);
    const at = new Vector3(away, -drop + (model ? 0 : top), i ? 0.12 : 0);
    add(body, at, 1);
    if (!look.stalk) continue;
    // A thin bent rod
    const rod = { position: [] as number[], normal: [] as number[], uv: [] as number[], index: [] as number[] };
    const steps = look.per > 1 ? 4 : 1;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const w = (look.per > 1 ? 0.035 : 0.022) * (1 + 0.8 * (s === 0 ? 1 : 0));
      for (let k = 0; k < 4; k++) {
        const a = (k / 3) * PI * 2;
        rod.position.push(away * t * t + cos(a) * w, -drop * t - (s === steps ? 0.06 : 0), at.z * t * t + sin(a) * w);
        rod.normal.push(cos(a), 0, sin(a));
        rod.uv.push(0, 0);
        if (s < steps && k < 3) {
          const n = s * 4 + k;
          rod.index.push(n, n + 1, n + 4, n + 1, n + 5, n + 4);
        }
      }
    }
    add(rod, new Vector3(), 0);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  geometry.setAttribute("aKind", new BufferAttribute(new Float32Array(kind), 1));
  geometry.setIndex(index);
  return geometry;
}

export interface Skin {
  map: Texture;
  normalMap?: Texture | null;
  roughnessMap?: Texture | null;
}

const COLOR = (look: FruitLook) => ({
  uniforms: { uUnripe: { value: new Color(look.unripe) }, uOther: { value: new Color(look.other) }, uMix: { value: look.mix }, uFuzz: { value: look.fuzz } },
  fragment: `
varying vec3 vFruit;
uniform vec3 uUnripe;
uniform vec3 uOther;
uniform float uMix;
uniform float uFuzz;
uniform float uShrivel;`,
  color: `
  if (vFruit.z < 0.5) diffuseColor.rgb = mix(vec3(0.12, 0.15, 0.04), vec3(0.1, 0.055, 0.025), vFruit.y);
  else {
    float light = dot(diffuseColor.rgb, vec3(0.35, 0.55, 0.1));
    diffuseColor.rgb = mix(diffuseColor.rgb, uOther * (0.55 + light * 1.3), uMix * smoothstep(0.45, 1.0, vFruit.x));
    diffuseColor.rgb = mix(uUnripe * (0.65 + light), diffuseColor.rgb, vFruit.y);
    light = dot(diffuseColor.rgb, vec3(0.35, 0.55, 0.1));
    diffuseColor.rgb = mix(diffuseColor.rgb, light * vec3(1.0, 0.62, 0.36) * 0.8, uShrivel * 0.85);
  }`,
  rough: "roughnessFactor = mix(roughnessFactor, 0.95, max(uShrivel, 1.0 - vFruit.z));",
});

const PLACE = `
  vec3 f = position * iData.x;
  // A dry fruit shrinks and gets wrinkles
  f *= 1.0 - 0.2 * uShrivel * aKind;
  f -= normal * iData.x * uShrivel * aKind * 0.05 * (0.5 + 0.5 * sin(atan(position.x, position.z) * 9.0 + position.y * 6.0));
  float swing = sin(uTime * (1.5 + iData.y) + iData.y * 40.0) * uWind.x * 1.1 * iData.z;
  f.x += f.y * swing;
  f.z += f.y * swing * 0.6;
  transformed = iPlace + turn(iTurn, f) + sway(iPlace) * iData.z;`;

const HEAD = `
attribute float aKind;
attribute vec3 iPlace;
attribute vec4 iTurn;
attribute vec4 iData;
uniform float uShrivel;
${SWAY}
${TURN}`;

/** In full sun the drawn skins would look pale */
const tone = (look: FruitLook) => ({ color: look.shape ? new Color(0.72, 0.68, 0.6) : new Color(1, 0.94, 0.9) });

export class Fruits {
  readonly mesh: Mesh<InstancedBufferGeometry, MeshStandardMaterial>;
  readonly count: number;
  private place: InstancedBufferAttribute;
  private turn: InstancedBufferAttribute;
  /** Size, chance, on the tree (1) or not (0), ripeness */
  private data: InstancedBufferAttribute;

  constructor(base: BufferGeometry, skins: Skin, look: FruitLook, shared: Shared, count = look.count) {
    this.count = count;
    const geometry = new InstancedBufferGeometry();
    geometry.index = base.index;
    Object.entries(base.attributes).forEach(([name, a]) => geometry.setAttribute(name, a));
    this.place = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
    this.turn = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    this.data = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    geometry.setAttribute("iPlace", this.place);
    geometry.setAttribute("iTurn", this.turn);
    geometry.setAttribute("iData", this.data);
    geometry.instanceCount = count;
    geometry.boundingSphere = new Sphere(new Vector3(0, 2, 0), 7);
    const c = COLOR(look);
    const material = patch(
      new MeshStandardMaterial({ ...skins, ...tone(look), normalScale: new Vector2(0.8, 0.8), roughness: look.rough, envMapIntensity: 0.8 }),
      "fruit",
      {
        uniforms: { ...shared, ...c.uniforms },
        vertex: `${HEAD}\nvarying vec3 vFruit;`,
        normal: "objectNormal = turn(iTurn, normal);",
        place: `${PLACE}\n  vFruit = vec3(iData.y, iData.w, aKind);`,
        fragment: c.fragment,
        color: c.color,
        rough: c.rough,
      },
    );
    addFuzz(material);
    this.mesh = new Mesh(geometry, material);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.customDepthMaterial = patch(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), "fruit-shadow", {
      uniforms: shared,
      vertex: HEAD,
      place: PLACE,
    });
  }

  set(i: number, place: Vector3, turn: Quaternion, size: number, chance: number, held: number, ripe: number) {
    place.toArray(this.place.array, i * 3);
    turn.toArray(this.turn.array, i * 4);
    this.data.array.set([size, chance, held, ripe], i * 4);
  }

  update() {
    this.place.needsUpdate = this.turn.needsUpdate = this.data.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.customDepthMaterial?.dispose();
  }
}

/** The soft light rim of a skin with fine hairs */
function addFuzz(material: MeshStandardMaterial) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.5) * vFruit.z;
  outgoingLight += (diffuseColor.rgb * 0.7 + 0.12) * rim * uFuzz * (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse * 0.6 + 0.05);
  #include <opaque_fragment>`,
    );
  };
}

/** The same look for a single fruit that is shown big */
export function fruitMaterial(skins: Skin, look: FruitLook) {
  const c = COLOR({ ...look, mix: 0 });
  const material = patch(new MeshStandardMaterial({ ...skins, ...tone(look), roughness: look.rough }), "fruit-big", {
    uniforms: { ...c.uniforms, uShrivel: { value: 0 } },
    vertex: "attribute float aKind;\nvarying vec3 vFruit;",
    place: "vFruit = vec3(0.0, 1.0, aKind);",
    fragment: c.fragment,
    color: c.color,
    rough: c.rough,
  });
  addFuzz(material);
  return material;
}
