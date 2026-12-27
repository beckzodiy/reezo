// The leaves. A shoot with a few leaves is drawn many hundred times, each leaf is a small folded
// surface with the picture of a real leaf on it.
import {
  BufferAttribute,
  Color,
  CustomBlending,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  MeshDepthMaterial,
  MeshLambertMaterial,
  OneFactor,
  RGBADepthPacking,
  Sphere,
  Vector3,
  ZeroFactor,
  type Texture,
} from "three";
import { lerp, random } from "./math";
import { patch, SWAY, TURN, type Shared } from "./shaders";
import { SNOW } from "./snow";

export interface LeafLook {
  /** Leaves on a shoot */
  count: number;
  /** Half of the width of the picture that the leaf fills, and where it starts and stops being that wide */
  half: number;
  from: number;
  to: number;
  /** How far apart the leaves are (length of the shoot in leaves), how much they hang, fold and curl */
  gap: number;
  hang: number;
  fold: number;
  curl: number;
  /** More points for big leaves that are seen from close by */
  fine?: boolean;
  gloss: number;
  /** Changes the colour of the picture: grown and young leaves */
  tint: [number, number, number];
  young: [number, number, number];
}

const PLACE = /* glsl */ `
  float chance = chanceOf(aLeaf.x, iData.y);
  float size = iData.x;
  float held = smoothstep(uFall - 0.03, uFall + 0.05, chanceOf(aLeaf.x + 3.7, iData.y)) * step(0.001, size);
  float along = aLeaf.y;
  vec3 leaf = position * (0.78 + 0.44 * chance) * held * (1.0 - 0.22 * uWilt * along);
  vec3 stem = turn(iTurn, aPivot * size);
  vec3 blade = turn(iTurn, leaf * size);
  blade.y -= uWilt * (0.5 + chance * 0.7) * along * along * size * 0.85;
  blade.xz *= 1.0 - 0.3 * uWilt * along;
  blade += turn(iTurn, vec3(0.0, 0.0, 1.0)) * sin(uTime * (2.2 + chance * 2.4) + chance * 40.0) * along * along * size * uWind.x * 1.6;
`;

const HEAD = /* glsl */ `
attribute vec3 aPivot;
attribute vec3 aLeaf;
attribute vec3 iPlace;
attribute vec4 iTurn;
attribute vec4 iData;
uniform float uFall;
uniform float uWilt;
${SWAY}
${TURN}`;

