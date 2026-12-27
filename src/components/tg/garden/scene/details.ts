// Clover, dandelions, stones and roots: small things that make the island look like a real place
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, MeshStandardMaterial, Object3D, Quaternion, TubeGeometry, CatmullRomCurve3, Vector3, Euler } from "three";
import { model, plain } from "./assets";
import { BASKET, cliffAt, groundAt, soilAt } from "./island";
import { random } from "./math";
import { patch, type Shared } from "./shaders";
import { SNOW } from "./snow";
import type { Level } from "./stage";

const RADIUS = 1.86;

/** Many copies of a mesh, placed by `where` */
function many(mesh: Mesh, count: number, where: (i: number) => Matrix4, shared: Shared, soft = true) {
  const from = mesh.material as MeshStandardMaterial;
  const material = soft
    ? new MeshLambertMaterial({ map: from.map, color: new Color(1.7, 1.8, 1.5), alphaTest: from.transparent || from.alphaTest ? 0.4 : 0, side: DoubleSide })
    : patch(new MeshStandardMaterial({ map: from.map, normalMap: from.normalMap, roughness: 0.95, envMapIntensity: 0.3 }), "stone", {
        uniforms: { uSnow: shared.uSnow },
        vertex: "varying float vUp;",
        place: "vUp = normalize(mat3(instanceMatrix) * normal).y;",
        fragment: `varying float vUp;\n${SNOW}`,
        color: "diffuseColor.rgb = snowOn(diffuseColor.rgb, vUp, diffuseColor.g - 0.3, 0.45);",
      });
  const copies = new InstancedMesh(plain(mesh), material, count);
  for (let i = 0; i < count; i++) copies.setMatrixAt(i, where(i));
  copies.castShadow = !soft;
  copies.receiveShadow = true;
  copies.computeBoundingSphere();
  copies.userData.isPlant = soft;
  return copies;
}

export async function makeDetails(level: Level, shared: Shared): Promise<Group> {
  const [sorrel, dandelion, rocks] = await Promise.all([model("sorrel"), model("dandelion"), model("rocks")]);
  const group = new Group();
  const rnd = random(23);
  const meshes = (g: Object3D) => {
    g.updateMatrixWorld(true);
    const list: Mesh[] = [];
    g.traverse((o) => (o as Mesh).isMesh && list.push(o as Mesh));
    return list;
  };
  /** A free place on the grass */
  const spot = (near: number, far: number): [number, number] => {
    for (;;) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(near * near + rnd() * (far * far - near * near));
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      if (soilAt(x, z) < 0.1 && Math.hypot(x - BASKET.x, z - BASKET.z) > 0.62) return [x, z];
    }
  };
  const matrix = (x: number, y: number, z: number, scale: number, turn = rnd() * 6.28, lean = 0) =>
    new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(lean, turn, lean * 0.7)), new Vector3(scale, scale, scale));

  const clover = meshes(sorrel).sort((a, b) => b.geometry.index!.count - a.geometry.index!.count).slice(0, level ? 5 : 3);
  for (const mesh of clover) {
    // The parts of the file stand side by side: bring each one to its own middle
    const center = new Vector3().setFromMatrixPosition(mesh.matrixWorld).setY(0);
    const back = new Matrix4().makeTranslation(-center.x, 0, -center.z);
    group.add(many(mesh, level ? 6 : 4, () => {
      const [x, z] = spot(0.75, RADIUS);
      return matrix(x, groundAt(x, z) - 0.01, z, 3.1 + rnd() * 1.4).multiply(back);
    }, shared));
  }
  for (const mesh of meshes(dandelion)) {
    const center = new Vector3().setFromMatrixPosition(mesh.matrixWorld).setY(0);
    const back = new Matrix4().makeTranslation(-center.x, 0, -center.z);
    group.add(many(mesh, 3, () => {
      const [x, z] = spot(0.9, RADIUS - 0.1);
      return matrix(x, groundAt(x, z) - 0.005, z, 1.7 + rnd() * 0.6).multiply(back);
    }, shared));
  }
  meshes(rocks).forEach((mesh, k) => {
    const center = new Vector3().setFromMatrixPosition(mesh.matrixWorld);
    const back = new Matrix4().makeTranslation(-center.x, -center.y, -center.z);
    group.add(many(mesh, 3, (i) => {
      const [x, z] = spot(1.05, RADIUS);
      const s = (i ? 0.045 : 0.1) * (0.8 + rnd() * 0.5) * (k ? 0.85 : 1);
      return matrix(x, groundAt(x, z) + s * 0.12, z, s, rnd() * 6.28, (rnd() - 0.5) * 0.4).multiply(back);
    }, shared, false));
  });
  group.add(roots(rnd));
  return group;
}

/** Thin roots that hang out of the earth */
function roots(rnd: () => number) {
  const parts: BufferGeometry[] = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + rnd() * 0.5;
    const long = 0.1 + rnd() ** 2 * 0.42;
    const points = Array.from({ length: 6 }, (_, k) => {
      const t = k / 5;
      // It follows the cliff, and its end hangs free
      const b = a + (rnd() - 0.5) * 0.34 * t;
      const [x, y, z] = cliffAt(b, 0.05 + long * t);
      const out = 1 + 0.012 + 0.05 * t * t;
      return new Vector3(x * out, y - 0.12 * t * t * t, z * out);
    });
    parts.push(new TubeGeometry(new CatmullRomCurve3(points), 10, 0.006 + 0.009 * rnd(), 4));
  }
  const total = parts.reduce((n, g) => n + g.attributes.position.count, 0);
  const geometry = new BufferGeometry();
  const position = new Float32Array(total * 3);
  const normal = new Float32Array(total * 3);
  const index: number[] = [];
  let at = 0;
  for (const g of parts) {
    position.set(g.attributes.position.array, at * 3);
    normal.set(g.attributes.normal.array, at * 3);
    index.push(...Array.from(g.index!.array, (n) => n + at));
    at += g.attributes.position.count;
    g.dispose();
  }
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  geometry.setIndex(index);
  return new Mesh(geometry, new MeshLambertMaterial({ color: "#6b4a30" }));
}
