// What moves around the tree: bees on the flowers, birds far away, falling leaves, and flies on rotten fruit
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
  type PerspectiveCamera,
} from "three";
import type { Species } from "@/lib/garden";
import { groundAt } from "./island";
import { clamp, lerp, noise, smooth } from "./math";
import { pointSize, softSpot } from "./sprites";
import type { Level } from "./stage";

export interface Mood {
  flowers: Vector3[];
  bloom: number;
  health: number;
  crown: Vector3;
  spread: number;
  /** How rotten the fruits are */
  rotten: number;
  camera: PerspectiveCamera;
}

const rnd = Math.random;
const between = (a: number, b: number) => a + (b - a) * rnd();

/** A ball with colours that depend on the place along its body */
function ball(sx: number, sy: number, sz: number, at: number, color: (z: number) => string) {
  const g = new SphereGeometry(1, 10, 8);
  const p = g.attributes.position as BufferAttribute;
  const colors = new Float32Array(p.count * 3);
  const c = new Color();
  for (let i = 0; i < p.count; i++) {
    c.set(color(p.getZ(i))).toArray(colors, i * 3);
    p.setXYZ(i, p.getX(i) * sx, p.getY(i) * sy, p.getZ(i) * sz + at);
  }
  g.setAttribute("color", new BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

class Bee {
  readonly body = new Group();
  private wings: Mesh[] = [];
  private speed = new Vector3();
  private goal = new Vector3();
  private state: "away" | "fly" | "rest" = "away";
  private wait: number;
  private visits = 0;
  private flower = new Vector3();
  private seed = rnd() * 100;

  constructor(parts: { mesh: BufferGeometry[]; skin: MeshStandardMaterial; wing: BufferGeometry; glass: MeshBasicMaterial }, first: number) {
    this.wait = first;
    parts.mesh.forEach((g) => this.body.add(new Mesh(g, parts.skin)));
    for (const side of [-1, 1]) {
      const wing = new Mesh(parts.wing, parts.glass);
      wing.position.set(side * 0.006, 0.018, 0.004);
      wing.scale.x = side;
      this.body.add(wing);
      this.wings.push(wing);
    }
    // A little bigger than life: the tree is a small one too
    this.body.scale.setScalar(1.5);
    this.body.visible = false;
  }

  update(dt: number, time: number, mood: Mood) {
    const { body } = this;
    const welcome = mood.bloom > 0.35 && mood.health > 0.6 && mood.flowers.length > 0;
    this.wait -= dt;
    if (this.state === "away") {
      if (this.wait > 0 || !welcome) return;
      const a = rnd() * 6.28;
      body.position.set(Math.cos(a) * 4.6, mood.crown.y + between(0.4, 1.6), Math.sin(a) * 4.6);
      body.visible = true;
      this.visits = Math.round(between(2, 4));
      this.choose(mood);
    }
    if (this.state === "rest") {
      body.position.copy(this.flower);
      body.position.y += 0.03;
      body.rotation.y += Math.sin(time * 1.7 + this.seed) * dt * 0.7;
      this.flap(0.25 + 0.1 * Math.sin(time * 3));
      if (this.wait > 0 && welcome) return;
      if (--this.visits > 0 && welcome) this.choose(mood);
      else {
        const a = rnd() * 6.28;
        this.goal.set(Math.cos(a) * 5.5, mood.crown.y + 1.5, Math.sin(a) * 5.5);
        this.visits = -1;
        this.state = "fly";
      }
      return;
    }
    // Flies to its goal in small bows
    const way = this.goal.clone().sub(body.position);
    const far = way.length();
    way.normalize().multiplyScalar(Math.min(1.25, 0.18 + far * 1.1));
    way.x += noise(time * 1.6, this.seed) * 0.8 * clamp(far);
    way.y += noise(time * 1.9, this.seed + 9) * 0.7 * clamp(far);
    way.z += noise(time * 1.5, this.seed + 19) * 0.8 * clamp(far);
    this.speed.lerp(way, 1 - Math.exp(-dt * 3.2));
    body.position.addScaledVector(this.speed, dt);
    body.rotation.y = Math.atan2(this.speed.x, this.speed.z);
    this.flap(Math.sin(time * 95 + this.seed) * 0.9);
    if (far > 0.05) return;
    if (this.visits < 0) {
      this.state = "away";
      this.wait = between(6, 16);
      body.visible = false;
    } else {
      this.state = "rest";
      this.wait = between(1.8, 4);
    }
  }

  private choose(mood: Mood) {
    // One of the nearer flowers, so that it moves from one to the next
    const near = [...mood.flowers].sort((a, b) => a.distanceToSquared(this.body.position) - b.distanceToSquared(this.body.position));
    this.flower = near[Math.floor(between(this.visits > 2 ? 0 : 1, Math.min(near.length, 9)))] ?? near[0];
    this.goal.copy(this.flower);
    this.goal.y += 0.032;
    this.state = "fly";
  }

  private flap(angle: number) {
    this.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.35 + angle * 0.75)));
  }
}

