// Pictures and models of the garden. Each file is loaded once and kept while the app is open.
import {
  BufferAttribute,
  BufferGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  type Group,
  type Mesh,
  type MeshStandardMaterial,
  type Texture,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const BASE = "/garden/";
const kept = new Map<string, Promise<unknown>>();

/** Loads a file once; after an error the next try starts again */
function once<T>(name: string, load: () => Promise<T>): Promise<T> {
  let file = kept.get(name) as Promise<T> | undefined;
  if (!file) {
    file = load().catch((error) => {
      kept.delete(name);
      throw error;
    });
    kept.set(name, file);
  }
  return file;
}

/** `kind`: colours, or numbers such as the direction of a surface */
export const picture = (name: string, kind: "color" | "data" = "color", repeat = true): Promise<Texture> =>
  once(name, async () => {
    const texture = await new TextureLoader().loadAsync(`${BASE}${name}.webp`);
    if (kind === "color") texture.colorSpace = SRGBColorSpace;
    if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.anisotropy = 4;
    return texture;
  });

export const model = (name: string): Promise<Group> =>
  once(`${name}.glb`, async () => (await new GLTFLoader().loadAsync(`${BASE}${name}.glb`)).scene);

/** The surface of a model with one part, in plain numbers, and its pictures */
export async function part(name: string, child?: string): Promise<{ geometry: BufferGeometry; material: MeshStandardMaterial }> {
  const scene = await model(name);
  scene.updateMatrixWorld(true);
  let mesh: Mesh | undefined;
  scene.traverse((o) => {
    if ((o as Mesh).isMesh && !mesh && (!child || o.name.includes(child))) mesh = o as Mesh;
  });
  if (!mesh) throw new Error(`${name} has no part ${child ?? ""}`);
  return { geometry: plain(mesh), material: mesh.material as MeshStandardMaterial };
}

/** Small files keep whole numbers; shaping a model needs real ones */
export function plain(mesh: Mesh): BufferGeometry {
  const geometry = new BufferGeometry();
  for (const name of ["position", "normal", "uv"]) {
    const from = mesh.geometry.getAttribute(name);
    if (!from) continue;
    const values = new Float32Array(from.count * from.itemSize);
    for (let i = 0; i < from.count; i++) for (let k = 0; k < from.itemSize; k++) values[i * from.itemSize + k] = from.getComponent(i, k);
    geometry.setAttribute(name, new BufferAttribute(values, from.itemSize));
  }
  geometry.setIndex(mesh.geometry.index);
  return geometry.applyMatrix4(mesh.matrixWorld);
}
