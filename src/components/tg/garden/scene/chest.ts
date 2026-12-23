// The chest after a lesson: it lands, waits for a tap, opens, and a product rises out of its light.
// It stands in front of the darkened page, in the light and in the dark look.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Vector2,
  Vector3,
  ShaderMaterial,
  Color,
  type DirectionalLight,
  type Object3D,
} from "three";
import type { Supply } from "@/lib/garden";
import { model, picture } from "./assets";
import { clamp, lerp, random, smooth } from "./math";
import { makeProduct, type Product } from "./products";
import { groundShadow, pointSize, softSpot } from "./sprites";
import { Stage, type Level } from "./stage";
import { Turntable } from "./turntable";
import { STUDIO, studioLights } from "./viewer";

/** Goes a little too far and comes back, like a heavy lid */
const back = (t: number) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
const SPARKS = 46;

export class ChestScene extends Stage {
  private table: Turntable;
  private chest = new Group();
  private lid?: Object3D;
  private hasp?: Object3D;
  private lamp = new PointLight("#ffd27a", 0, 2.6, 1.6);
  private glow: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private rays: Mesh<PlaneGeometry, ShaderMaterial>;
  private sparks: Points<BufferGeometry, PointsMaterial>;
  private spark: { p: Vector3; v: Vector3; age: number; long: number }[];
  private shadow = groundShadow(2, 0.5);
  private product?: Product;
  private holder = new Group();
  private came = 0;
  private opening = -1;
  private shaking = false;
  private rnd = random(11);
  private dead = false;

