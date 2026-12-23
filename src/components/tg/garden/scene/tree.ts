// One whole plant: wood, leaves, flowers and fruits, and its growth from one moment to another
import { Group, Quaternion, Vector3 } from "three";
import type { Species } from "@/lib/garden";
import { part, picture } from "./assets";
import type { Basket, Pile } from "./basket";
import { Blossoms } from "./blossoms";
import { Foliage } from "./foliage";
import { FRUITS, Fruits, fruitGeometry, type FruitLook, type Skin } from "./fruits";
import { clamp, lerp, random, smooth } from "./math";
import { Plant, type Pose } from "./plant";
import { makeShared, type Shared } from "./shaders";
import { TREES } from "./species";
import type { Level } from "./stage";
import { Heads, SUNFLOWER_LEAF, Sunflowers } from "./sunflower";
import { Wood } from "./wood";

/** Bunches of flowers on the grown tree */
const BUNCHES = 140;

export async function loadSkin(look: FruitLook, species: Species, big = false): Promise<{ model: Awaited<ReturnType<typeof part>>["geometry"] | null; skin: Skin }> {
  if (look.model) {
    const { geometry, material } = await part(big ? `${look.model}-hi` : look.model);
    return { model: geometry, skin: { map: material.map!, normalMap: material.normalMap, roughnessMap: material.roughnessMap } };
  }
  const name = species === "sunflower" ? "skin-seed" : `skin-${species}`;
  const [map, normalMap] = await Promise.all([picture(name), species === "mandarin" ? picture("skin-mandarin-n", "data") : null]);
  return { model: null, skin: { map, normalMap } };
}

interface Fruit {
  chance: number;
  turn: Quaternion;
  /** 0: on the tree, 1: in the basket; between: on its way */
  way: number;
  /** Seconds until it lets go */
  wait: number;
}

const DOWN = new Vector3(0, -1, 0);

export class Tree {
  readonly group = new Group();
  readonly count: number;
  private fruits: Fruit[];
  private from: Pose;
  private to: Pose;
  private now: Pose;
  private step = 1;
  private growing = 2;
  private pile: Pile = { slots: [], scale: 1 };
  private fruit = 0;
  private dirty = true;