/** Small dark birds that cross the sky far behind the island */
class Birds {
  readonly group = new Group();
  private birds: { body: Group; wings: Mesh[]; off: Vector3; beat: number }[] = [];
  private from = new Vector3();
  private way = new Vector3();
  private t = -between(5, 12);
  private long = 11;
  private material = new MeshBasicMaterial({ color: "#3a4a55", side: DoubleSide, transparent: true, opacity: 0.8 });

  constructor(count: number) {
    const wing = new BufferGeometry();
    wing.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0.09, 0, 0, -0.09, 0.27, 0.05, 0.07, 0.25, 0.05, -0.07, 0.56, 0, -0.08]), 3));
    wing.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
    const trunk = new SphereGeometry(1, 6, 5).scale(0.05, 0.045, 0.2);
    for (let i = 0; i < count; i++) {
      const body = new Group();
      body.add(new Mesh(trunk, this.material));
      const wings = [1, -1].map((s) => {
        const w = new Mesh(wing, this.material);
        w.scale.x = s;
        body.add(w);
        return w;
      });
      body.scale.setScalar(0.62);
      this.birds.push({ body, wings, off: new Vector3(-i * 0.9, i * 0.35 * (i % 2 ? 1 : -1), i * 0.8), beat: rnd() * 9 });
      this.group.add(body);
    }
    this.group.visible = false;
  }

  update(dt: number, time: number, camera: PerspectiveCamera) {
    this.t += dt;
    if (this.t < 0) return;
    if (!this.group.visible) {
      // Across the view, wherever the camera is now
      const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
      const deep = new Vector3().crossVectors(new Vector3(0, 1, 0), right).multiplyScalar(-1).normalize();
      if (deep.dot(camera.position) > 0) deep.negate();
      const s = rnd() < 0.5 ? -1 : 1;
      const middle = deep.multiplyScalar(9).setY(between(3.4, 5.4));
      this.from.copy(middle).addScaledVector(right, -s * 8.5);
      this.way.copy(right).multiplyScalar(s * 17).setY(between(-0.6, 1.2));
      this.long = between(9, 13);
      this.group.visible = true;
      this.group.rotation.y = 0;
    }
    const t = this.t / this.long;
    const turn = Math.atan2(this.way.x, this.way.z);
    this.birds.forEach((b) => {
      const off = b.off.clone().applyAxisAngle(new Vector3(0, 1, 0), turn);
      b.body.position.copy(this.from).addScaledVector(this.way, t).add(off);
      b.body.position.y += Math.sin(time * 0.9 + b.beat) * 0.14;
      b.body.rotation.y = turn;
      // A few beats, then it glides
      const beat = Math.sin(time * 9 + b.beat) * smooth(-0.3, 0.3, Math.sin(time * 0.9 + b.beat)) * 0.75 + 0.12;
      b.wings[0].rotation.z = beat;
      b.wings[1].rotation.z = -beat;
    });
    if (t < 1) return;
    this.group.visible = false;
    this.t = -between(16, 34);
  }
}

