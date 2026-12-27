// The floating piece of earth: ground with grass, a cliff of soil and rock, and everything that grows there
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  Sphere,
  Vector3,
  type Texture,
} from "three";
import { clamp, fbm, lerp, noise, random, smooth } from "./math";
import { patch, type Shared } from "./shaders";
import { SNOW, Snow } from "./snow";
import type { Level } from "./stage";

const RADIUS = 2.02;
/** The place of the basket on the ground */
export const BASKET = new Vector3(1.02, 0, 1.0);

/** Distance from the middle to the edge */
export const edge = (a: number) => RADIUS * (1 + 0.1 * noise(Math.cos(a) * 1.4 + 3, Math.sin(a) * 1.4) + 0.045 * noise(Math.cos(a) * 3.7, Math.sin(a) * 3.7 + 5));

/** Height of the ground */
export function groundAt(x: number, z: number) {
  const r = Math.hypot(x, z);
  const f = r / edge(Math.atan2(z, x));
  const basket = smooth(0.62, 0.25, Math.hypot(x - BASKET.x, z - BASKET.z));
  const hills = fbm(x * 0.8 + 4, z * 0.8, 0, 3) * 0.24 * smooth(0.1, 0.7, r);
  return 0.09 * Math.exp(-(r * r) / 0.35) + lerp(hills, 0.02, basket) - 0.13 * smooth(0.8, 1.02, f) - 0.02;
}

/** Bare soil around the trunk: 1 is soil, 0 is grass */
export const soilAt = (x: number, z: number) => smooth(0.66, 0.4, Math.hypot(x, z) * (1 + 0.28 * noise(x * 3 + 2, z * 3)));

const AROUND = 72;

