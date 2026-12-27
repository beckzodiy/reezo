// The garden of the life tree: the island in the sky, the tree on it, and everything that happens there.
// The page tells it how the tree is (TreeLook); how it got there is decided by the server.
import { Color, DirectionalLight, Group, HemisphereLight, Vector3, type Texture } from "three";
import type { Species, Supply, TreeLook } from "@/lib/garden";
import type { Beat, Celebration, Hero } from "../celebration";
import { picture } from "./assets";
import { Basket } from "./basket";
import { Care } from "./care";
import { makeDetails } from "./details";
import { BASKET, groundAt, Island } from "./island";
import { Life } from "./life";
import { clamp, lerp, smooth } from "./math";
import { makeShared } from "./shaders";
import { Show } from "./show";
import { Sky, type Look } from "./sky";
import { breathe, Stage, type Level } from "./stage";
import { Tree } from "./tree";
import { Turntable } from "./turntable";

const LIGHTS: Record<Look, { sun: string; bright: number; sky: string; earth: string; soft: number; mirror: [string, string, string, number] }> = {
  light: { sun: "#fff0d6", bright: 3.4, sky: "#d6e8fb", earth: "#9a9068", soft: 2.7, mirror: ["#6fb0e6", "#e8f3fa", "#5a5a3c", 13] },
  dark: { sun: "#cfe0ee", bright: 2.7, sky: "#86aabf", earth: "#36453a", soft: 3, mirror: ["#20445a", "#7398a8", "#1e2a24", 8] },
};

/** The light while Premium is celebrated */
const GOLD = new Color("#ffc13d");

/** The deepest point of the island, and the space over the tree */
const DEEP = -1.98;

export interface GardenEvents {
  /** The place under the basket on the canvas; `front` is false while the tree hides it */
  onBasket?: (x: number, y: number, front: boolean) => void;
  onAway?: (away: boolean) => void;
  onTapBasket?: () => void;
  /** A tap anywhere else */
  onTap?: () => void;
}

const loadGround = (level: Level) => {
  const bumps = (name: string) => (level > 0 ? picture(name, "data") : undefined);
  return Promise.all([picture("clouds"), picture("grass"), picture("soil"), picture("rock"), bumps("grass-n"), bumps("soil-n"), bumps("rock-n")]);
};

/** Loads the files of a garden ahead of time, without building anything */
export const preload = (species: Species, level: Level) => Promise.all([loadGround(level), Tree.files(species, level), Basket.files()]);

export class Garden extends Stage {
  readonly table: Turntable;
  private sky?: Sky;
  private sun = new DirectionalLight();
  private soft = new HemisphereLight();
  private island?: Island;
  private ground = makeShared();
  private basket: Basket | null = null;
  private tree?: Tree;
  private leaving?: { tree: Tree; t: number };
  private life?: Life;
  private cares: Care[] = [];
  /** What an introduction shows in front of the tree */
  private stand?: Show;
  private world = new Group();
  private target?: TreeLook;
  private now?: TreeLook;
  /** Water that was just poured, 0 to 1: it dries away slowly */
  private poured = 0;
  private fresh = 0;
  private selling = 0;
  private framed = { high: 3, wide: 4.5 };
  private pad = { top: 0, bottom: 0 };
  /** The pads as they are now, on their way to the wanted ones */
  private padNow = { top: 0, bottom: 0 };
  /** Seconds until a new tree is big enough for its flowers and fruits */
  private hold = 0;
  /** Seconds that the change which has begun still takes, and whether the garden stops after it */
  private moving = 0;
  private resting = false;
  /** Size of the basket: a small plant has none yet */
  private basketSize = 0;
  /** For people who do not want things to move */
  private calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  private dead = false;
  private hasSnow = false;
  private details?: Group;

