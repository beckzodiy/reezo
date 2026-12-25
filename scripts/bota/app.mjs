// Makes the pictures of the Mini App out of the movements.
//   node scripts/bota/app.mjs [movement …]
// Every movement becomes three files in public/bota: <name>.avif is a sheet with all its pictures side by side.
// <name>-small.avif is the same with fewer pixels, for weak phones and slow connections. <name>.webp is a single
// picture. Where they belong and when they are shown is written to pictures.json.
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { draw } from "./browser.mjs";
import { fillAround } from "./edges.mjs";
import { FOLDER, saveTable } from "./table.mjs";

/** The movements that the app uses, and the moment of the single picture in seconds */
const MOMENTS = {
  idle: 0, hello: 1, walk: 0.3, happy: 0.2, cheer: 0.6, star: 1.2, dance: 0.5, sad: 1.5, cry: 0.8, sleep: 1.5, love: 1, laugh: 0.8,
  ok: 1, think: 1.5, shock: 0.9, please: 1.2, tea: 1.2, read: 1.5, write: 1.2, listen: 0.5, speak: 1.3, water: 1.6, trophy: 0.4,
  grad: 2, gift: 1.5, streak: 1.5, strong: 1.3,
};

const PIXELS = 120; // for one unit of the world, in which Bo'ta is 3.3 high
const SMALL = 80;
/** Width and height of the pictures can be divided by this, so that the small ones have whole pixels too */
const BLOCK = 6;
const FPS = 25;
/** Every phone that knows the format can show a picture of this size (AVIF Baseline Profile). It unpacks to 36 megabytes */
const MAX_SHEET = { side: 4096, pixels: 8_912_896 };
/** The camera always stands at the same place, so that one movement can follow another. This is all it sees */
const STAGE = { x: 0, y: 2.1, wide: 5.2, high: 5.6 };
const MARGIN = 5; // pixels

/** Runs a program, with something to read if there is `input` */
function run(program, args, input) {
  return new Promise((resolve, reject) => {
    const it = spawn(program, args.map(String), { stdio: [input ? "pipe" : "ignore", "ignore", "pipe"] });
    let said = "";
    it.stderr.on("data", (text) => (said += text));
    it.on("error", reject);
    it.on("close", (code) => (code ? reject(new Error(`${program}: ${said.slice(-800)}`)) : resolve()));
    it.stdin?.on("error", () => {});
    it.stdin?.end(input);
  });
}