  constructor(canvas: HTMLCanvasElement, level: Level, onTap?: () => void) {
    super(canvas, level, true);
    this.renderer.localClippingEnabled = true;
    this.renderer.toneMappingExposure = 0.98;
    this.table = new Turntable(canvas, { start: 0, maxZoom: 1.5, tilt: [-0.25, 0.4], free: true });
    this.table.onTap = onTap;
    this.surround(...STUDIO);
    this.scene.environmentIntensity = 0.8;
    const lights = studioLights();
    const sun = lights[0] as DirectionalLight;
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(level ? 1024 : 512);
    Object.assign(sun.shadow.camera, { left: -1, right: 1, top: 1.2, bottom: -1, near: 1, far: 9 });
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.015;

    // The light in the chest: a warm spot, and soft rays that open upwards
    const blending = AdditiveBlending;
    this.glow = new Mesh(new PlaneGeometry(1.5, 1.1), new MeshBasicMaterial({ map: softSpot(), color: "#ffd27a", transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending }));
    this.glow.position.set(0, 0.46, -0.02);
    this.rays = new Mesh(
      new PlaneGeometry(2.1, 1.35),
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending,
        uniforms: { uTime: { value: 0 }, uShow: { value: 0 }, uColor: { value: new Color().setStyle("#ffcf73", "srgb-linear") } },
        vertexShader: "varying vec2 p;\nvoid main() { p = vec2(uv.x * 2.1 - 1.05, uv.y * 1.35); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: /* glsl */ `
varying vec2 p;
uniform float uTime, uShow;
uniform vec3 uColor;
void main() {
  // Beams that start below the rim and open upwards
  vec2 d = p + vec2(0.0, 0.5);
  float a = atan(d.x, d.y);
  float beams = 0.5 + 0.28 * sin(a * 17.0 + uTime * 0.5) + 0.22 * sin(a * 29.0 - uTime * 0.7 + 1.3);
  float fan = smoothstep(0.78, 0.3, abs(a));
  float far = smoothstep(1.3, 0.15, p.y);
  gl_FragColor = vec4(uColor, uShow * fan * far * far * mix(0.35, 1.0, beams) * smoothstep(0.0, 0.12, p.y));
}`,
      }),
    );
    this.rays.position.set(0, 0.36 + 0.675, -0.04);
    const dots = new BufferGeometry();
    dots.setAttribute("position", new BufferAttribute(new Float32Array(SPARKS * 3).fill(-99), 3));
    this.sparks = new Points(dots, new PointsMaterial({ map: softSpot(), color: "#ffd98a", size: pointSize(0.03), transparent: true, depthWrite: false, toneMapped: false, blending }));
    this.sparks.frustumCulled = false;
    this.spark = Array.from({ length: SPARKS }, () => ({ p: new Vector3(0, -99, 0), v: new Vector3(), age: 9, long: 1 }));
    this.lamp.position.set(0, 0.34, 0.02);
    this.chest.add(this.lamp, this.glow, this.rays);
    this.scene.add(...lights, sun.target, this.shadow, this.chest, this.holder, this.sparks);
  }

  /** The closed chest comes down */
  async load() {
    const [file, medal] = await Promise.all([model("chest"), picture("medal", "color", false)]);
    if (this.dead) return;
    const copy = file.clone(true);
    copy.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) mesh.castShadow = mesh.receiveShadow = true;
    });
    const find = (name: string) => copy.getObjectByName(name)!;
    this.lid = find("treasure_chest_lid");
    this.hasp = find("treasure_chest_lock");
    this.chest.add(copy);

    // The mark of QOODUQ under the lock: a gold coin with a raised rim
    const rim = [[1, 0], [1, 0.008], [0.97, 0.013], [0.9, 0.013], [0.86, 0.008], [0, 0.008]].map(([r, y]) => new Vector2(r * 0.082, y));
    const coin = new LatheGeometry(rim, 40).rotateX(Math.PI / 2);
    const [p, uv] = [coin.attributes.position, coin.attributes.uv];
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 0.168, 0.5 + p.getY(i) / 0.168);
    const mark = new Mesh(coin, new MeshStandardMaterial({ map: medal, metalness: 0.82, roughness: 0.32 }));
    mark.position.set(0, 0.135, 0.262);
    mark.castShadow = true;
    this.chest.add(mark);
    this.renderer.shadowMap.needsUpdate = true;
    await this.prepare();
    if (!this.dead) this.start();
  }

  /** Small impatient movements while the content is on its way */
  shake(on: boolean) {
    this.shaking = on;
  }

  /** Opens the chest. Resolves when the product is out. */
  async open(kind: Supply) {
    const product = await makeProduct(kind);
    if (this.dead) return product.dispose();
    this.product = product;
    this.holder.add(product.group);
    this.holder.visible = false;
    this.shaking = false;
    this.opening = 0;
    await new Promise((done) => window.setTimeout(done, 2300));
  }

  protected frame(dt: number) {
    if (!this.lid || !this.hasp) return;
    this.came = Math.min(1, this.came + dt / 0.75);
    if (this.opening >= 0) this.opening += dt;
    const t = this.opening;
    const time = this.time;

    // It falls, lands with a small bounce, and moves a little now and then
    const c = this.came;
    const high = c < 0.62 ? 1 - (c / 0.62) ** 2 : 0.09 * Math.sin(((c - 0.62) / 0.38) * Math.PI);
    const beat = time % 2.6;
    const nudge = t < 0 && c === 1 && !this.shaking && beat < 0.5 ? Math.sin(beat * 25) * (0.5 - beat) * 0.07 : 0;
    const shake = this.shaking ? Math.sin(time * 34) * 0.018 : 0;
    const gone = smooth(1.0, 2.1, t);
    this.chest.position.set(0, high * 0.75 - gone * 0.1, -gone * 0.35);
    this.chest.rotation.set(0, -0.34 * (1 - smooth(0, 0.6, t)) + this.table.yaw * 0.6 * (1 - gone), nudge + shake);
    const squash = c > 0.6 && c < 1 ? Math.sin(((c - 0.6) / 0.4) * Math.PI) * 0.045 : 0;
    this.chest.scale.set(1 + squash, 1 - squash, 1 + squash);
    this.shadow.scale.setScalar(0.72 + 0.28 * smooth(0, 1, c));
    this.shadow.material.opacity = 0.5 * smooth(0, 1, c);
    this.shadow.position.set(0, Math.min(0, this.chest.position.y - high) - 0.022, this.chest.position.z);

    const lift = t < 0 ? 0 : back(clamp((t - 0.12) / 0.85));
    this.lid.rotation.x = -1.72 * lift - (t < 0 ? Math.max(0, nudge) * 0.8 : 0);
    // The hasp springs up when the lock opens and falls back
    this.hasp.rotation.x = t < 0 ? 0 : -0.9 * Math.sin(Math.PI * clamp(t / 0.7)) ** 2;
    const lit = smooth(0.15, 0.75, t);
    const flicker = 1 + 0.05 * Math.sin(time * 5);
    this.lamp.intensity = lit * lerp(3.6, 2.6, gone) * flicker;
    this.glow.material.opacity = lit * lerp(0.5, 0.45, gone) * flicker;
    this.rays.material.uniforms.uTime.value = time;
    this.rays.material.uniforms.uShow.value = smooth(0.2, 0.9, t) * lerp(0.85, 0.55, gone);
    this.renderer.shadowMap.needsUpdate = true;

    this.table.update(dt);
    if (this.product && t >= 0) {
      const up = smooth(0.55, 1.75, t);
      this.holder.visible = t > 0.45;
      this.holder.position.set(0, lerp(0.02, 0.5, up) + Math.sin(time * 1.6) * 0.012 * gone, lerp(0, 0.34, up));
      this.holder.scale.setScalar(lerp(0.26, 0.74, up));
      this.holder.rotation.set(this.table.pitch * 0.6, lerp(-2.6, 0.24, up) + this.table.yaw * gone, 0);
      this.holder.updateMatrixWorld(true);
      this.product.update();
    }
    this.fly(dt, t);

    // First the chest fills the view, then the product
    const wide = lerp(1.32, 1.36, gone);
    const tall = lerp(1.2, 1.52, smooth(0.3, 1.6, t));
    const slope = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max(tall / 2 / slope, wide / 2 / slope / this.camera.aspect) / this.table.zoom + 0.45;
    const y = lerp(0.36, 0.66, smooth(0.3, 1.6, t));
    const down = 0.24;
    this.camera.position.set(0, y + Math.sin(down) * far, Math.cos(down) * far);
    this.camera.lookAt(0, y, 0);
  }

  /** Sparks that rise out of the light and go out */
  private fly(dt: number, t: number) {
    const place = this.sparks.geometry.attributes.position as BufferAttribute;
    this.spark.forEach((s, i) => {
      s.age += dt;
      if (s.age > s.long && t > 0.25 && this.rnd() < dt * (t < 1.6 ? 2.6 : 0.5)) {
        s.age = 0;
        s.long = 1.1 + this.rnd() * 1.3;
        s.p.set((this.rnd() - 0.5) * 0.7, 0.4, (this.rnd() - 0.5) * 0.3);
        s.v.set((this.rnd() - 0.5) * 0.5, 0.45 + this.rnd() * 0.5, (this.rnd() - 0.3) * 0.4);
      }
      s.v.multiplyScalar(Math.exp(-dt * 0.9));
      s.p.addScaledVector(s.v, dt);
      if (s.age > s.long) s.p.y = -99;
      place.setXYZ(i, s.p.x, s.p.y, s.p.z);
    });
    place.needsUpdate = true;
  }

  override dispose() {
    this.dead = true;
    this.table.dispose();
    this.product?.dispose();
    [this.glow, this.sparks, this.shadow, this.rays].forEach((m) => {
      m.geometry.dispose();
      m.material.dispose();
    });
    super.dispose();
  }
}
