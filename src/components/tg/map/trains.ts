// Trains, and the tram of Istanbul, drive over the map. The pictures of the map have empty rails, and scripts/city/trains.py
// has drawn every wagon from all sides. Here the wagons are put on their way, and then everything is cut away that lies
// behind a cliff, a tower or in a tunnel.

import { wantsStills } from "../bota/sheets";
import { EDITION } from "./places";
import TRAINS from "./trains.json";

interface Wagon {
  /** Its first picture on the sheet, the angle of that, how many there are, and after how many degrees it looks the same */
  first: number;
  from: number;
  count: number;
  same: number;
}
interface Kind {
  /** Size of a picture on the sheet, how far down in it the wheels are, and how many pictures are side by side */
  cell: number[];
  down: number;
  across: number;
  wagons: Record<string, Wagon>;
  /** Its wagons from the front to the end, and by how many degrees each is turned round */
  train: [string, number][];
  long: number;
  wide: number;
  /** From the middle of a wagon to the middle of the next one */
  gap: number;
  /** How far the shadow of the roof falls */
  shadow: number[];
  speed: number;
  /** It drives in both directions */
  both: boolean;
  /** Where the chimney is: how far before the middle, and how high */
  smoke?: number[];
}
interface Line {
  kind: string;
  size: number;
  /** Which part of the picture is needed: left, top, width, height */
  box: number[];
  /** Points that are `step` apart: x and y in the box, and the angle */
  way: number[][];
  step: number;
  /** From where to where on the way something of a train can be seen */
  seen: number[];
  /** Where the first wagon stands when the train waits at a station */
  stop?: number;
  /** How many wagons, if not all */
  count?: number;
}

// Lengths are in units of the ground, of which one is PER_UNIT pixels of the picture. What lies on the ground looks flatter
const { unit: PER_UNIT, flat: FLAT, every: EVERY } = TRAINS;
const KINDS = TRAINS.kinds as unknown as Record<string, Kind>;
/** The railway of a unit, by the number of the unit in the pictures */
export const getLine = (unit: number) => (TRAINS.lines as unknown as Record<string, Line>)[unit] as Line | undefined;

/** Seconds that a train waits at a station, and until the next one comes */
const WAIT = 2.6;
const PAUSE = 2.4;
/** How far before a station it begins to brake */
const BRAKE = 1.3;
/** 30 pictures in a second are enough for something so slow */
const FRAME = 1000 / 31;
/** A puff of smoke every … seconds, and how long it is seen */
const PUFF = 0.42;
const PUFF_LIFE = 2.5;

const images = new Map<string, Promise<HTMLImageElement>>();
function load(name: string): Promise<HTMLImageElement> {
  let image = images.get(name);
  if (!image) {
    image = new Promise((resolve, reject) => {
      const picture = new Image();
      picture.onload = () => resolve(picture);
      picture.onerror = reject;
      picture.src = `/map/${name}.webp?v=${EDITION}`;
    });
    image.catch(() => images.delete(name)); // so that it is tried again
    images.set(name, image);
  }
  return image;
}

/** How far something has come after some seconds if it brakes, waits and starts again at `stop` */
function comeTo(time: number, stop: number | undefined, speed: number): number {
  const brakes = stop === undefined ? Infinity : (stop - BRAKE) / speed;
  if (time <= brakes) return time * speed;
  const long = (2 * BRAKE) / speed; // so long it brakes
  const slow = Math.min(time - brakes, long);
  const again = Math.max(0, time - brakes - long - WAIT);
  const starts = Math.min(again, long);
  const curve = (speed * speed) / (4 * BRAKE);
  return stop! - BRAKE + speed * slow - curve * slow * slow + curve * starts * starts + speed * (again - starts);
}