  private constructor(
    readonly species: Species,
    readonly shared: Shared,
    private plant: Plant | Sunflowers,
    private wood: Wood,
    private foliage: Foliage,
    private crop: Fruits,
    private blossoms?: Blossoms,
    private heads?: Heads,
  ) {
    const rnd = random(17);
    this.count = crop.count;
    this.fruits = Array.from({ length: crop.count }, () => ({
      chance: rnd(),
      turn: new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), rnd() * 6.28).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (rnd() - 0.5) * 0.5)),
      way: 0,
      wait: 0,
    }));
    this.from = this.to = this.now = plant.pose(1);
    this.group.add(wood.mesh, foliage.mesh, crop.mesh);
    if (blossoms) this.group.add(blossoms.mesh);
    if (heads) this.group.add(heads.mesh);
  }

  /** Leaf, bark, unevenness of the bark, fruit */
  static files(species: Species, level: Level) {
    const bark = `bark-${species === "sunflower" ? "citrus" : TREES[species].bark}`;
    return Promise.all([
      picture(`leaf-${species}`, "color", false),
      picture(bark),
      level && species !== "sunflower" ? picture(`${bark}-n`, "data") : null,
      loadSkin(FRUITS[species], species),
    ]);
  }

  static async load(species: Species, level: Level): Promise<Tree> {
    const look = FRUITS[species];
    const [leafMap, barkMap, barkBumps, { model, skin }] = await Tree.files(species, level);
    if (species === "sunflower") {
      const seeds = await picture("sunflower");
      const plant = new Sunflowers();
      const shared = makeShared();
      return new Tree(species, shared, plant, new Wood(plant, barkMap, null, shared), new Foliage(plant.shoots, leafMap, SUNFLOWER_LEAF, shared), new Fruits(fruitGeometry(look, null), skin, look, shared), undefined, new Heads(seeds, shared));
    }
    const { habit, leaf, seed } = TREES[species];
    // Weak phones get fewer, bigger leaves
    const small = level === 0;
    const plant = new Plant(small ? { ...habit, leaf: habit.leaf * 1.22, shoots: Math.max(3, habit.shoots - 2) } : habit, seed, BUNCHES);
    const shared = makeShared();
    return new Tree(
      species,
      shared,
      plant,
      new Wood(plant, barkMap, barkBumps, shared),
      new Foliage(plant.shoots, leafMap, leaf, shared, small ? Math.max(4, leaf.count - 1) : leaf.count),
      new Fruits(fruitGeometry(look, model), skin, look, shared),
      new Blossoms(species, BUNCHES, shared),
    );
  }

  get height() {
    return this.now.height;
  }

  get top() {
    return this.now.top;
  }

  get crown() {
    return this.now.crown;
  }

  get spread() {
    return this.now.spread;
  }

  /** Places of open flowers, for the bees */
  get flowers(): Vector3[] {
    return this.blossoms?.places ?? (this.plant instanceof Sunflowers ? this.plant.heads.map((h) => h.at.clone().addScaledVector(h.way, h.size * 0.12)) : []);
  }

  /** Lets the plant grow (or shrink) to another size in the given seconds */
  grow(growth: number, seconds: number, bow = 0) {
    const next = this.plant instanceof Sunflowers ? this.plant.pose(growth, bow) : this.plant.pose(growth);
    this.from = this.now;
    this.to = next;
    this.step = seconds > 0 ? 0 : 1;
    this.growing = seconds;
    if (!seconds) this.apply(next);
  }

  private apply(pose: Pose) {
    this.now = pose;
    this.wood.set(pose);
    this.foliage.set(pose.leafPlace, pose.leafTurn, pose.leafData);
    this.blossoms?.set(pose.spots);
    if (this.heads && this.plant instanceof Sunflowers) this.heads.set(this.plant.heads);
    this.shared.uCrown.value.copy(pose.crown);
    this.shared.uWind.value.y = Math.max(1.2, pose.height);
    this.dirty = true;
  }

  /** How far the fruits are (0 nothing, 1 ripe), and how open the flowers */
  setFruit(value: number, bloom: number) {
    if (this.heads) {
      this.heads.ripe.value = smooth(0.15, 0.9, value);
      this.heads.open.value = Math.max(bloom, smooth(0, 0.1, value));
    }
    if (Math.abs(value - this.fruit) < 0.0005) return;
    this.fruit = value;
    this.dirty = true;
  }

  setBasket(basket: Basket | null) {
    if (basket) this.pile = basket.pile(FRUITS[this.species]);
    this.dirty = true;
  }

  /** Puts the first fruits into the basket, at once or one after another. Returns how long it takes. */
  pick(count: number, animate: boolean) {
    let wait = 0;
    this.fruits.forEach((f, i) => {
      if (i >= count) [f.way, f.wait] = [0, 0];
      else if (!animate) [f.way, f.wait] = [1, 0];
      else if (f.way === 0) {
        f.way = 0.0001;
        f.wait = wait;
        wait += lerp(0.16, 0.05, clamp(count / 60)) * (0.7 + 0.6 * f.chance);
      }
    });
    this.dirty = true;
    return wait ? wait + 1.2 : 0;
  }

  get picked() {
    return this.fruits.filter((f) => f.way >= 1).length;
  }

  update(dt: number, time: number, basket: Basket | null, moving: boolean) {
    this.shared.uTime.value = time;
    if (this.step < 1) {
      this.step = Math.min(1, this.step + dt / this.growing);
      const t = smooth(0, 1, this.step);
      this.apply(t === 1 ? this.to : mixPose(this.from, this.to, t));
    }
    let falling = false;
    for (const f of this.fruits)
      if (f.way > 0 && f.way < 1) {
        falling = true;
        if (f.wait > 0) f.wait -= dt;
        else f.way = Math.min(1, f.way + dt / 1.05);
      }
    if (this.dirty || falling || moving) this.placeFruits(basket);
    this.dirty = false;
  }

  private placeFruits(basket: Basket | null) {
    const look = FRUITS[this.species];
    const { spots, crown } = this.now;
    const [p, q, end, turn, scale] = [new Vector3(), new Quaternion(), new Vector3(), new Quaternion(), new Vector3()];
    const heads = this.plant instanceof Sunflowers ? this.plant.heads : null;
    let inside = 0;
    this.fruits.forEach((f, i) => {
      // Fruits do not start all at once, and do not ripen all at once
      const s = clamp(this.fruit * 1.32 - f.chance * 0.32);
      let size = s <= 0 ? 0 : look.size * lerp(0.14, 1, Math.pow(s, 0.75)) * lerp(0.9, 1.08, f.chance);
      const ripe = smooth(0.6, 0.97, s);
      if (heads) {
        const h = heads[i % heads.length];
        const a = i * 2.4;
        const r = Math.sqrt((i + 0.5) / this.count) * 0.24 * h.size;
        q.setFromUnitVectors(new Vector3(0, 1, 0), h.way);
        p.set(Math.cos(a) * r, 0.08 * h.size, Math.sin(a) * r).applyQuaternion(q).add(h.at);
        size = f.way > 0 && f.wait <= 0 ? look.size : 0;
      } else {
        p.fromArray(spots, i * 6);
        // It hangs a little outside of the wood
        p.x += spots[i * 6 + 3] * 0.07;
        p.z += spots[i * 6 + 5] * 0.07;
      }
      const t = f.way;
      const slot = this.pile.slots[i];
      if (t <= 0.0001 || !slot || !basket) return this.crop.set(i, p, f.turn, size, f.chance, 1, ripe);
      if (t >= 1) inside++;
      size = look.size * lerp(0.9, 1.08, f.chance) * lerp(1, this.pile.scale, t);
      // Its middle lies in the slot; the origin of a fruit is the top of its stalk
      turn.copy(slot.turn);
      end.copy(DOWN).multiplyScalar(-size * (0.5 + look.stalk * 0.9)).applyQuaternion(turn).add(slot.at).applyMatrix4(basket.matrix);
      basket.matrix.decompose(new Vector3(), q, scale);
      turn.premultiply(q);
      size *= scale.x;
      if (t < 1) {
        // First it drops, then it flies in a bow around the crown into the basket
        const e = t * t * (3 - 2 * t);
        const drop = Math.min(1, t * 3.2) ** 2 * 0.35;
        const start = p.clone();
        start.y -= drop;
        const side = end.clone().sub(crown).setY(0).normalize();
        const bow = new Vector3(lerp(start.x, end.x, 0.6) + side.x * 0.55, Math.max(end.y + 0.75, lerp(start.y, end.y, 0.35)), lerp(start.z, end.z, 0.6) + side.z * 0.55);
        const k = 1 - e;
        p.copy(start).multiplyScalar(k * k).addScaledVector(bow, 2 * k * e).addScaledVector(end, e * e);
        turn.slerpQuaternions(f.turn, turn, e);
      } else p.copy(end);
      this.crop.set(i, p, turn, size, f.chance, 0, 1);
    });
    this.crop.update();
    if (heads) {
      const share = inside / this.count;
      basket?.fill(share);
      this.heads!.empty.value = this.fruits.filter((f) => f.way > 0 && f.wait <= 0).length / this.count;
    } else basket?.fill(0);
  }

  dispose() {
    [this.wood, this.foliage, this.crop, this.blossoms, this.heads].forEach((x) => x?.dispose());
  }
}

