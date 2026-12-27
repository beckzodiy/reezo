// Snow on the island for the New Year mode: a thick, soft layer with drifts that hangs over the edge. Around the trunk the
// earth stays open, as it does under a real tree, so that it is still seen whether the tree has got water.
import { BufferAttribute, BufferGeometry, Mesh, MeshStandardMaterial } from "three";
import { BASKET, edge, groundAt } from "./island";
import { fbm, lerp, noise, smooth } from "./math";
import type { Level } from "./stage";

/** Rings from the trunk to the edge, and around the edge */
const FLAT = 34;
const LIP = 12;
/** Where the open earth ends, and where the snow begins to bend down */
const OPEN = 0.4;
const BEND = 0.955;

/** How deep it lies */
function depthAt(x: number, z: number) {
  const r = Math.hypot(x, z) * (1 + 0.16 * noise(x * 2.4 + 5, z * 2.4));
  const b = Math.hypot(x - BASKET.x, z - BASKET.z);
  const drifts = 0.15 + 0.3 * fbm(x * 1.05 + 9, z * 1.05, 4, 3) + 0.03 * noise(x * 3.4, z * 3.4, 7);
  // Shovelled away from the trunk and from the basket
  const heaps = 0.1 * Math.exp(-(((r - 0.78) / 0.18) ** 2)) + 0.03 * Math.exp(-(((b - 0.95) / 0.16) ** 2));
  return Math.max(0.06, drifts + heaps) * smooth(OPEN - 0.02, OPEN + 0.3, r) * lerp(0.2, 1, smooth(0.46, 0.92, b));
}

export class Snow {
  readonly mesh: Mesh<BufferGeometry, MeshStandardMaterial>;

  constructor(level: Level) {
    const around = level ? 160 : 96;
    const rows = FLAT + LIP;
    const position = new Float32Array(rows * around * 3);
    const index: number[] = [];
    for (let j = 0; j < around; j++) {
      const a = (j / around) * Math.PI * 2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const wide = edge(a);
      const [ex, ez] = [c * wide * BEND, s * wide * BEND];
      const top = groundAt(ex, ez) + depthAt(ex, ez);
      // It hangs down more in some places than in others
      const hang = 0.13 + 0.16 * smooth(-0.2, 0.7, noise(c * 3.3 + 2, s * 3.3)) + 0.07 * noise(c * 8, s * 8, 3);
      const out = 0.15 + 0.03 * noise(c * 6, s * 6, 8);
      const low = groundAt(c * wide, s * wide) - hang;
      for (let i = 0; i < rows; i++) {
        let [r, y] = [0, 0];
        if (i < FLAT) {
          r = lerp((OPEN - 0.09) / wide, BEND, i / (FLAT - 1)) * wide;
          const [x, z] = [c * r, s * r];
          y = groundAt(x, z) + depthAt(x, z) - 0.03 * smooth(OPEN + 0.12, OPEN - 0.06, r);
        } else {
          const turn = lerp(Math.PI / 2, -Math.PI * 0.72, (i - FLAT + 1) / LIP);
          r = wide * BEND + (Math.cos(turn) + (Math.sin(turn) < 0 ? 0.12 * Math.sin(turn) : 0)) * out;
          y = lerp(low, top, (Math.sin(turn) + 1) / 2);
        }
        position.set([c * r, y, s * r], (i * around + j) * 3);
        if (i === rows - 1) continue;
        const k = (j + 1) % around;
        const [p, q, u, v] = [i * around + j, i * around + k, (i + 1) * around + j, (i + 1) * around + k];
        index.push(p, q, u, q, v, u);
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(position, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    this.mesh = new Mesh(geometry, new MeshStandardMaterial({ color: "#b7c7d8", roughness: 0.9, envMapIntensity: 0.3 }));
    this.mesh.castShadow = this.mesh.receiveShadow = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

/** Parts of shaders: snow lies on what looks up. `up` is the height of the normal, `rough` something uneven around 0 */
export const SNOW = /* glsl */ `
uniform float uSnow;
vec3 snowOn(vec3 color, float up, float rough, float from) {
  return mix(color, vec3(0.8, 0.86, 0.92), uSnow * smoothstep(from - 0.08, from + 0.08, up + rough));
}`;