/** The outline around some points, always in the same direction */
function around(points: number[][]): number[][] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: number[][]) => {
    const line: number[][] = [];
    for (const p of list) {
      const turnsWrong = () => {
        const [a, b] = line.slice(-2);
        return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0;
      };
      while (line.length > 1 && turnsWrong()) line.pop();
      line.push(p);
    }
    return line.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

/** Lets trains drive on a canvas that lies over the box of the line. Gives back how to stop it */
export function runTrains(canvas: HTMLCanvasElement, line: Line, unit: number, isDark: boolean): () => void {
  const kind = KINDS[line.kind];
  const pen = canvas.getContext("2d");
  const { size, way, step, seen } = line;
  const [width, height] = line.box.slice(2);
  const count = line.count ?? kind.train.length;
  const train = [...kind.train.slice(0, count - 1), kind.train[kind.train.length - 1]];
  const gap = kind.gap * size;
  const long = kind.long * size;

  // The place of the first wagon when nothing is seen yet, and when nothing is seen any more
  const from = seen[0] - long / 2;
  const to = seen[1] + (count - 1) * gap + long / 2;
  const trip = (to - from) / kind.speed + (line.stop ? WAIT + (2 * BRAKE) / kind.speed : 0);
  /** Where the first wagon is after some seconds */
  const placeAt = (time: number) => {
    const round = Math.floor(time / (trip + PAUSE));
    const passed = Math.min(time - round * (trip + PAUSE), trip);
    const isBack = kind.both && round % 2 > 0;
    const stop = line.stop && (isBack ? to - line.stop : line.stop - from);
    const far = comeTo(passed, stop, kind.speed);
    return isBack ? to - far : from + far;
  };
  /** x, y and angle at a place of the way, or nothing if it is outside */
  const poseAt = (place: number) => {
    const i = Math.floor(place / step);
    if (i < 0 || i > way.length - 2) return null;
    const share = place / step - i;
    return way[i].map((v, k) => v + (way[i + 1][k] - v) * share);
  };

  const drawWagon = (sheet: HTMLImageElement, name: string, x: number, y: number, angle: number, scale: number) => {
    if (!pen) return;
    const { first, from, count, same } = kind.wagons[name];
    let steps = ((((angle - from) % same) + same) % same) / EVERY;
    if (steps > count) steps = steps > (count + same / EVERY) / 2 ? 0 : count - 1; // no picture for this angle: the next one
    const near = Math.round(steps);
    // Between two pictures the nearest one is turned a little
    const cell = first + (count * EVERY === same ? near % count : Math.min(near, count - 1));
    const [w, h] = kind.cell;
    pen.save();
    pen.translate(x, y);
    pen.rotate(((near - steps) * EVERY * Math.PI) / 180);
    pen.scale(scale, scale);
    pen.drawImage(sheet, (cell % kind.across) * w, Math.floor(cell / kind.across) * h, w, h, -w / 2, -kind.down, w, h);
    pen.restore();
  };

  const draw = (sheet: HTMLImageElement, mask: HTMLImageElement, time: number) => {
    if (!pen) return;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.scale(canvas.width / width, canvas.height / height);
    const front = placeAt(time);
    const wagons = train
      .flatMap(([name, turn], i) => {
        const pose = poseAt(front - i * gap);
        return pose ? [{ name, x: pose[0], y: pose[1], angle: pose[2], turn }] : [];
      })
      .sort((a, b) => a.y - b.y);

    pen.beginPath();
    for (const { x, y, angle } of wagons) {
      const [cos, sin] = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)];
      const corners = [1, -1].flatMap((a) =>
        [1, -1].map((b) => {
          const [along, beside] = [(a * long * 0.95) / 2, (b * kind.wide * size) / 2];
          return [x + (along * cos - beside * sin) * PER_UNIT, y - (along * sin + beside * cos) * PER_UNIT * FLAT];
        })
      );
      const far = corners.map(([cx, cy]) => [cx + kind.shadow[0] * size, cy + kind.shadow[1] * size]);
      around([...corners, ...far]).forEach(([px, py], i) => (i ? pen.lineTo(px, py) : pen.moveTo(px, py)));
      pen.closePath();
    }
    pen.fillStyle = isDark ? "rgba(3, 12, 20, 0.34)" : "rgba(34, 48, 28, 0.36)";
    pen.fill();
    for (const { name, x, y, angle, turn } of wagons) drawWagon(sheet, name, x, y, angle + turn, size);
    pen.globalCompositeOperation = "destination-in";
    pen.drawImage(mask, 0, 0, width, height);
    pen.globalCompositeOperation = "source-over";

    if (!kind.smoke) return;
    const [before, high] = kind.smoke;
    for (let age = PUFF_LIFE - ((PUFF_LIFE - time) % PUFF + PUFF) % PUFF; age > 0; age -= PUFF) {
      const place = placeAt(Math.max(0, time - age)) + before;
      const pose = place > seen[0] && place < seen[1] - 0.2 ? poseAt(place) : null;
      if (!pose) continue;
      pen.globalAlpha = Math.min(1, age * 5, (PUFF_LIFE - age) / 1.3);
      drawWagon(sheet, "smoke", pose[0] - age * 9, pose[1] - high - age * 21 + 12, 0, 0.2 + age * 0.24);
    }
    pen.globalAlpha = 1;
  };

  // The first train is already there when the student comes
  const rest = line.stop ? (line.stop - from + BRAKE) / kind.speed + 0.6 : ((seen[0] + seen[1] + (count - 1) * gap) / 2 - from) / kind.speed;
  let hasLeft = false;
  let isSeen = false;
  let frame = 0;
  let begun = 0;
  let drawn = 0;
  let pictures: HTMLImageElement[] | null = null;
  const tick = (now: number) => {
    frame = 0;
    if (!pictures || !isSeen) return;
    begun ||= now;
    if (now - drawn >= FRAME - 4) {
      drawn = now;
      draw(pictures[0], pictures[1], rest + (now - begun) / 1000);
    }
    if (!wantsStills()) frame = requestAnimationFrame(tick);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      isSeen = entries[entries.length - 1].isIntersecting;
      if (!isSeen || frame) return;
      if (pictures) {
        frame = requestAnimationFrame(tick);
        return;
      }
      Promise.all([load(`train-${line.kind}${isDark ? "-night" : ""}`), load(`train-way-${unit}`)]).then(
        (loaded) => {
          if (hasLeft || pictures) return;
          pictures = loaded;
          // As many pixels as the screen has there, but not more than the pictures have
          const share = Math.min(1, (canvas.clientWidth * window.devicePixelRatio) / width || 1);
          canvas.width = Math.round(width * share);
          canvas.height = Math.round(height * share);
          if (pen) pen.imageSmoothingQuality = "high";
          canvas.dataset.ready = "";
          frame ||= requestAnimationFrame(tick);
        },
        () => {} // then the rails stay empty
      );
    },
    { rootMargin: "300px" }
  );
  observer.observe(canvas);
  return () => {
    hasLeft = true;
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
