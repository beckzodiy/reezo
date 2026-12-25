// Writes src/components/tg/bota/pictures.json, in which the app finds everything about the files in public/bota.
//   node scripts/bota/table.mjs
// app.mjs does it by itself. After sounds.py this has to be run, so that phones load the new sounds.
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
export const FOLDER = join(root, "public/bota");
const TABLE = join(root, "src/components/tg/bota/pictures.json");

/** Saves what is new, together with what is there already */
export async function saveTable(changes = {}) {
  const all = { ...(await readFile(TABLE, "utf8").then(JSON.parse, () => ({}))), ...changes };
  const lines = [];
  for (const name of Object.keys(all).sort()) {
    const hash = createHash("md5");
    for (const ending of [".avif", "-small.avif", ".webp", ".mp3"]) hash.update(await readFile(join(FOLDER, name + ending)).catch(() => ""));
    lines.push(`  ${JSON.stringify(name)}: ${JSON.stringify({ ...all[name], version: hash.digest("hex").slice(0, 6) })}`);
  }
  await mkdir(join(TABLE, ".."), { recursive: true });
  await writeFile(TABLE, `{\n${lines.join(",\n")}\n}\n`);
  return Object.keys(all).length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(await saveTable(), "movements");
