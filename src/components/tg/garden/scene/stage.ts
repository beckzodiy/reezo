// A canvas with a 3D scene: light, size, the loop that draws it, and how it saves power on weak phones
import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  Color,
  DoubleSide,
  FrontSide,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  PCFSoftShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  RGBADepthPacking,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Texture,
  WebGLRenderer,
  WebGLRenderTarget,
  type IUniform,
  type Material,
  type MeshStandardMaterial,
  type Object3D,
} from "three";
import type { Level } from "@/lib/phone";

export { guessLevel, type Level } from "@/lib/phone";

const RATIO = [1.25, 1.6, 2];
/** The shadow of a surface is thrown by its other side, as in WebGLShadowMap */
const SHADOW_SIDE = { [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide };

/** So many pictures in a row, each of which took far too long, mean that the phone cannot do it */
const STUCK = { ms: 400, pictures: 8 };
/** Remembered until the app is closed */
let isTooSlow = false;

/** Without a graphics chip the processor draws, which takes seconds for every picture */
function hasNoChip(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
}

/** Lets the page do something else in between, so that it never stands still for long */
export const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));

export abstract class Stage {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(28, 1, 0.1, 80);
  protected renderer: WebGLRenderer;
  protected width = 1;
  protected height = 1;
  /** Seconds since the start */
  protected time = 0;
  private environment?: Texture;
  private ratio: number;
  private request = 0;
  private last = 0;
  private slow = 0;
  private drawn = 0;
  private stuck = 0;
  private wanted = false;
  private isPreparing = false;
  private isGone = false;
  /** The phone turned out to be too slow. From now on no scene opens, and pictures are shown instead. */
  onTooSlow?: () => void;

