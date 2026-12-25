// How the drop of glass on the tab bar moves. Its whole way is calculated when it starts, and from then on the phone
// shows it without asking the page. So it never stands still, not even while the page of a tab is being built.

/** A weight on a spring: where it starts, how fast it is there, and where it comes to rest */
interface Way {
  from: number;
  speed: number;
  to: number;
}

const PLACE = { stiffness: 380, damping: 30 };
const LIFT = { stiffness: 420, damping: 24 };
/** Both have come to rest by then */
const SECONDS = 0.6;
/** So many points of the way are calculated. The phone goes straight from one to the next */
const STEPS = 30;

/** Where the weight is after some seconds, and how fast */
function swing({ stiffness, damping }: typeof PLACE, { from, speed, to }: Way, seconds: number): [place: number, speed: number] {
  const fading = damping / 2;
  const turning = Math.sqrt(stiffness - fading ** 2);
  const a = from - to;
  const b = (speed + fading * a) / turning;
  const left = Math.exp(-fading * seconds);
  const [cos, sin] = [Math.cos(turning * seconds), Math.sin(turning * seconds)];
  return [to + left * (a * cos + b * sin), left * ((b * turning - fading * a) * cos - (a * turning + fading * b) * sin)];
}

export class Drop {
  /** Counted in tabs, from 0 */
  private place: Way;
  /** 1 while it is held */
  private lift: Way = { from: 0, speed: 0, to: 0 };
  private running: Animation[] = [];
  /** While a finger pulls it: the next picture, and when the way began */
  private request = 0;
  private began = 0;

  /** `panes` are the two halves of the drop. The icons under it get bigger when it comes */
  constructor(
    private panes: Element[],
    private icons: Element[],
    index: number
  ) {
    this.place = { from: index, speed: 0, to: index };
    this.draw(SECONDS);
  }

  /** Runs to a tab, or follows a finger that pulls it, also between two tabs */
  go(place: number, isHeld = false, isPulled = false) {
    if (place === this.place.to && +isHeld === this.lift.to && !isPulled) return;
    const seconds = this.stop();
    const [from, speed] = swing(PLACE, this.place, seconds);
    const [high, rising] = swing(LIFT, this.lift, seconds);
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.place = { from, speed, to: place };
    this.lift = { from: high, speed: rising, to: isCalm ? 0 : +isHeld };
    if (isCalm) this.draw(SECONDS);
    else if (isPulled) this.follow();
    else this.run();
  }

  /** Lets go of the animations. Returns how long the drop has been on its way */
  stop(): number {
    let seconds = SECONDS;
    if (this.request) seconds = (performance.now() - this.began) / 1000;
    else if (this.running.length) seconds = Number(this.running[0].currentTime) / 1000;
    cancelAnimationFrame(this.request);
    this.request = 0;
    this.running.forEach((animation) => animation.cancel());
    this.running = [];
    return Math.min(seconds, SECONDS);
  }

  /** How everything looks on the way: the drop is longer while it is fast, and bigger while it is held */
  private look(seconds: number): string[] {
    const [place, speed] = swing(PLACE, this.place, seconds);
    const [lift] = swing(LIFT, this.lift, seconds);
    const wide = 1 + lift * 0.1 + Math.min(Math.abs(speed) * 0.012, 0.16);
    const high = 1 + lift * 0.1 - Math.min(Math.abs(speed) * 0.008, 0.1);
    const pane = `translateX(${(place * 100).toFixed(2)}%) scale(${wide.toFixed(4)}, ${high.toFixed(4)})`;
    const icon = (_: Element, i: number) => `scale(${(1 + 0.12 * Math.max(0, 1 - Math.abs(place - i))).toFixed(4)})`;
    return [...this.panes.map(() => pane), ...this.icons.map(icon)];
  }

  private draw(seconds: number) {
    const all = [...this.panes, ...this.icons] as HTMLElement[];
    this.look(seconds).forEach((transform, i) => (all[i].style.transform = transform));
  }

  /** The phone shows the way by itself */
  private run() {
    const looks = Array.from({ length: STEPS + 1 }, (_, i) => this.look((i / STEPS) * SECONDS));
    this.draw(SECONDS); // what stays when the animations are over
    [...this.panes, ...this.icons].forEach((element, i) => {
      const transform = looks.map((look) => look[i]);
      if (transform.every((it) => it === transform[0])) return;
      this.running.push(element.animate({ transform }, SECONDS * 1000));
    });
  }

  /** A finger can go anywhere at any time, so every picture is calculated when it is needed */
  private follow() {
    this.began = performance.now();
    const next = () => {
      const seconds = (performance.now() - this.began) / 1000;
      this.draw(seconds);
      this.request = seconds < SECONDS ? requestAnimationFrame(next) : 0;
    };
    next();
  }
}
