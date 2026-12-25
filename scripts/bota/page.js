// Runs in the browser that browser.mjs starts: takes jobs from it, and sends back pictures
import { createStudio } from "./studio.js";
import { createBota } from "./bota.js";
import { makeCap } from "./props.js";
import { full } from "./timing.js";

const send = (path, body) => fetch(path, { method: "POST", body });
const fail = (problem) => send("/fail", String(problem?.stack ?? problem));
addEventListener("error", (event) => fail(event.error ?? event.message));
addEventListener("unhandledrejection", (event) => fail(event.reason));

const studios = new Map();
function getStudio([width, height]) {
  const key = `${width}x${height}`;
  if (!studios.has(key)) studios.set(key, createStudio(width, height));
  return studios.get(key);
}

const bota = createBota({ makeCap });
let moves = {};
try {
  moves = await import("./moves.js").then((it) => it.prepare(bota));
} catch (problem) {
  if (!/Failed to fetch/.test(String(problem))) throw problem;
}

/** `part` counts from 0 to 1 over the whole movement, `t` in seconds */
function pose({ move, part, t = part * moves[move]?.length, pose: own, options }) {
  if (move) moves[move].show(t, options);
  else bota.set(full(own));
}

/** Where something is to be seen in any picture of a movement: left, right, top and bottom, from 0 to 1 */
function findEdges({ move, count, fps, options, size: [width, height] }, studio, view) {
  let [left, right, top, bottom] = [1, 0, 1, 0];
  for (let i = 0; i < count; i++) {
    pose({ move, t: i / fps, options });
    const pixels = studio.shoot(bota.scene, view, 6);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if (pixels[(y * width + x) * 4 + 3] > 24) {
          left = Math.min(left, x / width);
          right = Math.max(right, (x + 1) / width);
          top = Math.min(top, y / height);
          bottom = Math.max(bottom, (y + 1) / height);
        }
  }
  return [left, right, top, bottom];
}

for (;;) {
  const job = await fetch("/job").then((res) => res.json());
  if (!job) break;
  const [width, height] = job.size;
  const studio = getStudio(job.size);
  if (job.kind === "sheet") {
    const { cells, columns = 6, background = "#ffffff", samples = 24 } = job;
    const canvas = new OffscreenCanvas(width * Math.min(columns, cells.length), height * Math.ceil(cells.length / columns));
    const pen = canvas.getContext("2d");
    pen.fillStyle = background;
    pen.fillRect(0, 0, canvas.width, canvas.height);
    const start = performance.now();
    for (const [i, cell] of cells.entries()) {
      pose(cell);
      const pixels = studio.shoot(bota.scene, { ...job.view, ...cell.view }, samples);
      const picture = await createImageBitmap(new ImageData(new Uint8ClampedArray(pixels.buffer), width, height));
      pen.drawImage(picture, (i % columns) * width, Math.floor(i / columns) * height);
      if (cell.label) {
        pen.fillStyle = "#888";
        pen.font = "12px sans-serif";
        pen.fillText(cell.label, (i % columns) * width + 6, Math.floor(i / columns) * height + 14);
      }
    }
    const took = Math.round((performance.now() - start) / cells.length);
    await send(`/file/${job.name}?took=${took}&chip=${encodeURIComponent(studio.name())}`, await canvas.convertToBlob({ type: "image/png" }));
  } else if (job.kind === "bounds") {
    await send(`/view/${job.name}`, JSON.stringify({ edges: findEdges(job, studio, job.view), length: moves[job.move].length }));
  } else if (job.kind === "frame") {
    // The square of the world that a whole movement needs, as the middle and the height of a picture for it
    let view = { x: 0, y: 2, high: 6.4 };
    for (let round = 0; round < 2; round++) {
      const [left, right, top, bottom] = findEdges(job, studio, view);
      view = {
        x: view.x + ((left + right) / 2 - 0.5) * view.high,
        y: view.y - ((top + bottom) / 2 - 0.5) * view.high,
        high: view.high * (Math.max(right - left, bottom - top) + 2 * (job.margin ?? 0.012)),
      };
    }
    await send(`/view/${job.name}`, JSON.stringify(view));
  } else {
    // A film: every picture goes to ffmpeg as it is
    const { count, fps } = job;
    for (let i = 0; i < count; i++) {
      pose({ move: job.move, t: i / fps, options: job.options });
      await send(`/frame/${job.name}/${i}`, studio.shoot(bota.scene, job.view, job.samples));
    }
    await send(`/done/${job.name}`);
  }
}
await send("/finished");
