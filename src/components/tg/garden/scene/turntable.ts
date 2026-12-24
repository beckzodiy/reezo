// Turning and zooming with the fingers. Turning goes on for a moment after the finger lets go.
import { clamp } from "./math";

export class Turntable {
  yaw = 0;
  pitch = 0;
  zoom = 1;
  maxZoom: number;
  /** Moves the view up and down while it is zoomed in (-1 to 1) */
  rise = 0;
  private speed = 0;
  /** The usual side, and whether the view is on its way back to it */
  private start: number;
  private home = false;
  /** How quickly it goes there */
  private pace = 6;
  private fingers = new Map<number, { x: number; y: number }>();
  private gap = 0;
  private tapped = 0;
  private moved = 0;
  /** Called when the view leaves its usual place or is back again */
  onMoved?: (away: boolean) => void;
  onTap?: (x: number, y: number) => void;
  private away = false;

  constructor(
    private element: HTMLElement,
    private options: { start?: number; maxZoom?: number; tilt?: [number, number]; free?: boolean },
  ) {
    this.maxZoom = options.maxZoom ?? 1;
    this.yaw = this.start = options.start ?? 0;
    element.style.touchAction = options.free ? "none" : "pan-y";
    element.addEventListener("pointerdown", this.down);
    element.addEventListener("pointermove", this.move);
    for (const end of ["pointerup", "pointercancel", "lostpointercapture"] as const) element.addEventListener(end, this.up);
    element.addEventListener("wheel", this.wheel, { passive: false });
  }

  private down = (e: PointerEvent) => {
    this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.element.setPointerCapture?.(e.pointerId);
    this.speed = 0;
    this.home = false;
    this.moved = this.fingers.size > 1 ? 99 : 0;
    this.gap = this.spread();
  };

  private move = (e: PointerEvent) => {
    const finger = this.fingers.get(e.pointerId);
    if (!finger) return;
    const [dx, dy] = [e.clientX - finger.x, e.clientY - finger.y];
    finger.x = e.clientX;
    finger.y = e.clientY;
    this.moved += Math.abs(dx) + Math.abs(dy);
    if (this.fingers.size > 1) {
      const gap = this.spread();
      if (this.gap > 0) this.zoomBy(gap / this.gap);
      this.gap = gap;
      return;
    }
    const turn = (dx / this.element.clientWidth) * 3.4;
    this.yaw -= turn;
    this.speed = this.speed * 0.4 - turn * 0.6 * 60;
    if (this.options.tilt) this.pitch = clamp(this.pitch + (dy / this.element.clientHeight) * 2, ...this.options.tilt);
    else if (this.zoom > 1.05) this.rise = clamp(this.rise + (dy / this.element.clientHeight) * 2.2, -1, 1);
  };

  private up = (e: PointerEvent) => {
    if (!this.fingers.delete(e.pointerId)) return;
    this.gap = this.spread();
    if (e.type !== "pointerup" || this.moved > 8) return;
    const now = performance.now();
    if (now - this.tapped < 320) {
      this.reset();
      this.tapped = 0;
    } else {
      this.tapped = now;
      this.onTap?.(e.clientX, e.clientY);
    }
  };

  private wheel = (e: WheelEvent) => {
    // Only with the pinch gesture of a trackpad or Ctrl: the page itself must keep scrolling
    if (!e.ctrlKey) return;
    e.preventDefault();
    this.zoomBy(Math.exp(-e.deltaY * 0.01));
  };

  private spread() {
    const [a, b] = Array.from(this.fingers.values());
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  private zoomBy(factor: number) {
    this.zoom = clamp(this.zoom * factor, 1, this.maxZoom);
    // Zoomed in, a finger moves the view in both ways instead of scrolling the page
    if (!this.options.free) this.element.style.touchAction = this.zoom > 1.05 ? "none" : "pan-y";
  }

  /** Back to the usual view, the short way round */
  reset(pace = 6) {
    this.yaw = this.start + this.turned();
    this.speed = 0;
    this.home = true;
    this.pace = pace;
  }

  /** Turns to another side, which is the usual one from now on */
  face(yaw: number, isAtOnce: boolean) {
    this.start = yaw;
    if (isAtOnce) this.yaw = yaw;
    this.reset(2.6);
  }

  /** How far it is turned away from the usual side, from half a turn to the left to half a turn to the right */
  private turned = () => Math.atan2(Math.sin(this.yaw - this.start), Math.cos(this.yaw - this.start));

  update(dt: number) {
    const { start } = this;
    if (this.home) {
      const k = 1 - Math.exp(-dt * this.pace);
      this.yaw += (start - this.yaw) * k;
      this.pitch -= this.pitch * k;
      this.zoom += (1 - this.zoom) * k;
      this.rise -= this.rise * k;
      if (Math.abs(this.yaw - start) < 0.002 && this.zoom < 1.002) {
        this.home = false;
        this.yaw = start;
        this.zoom = 1;
        this.rise = this.pitch = 0;
      }
      if (!this.options.free) this.element.style.touchAction = "pan-y";
    } else if (!this.fingers.size) {
      this.speed = clamp(this.speed, -7, 7);
      this.yaw += this.speed * dt;
      this.speed *= Math.exp(-dt * 3.2);
      if (Math.abs(this.speed) < 0.01) this.speed = 0;
    } else this.speed *= Math.exp(-dt * 12);
    const away = Math.abs(this.turned()) > 0.12 || this.zoom > 1.04 || Math.abs(this.pitch) > 0.1;
    if (away !== this.away) {
      this.away = away;
      this.onMoved?.(away);
    }
  }

  dispose() {
    this.element.removeEventListener("pointerdown", this.down);
    this.element.removeEventListener("pointermove", this.move);
    for (const end of ["pointerup", "pointercancel", "lostpointercapture"] as const) this.element.removeEventListener(end, this.up);
    this.element.removeEventListener("wheel", this.wheel);
  }
}