const LEAF_COLORS: Partial<Record<Species, string>> = { cherry: "#4f7a2a", pomegranate: "#6b8a34", apricot: "#7a9636", peach: "#7d9a3a", lemon: "#6f9a2c", mandarin: "#3f6f2a", sunflower: "#6a8d3a" };

export class Life {
  readonly group = new Group();
  private bees: Bee[];
  private birds: Birds;
  private falling: InstancedMesh<PlaneGeometry, MeshLambertMaterial>;
  private leaf: { p: Vector3; spin: Vector3; age: number; long: number; size: number }[] = [];
  private next = 0;
  private due = 2;
  private dust: Points<BufferGeometry, PointsMaterial>;
  private flies: Points<BufferGeometry, PointsMaterial>;
  private motes: Vector3[];

  constructor(level: Level) {
    const skin = new MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
    const mesh = [
      ball(0.0165, 0.0155, 0.018, 0.012, () => "#8a5a14"),
      ball(0.0165, 0.0155, 0.029, -0.026, (z) => (Math.floor((z + 1) * 3.1) % 2 ? "#e2a014" : "#22180c")),
      ball(0.0105, 0.0105, 0.0095, 0.034, () => "#1c140c"),
    ];
    const wing = new PlaneGeometry(0.052, 0.022).rotateX(-Math.PI / 2).translate(0.028, 0, -0.006);
    const glass = new MeshBasicMaterial({ color: "#f4fbff", transparent: true, opacity: 0.42, side: DoubleSide, depthWrite: false });
    this.bees = Array.from({ length: level ? 3 : 2 }, (_, i) => new Bee({ mesh, skin, wing, glass }, 1.5 + i * between(3, 7)));
    this.birds = new Birds(level ? 3 : 2);
    this.falling = new InstancedMesh(new PlaneGeometry(1, 0.55, 2, 1), new MeshLambertMaterial({ color: "#ffffff", side: DoubleSide }), 34);
    const bent = this.falling.geometry.attributes.position as BufferAttribute;
    for (let i = 0; i < bent.count; i++) {
      const x = bent.getX(i);
      bent.setXYZ(i, x, bent.getY(i) * (Math.abs(x) > 0.4 ? 0.12 : 1), Math.abs(x) * 0.25);
    }
    this.falling.geometry.computeVertexNormals();
    this.falling.frustumCulled = false;
    for (let i = 0; i < 34; i++) {
      this.leaf.push({ p: new Vector3(0, -99, 0), spin: new Vector3(), age: 99, long: 1, size: 0 });
      this.falling.setColorAt(i, new Color("#8a9a3a"));
    }
    this.motes = Array.from({ length: level ? 22 : 12 }, () => new Vector3(between(-2, 2), between(0.2, 3.4), between(-2, 2)));
    const cloud = (n: number, color: string, size: number, opacity: number) => {
      const g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3).fill(-99), 3));
      const points = new Points(g, new PointsMaterial({ map: softSpot(), color, size: pointSize(size), transparent: true, opacity, depthWrite: false }));
      points.frustumCulled = false;
      return points;
    };
    this.dust = cloud(this.motes.length, "#fff6d8", 0.035, 0.5);
    this.flies = cloud(7, "#14100c", 0.036, 0.95);
    this.group.add(this.birds.group, this.falling, this.dust, this.flies, ...this.bees.map((b) => b.body));
  }

  /** Many leaves fall at once, when a tree makes room for another one */
  leaves(crown: Vector3, spread: number, species: Species) {
    for (let i = 0; i < 30; i++) this.drop(crown, spread, LEAF_COLORS[species] ?? "#5f8a30", between(0, 0.7));
  }

  private drop(crown: Vector3, spread: number, color: string, late = 0, size = between(0.1, 0.15)) {
    const l = this.leaf[this.next];
    const a = rnd() * 6.28;
    const r = Math.sqrt(rnd()) * spread * 0.85;
    l.p.set(crown.x + Math.cos(a) * r, crown.y + between(-0.4, 0.9), crown.z + Math.sin(a) * r);
    l.spin.set(between(1, 3), between(1, 3), rnd() * 6);
    l.age = -late;
    l.long = between(3.4, 5);
    l.size = size;
    this.falling.setColorAt(this.next, new Color(color).multiplyScalar(between(0.8, 1.2)));
    if (this.falling.instanceColor) this.falling.instanceColor.needsUpdate = true;
    this.next = (this.next + 1) % this.leaf.length;
  }

  update(dt: number, time: number, mood: Mood) {
    this.bees.forEach((b) => b.update(dt, time, mood));
    this.birds.update(dt, time, mood.camera);

    // A tired tree loses a leaf now and then, one in flower a petal
    this.due -= dt;
    if (this.due < 0) {
      if (mood.health < 0.55) {
        this.drop(mood.crown, mood.spread, mood.health < 0.3 ? "#9a6a2e" : "#c99a2a");
        this.due = lerp(1.2, 3.6, mood.health / 0.55);
      } else if (mood.bloom > 0.5) {
        this.drop(mood.crown, mood.spread, "#ffe3ea", 0, 0.045);
        this.due = between(1.6, 4);
      } else this.due = 2;
    }
    const m = new Matrix4();
    const q = new Quaternion();
    const turn = new Object3D();
    this.leaf.forEach((l, i) => {
      l.age += dt;
      let size = 0;
      if (l.age > 0 && l.age < l.long + 2) {
        const floor = groundAt(l.p.x, l.p.z) + 0.02;
        const over = Math.hypot(l.p.x, l.p.z) < 2;
        if (!over || l.p.y > floor) {
          l.p.y -= dt * (0.62 + 0.2 * Math.sin(l.age * 4 + l.spin.z));
          l.p.x += Math.sin(l.age * 2.4 + l.spin.z) * dt * 0.42 + dt * 0.08;
          l.p.z += Math.cos(l.age * 2 + l.spin.z) * dt * 0.3;
          turn.rotation.set(l.age * l.spin.x, l.age * l.spin.y, Math.sin(l.age * 3) * 0.6);
          l.spin.setZ(l.spin.z);
        } else turn.rotation.set(-Math.PI / 2, 0, l.spin.z);
        size = l.size * smooth(0, 0.2, l.age) * (1 - smooth(l.long + 1, l.long + 2, l.age));
      }
      q.copy(turn.quaternion);
      m.compose(l.p, q, new Vector3(size, size, size));
      this.falling.setMatrixAt(i, m);
    });
    this.falling.instanceMatrix.needsUpdate = true;

    const dust = this.dust.geometry.attributes.position as BufferAttribute;
    this.motes.forEach((d, i) => {
      d.x += (noise(time * 0.12 + i, 3) * 0.12 + 0.03) * dt;
      d.y += noise(time * 0.14 + i, 9) * 0.12 * dt;
      d.z += noise(time * 0.1 + i, 15) * 0.12 * dt;
      if (d.x > 2.3) d.x = -2.3;
      dust.setXYZ(i, d.x, d.y, d.z);
    });
    dust.needsUpdate = true;
    this.dust.material.opacity = 0.42 * smooth(0.4, 0.8, mood.health);

    const show = mood.rotten > 0.45;
    const f = this.flies.geometry.attributes.position as BufferAttribute;
    for (let i = 0; i < f.count; i++) {
      const home = mood.flowers[(i * 7) % Math.max(1, mood.flowers.length)];
      if (!show || !home) f.setXYZ(i, 0, -99, 0);
      else f.setXYZ(i, home.x + noise(time * 2.6, i * 5) * 0.32, home.y + noise(time * 2.9, i * 5 + 2) * 0.26, home.z + noise(time * 2.4, i * 5 + 4) * 0.32);
    }
    f.needsUpdate = true;
  }

  dispose() {
    this.group.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.geometry) return;
      mesh.geometry.dispose();
      (mesh.material as MeshBasicMaterial).dispose();
    });
  }
}