  constructor(
    canvas: HTMLCanvasElement,
    level: Level,
    private look: Look,
    private events: GardenEvents = {},
  ) {
    super(canvas, level);
    this.table = new Turntable(canvas, {});
    this.table.onMoved = events.onAway;
    this.table.onTap = (x, y) => {
      const box = canvas.getBoundingClientRect();
      const at = this.project(new Vector3(BASKET.x, groundAt(BASKET.x, BASKET.z) + 0.15, BASKET.z));
      if (this.basket?.group.visible && Math.hypot(at.x - (x - box.left), at.y - (y - box.top)) < Math.max(36, box.width * 0.11)) events.onTapBasket?.();
      else events.onTap?.();
    };
    this.sun.position.set(-3.6, 7.2, 4.4);
    this.sun.target.position.set(0, 1.4, 0);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(level === 2 ? 2048 : 1024);
    Object.assign(this.sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.8, bottom: -3.4, near: 1, far: 17 });
    this.sun.shadow.bias = -0.0007;
    this.sun.shadow.normalBias = level === 2 ? 0.025 : 0.05;
    this.sun.shadow.radius = 3;
    this.scene.add(this.sun, this.sun.target, this.soft, this.world);
  }

  /** Loads the garden and shows it. With `isShow` it is ready for an introduction, see `openShow`. */
  async open(state: TreeLook, isShow = false) {
    await breathe();
    const [[clouds, grass, soil, rock, grassN, soilN, rockN], tree, basket, medal] = await Promise.all([
      loadGround(this.level),
      Tree.load(state.species, this.level),
      Basket.load(),
      isShow ? Show.files() : null,
    ]);
    await breathe();
    if (this.dead) return tree.dispose();
    this.sky = new Sky(clouds, this.look);
    this.light();
    await breathe();
    if (this.dead) return tree.dispose();
    this.island = new Island({ grass, soil, rock, grassN, soilN, rockN }, this.ground, [480, 850, 1300][this.level]);
    this.setSnow(this.hasSnow);
    this.basket = basket;
    this.basketSize = this.wantsBasket(state) ? 1 : 0;
    this.scene.add(this.sky.mesh);
    this.world.add(this.island.group, basket.group);
    basket.move(0, this.basketSize);
    this.place(tree);
    this.target = { ...state };
    this.now = { ...state };
    tree.grow(state.growth, 0, this.bow(state));
    tree.pick(Math.round(state.picked * tree.count), false);
    this.settle();
    this.frameTree(1);
    if (!this.calm) {
      this.life = new Life(this.level);
      this.world.add(this.life.group);
    }
    if (medal) this.addShow(medal);
    await this.prepare();
    if (this.dead) return;
    this.start();
    this.addDetails().catch(() => {}); // it is beautiful without them too
  }

  /** Small things may come a moment later */
  private async addDetails() {
    const details = (this.details = await makeDetails(this.level, this.ground));
    await breathe();
    if (this.dead) return;
    this.setSnow(this.hasSnow);
    await this.prepare(details);
    this.island!.group.add(details);
  }

  private place(tree: Tree) {
    this.tree = tree;
    if (this.calm) tree.shared.uWind.value.x *= 0.15;
    tree.setBasket(this.basket);
    this.world.add(tree.group);
  }

  /** It is put down before the first fruits come */
  private wantsBasket = (s: TreeLook) => s.growth > 0.78;

  /** The ripe heads of the sunflowers bow */
  private bow = (s: TreeLook) => smooth(0.55, 1, s.fruit) * 0.8;

  setLook(look: Look) {
    if (look === this.look) return;
    this.look = look;
    this.light();
  }

  /** The New Year mode, see snow.ts */
  setSnow(isOn: boolean) {
    this.hasSnow = isOn;
    this.island?.setSnow(isOn, this.level);
    // Clover and dandelions lie under it
    this.details?.children.forEach((thing) => thing.userData.isPlant && (thing.visible = !isOn));
  }

  private light() {
    const l = LIGHTS[this.look];
    this.sun.color.set(l.sun);
    this.sun.intensity = l.bright;
    this.soft.color.set(l.sky);
    this.soft.groundColor.set(l.earth);
    this.soft.intensity = l.soft;
    this.surround(...l.mirror);
    this.scene.environmentIntensity = 0.55;
    this.sky?.setLook(this.look);
  }

  /** Moves the garden to another state. A new kind of tree takes the place of the old one. */
  async show(state: TreeLook) {
    if (!this.tree || !this.now) return;
    const before = this.target;
    const target = (this.target = { ...state });
    this.moving = 3.2;
    if (state.species !== this.tree.species) {
      const tree = await Tree.load(state.species, this.level);
      if (!this.dead) await this.prepare(tree.group);
      // In the meantime something else may have been wanted
      if (this.dead || this.target !== target) return tree.dispose();
      // The old tree lets its leaves go and sinks into the ground
      if (this.leaving) this.drop(this.leaving.tree);
      this.leaving = { tree: this.tree, t: 0 };
      this.life?.leaves(this.tree.crown, this.tree.spread, this.tree.species);
      Object.assign(this.now, { ...state, growth: 0, bloom: 0, fruit: 0 });
      this.hold = 2;
      this.moving = 4.5;
      this.place(tree);
      tree.grow(0, 0);
      tree.group.visible = false;
      window.setTimeout(() => {
        if (this.dead || this.tree !== tree || !this.target) return;
        tree.group.visible = true;
        tree.grow(this.target.growth, 1.9, this.bow(this.target));
        tree.pick(Math.round(this.target.picked * tree.count), false);
      }, 850);
      return;
    }
    if (before && (before.growth !== state.growth || Math.abs(this.bow(before) - this.bow(state)) > 0.02))
      // Becoming small again is nothing to watch
      this.tree.grow(state.growth, state.growth < before.growth ? 1 : 2.2, this.bow(state));
    const [a, b] = [before?.picked ?? 0, state.picked].map((x) => Math.round(x * this.tree!.count));
    if (b > a) this.tree.pick(b, true);
    else if (b < a) this.tree.pick(b, false);
  }

  private drop(tree: Tree) {
    this.world.remove(tree.group);
    tree.dispose();
  }

  /** The basket is carried away and an empty one is put down. Resolves when it is gone. */
  sell() {
    this.selling = 0.0001;
    this.moving = 2.2;
    return new Promise<void>((done) => window.setTimeout(done, 1000));
  }

  /** Water, food or medicine comes to the tree. Resolves when it has reached it. `onTilt` is called when it begins to flow */
  async care(kind: Supply, onTilt: () => void) {
    if (!this.tree) return;
    const { crown, height, spread } = this.tree;
    const care = await Care.start(kind, { crown, height, spread }, this.table.yaw, {
      pour: (amount) => (this.poured = clamp(this.poured + amount)),
      refresh: (amount) => (this.fresh = clamp(this.fresh + amount)),
    });
    if (this.dead) return care.dispose();
    await this.prepare(care.group);
    if (this.dead) return care.dispose();
    this.cares.push(care);
    window.setTimeout(() => !this.dead && onTilt(), Care.tilts * 1000);
    this.moving = 5;
    this.world.add(care.group);
    await new Promise((done) => window.setTimeout(done, Care.reach * 1000));
  }

  reset() {
    this.table.reset();
  }

  // ─── Introductions, see components/tg/intro ───

  /** From now on the island sways gently and can be told what to show. */
  async openShow() {
    if (this.stand) return;
    const medal = await Show.files();
    if (this.dead || this.stand) return;
    this.addShow(medal);
    await this.prepare();
  }

  private addShow(medal: Texture) {
    this.stand = new Show(this.level, medal);
    this.world.add(this.stand.group);
  }

  /** Turns the island to this side, slowly or at once */
  face(yaw: number, isAtOnce = false) {
    this.table.face(yaw, isAtOnce);
  }

  /** Something floats in front of the tree, or nothing any more */
  present(hero: Hero | null) {
    this.stand?.present(hero);
  }

  celebrate(kind: Celebration, onBeat: (beat: Beat) => void) {
    this.stand?.celebrate(kind, this.table.yaw, onBeat);
  }

  override start() {
    this.resting = false;
    super.start();
  }

  /** Stops, but not in the middle of a change */
  rest() {
    this.resting = true;
    if (this.moving <= 0) this.stop();
  }

  /** Space at the top and the bottom of the canvas that other things cover, in pixels */
  setPad(top: number, bottom: number) {
    this.pad = { top, bottom };
  }

  /** Turns the numbers of the state into the colours of leaves, soil and grass */
  private settle() {
    const s = this.now!;
    const f = this.fresh;
    const health = clamp(s.health + f * 0.12);
    const gold = this.stand?.gold ?? 0;
    for (const shared of [this.tree!.shared, this.ground]) {
      shared.uSnow.value = this.hasSnow ? 1 : 0;
      shared.uDull.value = smooth(0.82, 0.45, health);
      shared.uYellow.value = smooth(0.62, 0.2, health) * 0.92;
      shared.uBrown.value = smooth(0.34, 0.04, health) * 0.9;
      shared.uFall.value = lerp(-0.1, 0.84, smooth(0.52, 0.03, health));
      shared.uWilt.value = clamp(smooth(0.42, 0.08, s.water) * 0.75 + smooth(0.45, 0.1, health) * 0.4) * (1 - f * 0.7);
      shared.uDry.value = smooth(0.32, 0.05, health);
      shared.uDryGrass.value = smooth(0.42, 0.04, s.water) * 0.95;
      shared.uWet.value = clamp(smooth(0.35, 1, s.water) * 0.5 + this.poured * 0.55);
      // Tired trees have fewer flowers
      shared.uBloom.value = s.bloom * smooth(0.3, 0.72, health);
      shared.uShrivel.value = smooth(0.55, 0.1, s.quality);
    }
    if (gold > 0) this.tree!.shared.uYellow.value = Math.max(this.tree!.shared.uYellow.value, gold * 0.85);
    if (this.tree!.species === "sunflower") this.tree!.shared.uFall.value = Math.min(0.45, this.tree!.shared.uFall.value);
    this.tree!.setFruit(s.fruit, this.tree!.shared.uBloom.value);
  }

  protected frame(dt: number) {
    const { now, target, tree } = this;
    if (!now || !target || !tree || !this.sky) return;
    const k = 1 - Math.exp(-dt * 1.5);
    this.hold -= dt;
    for (const key of ["bloom", "fruit", "health", "water", "quality"] as const)
      if (this.hold <= 0 || (key !== "bloom" && key !== "fruit")) now[key] += (target[key] - now[key]) * k;
    this.poured *= Math.exp(-dt * 0.05);
    this.fresh *= Math.exp(-dt * 0.25);
    this.settle();
    const size = this.basketSize;
    this.basketSize = clamp(size + (this.wantsBasket(target) ? dt : -dt) * 2.2);
    if (this.selling) {
      this.selling += dt;
      const t = this.selling;
      // Up and away, then a new one comes back
      this.basket!.move(t < 1 ? t : clamp(1 - (t - 1.25) / 0.7), this.basketSize);
      if (t >= 1 && tree.picked) tree.pick(0, false);
      if (t > 2) {
        this.selling = 0;
        this.basket!.move(0, this.basketSize);
      }
    } else if (size !== this.basketSize) this.basket!.move(0, this.basketSize);
    tree.update(dt, this.time, this.basket, Boolean(this.selling));
    this.ground.uTime.value = this.time;
    if (this.leaving) {
      const { tree: old } = this.leaving;
      const t = (this.leaving.t += dt / 1.1);
      old.shared.uFall.value = lerp(-0.1, 1.2, smooth(0, 0.6, t));
      old.shared.uBloom.value = Math.min(old.shared.uBloom.value, 1 - smooth(0, 0.3, t));
      old.setFruit(1 - smooth(0, 0.35, t), old.shared.uBloom.value);
      const down = smooth(0.45, 1, t);
      old.group.scale.set(lerp(1, 0.4, down), Math.max(0.001, 1 - down), lerp(1, 0.4, down));
      old.update(dt, this.time, null, true);
      if (t >= 1) {
        this.drop(old);
        this.leaving = undefined;
      }
    }
    // The sun gets a little softer and brighter, as if thin clouds pass
    const l = LIGHTS[this.look];
    this.sun.intensity = l.bright * (0.95 + 0.05 * Math.sin(this.time * 0.13) + 0.03 * Math.sin(this.time * 0.37));
    if (this.stand) {
      const { gold } = this.stand;
      this.sun.color.set(l.sun).lerp(GOLD, gold * 0.8);
      this.soft.color.set(l.sky).lerp(GOLD, gold * 0.6);
      this.sun.intensity *= 1 + gold * 0.55;
      this.stand.update(dt, { yaw: this.yaw, crown: tree.crown, spread: tree.spread, mirror: this.scene.environment });
    }
    this.world.position.y = Math.sin(this.time * 0.5) * 0.018;
    this.cares.forEach((c) => c.update(dt));
    this.cares = this.cares.filter((c) => {
      if (!c.done) return true;
      this.world.remove(c.group);
      c.dispose();
      return false;
    });
    this.life?.update(dt, this.time, { flowers: tree.flowers, bloom: tree.shared.uBloom.value, health: now.health, crown: tree.crown, spread: tree.spread, rotten: tree.shared.uShrivel.value * smooth(0.2, 0.5, now.fruit), camera: this.camera });
    this.table.update(dt);
    this.frameTree(1 - Math.exp(-dt * 2.2));
    this.tellBasket();
    this.moving -= dt;
    if (this.resting && this.moving <= 0) this.stop();
  }

  /** Where the camera looks from. During an introduction the island is never quite still. */
  private get yaw() {
    return this.table.yaw + (this.stand ? Math.sin(this.time * 0.5) * 0.13 : 0);
  }

  /** Moves the camera so that the island and the tree fill the canvas */
  private frameTree(k: number) {
    const tree = this.tree!;
    const small = smooth(3.1, 0.9, tree.height);
    // A young plant is seen from closer
    this.framed.high = lerp(this.framed.high, Math.max(tree.top + 0.15, 1.8), k);
    this.framed.wide = lerp(this.framed.wide, Math.max(4.6, tree.spread * 2 + 0.8) - small * 0.3, k);
    const { yaw } = this;
    const { pitch, zoom, rise } = this.table;
    for (const side of ["top", "bottom"] as const) this.padNow[side] = lerp(this.padNow[side], this.pad[side], k === 1 ? 1 : Math.min(1, k * 2.4));
    const free = Math.max(120, this.height - this.padNow.top - this.padNow.bottom);
    const high = ((this.framed.high - DEEP) * this.height) / free;
    const slope = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max(high / 2 / slope, this.framed.wide / 2 / slope / this.camera.aspect) / zoom;
    // The middle of the free space, and with zoom a point in the crown
    const unit = (2 * far * slope) / this.height;
    const middle = (this.framed.high + DEEP) / 2 + ((this.padNow.top - this.padNow.bottom) / 2) * unit;
    const close = clamp((zoom - 1) / 0.9);
    const y = lerp(middle, lerp(0.25, this.framed.high * 0.9, 0.5 + rise * 0.5), close);
    const down = 0.155 + pitch;
    this.camera.position.set(Math.sin(yaw) * Math.cos(down) * far, y + Math.sin(down) * far, Math.cos(yaw) * Math.cos(down) * far);
    this.camera.lookAt(0, y, 0);
    this.sky!.turn(yaw, this.camera.aspect, this.time);
  }

  private project(p: Vector3) {
    p.applyMatrix4(this.world.matrixWorld).project(this.camera);
    return { x: ((p.x + 1) / 2) * this.width, y: ((1 - p.y) / 2) * this.height };
  }

  private tellBasket() {
    if (!this.events.onBasket) return;
    this.camera.updateMatrixWorld();
    const { yaw } = this.table;
    const { x, y } = this.project(new Vector3(BASKET.x, groundAt(BASKET.x, BASKET.z) - 0.12, BASKET.z));
    // Behind the trunk its label would be confusing
    const front = Math.sin(yaw) * BASKET.x + Math.cos(yaw) * BASKET.z > -0.45;
    this.events.onBasket(x, y, front && !this.selling && this.basketSize === 1);
  }

  override dispose() {
    this.dead = true;
    this.table.dispose();
    this.tree?.dispose();
    this.leaving?.tree.dispose();
    this.island?.dispose();
    this.basket?.dispose();
    this.life?.dispose();
    this.cares.forEach((c) => c.dispose());
    this.stand?.dispose();
    this.sky?.dispose();
    super.dispose();
  }
}