function mixPose(a: Pose, b: Pose, t: number): Pose {
  const mix = (x: Float32Array, y: Float32Array) => {
    const out = new Float32Array(x.length);
    for (let i = 0; i < x.length; i++) out[i] = x[i] + (y[i] - x[i]) * t;
    return out;
  };
  const leafTurn = new Float32Array(a.leafTurn.length);
  for (let i = 0; i < leafTurn.length; i += 4) {
    // The short way between two turns
    let dot = 0;
    for (let k = 0; k < 4; k++) dot += a.leafTurn[i + k] * b.leafTurn[i + k];
    let long = 0;
    for (let k = 0; k < 4; k++) {
      leafTurn[i + k] = lerp(a.leafTurn[i + k], dot < 0 ? -b.leafTurn[i + k] : b.leafTurn[i + k], t);
      long += leafTurn[i + k] ** 2;
    }
    long = Math.sqrt(long) || 1;
    for (let k = 0; k < 4; k++) leafTurn[i + k] /= long;
  }
  return {
    position: mix(a.position, b.position),
    normal: mix(a.normal, b.normal),
    wood: mix(a.wood, b.wood),
    leafPlace: mix(a.leafPlace, b.leafPlace),
    leafTurn,
    leafData: mix(a.leafData, b.leafData),
    spots: mix(a.spots, b.spots),
    crown: a.crown.clone().lerp(b.crown, t),
    height: lerp(a.height, b.height, t),
    top: lerp(a.top, b.top, t),
    spread: lerp(a.spread, b.spread, t),
  };
}
