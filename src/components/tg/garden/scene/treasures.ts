// Things that shine: coins, a cup, a heart, the badge of Premium and the gift box it comes in.
// They are made of simple shapes, so there are no files to load except the face of the coin.
import {
  CapsuleGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Texture,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** `own` is light of its own, so that a color stays bright in the shade */
const skin = (color: string, roughness = 0.35, metalness = 0, own = 0) =>
  new MeshStandardMaterial({ color, roughness, metalness, emissive: color, emissiveIntensity: own });
const gold = () => skin("#ffb71f", 0.22, 0.78, 0.2);

function add(group: Group, geometry: BufferGeometry, material: MeshStandardMaterial, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

/** A thick shape with a round edge. Its middle lies at the origin. */
function plate(shape: Shape, depth: number, bevel: number, steps = 4) {
  const geometry = new ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: steps, curveSegments: 20 });
  return toCreasedNormals(geometry.translate(0, 0, -depth / 2), 0.75);
}

/** A closed shape around the origin. `radius` tells how far its edge is at every angle, 0 being the top. */
function around(count: number, radius: (angle: number) => number) {
  const points = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return new Vector2(Math.sin(a) * radius(a), Math.cos(a) * radius(a));
  });
  return new Shape(points);
}

const star = (size: number) => around(10, (a) => (Math.round((a / Math.PI) * 5) % 2 ? size * 0.46 : size));

/** A gold coin with a raised rim, which looks the same from both sides */
export function makeCoin(face: Texture, radius: number) {
  const half = [[0, 0.1], [0.83, 0.1], [0.86, 0.1], [0.9, 0.16], [0.97, 0.16], [1, 0.1]];
  const profile = [...half.map(([r, y]) => [r, -y]), ...half.reverse()].map(([r, y]) => new Vector2(r * radius, y * radius));
  const geometry = new LatheGeometry(profile, 48).rotateX(Math.PI / 2);
  const { position: p, uv } = geometry.attributes;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + (p.getX(i) / radius) * (p.getZ(i) < 0 ? -0.488 : 0.488), 0.5 + (p.getY(i) / radius) * 0.488);
  return new Mesh(geometry, new MeshStandardMaterial({ map: face, metalness: 0.82, roughness: 0.32 }));
}

/** One big coin with a ring of small ones around it */
export function makeCoins(face: Texture) {
  const group = new Group();
  const big = makeCoin(face, 0.72);
  const ring = Array.from({ length: 7 }, (_, i) => makeCoin(face, 0.19 + (i % 3) * 0.035));
  group.add(big, ...ring);
  const update = (time: number, open: number) => {
    big.rotation.y = time * 1.3;
    ring.forEach((coin, i) => {
      const a = time * 0.75 + (i / ring.length) * Math.PI * 2;
      coin.position.set(Math.cos(a) * 1.32 * open, Math.sin(a * 2 + i) * 0.2 + Math.cos(a) * 0.3 * open, Math.sin(a) * 0.7 * open);
      coin.rotation.set(0.25, time * 2.2 + i, 0);
    });
  };
  return { group, update };
}

/** The golden seal with the check mark */
export function makeBadge() {
  const group = new Group();
  const metal = gold();
  const white = skin("#ffffff", 0.3);
  // Eight round lobes
  const lobe = (a: number) => {
    const off = ((a + Math.PI / 8) % (Math.PI / 4)) - Math.PI / 8;
    return 0.66 * Math.cos(off) + Math.sqrt(0.36 ** 2 - (0.66 * Math.sin(off)) ** 2);
  };
  add(group, plate(around(160, lobe), 0.12, 0.085, 6), metal);
  const middle = new CylinderGeometry(0.66, 0.66, 0.34, 56).rotateX(Math.PI / 2);
  add(group, middle, skin("#ff9c0a", 0.3, 0.25, 0.3));
  const [bend, ends] = [new Vector2(-0.1, -0.23), [new Vector2(-0.36, 0.03), new Vector2(0.37, 0.27)]];
  for (const side of [1, -1]) {
    add(group, new TorusGeometry(0.665, 0.045, 10, 56), metal, 0, 0, side * 0.165);
    for (const end of ends) {
      const way = end.clone().sub(bend);
      const stroke = add(group, new CapsuleGeometry(0.085, way.length(), 6, 14), white, (bend.x + end.x) / 2, (bend.y + end.y) / 2, 0);
      stroke.rotation.z = Math.atan2(way.y, way.x) - Math.PI / 2;
      // Mirrored on the back, so that it can be read from there too
      stroke.position.multiply(new Vector3(side, 1, 1)).setZ(side * 0.19);
      stroke.rotation.z *= side;
    }
  }
  return group;
}