/** One shoot: leaves to the left and to the right, and one at its end */
function shoot(look: LeafLook, count: number, seed: number) {
  const rnd = random(seed);
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const pivot: number[] = [];
  const leaf: number[] = [];
  const index: number[] = [];
  const [x, y, z, p, n] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  const { half, from, to, fold, curl, hang, gap } = look;
  for (let k = 0; k < count; k++) {
    const t = count > 1 ? k / (count - 1) : 1;
    const last = k === count - 1;
    const a = last ? 0.1 : lerp(1.15, 0.6, t) * (0.85 + 0.3 * rnd());
    const side = k % 2 ? 1 : -1;
    const foot = [0, lerp(0.05, 1, t) * gap, 0];
    y.set(Math.sin(a) * side, Math.cos(a), -hang * (0.5 + 0.5 * rnd()) + (rnd() - 0.5) * 0.45).normalize();
    z.set((rnd() - 0.5) * 0.8, -0.15, 1).addScaledVector(y, 0);
    z.addScaledVector(y, -z.dot(y)).normalize();
    x.crossVectors(y, z);
    const cell = Math.floor(rnd() * 4);
    const id = rnd();
    const first = position.length / 3;
    const points: [number, number][] = [[0, 0], [-half, from], [0, from], [half, from], [-half * 0.94, to], [0, to], [half * 0.94, to], [0, 1]];
    const rows: number[][] = [];
    if (look.fine) {
      points.length = 0;
      // Half widths of the outline from the stalk to the tip
      [0, 0.09, 0.2, 0.34, 0.5, 0.66, 0.83, 1].forEach((v, i) => rows.push([-1, -0.5, 0, 0.5, 1].map((s) => points.push([s * half * [0.05, 0.8, 1.02, 1.02, 0.94, 0.74, 0.45, 0.08][i], v]) - 1)));
    }
    for (const [u, v] of points) {
      const up = Math.abs(u) * fold - curl * v * v + (look.fine ? 0.02 * Math.sin(v * 17 + Math.sign(u) * 1.2) * Math.abs(u) * 3 : 0);
      p.set(0, 0, 0).addScaledVector(x, u).addScaledVector(y, v).addScaledVector(z, up);
      n.copy(z).addScaledVector(x, -Math.sign(u) * fold).addScaledVector(y, curl * 2 * v).normalize();
      position.push(p.x, p.y, p.z);
      normal.push(n.x, n.y, n.z);
      uv.push((cell % 2) * 0.5 + 0.25 + u * 0.496, (cell < 2 ? 0.5 : 0) + 0.004 + v * 0.492);
      pivot.push(foot[0], foot[1], foot[2]);
      leaf.push(id, v, 0);
    }
    const i = (...ks: number[]) => index.push(...ks.map((c) => first + c));
    if (look.fine) {
      for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < 4; c++) i(rows[r][c], rows[r][c + 1], rows[r + 1][c], rows[r][c + 1], rows[r + 1][c + 1], rows[r + 1][c]);
    } else i(0, 2, 1, 0, 3, 2, 1, 2, 5, 1, 5, 4, 2, 3, 6, 2, 6, 5, 4, 5, 7, 5, 6, 7);
  }
  // The thin green wood that carries them
  const first = position.length / 3;
  for (const [u, v] of [[-0.016, -0.1], [0.016, -0.1], [-0.008, gap], [0.008, gap]]) {
    position.push(0, 0, 0);
    normal.push(0, 0, 1);
    uv.push(0, 0);
    pivot.push(u, v, 0);
    leaf.push(0.5, 0, 1);
  }
  index.push(first, first + 1, first + 3, first, first + 3, first + 2);
  return { position, normal, uv, pivot, leaf, index };
}

export class Foliage {
  readonly mesh: Mesh<InstancedBufferGeometry, MeshLambertMaterial>;

