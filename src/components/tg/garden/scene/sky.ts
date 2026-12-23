// The sky behind the island. It is a picture of real clouds over colours that fit the light or the dark look.
import { BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial, type Texture } from "three";

export type Look = "light" | "dark";

/** Colours from the top to the bottom, then the dark and the light side of the clouds */
const SKIES: Record<Look, [string, string, string, string, string]> = {
  light: ["#4a9ee0", "#8cc7ee", "#dff1f8", "#b9cedd", "#ffffff"],
  dark: ["#0b1a26", "#15303f", "#2b4c5a", "#1b3442", "#6e8a98"],
};

export class Sky {
  readonly mesh: Mesh<BufferGeometry, ShaderMaterial>;

  constructor(clouds: Texture, look: Look) {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 1, 3, -1, 1, -1, 3, 1]), 3));
    const colors = SKIES[look].map((c) => new Color(c));
    this.mesh = new Mesh(
      geometry,
      new ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        uniforms: { tClouds: { value: clouds }, uTurn: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 0.6 }, uShift: { value: 0 }, uStars: { value: look === "dark" ? 1 : 0 }, uColors: { value: colors } },
        vertexShader: "varying vec2 vUv;\nvoid main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }",
        fragmentShader: /* glsl */ `
varying vec2 vUv;
uniform sampler2D tClouds;
uniform vec3 uColors[5];
uniform float uTurn, uTime, uAspect, uShift, uStars;
void main() {
  float y = vUv.y + uShift;
  vec3 c = mix(uColors[1], uColors[0], smoothstep(0.45, 1.05, y));
  c = mix(uColors[2], c, smoothstep(0.02, 0.55, y));
  // The screen shows a piece of the panorama as wide as a real view of the sky
  vec2 at = vec2(uTurn + (vUv.x - 0.5) * uAspect * 0.3 + uTime * 0.00035, clamp(y * 0.8 + 0.03, 0.0, 0.88));
  vec4 cloud = texture2D(tClouds, at);
  vec3 lit = mix(uColors[3], uColors[4], cloud.r);
  lit = mix(uColors[2], lit, smoothstep(0.0, 0.5, y) * 0.75 + 0.25);
  c = mix(c, lit, cloud.a * smoothstep(0.12, 0.5, y) * 0.95);
  if (uStars > 0.0) {
    vec2 g = vec2((uTurn * 6.0 + vUv.x * uAspect) * 26.0, vUv.y * 26.0);
    vec2 id = floor(g);
    vec3 h = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9)))) * 43758.5);
    float d = length(fract(g) - 0.2 - h.xy * 0.6);
    c += vec3(0.75, 0.85, 0.9) * step(0.8, h.z) * smoothstep(0.075, 0.0, d) * (1.0 - cloud.a) * smoothstep(0.4, 0.8, y) * (0.5 + 0.3 * sin(uTime + h.x * 30.0));
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -10;
  }

  setLook(look: Look) {
    const { uColors, uStars } = this.mesh.material.uniforms;
    SKIES[look].forEach((c, i) => (uColors.value[i] as Color).set(c));
    uStars.value = look === "dark" ? 1 : 0;
  }

  /** The sky turns with the camera */
  turn(yaw: number, aspect: number, time: number) {
    const { uTurn, uAspect, uTime } = this.mesh.material.uniforms;
    uTurn.value = 0.27 - yaw / (Math.PI * 2);
    uAspect.value = aspect;
    uTime.value = time;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