/** A red heart that never runs out */
export function makeHeart() {
  const group = new Group();
  const shape = new Shape()
    .moveTo(0, -0.86)
    .bezierCurveTo(-0.5, -0.46, -1.02, -0.06, -0.98, 0.38)
    .bezierCurveTo(-0.94, 0.8, -0.28, 0.96, 0, 0.48)
    .bezierCurveTo(0.28, 0.96, 0.94, 0.8, 0.98, 0.38)
    .bezierCurveTo(1.02, -0.06, 0.5, -0.46, 0, -0.86);
  add(group, plate(shape, 0.1, 0.24, 9), skin("#ff3340", 0.2, 0, 0.16));
  const loop = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const k = 0.5 / (1 + Math.sin(a) ** 2);
    return new Vector3(Math.cos(a) * k, Math.sin(a) * Math.cos(a) * k * 1.25, 0);
  });
  const white = skin("#ffffff", 0.3);
  for (const side of [1, -1]) add(group, new TubeGeometry(new CatmullRomCurve3(loop, true), 90, 0.062, 10, true), white, 0, 0.1, side * 0.3);
  return group;
}

/** A golden cup on a dark foot */
export function makeCup() {
  const group = new Group();
  const metal = gold();
  const lathe = (points: [number, number][]) => new LatheGeometry(points.map(([x, y]) => new Vector2(x, y - 0.8)), 56);
  add(group, lathe([[0, 0], [0.46, 0], [0.48, 0.03], [0.48, 0.17], [0.46, 0.2], [0, 0.2]]), skin("#37474f", 0.4));
  add(
    group,
    lathe([
      [0.4, 0.2], [0.39, 0.25], [0.2, 0.31], [0.1, 0.42], [0.09, 0.52], [0.16, 0.57], [0.16, 0.62], [0.12, 0.66], [0.24, 0.7], [0.43, 0.83], [0.54, 1.04],
      [0.6, 1.3], [0.62, 1.5], [0.66, 1.54], [0.65, 1.6], [0.59, 1.59], [0.56, 1.45], [0.53, 1.24], [0.44, 0.98], [0.22, 0.82], [0, 0.8],
    ]),
    metal,
  );
  const curve = new CatmullRomCurve3([[0.58, 0.62], [0.82, 0.66], [0.97, 0.46], [0.86, 0.16], [0.6, 0.04], [0.42, 0.06]].map(([x, y]) => new Vector3(x, y, 0)));
  const handle = new TubeGeometry(curve, 40, 0.052, 10);
  add(group, handle, metal);
  add(group, handle, metal).rotation.y = Math.PI;
  for (const side of [1, -1]) {
    const mark = add(group, plate(star(0.27), 0.05, 0.035, 3), skin("#fff3cf", 0.3), 0, 0.42, side * 0.58);
    mark.rotation.x = side * 0.2;
  }
  return group;
}

/** Height of the box without its lid */
export const BOX = 0.7;

/** A red box with a golden ribbon. Its bottom lies at the origin, and the lid can move on its own. */
export function makeGift() {
  const group = new Group();
  const lid = new Group();
  const [red, ribbon] = [skin("#ec3b43", 0.45), skin("#ffc53a", 0.3, 0.35)];
  const deep = skin("#ffcf5a", 1, 0, 1);
  add(group, new RoundedBoxGeometry(1, BOX, 1, 3, 0.035), red, 0, BOX / 2);
  add(group, new RoundedBoxGeometry(1.012, BOX, 0.2, 2, 0.02), ribbon, 0, BOX / 2);
  add(group, new RoundedBoxGeometry(0.2, BOX, 1.012, 2, 0.02), ribbon, 0, BOX / 2);
  add(group, new RoundedBoxGeometry(0.9, 0.02, 0.9, 1, 0.005), deep, 0, BOX);
  add(lid, new RoundedBoxGeometry(1.1, 0.22, 1.1, 3, 0.04), red, 0, 0.11);
  add(lid, new RoundedBoxGeometry(1.112, 0.23, 0.2, 2, 0.02), ribbon, 0, 0.112);
  add(lid, new RoundedBoxGeometry(0.2, 0.23, 1.112, 2, 0.02), ribbon, 0, 0.112);
  for (const side of [1, -1]) {
    const loop = add(lid, new TorusGeometry(0.17, 0.055, 10, 26), ribbon, side * 0.2, 0.36, 0);
    loop.scale.set(1.25, 0.82, 1.7);
    loop.rotation.set(0, side * 0.35, side * 0.5);
    const tail = add(lid, new RoundedBoxGeometry(0.34, 0.03, 0.13, 2, 0.012), ribbon, side * 0.2, 0.25, 0.2);
    tail.rotation.set(0.2, side * -0.7, side * -0.12);
  }
  add(lid, new SphereGeometry(0.1, 16, 12), ribbon, 0, 0.3).scale.set(1, 0.85, 1.1);
  lid.position.y = BOX;
  group.add(lid);
  group.traverse((o) => (o.castShadow = o.receiveShadow = true));
  return { group, lid };
}

/** Frees everything that a group is made of, but not the pictures: they are shared */
export const free = (group: Group) =>
  group.traverse((o) => {
    const { geometry, material } = o as Partial<Mesh<BufferGeometry, Material>>;
    geometry?.dispose();
    material?.dispose();
  });
