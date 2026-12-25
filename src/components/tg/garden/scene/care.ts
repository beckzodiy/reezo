// Watering, feeding and curing: the product flies to the tree, tilts, and its contents reach the soil or the leaves
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DodecahedronGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Points,
  PointsMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three";
import type { Supply } from "@/lib/garden";
import { groundAt } from "./island";
import { clamp, lerp, random, smooth } from "./math";
import { makeProduct, type Product } from "./products";
import { pointSize, softSpot } from "./sprites";

export interface CarePlace {
  crown: Vector3;
  height: number;
  spread: number;
}

/** What the garden does while the contents arrive */
export interface CareEffect {
  pour(amount: number): void;
  refresh(amount: number): void;
}

const GRAVITY = 5.2;
/** Seconds: flying in, tilting, pouring, flying away */
const TIMES = { come: 0.75, tilt: 0.45, flow: 2.5, leave: 0.7 };

export class Care {
  readonly group = new Group();
  private t = 0;
  private product: Product;
  private grains: InstancedMesh;
  private at: { p: Vector3; v: Vector3; age: number; on: boolean; size: number }[];
  private stream?: Mesh<BufferGeometry, MeshStandardMaterial>;
  private mist?: Points<BufferGeometry, PointsMaterial>;
  private rnd = random(5);
  private due = 0;
  private hold: Vector3;
  private side: number;
  done = false;

