// Records how the talks with Bo'ta AI begin, with the same voice that answers later. Run it after TOPICS has changed:
// CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… npx tsx scripts/bota-ai.ts

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { TOPICS } from "../src/lib/botaAi";

const FOLDER = "public/bota-ai";

async function main() {
  mkdirSync(FOLDER, { recursive: true });
  for (const { id, say } of TOPICS) {
    const file = `${FOLDER}/${id}.mp3`;
    if (existsSync(file)) continue; // delete it to record it again
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/deepgram/aura-1`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text: say, speaker: "luna", encoding: "mp3" }),
    });
    if (!res.ok) throw new Error(`${id}: ${res.status} ${await res.text()}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    console.log(file);
  }
}
void main();
