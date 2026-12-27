// Pieces of shader code that the materials of the garden share. The materials are those of three.js:
// patch() only adds the wind, the growth and the colours of a thirsty tree to them.
import { Vector2, Vector3, type IUniform, type Material } from "three";

export interface Shared {
  [name: string]: IUniform;
  uTime: IUniform<number>;
  /** Strength of the wind, and the height of the plant */
  uWind: IUniform<Vector2>;
  uCrown: IUniform<Vector3>;
  /** From 0 (healthy) to 1 */
  uDull: IUniform<number>;
  uYellow: IUniform<number>;
  uBrown: IUniform<number>;
  uFall: IUniform<number>;
  uWilt: IUniform<number>;
  /** Dry wood, dry grass and wet soil (0 to 1) */
  uDry: IUniform<number>;
  uDryGrass: IUniform<number>;
  uWet: IUniform<number>;
  /** Growth of the flowers and of the fruits, their ripeness and how shrivelled they are */
  uBloom: IUniform<number>;
  uShrivel: IUniform<number>;
  /** 1 in the New Year mode, see snow.ts */
  uSnow: IUniform<number>;
}

export const makeShared = (): Shared => ({
  uTime: { value: 0 },
  uWind: { value: new Vector2(0.05, 4) },
  uCrown: { value: new Vector3(0, 2.5, 0) },
  uDull: { value: 0 },
  uYellow: { value: 0 },
  uBrown: { value: 0 },
  uFall: { value: 0 },
  uWilt: { value: 0 },
  uDry: { value: 0 },
  uDryGrass: { value: 0 },
  uWet: { value: 0 },
  uBloom: { value: 0 },
  uShrivel: { value: 0 },
  uSnow: { value: 0 },
});

export const SWAY = /* glsl */ `
uniform float uTime;
uniform vec2 uWind;
/** The wind moves the tree more the higher it is */
vec3 sway(vec3 p) {
  float h = max(p.y, 0.0) / uWind.y;
  float a = sin(uTime * 0.8 + p.x * 0.35) * 0.6 + sin(uTime * 1.7 + p.z * 0.9 + 1.3) * 0.3;
  float b = cos(uTime * 0.65 + p.z * 0.4) * 0.5 + sin(uTime * 2.1 + p.x * 1.1) * 0.2;
  float c = sin(uTime * 1.3 + p.x * 2.0 + p.z * 1.7) * 0.25;
  return vec3(a, c * min(1.0, length(p.xz)), b) * h * h * uWind.x;
}`;

export const TURN = /* glsl */ `
vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
float chanceOf(float a, float b) { return fract(sin(a * 91.17 + b * 47.53) * 437.585); }`;

interface Patch {
  uniforms: Record<string, IUniform>;
  /** Code before main() */
  vertex?: string;
  fragment?: string;
  /** Sets objectNormal, transformed */
  normal?: string;
  place?: string;
  /** Changes diffuseColor after the picture was read */
  color?: string;
  /** Replaces the normal of the fragment */
  shadeNormal?: string;
  /** Changes roughnessFactor */
  rough?: string;
  /** Code after the pieces that define how light falls on the material */
  light?: string;
}

export function patch<M extends Material>(material: M, name: string, p: Patch): M {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, p.uniforms);
    const put = (code: string, at: string, more?: string, replace = false) =>
      more === undefined ? code : code.replace(at, replace ? more : `${at}\n${more}`);
    let v = put(shader.vertexShader, "#include <common>", p.vertex);
    v = put(v, "#include <beginnormal_vertex>", p.normal);
    shader.vertexShader = put(v, "#include <begin_vertex>", p.place);
    let f = put(shader.fragmentShader, "#include <common>", p.fragment);
    f = put(f, "#include <map_fragment>", p.color);
    f = put(f, "#include <normal_fragment_maps>", p.shadeNormal);
    f = put(f, "#include <roughnessmap_fragment>", p.rough);
    shader.fragmentShader = put(put(f, "#include <lights_lambert_pars_fragment>", p.light), "#include <lights_physical_pars_fragment>", p.light);
  };
  material.customProgramCacheKey = () => name;
  return material;
}
