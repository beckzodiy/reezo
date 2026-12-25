// The three things a gardener needs: a canister of water, a bag of fertilizer and a bottle of medicine
import {
  BackSide,
  Box3,
  BufferAttribute,
  Color,
  DoubleSide,
  FrontSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Vector3,
  type IUniform,
  type Material,
} from "three";
import type { Supply } from "@/lib/garden";
import { model, part, picture } from "./assets";
import { lerp } from "./math";

export interface Product {
  /** 1 high, stands on the origin, its front looks at the camera */
  group: Group;
  /** Where the contents come out */
  mouth: Vector3;
  /** Keeps the surface of the water level */
  update(): void;
  dispose(): void;
}

/** Corners of the label on the canister (left and right, bottom and top) and how far it bulges */
const LABELS = {
  front: { x: [-0.0608, 0.0602], y: [0.0373, 0.1882], z: [0.0516, 0.0522, 0.0528], picture: "aqua-front" },
  back: { x: [0.0547, -0.0717], y: [0.0378, 0.1382], z: [-0.0516, -0.0528, -0.0527], picture: "aqua-back" },
};
const LEVEL = 0.205;

/**
 * Cuts off what is above a height. three.js can do that with `clippingPlanes`, but then it makes the shader only when
 * the thing is drawn for the first time, and the page stands still for it.
 */
function cutAbove(height: IUniform<number>, material: Material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uHeight = height;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vHeight;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n  vHeight = (modelMatrix * vec4(transformed, 1.0)).y;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vHeight;\nuniform float uHeight;")
      .replace("#include <clipping_planes_fragment>", "if (vHeight > uHeight) discard;");
  };
  return material;
}

async function canister(): Promise<Product> {
  const [body, cap, front, back] = await Promise.all([part("canister", "litre"), part("canister", "cap"), picture("aqua-front", "color", false), picture("aqua-back", "color", false)]);
  const inner = new Group();
  const surface = { value: 0 };

  // The water: the canister once more, a little smaller, cut off at the surface
  const water = body.geometry.clone();
  const p = water.attributes.position as BufferAttribute;
  const n = water.attributes.normal as BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) - n.getX(i) * 0.0035, Math.max(0.004, p.getY(i) - n.getY(i) * 0.0035), p.getZ(i) - n.getZ(i) * 0.0035);
  const inside = new Mesh(water, cutAbove(surface, new MeshStandardMaterial({ color: "#1f8fd6", roughness: 0.05, transparent: true, opacity: 0.62, side: FrontSide })));
  const top = new Mesh(water, cutAbove(surface, new MeshBasicMaterial({ color: "#7fd3ee", side: BackSide })));
  top.renderOrder = 1;
  inside.renderOrder = 2;

  const shell = new MeshStandardMaterial({ color: "#3aa0ea", roughness: 0.16, transparent: true, side: DoubleSide, envMapIntensity: 1.25, depthWrite: false });
  // Clear plastic: one sees through its middle, its edges are darker
  shell.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      "float edge = 1.0 - abs(dot(normal, normalize(vViewPosition)));\n  diffuseColor.a = clamp(0.2 + 0.62 * edge * edge + dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(0.45)), 0.0, 0.94);\n  #include <opaque_fragment>",
    );
  };
  const hull = new Mesh(body.geometry, shell);
  hull.renderOrder = 3;
  hull.castShadow = true;
  const lid = new Mesh(cap.geometry, new MeshStandardMaterial({ color: "#f4fbff", roughness: 0.38 }));
  inner.add(top, inside, hull, lid);

  for (const [side, map] of [[LABELS.front, front], [LABELS.back, back]] as const) {
    const plane = new PlaneGeometry(1, 1, 8, 8);
    const q = plane.attributes.position as BufferAttribute;
    for (let i = 0; i < q.count; i++) {
      const [u, v] = [q.getX(i) + 0.5, q.getY(i) + 0.5];
      const bulge = 16 * u * (1 - u) * v * (1 - v);
      const flat = lerp(side.z[0], side.z[1], v);
      q.setXYZ(i, lerp(side.x[0], side.x[1], u), lerp(side.y[0], side.y[1], v), flat + (side.z[2] - lerp(side.z[0], side.z[1], 0.5)) * bulge + Math.sign(flat) * 0.0011);
    }
    plane.computeVertexNormals();
    map.anisotropy = 8;
    const label = new Mesh(plane, new MeshStandardMaterial({ map, transparent: true, roughness: 0.42, envMapIntensity: 0.6 }));
    label.renderOrder = 4;
    inner.add(label);
  }
  return finish(inner, new Vector3(0.062, 0.29, 0), () => {
    // The surface stays level, whichever way the canister is held
    surface.value = inner.localToWorld(new Vector3(0, LEVEL, 0)).y;
  });
}

async function fromFile(name: string, mouth: Vector3, soft = 1): Promise<Product> {
  const copy = (await model(name)).clone();
  copy.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = mesh.receiveShadow = true;
    const material = (mesh.material as MeshStandardMaterial).clone();
    material.metalness = 0;
    material.metalnessMap = null;
    material.color = new Color(soft, soft, soft);
    if (material.map) material.map.anisotropy = 8;
    mesh.material = material;
  });
  return finish(copy, mouth, () => {});
}

/** Brings a thing to height 1 */
function finish(thing: Object3D, mouth: Vector3, update: () => void): Product {
  const box = new Box3().setFromObject(thing);
  const scale = 1 / (box.max.y - box.min.y);
  const middle = box.getCenter(new Vector3());
  thing.position.set(-middle.x, -box.min.y, -middle.z).multiplyScalar(scale);
  thing.scale.setScalar(scale);
  const group = new Group();
  group.add(thing);
  return {
    group,
    mouth: mouth.clone().sub(new Vector3(middle.x, box.min.y, middle.z)).multiplyScalar(scale),
    update,
    dispose: () =>
      group.traverse((o) => {
        if ((o as Mesh).isMesh) ((o as Mesh).material as Material).dispose();
      }),
  };
}

/** Loads the files of all three, so that whatever is found in a chest can come out at once */
export function preloadProducts() {
  const files = [model("canister"), model("bag"), model("bottle"), picture("aqua-front", "color", false), picture("aqua-back", "color", false)];
  files.forEach((file) => void file.catch(() => {})); // no connection: they are loaded when they are needed
}

export const makeProduct = (kind: Supply): Promise<Product> =>
  kind === "water" ? canister() : kind === "food" ? fromFile("bag", new Vector3(0, 0.7, 0), 0.92) : fromFile("bottle", new Vector3(0, 0.229, 0), 0.95);
