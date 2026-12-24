// What happens in front of the tree during an introduction: things that float there, and the celebration of Premium
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Euler,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Quaternion,
  ShaderMaterial,
  Vector3,
  type MeshStandardMaterial,
  type Texture,
} from "three";
import { BEATS, BURST, LAND, SHAKES, type Beat, type Celebration, type Hero } from "../celebration";
import { picture } from "./assets";
import { groundAt } from "./island";
import { clamp, lerp, random, smooth } from "./math";
import { pointSize, softSpot } from "./sprites";
import type { Level } from "./stage";
import { BOX, free, makeBadge, makeCoins, makeCup, makeGift, makeHeart } from "./treasures";

/** What the things have to know about the garden */
export interface Place {
  /** Side from which the camera looks */
  yaw: number;
  crown: Vector3;
  spread: number;
  /** What shiny things mirror */
  mirror: Texture | null;
}

/** Goes a little too far and comes back */
const back = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const slowDown = (t: number) => 1 - (1 - t) ** 3;

/** The gift box stands so far from the trunk */
const FRONT = 1.3;
/** The rays come from behind the badge */
const BEHIND = new Vector3(0, 0, 0.55);
const COLORS = ["#ffc52e", "#58cc02", "#1cb0f6", "#ff4b4b", "#ffffff", "#ff9600"];
const SPARKS = 40;

interface Actor {
  group: Group;
  update?: (time: number, open: number) => void;
  isWanted: boolean;
  /** Seconds since it came */
  t: number;
  /** 0 while it is there, 1 when it has gone */
  away: number;
}

/** Everything is made at the beginning, so that nothing has to be prepared in the middle of a movement. */
export class Show {
  readonly group = new Group();
  /** How golden the light on the tree is, from 0 to 1 */
  gold = 0;
  /** Turns with the camera, so that everything in it is always seen from the front */
  private front = new Group();
  private actors: Record<Hero, Actor>;
  private box: Actor & { lid: Group } = { ...makeGift(), isWanted: false, t: 0, away: 1 };
  private rays: Mesh<PlaneGeometry, ShaderMaterial>;
  private sparks: Points<BufferGeometry, PointsMaterial>;
  private spark: { p: Vector3; age: number; long: number }[];
  private confetti: Confetti;
  private celebration?: { kind: Celebration; t: number; next: number; onBeat: (beat: Beat) => void };
  private shine = 0;
  private time = 0;
  private rnd = random(4);

  /** The only file that is needed */
  static files = () => picture("medal", "color", false);

