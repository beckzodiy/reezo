// Makes the sticker files for Telegram out of the movements.
//   node scripts/bota/render.mjs <folder> [movement …]
// Telegram takes WebM with VP9: 512 pixels, at most 3 seconds, 30 pictures a second, 256 KB, and no sound.
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, open, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { draw } from "./browser.mjs";
import { fillAround } from "./edges.mjs";
import { STICKERS } from "./stickers.mjs";

const run = promisify(execFile);
const SIZE = 512;
const FPS = 30;
const LIMIT = 250_000; // bytes, a little below what Telegram allows

const [folder, ...only] = process.argv.slice(2);
if (!folder) throw new Error("Which folder? node scripts/bota/render.mjs <folder> [movement …]");
const names = only.length ? only : Object.keys(STICKERS);
await mkdir(folder, { recursive: true });
const count = (name) => Math.round(STICKERS[name].length * FPS);

// How large every movement is
const views = {};
await draw(
  names.map((name) => ({ kind: "frame", name, move: name, size: [128, 128], fps: 10, count: Math.round(STICKERS[name].length * 10) })),
  { view: (name, view) => (views[name] = view) }
);

/** Two rounds, the first of which only looks at the pictures. The second is done again until the file is small enough */
async function encode(raw, name) {
  const out = join(folder, `${name}.webm`);
  const video = (rate) => [
    "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${SIZE}x${SIZE}`, "-r", String(FPS), "-i", raw,
    "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", `${Math.round(rate)}k`, "-crf", "18", "-g", "300", "-auto-alt-ref", "0",
    "-row-mt", "1", "-tile-columns", "1", "-threads", "4", "-deadline", "good", "-passlogfile", `${raw}-log`,
  ];
  // The transparency comes on top of what the encoder is told
  let rate = ((LIMIT * 8) / STICKERS[name].length / 1000) * 0.82;
  await run("ffmpeg", [...video(rate), "-pass", "1", "-cpu-used", "4", "-f", "null", "/dev/null"]);
  for (;;) {
    await run("ffmpeg", [...video(rate), "-pass", "2", "-cpu-used", "3", out]);
    const { size } = await stat(out);
    if (size <= LIMIT) return size;
    rate *= Math.min(0.94, (LIMIT / size) * 0.98);
  }
}

const temporary = await mkdtemp(join(tmpdir(), "bota-films-"));
try {
  const files = {};
  const encoding = [];
  await draw(
    names.map((name) => ({ kind: "film", name, move: name, view: views[name], size: [SIZE, SIZE], fps: FPS, count: count(name), samples: 28 })),
    {
      frame: async (name, _, pixels) => {
        files[name] ??= await open(join(temporary, `${name}.rgba`), "w");
        await files[name].write(fillAround(pixels, SIZE, SIZE));
      },
      done: async (name) => {
        await files[name].close();
        // Two at a time, while the next movement is being drawn
        while (encoding.filter((it) => !it.isDone).length >= 2) await Promise.race(encoding.filter((it) => !it.isDone).map((it) => it.work));
        const it = { isDone: false };
        it.work = encode(join(temporary, `${name}.rgba`), name).then(async (size) => {
          it.isDone = true;
          await rm(join(temporary, `${name}.rgba`));
          console.log(`${name}.webm  ${STICKERS[name].emoji}  ${Math.round(size / 1024)} KB`);
        });
        encoding.push(it);
      },
    }
  );
  await Promise.all(encoding.map((it) => it.work));
} finally {
  await rm(temporary, { recursive: true, force: true });
}
