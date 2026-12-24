// A canvas with a 3D scene: light, size, the loop that draws it, and how it saves power on weak phones
import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  Color,
  Mesh,
  MeshBasicMaterial,
  PCFSoftShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  WebGLRenderer,
  type Texture,
} from "three";

/** 0: weak phone, 1: usual phone, 2: strong phone */
export type Level = 0 | 1 | 2;

/** Telegram for Android tells how strong the phone is; elsewhere the memory and the processor do */
export function guessLevel(): Level {
  const agent = navigator.userAgent;
  const told = /Telegram-Android.*;\s*(LOW|AVERAGE|HIGH)\)/.exec(agent)?.[1];
  if (told) return told === "LOW" ? 0 : told === "AVERAGE" ? 1 : 2;
  if (/iPhone|iPad|Macintosh/.test(agent)) return 2;
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (memory <= 2 || cores <= 4) return 0;
  return memory >= 6 && cores >= 8 && !/Android/.test(agent) ? 2 : 1;
}

const RATIO = [1.25, 1.6, 2];

/** So many pictures in a row, each of which took far too long, mean that the phone cannot do it */
const STUCK = { ms: 400, pictures: 8 };
/** Remembered until the app is closed */
let isTooSlow = false;

/** Without a graphics chip the processor draws, which takes seconds for every picture */
function hasNoChip(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
}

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
    if (!this.request) this.draw(0);
  }

  /**
   * Lets the graphics chip prepare everything in the scene while the page goes on. `compileAsync` of three.js does the
   * same, but throws an error that nobody can catch if the scene is thrown away in the meantime.
   */
  protected async prepare() {
    const { properties } = this.renderer;
    const waiting = this.renderer.compile(this.scene, this.camera);
    while (waiting.size) {
      waiting.forEach((material) => {
        const { currentProgram: program } = properties.get(material) as { currentProgram?: { isReady(): boolean } };
        if (!program || program.isReady()) waiting.delete(material);
      });
      if (waiting.size) await new Promise((resolve) => setTimeout(resolve, 10));
    }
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
    this.stop();
    document.removeEventListener("visibilitychange", this.onVisible);
    this.environment?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