  constructor(level: Level, medal: Texture) {
    const actor = (made: Pick<Actor, "group" | "update">): Actor => {
      made.group.visible = false;
      this.front.add(made.group);
      return { ...made, isWanted: false, t: 0, away: 1 };
    };
    this.actors = {
      coins: actor(makeCoins(medal)),
      cup: actor({ group: makeCup() }),
      heart: actor({ group: makeHeart() }),
      badge: actor({ group: makeBadge() }),
    };
    this.box.group.visible = false;
    this.rays = new Mesh(
      new PlaneGeometry(9, 9),
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uShow: { value: 0 }, uColor: { value: new Color().setStyle("#ffd05a", "srgb-linear") } },
        vertexShader: "varying vec2 p;\nvoid main() { p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: /* glsl */ `
varying vec2 p;
uniform float uTime, uShow;
uniform vec3 uColor;
void main() {
  float r = length(p);
  float a = atan(p.y, p.x);
  float beams = 0.65 * pow(0.5 + 0.5 * sin(a * 11.0 + uTime * 0.4), 2.0) + 0.45 * pow(0.5 + 0.5 * sin(a * 7.0 - uTime * 0.3 + 1.0), 3.0);
  float far = smoothstep(max(uShow, 0.06), 0.05, r);
  gl_FragColor = vec4(uColor, min(1.0, uShow) * (beams * far * far * 0.85 + 0.5 * smoothstep(0.32, 0.0, r)));
}`,
      }),
    );
    this.rays.visible = false;
    const dots = new BufferGeometry();
    dots.setAttribute("position", new BufferAttribute(new Float32Array(SPARKS * 3).fill(-99), 3));
    this.sparks = new Points(dots, new PointsMaterial({ map: softSpot(), color: "#ffe08a", size: pointSize(0.12), transparent: true, depthWrite: false, toneMapped: false, blending: AdditiveBlending }));
    this.sparks.frustumCulled = false;
    this.spark = Array.from({ length: SPARKS }, () => ({ p: new Vector3(0, -99, 0), age: 9, long: 1 }));
    this.confetti = new Confetti(level ? 110 : 60);
    this.front.add(this.rays, this.confetti.mesh);
    this.group.add(this.front, this.box.group, this.sparks);
  }

  private bring(actor: Actor) {
    if (actor.isWanted) return;
    Object.assign(actor, { isWanted: true, t: 0, away: 0 });
  }

  /** Brings something to the front of the tree, or nothing. What was there before goes away. */
  present(hero: Hero | null) {
    this.celebration = undefined;
    this.box.isWanted = false;
    for (const name of Object.keys(this.actors) as Hero[]) if (name !== hero) this.actors[name].isWanted = false;
    if (hero) this.bring(this.actors[hero]);
  }

  /** `onBeat` is called at every moment that can be felt or heard */
  celebrate(kind: Celebration, yaw: number, onBeat: (beat: Beat) => void) {
    this.present(null);
    this.celebration = { kind, t: 0, next: 0, onBeat };
    this.bring(this.actors.badge);
    if (kind === "premium") return;
    // The box stays where it lands, while the camera moves on
    this.bring(this.box);
    this.box.group.position.set(Math.sin(yaw) * FRONT, 0, Math.cos(yaw) * FRONT);
    this.box.group.rotation.y = yaw + 0.5;
  }

  update(dt: number, place: Place) {
    this.time += dt;
    const show = this.celebration;
    if (show) {
      show.t += dt;
      const beats = BEATS[show.kind];
      while (show.next < beats.length && show.t >= beats[show.next][0]) {
        const [, beat] = beats[show.next++];
        show.onBeat(beat);
        if (beat === "burst") this.confetti.burst(show.kind === "gift" ? new Vector3(0, 1, FRONT) : this.home(place));
      }
    }
    const since = show ? show.t - BURST[show.kind] : -1;
    // For a moment the tree is golden
    const wanted = since > 0 && since < 1.8 ? 1 : 0;
    this.gold += (wanted - this.gold) * (1 - Math.exp(-dt * (wanted ? 7 : 1.8)));
    this.shine += ((since > 0 ? 1.05 : 0) - this.shine) * (1 - Math.exp(-dt * 3));

    this.front.rotation.y = place.yaw;
    const home = this.home(place);
    for (const actor of Object.values(this.actors)) this.move(actor, dt, home, place);
    this.rays.visible = this.shine > 0.01;
    this.rays.position.copy(this.actors.badge.group.position).sub(BEHIND);
    this.rays.material.uniforms.uTime.value = this.time;
    this.rays.material.uniforms.uShow.value = this.shine;
    this.moveBox(dt, place);
    this.confetti.update(dt);
    this.glitter(dt, place);
  }

  /** The place in front of the crown */
  private home = ({ crown, spread }: Place) => new Vector3(0, clamp(crown.y * 0.92, 1.5, 2.5), spread + 0.75);

  /** Lets something come or go. Returns false if it is not there. */
  private pass(actor: Actor, dt: number, mirror: Texture | null) {
    actor.t += dt;
    if (!actor.isWanted) actor.away = Math.min(1, actor.away + dt / 0.35);
    actor.group.visible = actor.away < 1;
    if (!actor.group.visible) return false;
    actor.group.traverse((o) => {
      const material = (o as Mesh).material as MeshStandardMaterial | undefined;
      if (material) [material.envMap, material.envMapIntensity] = [mirror, 0.95];
    });
    return true;
  }

  private move(actor: Actor, dt: number, home: Vector3, { mirror }: Place) {
    if (!this.pass(actor, dt, mirror)) return;
    const { group, t } = actor;
    const show = this.celebration;
    // Usually it rises, turns once and is there
    let come = slowDown(clamp(t / 0.8));
    let turn = (1 - come) * -3;
    let size = back(clamp(t / 0.8));
    let from = new Vector3(0, home.y - 0.7, home.z);
    if (show && actor.isWanted) {
      const isGift = show.kind === "gift";
      const [start, long] = isGift ? [BURST.gift, 1.1] : [0, BURST.premium];
      const way = clamp((show.t - start) / long);
      // Out of the box, or from high above. It lands with a small push
      from = isGift ? new Vector3(0, groundAt(0, FRONT) + BOX * 0.8, FRONT) : new Vector3(0, home.y + 3.6, home.z + 2.5);
      come = isGift ? smooth(0, 1, way) : slowDown(way);
      turn = (1 - slowDown(way)) * (isGift ? -9 : -16);
      const since = show.t - start - long;
      size = lerp(isGift ? 0.12 : 0.4, 1, come) * (since > 0 ? 1 + 0.17 * Math.exp(-since * 5) * Math.cos(since * 17) : 1);
      group.visible = show.t >= start;
    }
    const gone = smooth(0, 1, actor.away);
    group.position.lerpVectors(from, home, come);
    group.position.y += Math.sin(this.time * 1.6) * 0.045 + gone * 0.5;
    group.scale.setScalar(Math.max(0.001, size * (1 - gone)));
    // The coins turn by themselves
    group.rotation.y = turn + (actor.update ? 0 : Math.sin(this.time * 1.1) * 0.42);
    actor.update?.(this.time, come);
  }

  private moveBox(dt: number, { mirror }: Place) {
    if (!this.pass(this.box, dt, mirror)) return;
    const { group, lid, t, away } = this.box;
    // It falls, lands with a bounce, and what is in it wants to get out
    const fall = t < LAND ? 1 - (t / LAND) ** 2 : 0;
    const bounce = t > LAND && t < LAND + 0.32 ? Math.sin(((t - LAND) / 0.32) * Math.PI) : 0;
    let [lean, hop, lift] = [0, 0, 0];
    SHAKES.forEach((start, i) => {
      const s = (t - start) / 0.42;
      if (s < 0 || s > 1) return;
      const strong = (1 - s) * (0.75 + i * 0.25);
      lean = Math.sin(s * 19) * 0.11 * strong;
      hop = Math.sin(s * Math.PI) * 0.1 * strong;
      lift = Math.abs(Math.sin(s * 13)) * 0.06 * strong;
    });
    const open = t - BURST.gift;
    const crouch = smooth(-0.28, -0.05, open) * (1 - smooth(0, 0.12, open));
    const flat = bounce * 0.07 + crouch * 0.13 - (open > 0 ? 0.1 * Math.exp(-open * 6) * Math.cos(open * 20) : 0);
    group.position.y = groundAt(group.position.x, group.position.z) - 0.03 + fall * 4.2 + bounce * 0.14 + hop;
    group.rotation.z = lean + fall * 0.25;
    group.scale.set(1 + flat * 0.6, 1 - flat, 1 + flat * 0.6).multiplyScalar(Math.max(0.001, 1 - smooth(0, 1, away)));
    // The lid flies away in a bow
    const u = Math.max(0, open);
    lid.position.set(u * 1.7, BOX + lift + u * 5.4 - u * u * 4.4, -u * 0.6);
    lid.rotation.set(u * -2.2, u * 1.4, u * -4.5);
    lid.scale.setScalar(Math.max(0.001, 1 - smooth(0.75, 1.15, u)));
  }

  /** Golden sparks rise out of the leaves */
  private glitter(dt: number, { crown, spread }: Place) {
    const at = this.sparks.geometry.attributes.position as BufferAttribute;
    this.spark.forEach((s, i) => {
      s.age += dt;
      if (s.age > s.long && this.rnd() < dt * this.gold * 5) {
        s.age = 0;
        s.long = 0.9 + this.rnd() * 1.1;
        const a = this.rnd() * 6.28;
        s.p.set(crown.x + Math.cos(a) * spread, crown.y + (this.rnd() - 0.5) * 2.2, crown.z + Math.sin(a) * spread);
      }
      s.p.y += dt * 0.5;
      if (s.age > s.long) s.p.y = -99;
      at.setXYZ(i, s.p.x, s.p.y, s.p.z);
    });
    at.needsUpdate = true;
    this.sparks.visible = this.gold > 0.02 || this.spark.some((s) => s.age < s.long);
  }

  dispose() {
    free(this.group);
    this.confetti.mesh.dispose();
  }
}

/** Colorful paper that flies out of one point and flutters down */
class Confetti {
  readonly mesh: InstancedMesh<PlaneGeometry, MeshLambertMaterial>;
  private pieces: { p: Vector3; v: Vector3; turn: Vector3; size: number }[];
  private age = 99;
  private rnd = random(8);

  constructor(count: number) {
    this.mesh = new InstancedMesh(new PlaneGeometry(1, 0.62), new MeshLambertMaterial({ side: DoubleSide }), count);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.pieces = Array.from({ length: count }, (_, i) => {
      this.mesh.setColorAt(i, new Color(COLORS[i % COLORS.length]));
      return { p: new Vector3(), v: new Vector3(), turn: new Vector3(), size: 0.1 + this.rnd() * 0.07 };
    });
  }

  burst(from: Vector3) {
    this.age = 0;
    this.mesh.visible = true;
    for (const piece of this.pieces) {
      const a = this.rnd() * Math.PI * 2;
      const wide = Math.sqrt(this.rnd()) * 4.6;
      piece.p.copy(from);
      piece.v.set(Math.cos(a) * wide, 3 + this.rnd() * 5.5, Math.sin(a) * wide * 0.5 + 0.8);
      piece.turn.set(this.rnd() * 9 - 4.5, this.rnd() * 9 - 4.5, this.rnd() * 6.28);
    }
  }

  update(dt: number) {
    if (!this.mesh.visible) return;
    this.age += dt;
    if (this.age > 4.2) return void (this.mesh.visible = false);
    const [m, q, e, scale] = [new Matrix4(), new Quaternion(), new Euler(), new Vector3()];
    const slow = Math.exp(-dt * 1.9);
    this.pieces.forEach(({ p, v, turn, size }, i) => {
      v.multiplyScalar(slow);
      v.y -= dt * 4.2;
      p.addScaledVector(v, dt);
      p.x += Math.sin(this.age * 3 + turn.z) * dt * 0.35;
      q.setFromEuler(e.set(this.age * turn.x, this.age * turn.y, turn.z));
      m.compose(p, q, scale.setScalar(size * smooth(0, 0.12, this.age) * (1 - smooth(3.2, 4.1, this.age))));
      this.mesh.setMatrixAt(i, m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