  constructor(
    protected canvas: HTMLCanvasElement,
    readonly level: Level,
    alpha = false,
  ) {
    // Throws if the phone cannot draw in 3D, or not fast enough: the caller then shows a picture
    if (isTooSlow) throw new Error("This device is too slow");
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: "high-performance" });
    if (hasNoChip(this.renderer.getContext())) {
      isTooSlow = true;
      this.renderer.forceContextLoss();
      throw new Error("This device has no graphics chip");
    }
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    // Asking for errors makes the page wait for every shader
    this.renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    // three.js asks for this at the first picture. By then the graphics chip has a lot to do, and the page would wait for all of it
    this.renderer.capabilities.getMaxAnisotropy();
    this.ratio = Math.min(window.devicePixelRatio || 1, RATIO[level]);
    document.addEventListener("visibilitychange", this.onVisible);
  }

  /** `dt` is the time since the last picture in seconds */
  protected abstract frame(dt: number): void;

  /** What shiny things mirror: a sky with a sun, and the ground */
  protected surround(sky: string, horizon: string, ground: string, sun = 14) {
    this.environment?.dispose();
    const scene = new Scene();
    const dome = new Mesh(
      new SphereGeometry(10, 24, 16),
      new ShaderMaterial({
        side: BackSide,
        uniforms: { a: { value: new Color(sky) }, b: { value: new Color(horizon) }, c: { value: new Color(ground) } },
        vertexShader: "varying vec3 p;\nvoid main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader:
          "varying vec3 p;\nuniform vec3 a, b, c;\nvoid main() { float y = normalize(p).y; gl_FragColor = vec4(y > 0.0 ? mix(b, a, smoothstep(0.0, 0.7, y)) : mix(b * 0.7, c, smoothstep(0.0, -0.25, y)), 1.0); }",
      }),
    );
    const lamp = new Mesh(new BoxGeometry(2.6, 2.6, 0.1), new MeshBasicMaterial({ color: new Color(sun, sun * 0.95, sun * 0.85) }));
    lamp.position.set(-4, 6.6, 4.6);
    lamp.lookAt(0, 0, 0);
    const window2 = new Mesh(new BoxGeometry(1.2, 4, 0.1), new MeshBasicMaterial({ color: new Color(3, 3.1, 3.3) }));
    window2.position.set(6.5, 2, 3);
    window2.lookAt(0, 0, 0);
    scene.add(dome, lamp, window2);
    const maker = new PMREMGenerator(this.renderer);
    this.environment = maker.fromScene(scene, 0.02).texture;
    this.scene.environment = this.environment;
    maker.dispose();
    [dome, lamp, window2].forEach((m) => {
      m.geometry.dispose();
      m.material.dispose();
    });
  }

  resize(width: number, height: number) {
    if (width < 2 || height < 2) return;
    this.width = width;
    this.height = height;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    // Drawing now would make the page stand still until everything is prepared
    if (!this.request && !this.isPreparing) this.draw(0);
  }

  /**
   * Lets the graphics chip prepare everything in the scene, or something that will come into it, while the page goes on:
   * first the shaders and then the pictures. Otherwise the page would stand still when they are drawn for the first time.
   * `compileAsync` of three.js does a part of it, but throws an error that nobody can catch if the scene is thrown away
   * in the meantime.
   */
  protected async prepare(added: Object3D = this.scene) {
    const { renderer, scene, camera } = this;
    this.isPreparing = true;
    const waiting = renderer.compile(added, camera, scene);
    const materials = Array.from(waiting);
    this.compileShadows(added).forEach((material) => waiting.add(material));
    /** What three.js has made for a material */
    const made = (material: Material) =>
      renderer.properties.get(material) as { currentProgram?: { isReady(): boolean }; uniforms?: Record<string, IUniform> };
    while (waiting.size) {
      waiting.forEach((material) => {
        const { currentProgram: program } = made(material);
        if (!program || program.isReady()) waiting.delete(material);
      });
      if (waiting.size) await new Promise((resolve) => setTimeout(resolve, 10));
    }
    const pictures = materials
      .flatMap((material) => [...Object.values(material), ...Object.values(made(material).uniforms ?? {}).map(({ value }) => value)])
      .filter((value) => value instanceof Texture);
    for (const picture of Array.from(new Set<Texture>(pictures))) {
      if (this.isGone) return;
      renderer.initTexture(picture);
      await breathe();
    }
    this.isPreparing = false;
    if (!this.request) this.draw(0); // what `resize` has left out
  }

  /** Shadows are drawn with shaders of their own, which three.js forgets to prepare */
  private compileShadows(added: Object3D): Set<Material> {
    const { renderer, scene, camera } = this;
    const casters: Object3D[] = [];
    added.traverse((object) => {
      const { castShadow, customDepthMaterial, material } = object as Mesh<Mesh["geometry"], MeshStandardMaterial>;
      if (!castShadow || !material) return;
      const depth = (customDepthMaterial ?? new MeshDepthMaterial({ depthPacking: RGBADepthPacking })) as MeshDepthMaterial;
      const { map, alphaMap, alphaTest, shadowSide, side } = material;
      Object.assign(depth, { map, alphaMap, alphaTest, side: shadowSide ?? SHADOW_SIDE[side] });
      casters.push(Object.create(object, { material: { value: depth } }));
    });
    // They are drawn into a picture and not on the screen, which makes a difference for the shader
    const picture = new WebGLRenderTarget(1, 1);
    renderer.setRenderTarget(picture);
    const all = { traverse: (visit: (object: Object3D) => void) => casters.forEach(visit), traverseVisible() {} };
    const materials = renderer.compile(all as unknown as Object3D, camera, scene);
    renderer.setRenderTarget(null);
    picture.dispose();
    return materials;
  }

  start() {
    this.wanted = true;
    if (this.request || document.hidden) return;
    this.last = performance.now();
    this.request = requestAnimationFrame(this.loop);
  }

  stop() {
    this.wanted = false;
    this.halt();
  }

  private halt() {
    cancelAnimationFrame(this.request);
    this.request = 0;
  }

  private onVisible = () => (document.hidden ? this.halt() : this.wanted && this.start());

  private loop = (now: number) => {
    this.request = requestAnimationFrame(this.loop);
    const past = now - this.last;
    // A weak phone draws every second picture, which keeps it cool and the page smooth
    if (this.level === 0 && past < 28) return;
    this.last = now;
    this.watch(past);
    if (this.request) this.draw(Math.min(past / 1000, 0.1));
  };

  private draw(dt: number) {
    this.time += dt;
    this.drawn++;
    // The shadows of leaves in the wind move slowly: they need not be new in every picture
    this.renderer.shadowMap.needsUpdate ||= this.drawn % [4, 3, 2][this.level] === 1;
    this.frame(dt);
    this.renderer.render(this.scene, this.camera);
  }

  /** If drawing takes too long, the picture gets a little coarser instead of jerky */
  private watch(past: number) {
    this.stuck = past > STUCK.ms ? this.stuck + 1 : 0;
    if (this.stuck === STUCK.pictures) {
      isTooSlow = true;
      this.onTooSlow?.();
    }
    if (this.stuck) return;
    this.slow = this.slow * 0.96 + (past > (this.level === 0 ? 46 : 27) ? 1 : 0) * 0.04;
    if (this.slow > 0.6 && this.ratio > 0.9 && this.drawn > 40) {
      this.ratio = Math.max(0.9, this.ratio * 0.82);
      this.slow = 0;
      this.resize(this.width, this.height);
    }
  }

  /** The picture as it is now, for a transition or a test */
  snapshot(type = "image/png") {
    this.draw(0);
    return this.canvas.toDataURL(type);
  }

  dispose() {
    this.isGone = true;
    this.stop();
    document.removeEventListener("visibilitychange", this.onVisible);
    this.environment?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