  constructor(
    shoots: number,
    map: Texture,
    look: LeafLook,
    shared: Shared,
    /** Leaves on a shoot, fewer on weak phones */
    count = look.count,
  ) {
    const geometry = new InstancedBufferGeometry();
    const s = shoot(look, count, 5);
    const set = (name: string, values: number[], size: number) => geometry.setAttribute(name, new BufferAttribute(new Float32Array(values), size));
    set("position", s.position, 3);
    set("normal", s.normal, 3);
    set("uv", s.uv, 2);
    set("aPivot", s.pivot, 3);
    set("aLeaf", s.leaf, 3);
    geometry.setIndex(s.index);
    geometry.setAttribute("iPlace", new InstancedBufferAttribute(new Float32Array(shoots * 3), 3));
    geometry.setAttribute("iTurn", new InstancedBufferAttribute(new Float32Array(shoots * 4), 4));
    geometry.setAttribute("iData", new InstancedBufferAttribute(new Float32Array(shoots * 4), 4));
    geometry.instanceCount = shoots;
    geometry.boundingSphere = new Sphere(new Vector3(0, 2.2, 0), 6);

    const uniforms = {
      ...shared,
      uTint: { value: new Color(...look.tint) },
      uYoung: { value: new Color(...look.young) },
      uGloss: { value: look.gloss },
    };
    const material = patch(new MeshLambertMaterial({ map, alphaTest: 0.42, side: DoubleSide }), "leaf", {
      uniforms,
      vertex: `${HEAD}
uniform vec3 uCrown;
varying vec4 vLeaf;
varying vec3 vOut;
varying vec2 vSky;`,
      normal: "objectNormal = turn(iTurn, normal);",
      place: `${PLACE}
  transformed = iPlace + stem + blade + sway(iPlace);
  vLeaf = vec4(chance, iData.z, iData.w, aLeaf.z);
  // How much the leaf looks up, and how free the sky is over it. Less stays on a small plant
  vSky = vec2(objectNormal.y, normalize(iPlace + stem - uCrown).y * mix(0.35, 1.0, smoothstep(1.2, 2.6, uWind.y)));
  vOut = normalize(normalMatrix * normalize((iPlace + stem - uCrown) * vec3(1.0, 0.85, 1.0) + vec3(0.0, 0.25, 0.0)));`,
      fragment: `
uniform vec3 uTint;
uniform vec3 uYoung;
uniform float uGloss;
uniform float uDull;
uniform float uYellow;
uniform float uBrown;
varying vec4 vLeaf;
varying vec3 vOut;
varying vec2 vSky;
${SNOW}
vec3 leafNormal;
float leafYellow;
float leafSnow;`,
      color: `
  if (vLeaf.w > 0.5) diffuseColor = vec4(0.13, 0.13, 0.045, 1.0);
  else {
    vec3 c = diffuseColor.rgb * mix(uTint, uYoung, vLeaf.y) * (0.82 + 0.36 * vLeaf.x);
    float light = dot(c, vec3(0.25, 0.65, 0.1));
    c = mix(c, light * vec3(1.18, 1.0, 0.62), uDull * 0.55);
    leafYellow = smoothstep(vLeaf.x - 0.16, vLeaf.x + 0.16, uYellow * 1.32 - 0.16);
    float brown = smoothstep(vLeaf.x - 0.2, vLeaf.x + 0.2, uBrown * 1.4 - 0.2);
    c = mix(c, light * vec3(2.9, 1.62, 0.22), leafYellow);
    c = mix(c, light * vec3(1.35, 0.72, 0.3), brown);
    diffuseColor.rgb = c;
  }
  diffuseColor.rgb *= vLeaf.z;
  leafSnow = uSnow * smoothstep(0.16, 0.42, vSky.x * (gl_FrontFacing ? 0.6 : -0.6) + vSky.y * 0.55 + (vLeaf.x - 0.5) * 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.86, 0.92), leafSnow * 0.9);`,
      shadeNormal: `
  leafNormal = normalize(vNormal) * faceDirection;
  normal = normalize(leafNormal * 0.62 + vOut * 0.75);`,
      light: `
/** Sun on a leaf: soft edges between light and shade, light that shines through, and a little gloss */
void RE_Direct_Leaf(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  float lit = saturate(dot(geometryNormal, directLight.direction) * 0.8 + 0.2);
  float through = saturate(dot(-leafNormal, directLight.direction)) * 0.55 + pow(saturate(dot(geometryViewDir, -directLight.direction)), 3.0) * 0.5;
  vec3 glow = material.diffuseColor * vec3(1.25, 1.2, 0.45) * through * (1.0 - leafSnow);
  reflectedLight.directDiffuse += directLight.color * (material.diffuseColor * lit + glow) * RECIPROCAL_PI;
  vec3 h = normalize(directLight.direction + geometryViewDir);
  reflectedLight.directDiffuse += directLight.color * pow(saturate(dot(leafNormal, h)), 26.0) * uGloss * 0.05 * (1.0 - leafYellow);
}
#undef RE_Direct
#define RE_Direct RE_Direct_Leaf`,
    });
    material.alphaToCoverage = true;
    // The soft edges must not make the canvas itself see-through
    Object.assign(material, { blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor });
    this.mesh = new Mesh(geometry, material);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.customDepthMaterial = patch(new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide }), "leaf-shadow", {
      uniforms: shared,
      vertex: HEAD,
      place: `${PLACE}
  transformed = iPlace + stem + blade + sway(iPlace);`,
    });
  }

  set(place: Float32Array, turn: Float32Array, data: Float32Array) {
    const { iPlace, iTurn, iData } = this.mesh.geometry.attributes as Record<string, InstancedBufferAttribute>;
    for (const [attribute, values] of [[iPlace, place], [iTurn, turn], [iData, data]] as const) {
      attribute.array.set(values);
      attribute.needsUpdate = true;
    }
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.customDepthMaterial?.dispose();
  }
}