function rings(count: number, point: (ring: number, a: number) => [number, number, number]) {
  const geometry = new BufferGeometry();
  const position = new Float32Array(count * AROUND * 3);
  const index: number[] = [];
  for (let i = 0; i < count; i++)
    for (let j = 0; j < AROUND; j++) {
      position.set(point(i, (j / AROUND) * Math.PI * 2), (i * AROUND + j) * 3);
      if (i === count - 1) continue;
      const k = (j + 1) % AROUND;
      const [a, b, c, d] = [i * AROUND + j, i * AROUND + k, (i + 1) * AROUND + j, (i + 1) * AROUND + k];
      index.push(a, b, c, b, d, c);
    }
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A point of the cliff: `a` goes around, `s` from the edge of the grass (0) to the lowest point (1) */
export function cliffAt(a: number, s: number): [number, number, number] {
  const [c, d] = [Math.cos(a), Math.sin(a)];
  const wall = 0.16;
  const t = clamp((s - wall) / (1 - wall));
  const deep = 1 + 0.42 * noise(c * 1.1 + 8, d * 1.1);
  const top = groundAt(c * edge(a), d * edge(a)) - 0.03;
  const y = s < wall ? top - 0.34 * (s / wall) : lerp(top - 0.34, -0.5, smooth(0, 0.4, t)) - 1.25 * Math.pow(t, 0.72) * lerp(deep, 1, t * t);
  const wide = s < wall ? 0.972 - 0.037 * (s / wall) : 0.935 * Math.pow(1 - Math.pow(t, 1.7), 0.85);
  // Ledges and cracks of the rock
  const crack = Math.abs(noise(c * 4.2, d * 4.2, y * 0.9));
  const rough = 1 + (0.2 * fbm(c * 2.2 + 1, d * 2.2, y * 1.7, 4) - 0.17 * (1 - smooth(0, 0.24, crack))) * smooth(0, 0.3, s) + 0.05 * noise(c * 9, d * 9, y * 6) * smooth(0, 0.12, s);
  const r = edge(a) * wide * rough;
  return [c * r - 0.22 * t * t, y + 0.12 * noise(c * 5, d * 5, s * 6) * smooth(0, 0.2, s) * (1 - t * t), d * r + 0.1 * t * t];
}

export interface IslandPictures {
  grass: Texture;
  soil: Texture;
  rock: Texture;
  grassN?: Texture;
  soilN?: Texture;
  rockN?: Texture;
}

const SURFACE = /* glsl */ `
varying vec3 vAt;
varying vec3 vUp;`;

export class Island {
  readonly group = new Group();
  private used: { dispose(): void }[] = [];
  private blades: Mesh<InstancedBufferGeometry>;
  private snow?: Snow;

  constructor(
    pictures: IslandPictures,
    shared: Shared,
    private tufts: number,
  ) {
    this.blades = this.grass(shared, tufts);
    this.group.add(this.ground(pictures, shared), this.cliff(pictures, shared), this.blades);
  }

  /** The New Year mode: only a few blades of grass look out of the snow */
  setSnow(isOn: boolean, level: Level) {
    if (isOn && !this.snow) this.group.add((this.snow = this.keep(new Snow(level))).mesh);
    if (this.snow) this.snow.mesh.visible = isOn;
    this.blades.geometry.instanceCount = Math.round(this.tufts * (isOn ? 0.4 : 1));
  }

  private keep<T extends { dispose(): void }>(thing: T) {
    this.used.push(thing);
    return thing;
  }

  private ground(p: IslandPictures, shared: Shared) {
    const count = 26;
    const geometry = this.keep(
      rings(count, (i, a) => {
        const f = Math.pow(Math.min(1, i / (count - 3)), 0.85);
        const lip = Math.max(0, i - (count - 3));
        const r = edge(a) * (f + lip * 0.004);
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        return [x, groundAt(x, z) - lip * 0.055, z];
      }),
    );
    // The first ring is the middle: turn the faces to the sky
    const bumps = Boolean(p.grassN && p.soilN);
    const material = this.keep(
      patch(new MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.3, side: DoubleSide }), `ground${bumps}`, {
        uniforms: { ...shared, tGrass: { value: p.grass }, tSoil: { value: p.soil }, tGrassN: { value: p.grassN }, tSoilN: { value: p.soilN } },
        vertex: SURFACE,
        place: "vAt = position;\nvUp = normal;",
        fragment: `${SURFACE}
uniform sampler2D tGrass;
uniform sampler2D tSoil;
uniform sampler2D tGrassN;
uniform sampler2D tSoilN;
uniform float uWet;
uniform float uDryGrass;
float soil;
float wet;`,
        color: `
  vec2 at = vAt.xz;
  // On the steep edge the picture is wrapped around the island
  float steep = smoothstep(0.78, 0.5, normalize(vUp).y);
  vec3 g = mix(texture2D(tGrass, at * 0.62).rgb, texture2D(tGrass, vec2(atan(at.y, at.x) * 1.2732395, vAt.y * 0.62)).rgb * 0.82, steep);
  vec3 s = texture2D(tSoil, at * 0.85 + 0.3).rgb;
  float r = length(at);
  float edges = dot(g, vec3(0.4, 0.8, 0.2)) * 1.5 - 0.25 + sin(at.x * 5.0 + sin(at.y * 4.0) * 1.5) * 0.12;
  soil = smoothstep(0.72, 0.5, r + edges * 0.2);
  wet = uWet * smoothstep(1.0, 0.45, r + edges * 0.25);
  float light = dot(g, vec3(0.3, 0.6, 0.1));
  g = mix(g, light * vec3(1.75, 1.35, 0.52), uDryGrass * 0.8);
  s = mix(s * vec3(1.22, 1.16, 1.08), s * vec3(0.42, 0.37, 0.34), wet);
  diffuseColor.rgb = mix(g, s, soil);`,
        shadeNormal: bumps
          ? `
  vec3 bump = mix(texture2D(tGrassN, vAt.xz * 0.62).xyz, texture2D(tSoilN, vAt.xz * 0.85 + 0.3).xyz, soil) * 2.0 - 1.0;
  normal = normalize(normal + (viewMatrix * vec4(bump.x, 0.0, -bump.y, 0.0)).xyz * mix(0.7, 1.1, soil));`
          : undefined,
        rough: "roughnessFactor = mix(1.0, 0.42, wet * soil);",
      }),
    );
    const mesh = new Mesh(geometry, material);
    mesh.receiveShadow = true;
    return mesh;
  }

  private cliff(p: IslandPictures, shared: Shared) {
    const count = 22;
    const geometry = this.keep(
      rings(count, (i, a) => cliffAt(a, i / (count - 1))),
    );
    const bumps = Boolean(p.rockN && p.soilN);
    const material = this.keep(
      patch(new MeshStandardMaterial({ roughness: 0.95, envMapIntensity: 0.45, side: DoubleSide }), `cliff${bumps}`, {
        uniforms: { uSnow: shared.uSnow, tRock: { value: p.rock }, tSoil: { value: p.soil }, tRockN: { value: p.rockN } },
        vertex: SURFACE,
        place: "vAt = position;\nvUp = normal;",
        fragment: `${SURFACE}
uniform sampler2D tRock;
uniform sampler2D tSoil;
uniform sampler2D tRockN;
${SNOW}
vec3 sides;
vec3 around(sampler2D t, vec3 p) {
  return texture2D(t, p.zy).rgb * sides.x + texture2D(t, p.xz).rgb * sides.y + texture2D(t, p.xy).rgb * sides.z;
}`,
        color: `
  vec3 up = normalize(vUp);
  sides = pow(abs(up), vec3(4.0));
  sides /= sides.x + sides.y + sides.z;
  vec3 rock = around(tRock, vAt * 0.55);
  vec3 earth = around(tSoil, vAt * 0.8);
  float layer = vAt.y + dot(rock, vec3(0.35)) * 0.5 + sin(vAt.x * 3.1 + vAt.z * 2.3) * 0.06;
  float isSoil = smoothstep(-0.52, -0.3, layer);
  diffuseColor.rgb = mix(rock * vec3(1.12, 1.04, 0.95), earth * vec3(0.92, 0.82, 0.74), isSoil);
  diffuseColor.rgb *= mix(0.62, 1.0, smoothstep(-2.4, -0.4, vAt.y)) * mix(0.72, 1.0, smoothstep(-0.1, -0.34, vAt.y));
  diffuseColor.rgb = snowOn(diffuseColor.rgb, up.y, dot(rock, vec3(0.4)) - 0.2, 0.42);`,
        shadeNormal: bumps
          ? `
  vec3 px = texture2D(tRockN, vAt.zy * 0.55).xyz * 2.0 - 1.0;
  vec3 pz = texture2D(tRockN, vAt.xy * 0.55).xyz * 2.0 - 1.0;
  vec3 bump = vec3(0.0, px.y, px.x) * sides.x + vec3(pz.x, pz.y, 0.0) * sides.z;
  normal = normalize(normal + (viewMatrix * vec4(bump, 0.0)).xyz * 0.9);`
          : undefined,
      }),
    );
    const mesh = new Mesh(geometry, material);
    mesh.receiveShadow = true;
    return mesh;
  }

  private grass(shared: Shared, tufts: number) {
    const rnd = random(11);
    const blades = 9;
    const geometry = this.keep(new InstancedBufferGeometry());
    const position: number[] = [];
    const tone: number[] = [];
    const index: number[] = [];
    for (let i = 0; i < blades; i++) {
      const a = rnd() * 6.28;
      const lean = 0.2 + rnd() * 0.55;
      const high = 0.55 + rnd() * 0.45;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const [fx, fz] = [c * 0.2 * rnd(), s * 0.2 * rnd()];
      const w = 0.055;
      const first = position.length / 3;
      for (const [t, side] of [[0, -1], [0, 1], [0.5, -0.8], [0.5, 0.8], [1, 0]]) {
        const out = lean * t * t * high;
        position.push(fx + c * out - s * w * side, t * high * (1 - lean * 0.25 * t), fz + s * out + c * w * side);
        tone.push(t, rnd());
      }
      index.push(first, first + 1, first + 3, first, first + 3, first + 2, first + 2, first + 3, first + 4);
    }
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
    geometry.setAttribute("normal", new BufferAttribute(new Float32Array(position.map((_, i) => (i % 3 === 1 ? 1 : 0))), 3));
    geometry.setAttribute("aTone", new BufferAttribute(new Float32Array(tone), 2));
    geometry.setIndex(index);
    const place = new Float32Array(tufts * 4);
    const look = new Float32Array(tufts * 4);
    for (let n = 0; n < tufts; ) {
      const a = rnd() * Math.PI * 2;
      // More grass at the edge, where it hangs over
      const f = n < tufts * 0.24 ? 0.95 + 0.055 * rnd() : Math.sqrt(rnd()) * 0.97;
      const r = edge(a) * f;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      if (rnd() < soilAt(x, z) * 1.15) continue;
      const patchy = 0.5 + 0.5 * noise(x * 2.3, z * 2.3 + 8);
      if (rnd() > 0.45 + patchy) continue;
      place.set([x, groundAt(x, z) - 0.015, z, rnd() * 6.28], n * 4);
      const over = smooth(0.93, 1, f);
      look.set([(0.105 + 0.1 * rnd() * patchy + 0.03 * over) * (1 - 0.45 * smooth(0.55, 0.3, Math.hypot(x - BASKET.x, z - BASKET.z))), rnd(), over * (0.5 + rnd() * 0.7), a], n * 4);
      n++;
    }
    geometry.setAttribute("iPlace", new InstancedBufferAttribute(place, 4));
    geometry.setAttribute("iLook", new InstancedBufferAttribute(look, 4));
    geometry.instanceCount = tufts;
    geometry.boundingSphere = new Sphere(new Vector3(), 3);
    const material = this.keep(
      patch(new MeshLambertMaterial({ side: DoubleSide }), "grass", {
        uniforms: shared,
        vertex: `
attribute vec2 aTone;
attribute vec4 iPlace;
attribute vec4 iLook;
uniform float uTime;
uniform vec2 uWind;
uniform float uDryGrass;
uniform float uSnow;
varying vec3 vTone;`,
        place: `
  float c = cos(iPlace.w), s = sin(iPlace.w);
  // What hangs over the edge is pressed down by the snow
  vec3 blade = position * iLook.x * vec3(1.0, 1.0 - 0.3 * uDryGrass, 1.0) * (1.0 - uSnow * 0.6 * step(0.001, iLook.z));
  blade.xz = mat2(c, s, -s, c) * blade.xz;
  // Grass at the edge leans out and hangs down
  float t = aTone.x;
  blade += vec3(cos(iLook.w), -0.75, sin(iLook.w)) * iLook.z * t * t * iLook.x;
  float w = sin(uTime * 1.6 + iPlace.x * 2.2 + iPlace.z * 1.7) + 0.5 * sin(uTime * 3.1 + iPlace.x * 5.0);
  blade.xz += vec2(0.7, 0.4) * w * t * t * iLook.x * uWind.x * 2.4;
  transformed = iPlace.xyz + blade;
  vTone = vec3(t, iLook.y, aTone.y);`,
        fragment: "varying vec3 vTone;\nuniform float uDryGrass;",
        color: `
  vec3 g = mix(vec3(0.035, 0.085, 0.012), vec3(0.24, 0.42, 0.06), vTone.x) * (0.72 + 0.4 * vTone.y);
  g = mix(g, g * vec3(1.5, 1.05, 0.7), vTone.z * 0.45);
  float dry = smoothstep(vTone.y - 0.3, vTone.y + 0.3, uDryGrass * 1.5 - 0.3);
  g = mix(g, dot(g, vec3(0.3, 0.6, 0.1)) * vec3(2.3, 1.7, 0.7), dry * 0.85);
  diffuseColor.rgb = g;`,
        shadeNormal: "normal = normalize(vNormal);",
      }),
    );
    const mesh = new Mesh(geometry, material);
    mesh.receiveShadow = true;
    return mesh;
  }

  dispose() {
    this.used.forEach((u) => u.dispose());
  }
}
