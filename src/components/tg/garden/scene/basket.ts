// The basket under the tree, and how fruits lie in it
import { CircleGeometry, Euler, Group, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector2, Vector3, type Texture } from "three";
import { model, picture } from "./assets";
import type { FruitLook } from "./fruits";
import { BASKET, groundAt } from "./island";
import { lerp, random } from "./math";

const SCALE = 2.75;
/** Half of the width and of the depth inside, at the bottom and at the rim, and the height */
const INSIDE = { wide: [0.37, 0.46], deep: [0.28, 0.35], high: 0.32 };

export interface Slot {
  at: Vector3;
  turn: Quaternion;
}

export interface Pile {
  slots: Slot[];
  /** Fruits get a little smaller or bigger on their way, so that a full harvest just fills the basket */
  scale: number;
}

export class Basket {
  readonly group = new Group();
  private bed: Mesh<CircleGeometry, MeshStandardMaterial>;
  private rest = new Vector3(BASKET.x, groundAt(BASKET.x, BASKET.z) - 0.012, BASKET.z);

  private constructor(seeds: Texture) {
    this.bed = new Mesh(new CircleGeometry(0.44, 24), new MeshStandardMaterial({ map: seeds, roughness: 0.8 }));
    this.bed.rotation.x = -Math.PI / 2;
    this.bed.scale.set(1, 0.74, 1);
    this.bed.visible = false;
    this.bed.receiveShadow = true;
    this.group.add(this.bed);
    this.move(0);
  }

  static files = () => Promise.all([model("basket"), picture("sunflower")]);

  static async load() {
    const [wicker, seeds] = await Basket.files();
    const basket = new Basket(seeds);
    const copy = wicker.clone();
    copy.scale.setScalar(SCALE);
    copy.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = mesh.receiveShadow = true;
      const material = (mesh.material as MeshStandardMaterial).clone();
      material.color.setRGB(1.9, 1.75, 1.55);
      material.metalness = 0;
      material.metalnessMap = null;
      material.normalScale = new Vector2(1, 1);
      mesh.material = material;
    });
    basket.group.add(copy);
    return basket;
  }

  /** 0: it stands on the ground, 1: it has flown away. `size` is 0 while there is no basket yet. */
  move(t: number, size = 1) {
    const lift = t * t * (3 - 2 * t);
    this.group.position.copy(this.rest).add(new Vector3(lift * 0.35, lift * 1.9, lift * 0.5));
    this.group.rotation.set(0, -0.55 + lift * 1.6, lift * 0.12);
    this.group.scale.setScalar(Math.max(0.001, (1 - lift ** 3) * size * (1 + 0.35 * size * (1 - size))));
    this.group.visible = size > 0;
    this.group.updateMatrixWorld(true);
  }

  /** Seeds are too small to fill the basket: a surface of seeds lies under them */
  fill(share: number) {
    this.bed.visible = share > 0.02;
    this.bed.position.y = lerp(0.04, 0.15, share);
  }

  get matrix(): Matrix4 {
    return this.group.matrixWorld;
  }

  pile(look: FruitLook): Pile {
    let scale = 1.3;
    let slots = this.slots(look, scale);
    while (scale > 0.6 && slots[slots.length - 1].at.y > INSIDE.high + look.size * scale * 0.42) slots = this.slots(look, (scale -= 0.04));
    return { slots, scale };
  }

  /** Places for fruits, layer by layer; the last ones form a heap */
  private slots(look: FruitLook, scale: number): Slot[] {
    const rnd = random(3);
    const seeds = look.stalk === 0;
    const flat = look.model === "lemon" ? 0.98 : look.shape && look.size > 0.25 ? 0.95 : 0.9;
    const size = look.size * scale;
    const gap = size * (seeds ? 0.62 : flat) * (look.per > 1 ? 1.25 : 1);
    const step = seeds ? 0.045 : size * 0.7;
    const slots: Slot[] = [];
    for (let layer = 0; slots.length < look.count; layer++) {
      const y = (seeds ? 0.17 : size * 0.5) + layer * step;
      const over = Math.max(0, y - INSIDE.high * 0.75);
      const t = Math.min(1, y / INSIDE.high);
      const w = lerp(...(INSIDE.wide as [number, number]), t) - gap * 0.45 - over * 1.1;
      const d = lerp(...(INSIDE.deep as [number, number]), t) - gap * 0.45 - over * 1.1;
      const [nx, nz] = [Math.max(1, Math.floor((w * 2) / gap) + 1), Math.max(1, Math.floor((d * 2) / gap) + 1)];
      const places: [number, number][] = [];
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++)
          places.push([nx > 1 ? lerp(-w, w, i / (nx - 1)) : 0, nz > 1 ? lerp(-d, d, j / (nz - 1)) : 0]);
      places.sort(() => rnd() - 0.5);
      for (const [x, z] of places) {
        if (slots.length === look.count) break;
        const jitter = gap * 0.14;
        const tilt = seeds ? Math.PI / 2 : look.model === "lemon" || look.size > 0.25 ? 1.2 : 0.5;
        slots.push({
          at: new Vector3(x + (rnd() - 0.5) * jitter + (layer % 2) * gap * 0.12, y, z + (rnd() - 0.5) * jitter),
          turn: new Quaternion().setFromEuler(new Euler((rnd() - 0.5) * 2 * tilt, rnd() * 6.28, (seeds ? 1 : (rnd() - 0.5) * 2) * tilt)),
        });
      }
      if (layer > 12) break;
    }
    return slots;
  }

  dispose() {
    this.group.traverse((o) => {
      if ((o as Mesh).isMesh) ((o as Mesh).material as MeshStandardMaterial).dispose();
    });
    this.bed.geometry.dispose();
  }
}
