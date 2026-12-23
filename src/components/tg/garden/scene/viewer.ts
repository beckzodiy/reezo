// A single thing in its own small canvas: it can be turned with a finger
import { AmbientLight, Box3, DirectionalLight, Group, Mesh, Vector3 } from "three";
import type { Species, Supply } from "@/lib/garden";
import { FRUITS, fruitGeometry, fruitMaterial } from "./fruits";
import { smooth } from "./math";
import { makeProduct } from "./products";
import type { Look } from "./sky";
import { groundShadow } from "./sprites";
import { Stage, type Level } from "./stage";
import { loadSkin } from "./tree";
import { Turntable } from "./turntable";

/** What a thing in an empty view mirrors */
export const STUDIO: [string, string, string, number] = ["#cfe3f0", "#ffffff", "#8d9a94", 11];

/** The lamps of a photo studio */
export function studioLights() {
  const sun = new DirectionalLight("#fff4e2", 2.1);
  sun.position.set(-2.4, 4, 3.4);
  const back = new DirectionalLight("#dcebff", 0.9);
  back.position.set(3, 2.4, -3);
  return [sun, back, new AmbientLight("#ffffff", 0.25)];
}

export class Viewer extends Stage {
  private table: Turntable;
  private holder = new Group();
  private refresh?: () => void;
  private clean?: () => void;
  private shown = 0;
  private tall = 1;
  private wide = 1;
  private token = 0;

  constructor(canvas: HTMLCanvasElement, level: Level, look: Look) {
    super(canvas, level, true);
    this.renderer.localClippingEnabled = true;
    this.renderer.toneMappingExposure = look === "dark" ? 0.95 : 1.02;
    this.table = new Turntable(canvas, { start: 0.38, maxZoom: 1.7, tilt: [-0.35, 0.75], free: true });
    this.surround(...STUDIO);
    this.scene.environmentIntensity = 0.85;
    this.scene.add(...studioLights(), this.holder);
  }

  /** Shows a product or a fruit */
  async show(thing: { supply: Supply } | { fruit: Species }) {
    const token = ++this.token;
    let group: Group;
    let refresh: (() => void) | undefined;
    let clean: () => void;
    if ("supply" in thing) {
      const product = await makeProduct(thing.supply);
      [group, refresh, clean] = [product.group, product.update, product.dispose];
    } else {
      const look = FRUITS[thing.fruit];
      const { model, skin } = await loadSkin(look, thing.fruit, true);
      const geometry = fruitGeometry({ ...look, flip: false }, model, 1);
      const material = fruitMaterial(skin, look);
      const mesh = new Mesh(geometry, material);
      group = new Group();
      group.add(mesh);
      const box = new Box3().setFromObject(mesh);
      const high = box.max.y - box.min.y;
      mesh.scale.setScalar(1 / high);
      mesh.position.set(-(box.min.x + box.max.x) / 2 / high, -box.min.y / high, -(box.min.z + box.max.z) / 2 / high);
      clean = () => {
        geometry.dispose();
        material.dispose();
      };
    }
    if (token !== this.token) return clean();
    this.clean?.();
    this.holder.clear();
    [this.refresh, this.clean] = [refresh, clean];
    const size = new Box3().setFromObject(group).getSize(new Vector3());
    this.tall = size.y;
    this.wide = Math.hypot(size.x, size.z);
    this.holder.add(group, groundShadow(Math.max(size.x, size.z) * 1.9, 0.42));
    this.shown = 0;
    this.table.reset();
    await this.prepare();
    if (token === this.token) this.start();
  }

  protected frame(dt: number) {
    this.shown = Math.min(1, this.shown + dt * 2.4);
    const t = smooth(0, 1, this.shown);
    this.table.update(dt);
    const { yaw, pitch, zoom } = this.table;
    const slope = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max((this.tall * 1.16) / 2 / slope, (this.wide * 1.1) / 2 / slope / this.camera.aspect) / zoom + this.wide * 0.3;
    const down = 0.2 + pitch;
    const y = this.tall * 0.48;
    this.camera.position.set(Math.sin(yaw) * Math.cos(down) * far, y + Math.sin(down) * far, Math.cos(yaw) * Math.cos(down) * far);
    this.camera.lookAt(0, y, 0);
    this.holder.scale.setScalar(0.86 + 0.14 * t);
    this.holder.rotation.y = (1 - t) * -0.9;
    this.holder.updateMatrixWorld(true);
    this.refresh?.();
  }

  override dispose() {
    this.token++;
    this.table.dispose();
    this.clean?.();
    super.dispose();
  }
}