  private constructor(
    private kind: Supply,
    product: Product,
    private place: CarePlace,
    /** The way the camera looks from, so that the hand of the gardener is seen */
    private yaw: number,
    private effect: CareEffect,
  ) {
    this.product = product;
    const water = kind === "water";
    const size = kind === "food" ? 0.95 : kind === "water" ? 0.85 : 0.72;
    product.group.scale.setScalar(size);
    this.side = -1;
    this.hold = new Vector3(-1.05, water ? 1.3 : kind === "food" ? 1.25 : clamp(place.crown.y, 0.9, 2.4), 1.25);
    const count = water ? 110 : kind === "food" ? 130 : 0;
    this.grains = new InstancedMesh(
      water ? new SphereGeometry(1, 7, 5) : new DodecahedronGeometry(1, 0),
      water ? new MeshStandardMaterial({ color: "#8fd0f0", roughness: 0.03, transparent: true, opacity: 0.66, envMapIntensity: 1.3 }) : new MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 }),
      Math.max(1, count),
    );
    this.grains.frustumCulled = false;
    this.grains.castShadow = kind === "food";
    this.at = Array.from({ length: count }, () => ({ p: new Vector3(), v: new Vector3(), age: 9, on: false, size: water ? 0.007 + this.rnd() * 0.009 : 0.011 + this.rnd() * 0.013 }));
    if (kind === "food") {
      const tones = ["#4a3522", "#6b8a3a", "#7a5a35", "#8fa84e"].map((c) => new Color(c));
      this.at.forEach((_, i) => this.grains.setColorAt(i, tones[i % 4]));
    }
    const none = new Matrix4().makeScale(0, 0, 0);
    this.at.forEach((_, i) => this.grains.setMatrixAt(i, none));
    if (!count) this.grains.visible = false;
    this.group.add(product.group, this.grains);

    if (water) {
      const geometry = new BufferGeometry();
      const index: number[] = [];
      for (let i = 0; i < 15; i++) for (let j = 0; j < 6; j++) index.push(i * 7 + j, i * 7 + j + 1, i * 7 + j + 7, i * 7 + j + 1, i * 7 + j + 8, i * 7 + j + 7);
      geometry.setAttribute("position", new BufferAttribute(new Float32Array(16 * 7 * 3), 3));
      geometry.setAttribute("normal", new BufferAttribute(new Float32Array(16 * 7 * 3), 3));
      geometry.setIndex(index);
      this.stream = new Mesh(geometry, new MeshStandardMaterial({ color: "#7cc6ec", roughness: 0.02, transparent: true, opacity: 0.72, envMapIntensity: 1.5 }));
      this.stream.frustumCulled = false;
      this.stream.visible = false;
      this.group.add(this.stream);
    }
    if (kind === "medicine") {
      const n = 150;
      const geometry = new BufferGeometry();
      geometry.setAttribute("position", new BufferAttribute(new Float32Array(n * 3).fill(-99), 3));
      this.at = Array.from({ length: n }, () => ({ p: new Vector3(0, -99, 0), v: new Vector3(), age: 9, on: false, size: 1 }));
      this.mist = new Points(geometry, new PointsMaterial({ map: softSpot(), color: "#f2fff6", size: pointSize(0.34), transparent: true, opacity: 0.34, depthWrite: false }));
      this.mist.frustumCulled = false;
      this.group.add(this.mist);
    }
    this.update(0);
  }

  static async start(kind: Supply, place: CarePlace, yaw: number, effect: CareEffect) {
    return new Care(kind, await makeProduct(kind), place, yaw, effect);
  }

  /** Seconds until the contents reach the tree */
  static readonly reach = TIMES.come + TIMES.tilt + 0.5;
  /** Seconds until it begins to tilt */
  static readonly tilts = TIMES.come;

  /** Turns a point that was meant for the usual view to where the camera is now */
  private seen(p: Vector3) {
    return p.applyAxisAngle(new Vector3(0, 1, 0), this.yaw);
  }

  update(dt: number) {
    this.t += dt;
    const { come, tilt, flow, leave } = TIMES;
    const { group, mouth } = this.product;
    const t = this.t;
    const into = smooth(0, come, t);
    const away = smooth(come + tilt * 2 + flow, come + tilt * 2 + flow + leave, t);
    const lean = smooth(come * 0.8, come + tilt, t) * (1 - smooth(come + tilt + flow, come + tilt * 2 + flow, t));
    const flowing = t > come + tilt * 0.8 && t < come + tilt + flow;

    // Where it is held; the bottle goes up and down beside the crown while it sprays
    const p = this.hold.clone();
    if (this.kind === "medicine") {
      const swing = Math.sin(smooth(come, come + tilt + flow, t) * Math.PI * 2);
      p.set(-(this.place.spread * 0.6 + 0.62), this.hold.y + swing * Math.min(0.5, this.place.height * 0.16), this.place.spread * 0.7 + 0.35);
    }
    p.x += this.side * ((1 - into) * 2.4 + away * 2.6);
    p.y += (1 - into) * 0.5 + away * 1.1 + Math.sin(t * 3) * 0.012;
    group.position.copy(this.seen(p));
    const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), this.yaw + 0.35);
    const over = this.kind === "water" ? -1.75 : this.kind === "food" ? -2.05 : -1.15;
    turn.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), over * lean * (1 + (this.kind === "food" ? Math.sin(t * 16) * 0.035 : 0))));
    group.quaternion.copy(turn);
    // It is held at its middle
    group.position.sub(new Vector3(0, group.scale.y * 0.5, 0).applyQuaternion(turn));
    group.updateMatrixWorld(true);
    this.product.update();
    // The contents live in the space of the island, like the product
    const from = mouth.clone().multiplyScalar(group.scale.x).applyQuaternion(turn).add(group.position);
    if (this.kind === "medicine") this.spray(dt, from, flowing);
    else this.fall(dt, from, flowing);
    if (flowing) {
      const share = dt / flow;
      if (this.kind === "water") this.effect.pour(share * 1.25);
      this.effect.refresh(share * (this.kind === "food" ? 0.7 : 1.1));
    }
    if (t > come + tilt * 2 + flow + leave + 1.2) this.done = true;
  }

  private fall(dt: number, from: Vector3, flowing: boolean) {
    const water = this.kind === "water";
    // Thrown so that it lands beside the trunk
    const goal = this.seen(new Vector3(-0.26, 0, 0.36));
    const drop = from.y - groundAt(goal.x, goal.z);
    const time = Math.sqrt((2 * Math.max(0.1, drop)) / GRAVITY);
    const speed = goal.clone().sub(from).setY(0).divideScalar(time);
    if (flowing) this.due += dt * (water ? 62 : 58);
    const m = new Matrix4();
    const q = new Quaternion();
    const up = new Vector3(0, 1, 0);
    this.at.forEach((g, i) => {
      if (!g.on && this.due >= 1 && g.age > (water ? 0.6 : 3)) {
        this.due -= 1;
        g.on = true;
        g.age = 0;
        const wide = water ? 0.05 : 0.2;
        g.p.copy(from).add(new Vector3((this.rnd() - 0.5) * wide, (this.rnd() - 0.5) * 0.04, (this.rnd() - 0.5) * wide));
        g.v.copy(speed).multiplyScalar(0.85 + this.rnd() * 0.3).add(new Vector3((this.rnd() - 0.5) * (water ? 0.28 : 0.42), this.rnd() * 0.1, (this.rnd() - 0.5) * (water ? 0.28 : 0.42)));
      }
      g.age += dt;
      let s = 0;
      let long = 1;
      if (g.on) {
        g.v.y -= GRAVITY * dt;
        g.p.addScaledVector(g.v, dt);
        s = g.size;
        long = water ? 1 + Math.min(1.8, g.v.length() * 0.45) : 1;
        const floor = groundAt(g.p.x, g.p.z);
        if (g.p.y < floor + 0.01) {
          if (water && g.v.y < -1.2) {
            // It splashes once, then the soil drinks it
            g.v.set((this.rnd() - 0.5) * 1.1, 0.75 + this.rnd() * 0.6, (this.rnd() - 0.5) * 1.1);
            g.p.y = floor + 0.012;
            g.size *= 0.8;
          } else {
            g.on = false;
            g.age = 0;
            g.p.y = floor + (water ? -1 : 0.006);
            if (water) g.size = 0.007 + this.rnd() * 0.009;
          }
        }
      } else if (!water && g.age < 3 && g.p.y > -5 && this.t > 1) s = g.size * (1 - smooth(1.6, 3, g.age));
      q.setFromUnitVectors(up, g.on && g.v.lengthSq() > 0.01 ? new Vector3().copy(g.v).normalize() : up);
      m.compose(g.p, q, new Vector3(s, s * long, s));
      this.grains.setMatrixAt(i, m);
    });
    this.grains.instanceMatrix.needsUpdate = true;

    if (!this.stream) return;
    // The stream itself: a bent rod of water that ends in the soil
    this.stream.visible = flowing;
    if (!flowing) return;
    const position = this.stream.geometry.attributes.position as BufferAttribute;
    const normal = this.stream.geometry.attributes.normal as BufferAttribute;
    const grown = Math.min(1, (this.t - TIMES.come - TIMES.tilt * 0.8) / time);
    const way = new Vector3();
    const x = new Vector3();
    const z = new Vector3();
    const p = new Vector3();
    const n = new Vector3();
    for (let i = 0; i < 16; i++) {
      const s = (i / 15) * time * grown;
      p.copy(from).addScaledVector(speed, s);
      p.y -= 0.5 * GRAVITY * s * s;
      way.copy(speed).setY(-GRAVITY * s - 0.001).normalize();
      x.crossVectors(way, new Vector3(0, 0, 1)).normalize();
      z.crossVectors(way, x);
      const wide = lerp(0.034, 0.02, i / 15) * (1 + 0.22 * Math.sin(i * 1.7 - this.t * 26));
      for (let j = 0; j < 7; j++) {
        const a = (j / 6) * Math.PI * 2;
        n.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(z, Math.sin(a));
        normal.setXYZ(i * 7 + j, n.x, n.y, n.z);
        position.setXYZ(i * 7 + j, p.x + n.x * wide, p.y + n.y * wide, p.z + n.z * wide);
      }
    }
    position.needsUpdate = normal.needsUpdate = true;
  }

  private spray(dt: number, from: Vector3, flowing: boolean) {
    const { crown, spread } = this.place;
    const position = this.mist!.geometry.attributes.position as BufferAttribute;
    if (flowing) this.due += dt * 70;
    this.at.forEach((g, i) => {
      if (this.due >= 1 && g.age > 1.5) {
        this.due -= 1;
        g.age = 0;
        g.p.copy(from);
        // Towards the leaves that the gardener sees
        const goal = this.seen(new Vector3((this.rnd() - 0.35) * spread * 1.5, (this.rnd() - 0.4) * spread * 1.1, spread * (0.75 + this.rnd() * 0.5))).add(crown);
        g.v.copy(goal).sub(from).multiplyScalar(1.6);
      }
      g.age += dt;
      g.v.multiplyScalar(Math.exp(-dt * 1.5));
      g.p.addScaledVector(g.v, dt);
      g.p.y -= dt * 0.08;
      if (g.age > 1.5) g.p.y = -99;
      position.setXYZ(i, g.p.x, g.p.y, g.p.z);
    });
    position.needsUpdate = true;
    this.mist!.material.opacity = 0.34 * (1 - smooth(TIMES.come + TIMES.tilt + TIMES.flow, TIMES.come + TIMES.tilt + TIMES.flow + 1.4, this.t));
  }

  dispose() {
    this.product.dispose();
    this.grains.geometry.dispose();
    (this.grains.material as MeshStandardMaterial).dispose();
    this.stream?.geometry.dispose();
    this.stream?.material.dispose();
    this.mist?.geometry.dispose();
    this.mist?.material.dispose();
  }
}