const raw = ([width, height]) => ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${width}x${height}`];

/** How many of the pictures fit on a sheet, and how many side by side */
function fit([width, height], count) {
  for (let number = count; ; number--) {
    const [columns] = Array.from({ length: number }, (_, i) => [i + 1, Math.ceil(number / (i + 1))])
      .filter(([x, y]) => Math.max(x * width, y * height) <= MAX_SHEET.side && x * width * y * height <= MAX_SHEET.pixels)
      .sort(([a, b], [c, d]) => a * b - c * d || Math.abs(a * width - b * height) - Math.abs(c * width - d * height))
      .map(([x]) => x);
    if (columns) return { number, columns };
  }
}

/**
 * Chooses the pictures if there is not enough room for all, so that what is seen differs from the whole film as
 * little as possible. Slow parts need fewer pictures than fast ones.
 */
function choose(frames, [width, height], wanted) {
  const STEP = 5; // it is enough to compare some of the pixels
  const small = frames.map((frame) => {
    const list = [];
    for (let y = 2; y < height; y += STEP)
      for (let x = 2; x < width; x += STEP) {
        const i = (y * width + x) * 4;
        const a = frame[i + 3] / 255;
        list.push(frame[i] * a, frame[i + 1] * a, frame[i + 2] * a, frame[i + 3]);
      }
    return Float32Array.from(list);
  });
  const n = frames.length;
  const differ = (a, b) => small[a].reduce((sum, value, i) => sum + (value - small[b][i]) ** 2, 0) / small[a].length;
  // cost[from][to]: picture `from` stays until before `to`
  const cost = Array.from({ length: n }, (_, from) => {
    const list = [0, 0];
    for (let to = from + 2; to <= n; to++) list[to - from] = list[to - from - 1] + (to - from <= 8 ? differ(from, to - 1) : Infinity);
    return list;
  });
  // The best way to get to every picture with a certain number of steps
  let best = Array(n + 1).fill(Infinity);
  best[0] = 0;
  const came = [];
  for (let k = 0; k < wanted; k++) {
    const next = Array(n + 1).fill(Infinity);
    const from = Array(n + 1).fill(0);
    for (let to = 1; to <= n; to++)
      for (let f = Math.max(0, to - 8); f < to; f++) {
        const sum = best[f] + cost[f][to - f];
        if (sum < next[to]) [next[to], from[to]] = [sum, f];
      }
    best = next;
    came.push(from);
  }
  const chosen = [];
  for (let k = wanted - 1, at = n; k >= 0; k--) chosen.unshift((at = came[k][at]));
  return chosen;
}

/** `file` gives the path of the file with an ending */
async function makeSheets(frames, [width, height], chosen, columns, file, temporary) {
  const rows = Math.ceil(chosen.length / columns);
  const sheet = Buffer.alloc(width * columns * height * rows * 4);
  chosen.forEach((frame, i) => {
    const [left, top] = [(i % columns) * width, Math.floor(i / columns) * height];
    for (let y = 0; y < height; y++) frames[frame].copy(sheet, ((top + y) * width * columns + left) * 4, y * width * 4, (y + 1) * width * 4);
  });
  const [whole, small] = ["whole.png", "small.png"].map((name) => join(temporary, name));
  const png = ["-frames:v", 1, "-compression_level", 1];
  const split = `[0:v]split[a][b];[b]scale=iw*${SMALL}/${PIXELS}:ih*${SMALL}/${PIXELS}:flags=area[c]`;
  await run("ffmpeg", [...raw([width * columns, height * rows]), "-i", "-", "-filter_complex", split, "-map", "[a]", ...png, whole, "-map", "[c]", ...png, small], sheet);
  // "screen" lets the encoder copy from the pictures before, which look almost the same
  const encode = (from, quality, alpha, to) =>
    run("avifenc", ["-j", 6, "-s", 5, "-y", 420, "-q", quality, "--qalpha", alpha, "-a", "tune-content=screen", from, to]);
  await encode(whole, 50, 62, file(".avif"));
  await encode(small, 44, 64, file("-small.avif"));
}

const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(MOMENTS);
await mkdir(FOLDER, { recursive: true });
/** Width and height in pixels of all that the camera sees */
const whole = [STAGE.wide * PIXELS, STAGE.high * PIXELS];
const view = { x: STAGE.x, y: STAGE.y, high: STAGE.high };
const options = { isParty: false }; // the app has paper snippets of its own

const boxes = {};
const lengths = {};
await draw(
  names.map((name) => ({ kind: "bounds", name, move: name, size: whole.map((x) => Math.round(x / 4)), view, fps: 10, count: 50, options })),
  {
    view: (name, { edges: [left, right, top, bottom], length }) => {
      lengths[name] = length;
      const [l, t] = [left * whole[0], top * whole[1]].map((x) => Math.floor(x - MARGIN));
      const [w, h] = [right * whole[0] - l, bottom * whole[1] - t].map((x) => Math.ceil((x + MARGIN) / BLOCK) * BLOCK);
      boxes[name] = [l, t, w, h];
    },
  }
);

const pictures = {};
const temporary = await mkdtemp(join(tmpdir(), "bota-app-"));
const frames = {};
let working = Promise.resolve();
try {
  await draw(
    names.map((name) => {
      const [l, t, w, h] = boxes[name];
      const count = Math.round(lengths[name] * FPS);
      return { kind: "film", name, move: name, view: { ...view, part: [l, t, ...whole] }, size: [w, h], fps: FPS, count, samples: 28, options };
    }),
    {
      frame: (name, _, pixels) => void (frames[name] ??= []).push(pixels),
      done: async (name) => {
        const [l, t, w, h] = boxes[name];
        const list = frames[name];
        delete frames[name];
        await working; // so that not too many pictures wait in the memory
        working = (async () => {
          const still = list[Math.round(MOMENTS[name] * FPS)];
          list.forEach((frame) => fillAround(frame, w, h));
          const { number, columns } = fit([w, h], list.length);
          const isWhole = number === list.length;
          const chosen = isWhole ? list.map((_, i) => i) : choose(list, [w, h], number);
          const file = (ending) => join(FOLDER, name + ending);
          await Promise.all([
            makeSheets(list, [w, h], chosen, columns, file, temporary),
            run("ffmpeg", [...raw([w, h]), "-i", "-", "-frames:v", 1, "-c:v", "libwebp", "-quality", 82, "-compression_level", 6, file(".webp")], still),
          ]);
          // Left, bottom, width and height in the world, with Bo'ta's feet at 0
          const round = (x) => Math.round(x * 1000) / 1000;
          const box = [(l - whole[0] / 2) / PIXELS, (whole[1] / 2 - t - h) / PIXELS + STAGE.y, w / PIXELS, h / PIXELS].map(round);
          pictures[name] = { box, size: [w, h], count: list.length, columns, ...(!isWhole && { chosen }) };
          const sizes = await Promise.all([".avif", "-small.avif", ".webp"].map((ending) => stat(file(ending)).then((it) => Math.round(it.size / 1024))));
          console.log(`${name}  ${w}x${h}  ${number} of ${list.length} pictures: ${sizes[0]} KB, small ${sizes[1]} KB, one ${sizes[2]} KB`);
        })();
      },
    }
  );
  await working;
  await saveTable(pictures);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
