// Starts a browser of its own with the graphics chip, and gives it jobs to draw
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json" };

const read = async (request) => {
  const parts = [];
  for await (const part of request) parts.push(part);
  return Buffer.concat(parts);
};

/** `on` gets every answer: file(name, bytes, info), view(name, view), frame(name, number, pixels) and done(name) */
export async function draw(jobs, on) {
  const waiting = [...jobs];
  let finish;
  const finished = new Promise((resolve, reject) => (finish = { resolve, reject }));
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://localhost");
      const [, action, name, number] = url.pathname.split("/");
      if (request.method === "POST") {
        const body = await read(request);
        if (action === "file") await on.file?.(name, body, Object.fromEntries(url.searchParams));
        else if (action === "view") await on.view?.(name, JSON.parse(body));
        else if (action === "frame") await on.frame?.(name, Number(number), body);
        else if (action === "done") await on.done?.(name);
        else if (action === "finished") finish.resolve();
        else if (action === "fail") finish.reject(new Error(body.toString()));
        return response.end();
      }
      if (action === "job") return response.end(JSON.stringify(waiting.shift() ?? null));
      const path = normalize(url.pathname);
      const isOurs = path.startsWith("/scripts/bota/") || path.startsWith("/node_modules/three/");
      const file = isOurs && (await readFile(join(ROOT, path)).catch(() => null));
      if (!file) return response.writeHead(404).end();
      response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(file);
    } catch (problem) {
      response.writeHead(500).end();
      finish.reject(problem);
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const profile = await mkdtemp(join(tmpdir(), "bota-"));
  const chrome = spawn(
    process.env.CHROME ?? "google-chrome-stable",
    [
      "--headless=new", "--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=gl", "--no-first-run", "--disable-extensions",
      "--disable-background-timer-throttling", "--disable-gpu-watchdog", `--user-data-dir=${profile}`,
      `http://127.0.0.1:${server.address().port}/scripts/bota/page.html`,
    ],
    { stdio: "ignore" }
  );
  chrome.on("exit", () => finish.reject(new Error("The browser has closed")));
  try {
    await finished;
  } finally {
    chrome.removeAllListeners("exit");
    const gone = new Promise((resolve) => chrome.on("exit", resolve));
    chrome.kill();
    await gone;
    server.close();
    server.closeAllConnections();
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
